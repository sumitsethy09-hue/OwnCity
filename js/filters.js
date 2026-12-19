/* ============================================================
   filters.js — one city look, always on
   There used to be a picker with several colour presets. The city now
   always renders through a single grade tuned to read like CityRT:
   deeper shadows, teal-cool haze in the distance, warm highlights,
   a firm vignette and a whisper of film grain so the frame does not
   look like flat toy plastic. No picker, no presets to fiddle with.
   ============================================================ */
(function () {
  var OC = window.OC;
  if (!OC || !OC.renderer) return;
  var cv = OC.renderer.domElement || document.querySelector('canvas');

  // ---- the grade -------------------------------------------------
  var GRADE = 'saturate(1.06) contrast(1.16) brightness(0.94)';

  // ---- layers ----------------------------------------------------
  // 1. wash: cool shadow tint over the whole frame
  var wash = document.createElement('div');
  wash.id = 'look-wash';
  wash.style.cssText = 'position:fixed;inset:0;z-index:5;pointer-events:none;mix-blend-mode:soft-light;' +
    'background:linear-gradient(180deg,rgba(28,58,78,.16) 0%,rgba(12,26,36,.10) 55%,rgba(6,16,22,.22) 100%);';
  document.body.appendChild(wash);

  // 2. vignette: darker at the edges, like the reference game
  var vg = document.getElementById('vignette');
  if (!vg) {
    vg = document.createElement('div');
    vg.id = 'vignette';
    vg.style.cssText = 'position:fixed;inset:0;z-index:4;pointer-events:none;';
    document.body.appendChild(vg);
  }
  vg.style.background = 'radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 46%,rgba(6,14,20,.34) 100%)';

  // 3. grain: a tiny repeating noise tile, very low opacity
  (function grain() {
    try {
      var c = document.createElement('canvas');
      c.width = c.height = 96;
      var g = c.getContext('2d'), img = g.createImageData(96, 96), d = img.data;
      for (var i = 0; i < d.length; i += 4) {
        var v = 110 + Math.random() * 90;
        d[i] = d[i + 1] = d[i + 2] = v;
        d[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      var el = document.createElement('div');
      el.id = 'look-grain';
      el.style.cssText = 'position:fixed;inset:0;z-index:6;pointer-events:none;opacity:.045;' +
        'mix-blend-mode:overlay;background-image:url(' + c.toDataURL() + ');background-repeat:repeat;';
      document.body.appendChild(el);
    } catch (e) { /* grain is optional */ }
  })();

  // ---- apply -----------------------------------------------------
  if (cv) {
    cv.style.transition = 'filter .3s ease';
    cv.style.filter = GRADE;
  }

  console.info('[filters] single cinematic grade applied');
})();
