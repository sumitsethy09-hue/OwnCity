/* ============================================================
   i18n.js — Hindi / English toggle
   Replaces the interface text with Hindi and remembers the choice.
   ============================================================ */
(function () {
  const D = {
    'Vehicles & Driver Fleet': 'Gaadiyan aur Driver Fleet',
    'Vehicles &amp; Driver Fleet': 'Gaadiyan aur Driver Fleet',
    'City Transit Coach Bus': 'City Bus',
    'Emergency Ambulance': 'Ambulance',
    'Heavy Fire Rescue Truck': 'Fire Brigade',
    'Police Patrol Car': 'Police Gaadi',
    'Overland 4x4 SUV': 'Off-road 4x4 SUV',
    'Monster SUV': 'Monster SUV',
    'Buy Bus': 'Bus kharido', 'Buy Ambulance': 'Ambulance kharido',
    'Buy Fire Truck': 'Fire Truck kharido', 'Buy Police Car': 'Police Gaadi kharido',
    'Buy 4x4 SUV': '4x4 SUV kharido', 'Buy Monster SUV': 'Monster SUV kharido',
    'Close': 'Band karo', 'Buy': 'Kharido', 'Drive': 'Chalao',
    'Park': 'Park karo', 'Patrol': 'Ghoomo', 'Inspect': 'Dekho',
    'Bulldoze': 'Gira do', 'Build': 'Banao', 'Rotate': 'Ghumao',
    'Road (1 lane)': 'Sadak (1 lane)', 'Footpath': 'Footpath',
    'Traffic Signal': 'Traffic Signal', 'Traffic Post': 'Traffic Post',
    'Helipad': 'Helipad', 'Airport': 'Airport', 'Airport terminal': 'Airport',
    'Grand Event Ground': 'Bada Event Maidan',
    'Shopping Mall': 'Shopping Mall', 'Cinema Hall': 'Cinema Hall',
    'Hospital': 'Hospital', 'School': 'School', 'Bank': 'Bank',
    'Parking Lot': 'Parking', 'Petrol Pump': 'Petrol Pump',
    'How to play': 'Kaise khelte hain', 'Skip': 'Chhodo',
    'Air Charter': 'Helicopter',
    'Board helicopter': 'Helicopter me baitho',
    'Buy helicopter': 'Helicopter kharido',
    'Not enough cash': 'Paisa kam hai',
    'Cash': 'Paisa', 'Population': 'Aabadi', 'Crime': 'Apradh'
  };
  let hindi = false;
  try { hindi = localStorage.getItem('owncity_lang') === 'hi'; } catch (e) {}

  function swap(on) {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n => {
      const raw = n.nodeValue.trim();
      if (!raw) return;
      if (on) {
        if (D[raw]) { n.__en = n.__en || n.nodeValue; n.nodeValue = n.nodeValue.replace(raw, D[raw]); }
        else {
          for (const k in D) {
            if (raw.indexOf(k) === 0 && k.length > 4) {
              n.__en = n.__en || n.nodeValue;
              n.nodeValue = n.nodeValue.replace(k, D[k]);
              break;
            }
          }
        }
      } else if (n.__en) { n.nodeValue = n.__en; }
    });
  }

  const btn = document.createElement('button');
  btn.id = 'lang-btn';
  btn.type = 'button';
  btn.textContent = hindi ? 'हिंदी' : 'EN';
  btn.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:31;padding:8px 12px;border-radius:10px;' +
    'border:1.5px solid rgba(30,36,43,.2);background:rgba(255,255,255,.92);font:700 12px system-ui;color:#1e242b';
  document.body.appendChild(btn);

  btn.onclick = function () {
    hindi = !hindi;
    try { localStorage.setItem('owncity_lang', hindi ? 'hi' : 'en'); } catch (e) {}
    btn.textContent = hindi ? 'हिंदी' : 'EN';
    swap(hindi);
  };

  setTimeout(() => { if (hindi) swap(true); }, 1500);
  console.info('[i18n] language toggle ready');
})();
