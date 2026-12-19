/* ============================================================
   sound.js — offline sound for the city
   CityRT has tones for clicks, building, cash and mistakes; this game
   had none. Everything here is synthesised with the Web Audio API, so
   there is not a single audio file to download — it works offline and
   inside a single HTML file.
   ============================================================ */
(function () {
  var OC = window.OC;
  if (!OC) return;

  var ctx = null, master = null, ambGain = null, ambNodes = [];
  var ON_KEY = 'owncity_sound_v1';
  var on = true, started = false;
  try { var s = localStorage.getItem(ON_KEY); if (s === '0') on = false; } catch (e) {}

  function ac() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
    master = ctx.createGain();
    master.gain.value = on ? 0.55 : 0;
    master.connect(ctx.destination);
    return ctx;
  }

  function env(g, t0, a, d, peak) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
  }

  function tone(freq, dur, type, peak, slideTo, delay) {
    var c = ac(); if (!c || !on) return;
    var t0 = c.currentTime + (delay || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    env(g, t0, Math.min(0.02, dur * 0.2), dur, peak == null ? 0.16 : peak);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  function noise(dur, peak, lpFrom, lpTo, delay) {
    var c = ac(); if (!c || !on) return;
    var t0 = c.currentTime + (delay || 0);
    var n = Math.floor(c.sampleRate * Math.max(0.05, dur));
    var buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var src = c.createBufferSource(); src.buffer = buf;
    var f = c.createBiquadFilter(); f.type = 'lowpass';
    f.frequency.setValueAtTime(lpFrom || 1600, t0);
    if (lpTo) f.frequency.exponentialRampToValueAtTime(lpTo, t0 + dur);
    var g = c.createGain();
    env(g, t0, 0.008, dur, peak == null ? 0.14 : peak);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + dur + 0.05);
  }

  var SFX = {
    click: function () { tone(760, 0.045, 'square', 0.05, 520); },
    tab: function () { tone(520, 0.06, 'triangle', 0.06, 660); },
    build: function () {
      noise(0.16, 0.20, 900, 160);
      tone(150, 0.16, 'sine', 0.22, 70);
      tone(392, 0.10, 'triangle', 0.07, 523, 0.09);
    },
    cash: function () {
      tone(880, 0.09, 'triangle', 0.11);
      tone(1320, 0.13, 'triangle', 0.10, 1320, 0.07);
    },
    error: function () {
      tone(150, 0.13, 'sawtooth', 0.10, 96);
      tone(120, 0.10, 'square', 0.06, 90, 0.06);
    },
    demolish: function () {
      noise(0.34, 0.22, 2200, 120);
      tone(90, 0.28, 'sine', 0.18, 45);
    },
    horn: function () { tone(415, 0.13, 'square', 0.045, 400); tone(330, 0.13, 'square', 0.04, 320); },
    bird: function () {
      tone(1800 + Math.random() * 900, 0.07, 'sine', 0.035, 2600);
      tone(2200 + Math.random() * 700, 0.06, 'sine', 0.03, 1700, 0.09);
    },
    siren: function () {
      var c = ac(); if (!c || !on) return;
      tone(660, 0.32, 'square', 0.05, 990);
      tone(990, 0.32, 'square', 0.05, 660, 0.32);
    }
  };

  /* ---------- ambient bed: soft city hum + distant life ---------- */
  function startAmbient() {
    var c = ac(); if (!c || ambGain) return;
    ambGain = c.createGain();
    ambGain.gain.value = 0.0;
    ambGain.connect(master);

    // traffic hum: filtered noise
    var n = Math.floor(c.sampleRate * 3);
    var buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    var last = 0;
    for (var i = 0; i < n; i++) { last = (last + (Math.random() * 2 - 1) * 0.06) * 0.985; d[i] = last; }
    var src = c.createBufferSource(); src.buffer = buf; src.loop = true;
    var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
    var g = c.createGain(); g.gain.value = 0.5;
    src.connect(f); f.connect(g); g.connect(ambGain);
    src.start();
    ambNodes.push(src, f, g);

    // slow swell so it does not sit dead flat
    var lfo = c.createOscillator(), lg = c.createGain();
    lfo.frequency.value = 0.06; lg.gain.value = 0.22;
    lfo.connect(lg); lg.connect(g.gain); lfo.start();
    ambNodes.push(lfo, lg);

    ambGain.gain.setTargetAtTime(on ? 0.10 : 0, c.currentTime, 1.6);

    // occasional life in the distance
    setInterval(function () {
      if (!on || document.hidden) return;
      var r = Math.random();
      if (r < 0.34) SFX.horn();
      else if (r < 0.72) SFX.bird();
    }, 9000);
  }

  function unlock() {
    var c = ac(); if (!c) return;
    if (c.state === 'suspended') c.resume();
    if (!started) { started = true; startAmbient(); }
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, unlock, { once: false, passive: true });
  });

  /* ---------- click tones on the UI ------------------------------- */
  document.addEventListener('pointerdown', function (ev) {
    if (!on) return;
    var t = ev.target;
    var hit = t.closest && t.closest('button,.dd-item,.tool,.tile,.ui-btn,.tab,.buy,.st-tile,.look-tile,input[type=range]');
    if (hit) SFX.click();
  }, true);

  /* ---------- game feedback through the status banner ------------- */
  var RX = {
    err: /cannot|can't|not enough|no cash|blocked|too close|already|fail|invalid|denied/i,
    cash: /income|profit|earn|revenue|paid|collected|sold|\\+₹|\\+\\$/i,
    down: /demolish|removed|bulldoz/i,
    up: /built|placed|opened|complete|finished|ready|upgraded|style applied|planted/i
  };
  window.__sfxToast = function (msg) {
    if (!on || typeof msg !== 'string') return;
    if (RX.err.test(msg)) SFX.error();
    else if (RX.cash.test(msg)) SFX.cash();
    else if (RX.down.test(msg)) SFX.demolish();
    else if (RX.up.test(msg)) SFX.build();
  };

  /* ---------- settings row --------------------------------------- */
  (function ui() {
    var menu = document.getElementById('three-dots-menu');
    if (!menu) return;
    var btn = document.createElement('button');
    btn.className = 'dd-item'; btn.id = 'menu-sound'; btn.type = 'button';
    function paint() {
      btn.innerHTML = '<span class="dd-item-left"><svg viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
        (on ? '<path d="M4 9v6h3l5 4V5L7 9H4z"/><path d="M17 8.5a5 5 0 0 1 0 7"/><path d="M19.5 6a8.5 8.5 0 0 1 0 12"/>'
            : '<path d="M4 9v6h3l5 4V5L7 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/>') +
        '</svg><span>Sound</span></span><span class="dd-tag" id="sound-badge">' + (on ? 'On' : 'Off') + '</span>';
    }
    paint();
    btn.onclick = function () {
      on = !on;
      try { localStorage.setItem(ON_KEY, on ? '1' : '0'); } catch (e) {}
      var c = ac();
      if (c && master) master.gain.setTargetAtTime(on ? 0.55 : 0, c.currentTime, 0.05);
      if (ambGain && c) ambGain.gain.setTargetAtTime(on ? 0.10 : 0, c.currentTime, 0.4);
      paint();
      if (on) SFX.tab();
      OC.toast('Sound ' + (on ? 'on' : 'off'));
    };
    menu.appendChild(btn);
  })();

  window.__sfx = SFX;
  console.info('[sound] synthesised SFX + ambient ready (no audio files)');
})();
