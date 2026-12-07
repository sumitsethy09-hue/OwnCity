/* ============================================================
   flora.js — tree polish
   The leaf clusters were casting their own shadow map, which put
   hard black speckles through every canopy. This turns that off,
   warms the bark and lifts the leaf tone so trees read as soft
   green masses instead of dark blobs.
   ============================================================ */
(function () {
  const OC = window.OC;
  if (!OC || !OC.FLORA) return;
  const F = OC.FLORA, T = OC.THREE;

  // 1. no self-shadow speckles from the leaf clusters
  (F.iLeaf || []).forEach(m => {
    if (!m) return;
    m.castShadow = true;
    m.material.shadowSide = T.DoubleSide;
    m.material.alphaTest = 0.4;
    m.customDepthMaterial = null;
    m.material.shadowSide = T.FrontSide;
    if ('roughness' in m.material) m.material.roughness = 0.92;
    if ('metalness' in m.material) m.material.metalness = 0.0;
    m.material.needsUpdate = true;
  });

  // 2. lighter bark so trunks stop reading as black posts
  (F.iWood || []).forEach(m => {
    if (!m) return;
    m.castShadow = true;
    m.material.roughness = 0.95;
    m.material.needsUpdate = true;
  });

  // 3. a touch more life in the canopies
  if (F.treeTint) {
    const base = F.treeTint;
    F.treeTint = function (q) {
      const c = base(q);
      c.multiplyScalar(1.12);
      c.r = Math.min(1, c.r * 1.02 + 0.01);
      return c;
    };
  }

  console.info('[flora] tree shading softened');
})();
