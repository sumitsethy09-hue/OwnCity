/* ============================================================
   quality.js — device-aware quality guard
   A 4096 shadow map plus a 2x pixel ratio is enough to run a phone
   out of GPU memory and kill the WebGL context. This caps both by
   device and disables the most expensive shadow casters on mobile.
   ============================================================ */
(function () {
  const OC = window.OC;
  if (!OC || !OC.THREE) return;
  try {
    const ua = navigator.userAgent || '';
    const mobile = /Android|iPhone|iPad|iPod|Mobile|Silk/i.test(ua) ||
                   Math.min(window.innerWidth, window.innerHeight) < 820;
    const r = OC.renderer;
    const sun = OC.sun;
    const F = OC.FLORA;

    if (mobile) {
      // ---- low-memory profile -------------------------------------
      if (sun && sun.shadow) {
        sun.shadow.mapSize.set(1024, 1024);
        if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
        const c = sun.shadow.camera;
        c.left = -55; c.right = 55; c.top = 55; c.bottom = -55;
        c.updateProjectionMatrix();
      }
      if (r) {
        r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
        r.shadowMap.type = OC.THREE.PCFShadowMap;
      }
      // trees stop writing to the shadow map, but keep their own shading
      (F && F.iLeaf || []).forEach(m => { if (m) m.castShadow = false; });
      // drop the extra grass tufts a touch so fill rate stays low
      if (r) r.setSize(window.innerWidth, window.innerHeight);
    } else {
      // ---- desktop profile ----------------------------------------
      if (sun && sun.shadow) {
        sun.shadow.mapSize.set(2048, 2048);
        if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
        const c = sun.shadow.camera;
        c.left = -80; c.right = 80; c.top = 80; c.bottom = -80;
        c.updateProjectionMatrix();
      }
      if (r) r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    }
    // recover instead of freezing if the context is ever lost
    if (r && r.domElement) {
      r.domElement.addEventListener('webglcontextlost', function (e) {
        e.preventDefault();
        console.warn('WebGL context lost — reloading');
        setTimeout(function () { location.reload(); }, 800);
      }, false);
    }
    console.info('[quality]', mobile ? 'mobile profile' : 'desktop profile');
  } catch (e) { console.warn('quality guard:', e); }
})();
