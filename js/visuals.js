/* ============================================================
   visuals.js — lighting, reflections and line-work
   Adds an image-based environment so the flat-shaded surfaces
   pick up sky light and soft reflections, tightens the shadow
   map and softens the hard black outlines.
   ============================================================ */
(function () {
  const OC = window.OC;
  if (!OC || !OC.THREE) return;
  const T = OC.THREE, renderer = OC.renderer, scene = OC.scene;
  const mats = OC.mats || {};

  // ---- 1. procedural sky gradient -> PMREM environment ------------
  function skyTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0.00, '#5b9bd8');   // zenith
    grd.addColorStop(0.42, '#a8cdea');
    grd.addColorStop(0.52, '#dfeaf2');   // horizon haze
    grd.addColorStop(0.56, '#b9bfa6');
    grd.addColorStop(1.00, '#6f7358');   // ground bounce
    g.fillStyle = grd; g.fillRect(0, 0, 512, 256);
    // a warm sun smudge so reflections are not perfectly uniform
    const s = g.createRadialGradient(360, 60, 4, 360, 60, 90);
    s.addColorStop(0, 'rgba(255,244,214,0.95)');
    s.addColorStop(1, 'rgba(255,244,214,0)');
    g.fillStyle = s; g.fillRect(0, 0, 512, 256);
    const tex = new T.CanvasTexture(c);
    tex.mapping = T.EquirectangularReflectionMapping;
    if ('encoding' in tex) tex.encoding = T.sRGBEncoding;
    return tex;
  }

  let env = null;
  try {
    const pmrem = new T.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const src = skyTexture();
    env = pmrem.fromEquirectangular(src).texture;
    scene.environment = env;
    src.dispose();
    pmrem.dispose();
  } catch (e) {
    console.warn('environment map skipped:', e);
  }

  // ---- 2. materials: let the surfaces read the sky ----------------
  if (mats.matBody) {
    mats.matBody.envMapIntensity = 0.22;
    mats.matBody.roughness = 0.82;
    mats.matBody.needsUpdate = true;
  }
  if (mats.matGlass) {
    mats.matGlass.envMapIntensity = 0.70;
    mats.matGlass.roughness = 0.22;
    mats.matGlass.metalness = 0.25;
    mats.matGlass.needsUpdate = true;
  }

  // ---- 3. softer outlines (the old ones were near-black) ---------
  if (mats.matLine) {
    mats.matLine.color = new T.Color(0x2a2620).convertSRGBToLinear();
    mats.matLine.transparent = true;
    mats.matLine.opacity = 0.34;
    mats.matLine.depthWrite = false;
    mats.matLine.needsUpdate = true;
  }

  // ---- 4. light balance + shadow quality -------------------------
  if (OC.sun) {
    OC.sun.intensity = 1.50;
    OC.sun.color.setHex(0xfff0cf);
    const __t = (OC.tier && OC.tier()) || { shadow: 1024 };
    OC.sun.shadow.mapSize.set(__t.shadow, __t.shadow);
    if (OC.sun.shadow.map) { OC.sun.shadow.map.dispose(); OC.sun.shadow.map = null; }
    OC.sun.shadow.bias = -0.0004;
    OC.sun.shadow.normalBias = 0.05;
    OC.sun.shadow.radius = 2.0;
  }
  if (OC.hemi) {
    OC.hemi.intensity = 0.22;
    OC.hemi.color.setHex(0x8fb4d8);
    OC.hemi.groundColor.setHex(0x3c4428);
  }
  if (renderer) {
    renderer.toneMappingExposure = 0.88;
    if (OC.setQuality) OC.setQuality(OC.quality(), false);   // keeps the tier's pixel ratio
  }

  // ---- 5. keep the shadow frustum tight around the action --------
  if (OC.sun && OC.sun.shadow) {
    const cam = OC.sun.shadow.camera;
    cam.left = -95; cam.right = 95; cam.top = 95; cam.bottom = -95;
    cam.updateProjectionMatrix();
  }

  console.info('[visuals] environment + shadow pass ready');
})();
