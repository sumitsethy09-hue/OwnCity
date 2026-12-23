/* ============================================================
   polish.js — final finish pass
   Warmer key light, haze that matches the sky, a soft vignette and
   slightly richer materials so the whole city reads as one image
   instead of separate flat objects.
   ============================================================ */
(function () {
  const OC = window.OC;
  if (!OC || !OC.THREE) return;
  const T = OC.THREE, renderer = OC.renderer, scene = OC.scene;

  // ---- 1. atmosphere: warm haze that blends into the horizon ------
  const haze = new T.Color(0xbcd4e4);
  if (scene.fog) {
    scene.fog.color.copy(haze);
    scene.fog.near = Math.max(60, scene.fog.near);
  }
  if (scene.background && scene.background.isColor) scene.background.copy(haze).offsetHSL(0, -0.06, 0.06);

  // ---- 2. light: warm sun, cool sky bounce ------------------------
  if (OC.sun) {
    OC.sun.color.setHex(0xfff3dd);
    OC.sun.intensity = 1.58;
  }
  if (OC.hemi) {
    OC.hemi.intensity = 0.52;
    OC.hemi.color.setHex(0xbcd8ee);
    OC.hemi.groundColor.setHex(0x6a7048);
  }
  renderer.toneMappingExposure = 1.02;

  // ---- 3. materials: a little richer, less chalky ------------------
  const m = OC.mats || {};
  if (m.matBody) { m.matBody.roughness = 0.86; m.matBody.envMapIntensity = 0.62; m.matBody.needsUpdate = true; }
  if (m.matGlass) { m.matGlass.roughness = 0.18; m.matGlass.metalness = 0.35; m.matGlass.needsUpdate = true; }

  // ---- 4. soft vignette (cheap, pure CSS) --------------------------
  const vg = document.createElement('div');
  vg.id = 'vignette';
  vg.style.cssText = 'position:fixed;inset:0;z-index:4;pointer-events:none;' +
    'background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 58%,rgba(17,24,39,.10) 100%);';
  document.body.appendChild(vg);

  // ---- 5. warmer, cleaner HUD chrome -------------------------------
  const style = document.createElement('style');
  style.textContent = `
    .top-pill{box-shadow:0 1px 2px rgba(17,24,39,.05),0 2px 8px rgba(17,24,39,.05)!important;}
    .ui-btn.primary{background:#111827!important;border-color:#111827!important;color:#fff!important;}
    .modal-box{border-radius:18px!important;box-shadow:0 2px 4px rgba(17,24,39,.06),0 24px 60px rgba(17,24,39,.16)!important;}
    .fleet-buy-card{border-radius:12px!important;border-color:rgba(17,24,39,.10)!important;}
  `;
  document.head.appendChild(style);

  console.info('[polish] atmosphere + finish applied');
})();
