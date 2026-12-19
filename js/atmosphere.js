/* ============================================================
   atmosphere.js — one authoritative sky / fog / light controller
   OwnCity used to write scene.fog and the light intensities from six
   different places (game init, applyTOD, the frame loop, the weather
   system, polish.js and visuals.js). They fought each other, which is
   what produced the white haze, the washed-out colours and the pale sky.

   This module takes over. It runs inside OC.tick — after every other
   system has had its say and before the renderer draws — and owns:
     • the sky dome (natural blue gradient, clouds, sun, stars)
     • fog colour / near / far, smoothed and matched to the horizon
     • sun + hemisphere + moon intensity and colour
     • tone-mapping exposure
     • shadow bias / bounds

   The time of day is read from the sun direction the game already
   writes, so nothing in game.js has to change and saves stay valid.
   ============================================================ */
(function () {
  const OC = window.OC;
  if (!OC) return;
  const scene = OC.scene, cam = OC.cam, sun = OC.sun, hemi = OC.hemi;
  const renderer = OC.renderer;
  if (!scene || !cam || !sun || !renderer) return;

  // ---------- find the game's own sky dome and hide it ----------
  let oldDome = null, uSunDir = null;
  scene.traverse(function (o) {
    if (oldDome || !o.material || !o.material.uniforms) return;
    const u = o.material.uniforms;
    if (u.uTop && u.uSunDir) { oldDome = o; uSunDir = u.uSunDir; }
  });
  if (oldDome) oldDome.visible = false;

  // the moon is a second directional light in the scene
  let moon = null;
  scene.traverse(function (o) {
    if (!moon && o.isDirectionalLight && o !== sun) moon = o;
  });

  // rain / snow live in the scene as point clouds — a cheap weather probe
  let wxAt = 0, wxOn = false;
  function weatherOn(now) {
    if (now - wxAt < 900) return wxOn;
    wxAt = now; wxOn = false;
    scene.traverse(function (o) { if (o.isPoints && o.visible) wxOn = true; });
    return wxOn;
  }

  // ---------- cloud texture: painted once, sampled in the shader ----------
  const cloudTex = (function () {
    const S = 256, cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const ctx = cv.getContext('2d'), img = ctx.createImageData(S, S), d = img.data;
    const hash = (x, y) => {
      let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    };
    const noise = (x, y, per) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      const w = (a, b) => hash(((a % per) + per) % per, ((b % per) + per) % per);
      const a = w(xi, yi), b = w(xi + 1, yi), c = w(xi, yi + 1), e = w(xi + 1, yi + 1);
      return (a + (b - a) * u) * (1 - v) + (c + (e - c) * u) * v;
    };
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x / S, v = y / S;
        let n = noise(u * 8, v * 8, 8) * 0.55 + noise(u * 16, v * 16, 16) * 0.30 + noise(u * 32, v * 32, 32) * 0.15;
        n = Math.max(0, Math.min(1, (n - 0.42) * 2.1));
        const i = (y * S + x) * 4;
        d[i] = d[i + 1] = d[i + 2] = Math.round(n * 255); d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  })();

  // ---------- our sky dome ----------
  const skyU = {
    uTop: { value: new THREE.Color(0x2f6ba8) },
    uMid: { value: new THREE.Color(0x74a8d2) },
    uBot: { value: new THREE.Color(0xcfe0ea) },
    uSunDir: { value: new THREE.Vector3(0, 1, 0) },
    uSunCol: { value: new THREE.Color(0xfff0d0) },
    uCloudCol: { value: new THREE.Color(0xffffff) },
    uClouds: { value: cloudTex },
    uTime: { value: 0 },
    uNight: { value: 0 },
    uCloudy: { value: 0.35 }
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: [
      'uniform vec3 uTop,uMid,uBot,uSunCol,uSunDir,uCloudCol;',
      'uniform sampler2D uClouds;',
      'uniform float uTime,uNight,uCloudy;varying vec3 vDir;',
      'float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}',
      'void main(){',
      ' vec3 d=normalize(vDir);',
      ' float hh=clamp(d.y*1.12+0.03,0.0,1.0);',
      ' vec3 c=mix(uBot,uMid,smoothstep(0.0,0.30,hh));',
      ' c=mix(c,uTop,smoothstep(0.24,0.92,hh));',
      ' float s=max(dot(d,normalize(uSunDir)),0.0);',
      ' c+=uSunCol*pow(s,420.0)*1.05;',      // sun disc
      ' c+=uSunCol*pow(s,10.0)*0.10;',       // wide halo
      ' if(d.y>0.012){',
      '  vec2 cp=d.xz/(d.y+0.11)*0.22+vec2(uTime*0.0045,uTime*0.0026);',
      '  float f=texture2D(uClouds,cp).r;',
      '  float f2=texture2D(uClouds,cp*2.3+vec2(0.37,0.11)).r;',
      '  float m=smoothstep(0.36,0.70,f*0.78+f2*0.22);',
      '  m*=smoothstep(0.0,0.15,d.y);',
      '  float lit=0.58+0.42*smoothstep(-0.15,0.55,dot(d,normalize(uSunDir)));',
      '  vec3 cc=mix(uCloudCol*0.70,uCloudCol,lit);',
      '  c=mix(c,cc,m*(0.50+0.50*uCloudy));',
      ' }',
      ' if(uNight>0.15&&d.y>0.02){',
      '  vec2 sp=floor(d.xz/(d.y+0.45)*160.0);',
      '  float st=step(0.9977,h21(sp));',
      '  c+=vec3(st)*uNight*(1.0-uCloudy*0.65);',
      ' }',
      ' gl_FragColor=vec4(c,1.0);',
      '}'
    ].join('\n')
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1450, 32, 20), skyMat);
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  scene.add(sky);

  // ---------- colour ramps ----------
  const C = (h) => new THREE.Color(h);
  const DAY = { top: C(0x2a6ba8), mid: C(0x76aad4), hor: C(0xd2e2ec), sun: C(0xfff2d6), hemiSky: C(0xbcd8f0), hemiGround: C(0x4a5a3a) };
  const DUSK = { top: C(0x2b4a78), mid: C(0xc9805c), hor: C(0xf6b077), sun: C(0xffb070), hemiSky: C(0xd6a58a), hemiGround: C(0x4a3a2a) };
  const NIGHT = { top: C(0x04070f), mid: C(0x0a1224), hor: C(0x152138), sun: C(0x8fa8ff), hemiSky: C(0x2a3a5e), hemiGround: C(0x141a22) };
  const tmpA = new THREE.Color(), tmpB = new THREE.Color();

  function mix3(a, b, c, dayF, duskF, nightF, out) {
    tmpA.copy(a).lerp(b, duskF); tmpB.copy(c);
    return out.copy(tmpA).lerp(tmpB, nightF);
  }

  // ---------- state ----------
  let fogNear = 130, fogFar = 620, cloudDrift = 0;
  let ready = false;
  const sd = new THREE.Vector3(0, 1, 0);

  function step(dt, now) {
    // ---- time of day, read from the sun direction the game writes ----
    if (uSunDir && uSunDir.value) sd.copy(uSunDir.value);
    else if (sun.position) sd.copy(sun.position).normalize();
    const y = sd.y;
    const dayF = Math.max(0, Math.min(1, (y + 0.05) / 0.30));
    const nightF = Math.max(0, Math.min(1, (-y + 0.02) / 0.22));
    const duskF = Math.max(0, Math.min(1, 1 - Math.abs(y) / 0.24)) * (1 - nightF * 0.55);

    // ---- weather: keep the game's own density intent, drop the white haze ----
    let weatherFar = 620, cloudy = 0.35;
    if (weatherOn(now)) { weatherFar = 240; cloudy = 0.92; }
    const walk = cam.position.y < 2.2;

    // ---- sky colours ----
    mix3(DAY.top, DUSK.top, NIGHT.top, dayF, duskF, nightF, skyU.uTop.value);
    mix3(DAY.mid, DUSK.mid, NIGHT.mid, dayF, duskF, nightF, skyU.uMid.value);
    mix3(DAY.hor, DUSK.hor, NIGHT.hor, dayF, duskF, nightF, skyU.uBot.value);
    mix3(DAY.sun, DUSK.sun, NIGHT.sun, dayF, duskF, nightF, skyU.uSunCol.value);
    // clouds catch the sun: white by day, warm at dusk, dim at night
    tmpA.copy(DAY.hor).lerp(C(0xffffff), 0.75).lerp(DUSK.hor, duskF * 0.65).lerp(NIGHT.mid, nightF * 0.85);
    skyU.uCloudCol.value.copy(tmpA);

    // heavy cloud cover greys the clouds and mutes the blue
    if (cloudy > 0.7) {
      skyU.uCloudCol.value.lerp(C(0xb8c3cc), 0.55);
      skyU.uTop.value.lerp(C(0x6f8296), 0.35);
      skyU.uMid.value.lerp(C(0x93a5b4), 0.40);
    }
    skyU.uSunDir.value.copy(sd);
    skyU.uNight.value = nightF;
    skyU.uCloudy.value = cloudy;
    cloudDrift += dt;
    skyU.uTime.value = cloudDrift;
    sky.position.copy(cam.position);

    // ---- fog: horizon-matched, generous in clear weather ----
    const horizon = skyU.uBot.value;
    if (scene.fog) {
      scene.fog.color.copy(horizon).lerp(skyU.uMid.value, 0.18);
      const tNear = walk ? 55 : (cloudy > 0.7 ? 80 : 130);
      const tFar = walk ? 300 : weatherFar;
      const k = 1 - Math.exp(-Math.min(dt, 0.1) * 1.6);       // no abrupt jumps
      fogNear += (tNear - fogNear) * k;
      fogFar += (tFar - fogFar) * k;
      scene.fog.near = fogNear;
      scene.fog.far = fogFar;
    }
    if (scene.background && scene.background.isColor) scene.background.copy(horizon);

    // ---- lights ----
    sun.intensity = 1.12 * dayF + 0.42 * duskF;
    tmpA.copy(DAY.sun).lerp(DUSK.sun, duskF).lerp(NIGHT.sun, nightF * 0.7);
    sun.color.copy(tmpA);
    if (moon) moon.intensity = 0.26 * nightF;

    hemi.intensity = 0.16 + 0.40 * dayF + 0.10 * duskF;
    tmpA.copy(DAY.hemiSky).lerp(DUSK.hemiSky, duskF).lerp(NIGHT.hemiSky, nightF);
    hemi.color.copy(tmpA);
    tmpB.copy(DAY.hemiGround).lerp(NIGHT.hemiGround, nightF);
    hemi.groundColor.copy(tmpB);

    // ---- exposure: bright but never blown out ----
    renderer.toneMappingExposure = 1.08 - 0.04 * duskF + 0.10 * nightF;

    // ---- shadows: soft, tight, no acne ----
    if (!ready && sun.shadow) {
      sun.shadow.bias = -0.0006;
      sun.shadow.normalBias = 0.045;
      sun.shadow.radius = 2.4;
      const sc = sun.shadow.camera;
      if (sc) { sc.left = -110; sc.right = 110; sc.top = 110; sc.bottom = -110; sc.updateProjectionMatrix(); }
      ready = true;
    }
  }

  // OC.tick runs after every other system, right before the render call
  const __prevAtmoTick = OC.tick;
  OC.tick = function (dt, now) {
    if (typeof __prevAtmoTick === 'function') { try { __prevAtmoTick(dt, now); } catch (e) {} }
    try { step(Math.max(0.001, Math.min(0.2, dt || 0.016)), now || 0); }
    catch (e) { if (!OC._atmoErr) { OC._atmoErr = 1; console.warn('[atmosphere]', e); } }
  };
  OC.atmosphere = { sky: sky, uniforms: skyU };

  console.info('[atmosphere] single sky + fog + light controller ready');
})();
