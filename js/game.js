
(function(){
"use strict";
const $=id=>document.getElementById(id);
const T=3,CH=16,REG=72,AN=8,AP=128,WS=1337;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,mod=(a,b)=>((a%b)+b)%b;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const lc={};const lin=h=>lc[h]||(lc[h]=new THREE.Color(h).convertSRGBToLinear());
function rng32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function h2(x,y,s){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function vn(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  return lerp(lerp(h2(xi,yi,s),h2(xi+1,yi,s),u),lerp(h2(xi,yi+1,s),h2(xi+1,yi+1,s),u),v)}
const rp=(r,a)=>a[Math.floor(r()*a.length)];
const ckey=(cx,cz)=>(cx+2048)*4096+(cz+2048),ekey=(gx,gz)=>(gx+65536)*131072+(gz+65536);

// ===== DATA =====
const IC={
 inspect:['#1e242b','<path d="M5 3l14 9-6 1.5L10 20 5 3z"/>'],
 road:['#1e242b','<path d="M6 3L3 21M18 3l3 18M12 5v3M12 11v3M12 17v3"/>'],
 river:['#0284c7','<path d="M3 8c3-2 6 2 9 0s6-2 9 0M3 13c3-2 6 2 9 0s6-2 9 0M3 18c3-2 6 2 9 0s6-2 9 0"/>'],
 clear:['#b91c1c','<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>'],
 wall:['#8a7a5a','<path d="M2 20h20M3 20V9h4v3h4V9h4v3h4V9h2v11M3 15h18"/>'],
 gate:['#b45309','<path d="M4 21V8l8-5 8 5v13M8 21v-8a4 4 0 0 1 8 0v8M4 21h16"/>'],
 house:['#b91c1c','<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-5h4v5"/>'],
 villa:['#c2410c','<path d="M2 12l7-6 5 4 8-1M4 11v9h16v-9M9 20v-4h3v4M16 7V4h2v4"/>'],
 apartment:['#7c3aed','<rect x="5" y="3" width="14" height="18"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M11 21v-3h2v3"/>'],
 office:['#0f766e','<rect x="6" y="2" width="12" height="20"/><path d="M9 6h6M9 10h6M9 14h6M9 18h6"/>'],
 tower:['#a16207','<path d="M9 21V9l3-6 3 6v12M7 21h10"/><circle cx="12" cy="13" r="1.6"/>'],
 dome:['#0e7490','<path d="M3 21h18M5 21V12M19 21V12M5 12a7 7 0 0 1 14 0M12 3v2M8 21v-5M12 21v-5M16 21v-5"/>'],
 factory:['#57606a','<path d="M3 21V11l5 3v-3l5 3v-3l5 3V8h3v13zM6 8V4M10 8V4"/>'],
 turbine:['#0284c7','<path d="M12 11v10M9 21h6M12 11V3M12 11l7 4M12 11l-7 4"/>'],
 farm:['#b45309','<path d="M2 20h20M4 20v-8M8 20v-8M12 20v-8M16 20v-8M20 20v-8M4 12l2-3M8 12l2-3M12 12l2-3M16 12l2-3"/>'],
 barn:['#b91c1c','<path d="M3 21V10l5-5h8l5 5v11zM9 21v-7h6v7M9 14l6 7M15 14l-6 7"/>'],
 silo:['#57606a','<path d="M8 21V7a4 4 0 0 1 8 0v14zM8 11h8M8 16h8"/>'],
 hospital:['#dc2626','<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8 12h8"/>'],
 fire:['#ea580c','<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>'],
 school:['#ca8a04','<path d="M2 20h20M4 20V11l8-5 8 5v9M10 20v-5h4v5M12 6V2h4v2h-4"/>'],
 tree:['#15803d','<circle cx="12" cy="9" r="5"/><path d="M12 14v7M9 18h6"/>'],
 park:['#0f766e','<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2.5"/><path d="M15 15h4M17 13v4M7 16h6"/>'],
 plaza:['#0284c7','<ellipse cx="12" cy="17" rx="8" ry="3"/><path d="M12 17V8M9 11c0-3 6-3 6 0M10 6l2-3 2 3"/>'],
 police:['#1d4ed8','<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3z"/><path d="M9 11l2 2 4-4"/>'],
 court:['#7c2d12','<path d="M3 21h18M4 20V10l8-6 8 6v10M9 20v-6h6v6M12 4V2"/>'], busstand:['#2f6f9f','<rect x="3" y="5" width="18" height="11" rx="2"/><path d="M3 12h18M8 16v3M16 16v3"/>'],
 railway:['#4a5568','<rect x="5" y="3" width="14" height="13" rx="2"/><path d="M5 9h14M9 16l-2 5M15 16l2 5M8 20h8"/>'],
 metro:['#0f766e','<path d="M6 3h12v9a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z"/><path d="M6 9h12M9 21l2-5M15 21l-2-5"/>'],
 parking:['#1d4ed8','<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>'],
 petrol:['#b45309','<rect x="4" y="4" width="8" height="16" rx="1"/><path d="M12 9h3a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V9l-2-3"/>'],
 ev:['#15803d','<path d="M5 17V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v11"/><path d="M13 9l-3 5h3l-2 4M3 21h16"/>'],
 busstop:['#0284c7','<rect x="4" y="4" width="16" height="10" rx="2"/><path d="M4 9h16M8 18v2M16 18v2"/>'],
 stadium:['#b91c1c','<ellipse cx="12" cy="12" rx="9" ry="6"/><ellipse cx="12" cy="12" rx="4" ry="2.4"/>'],
 helipad:['#0f766e','<circle cx="12" cy="12" r="9"/><path d="M9.5 8v8M14.5 8v8M9.5 12h5"/>'],
 airport:['#1d4ed8','<path d="M12 2l1.8 7.2H21l.8 2-6.4 1.2V19l2 1.8V22l-4.2-1.2L9 22v-1.2L11 19v-6.6L4.6 11.2 5.4 9.2h7.2z"/>'],
 library:['#7c3aed','<path d="M3 21h18M5 21V6l7-3 7 3v15"/><path d="M9 10h6M9 14h6"/>'],
 museum:['#0e7490','<path d="M3 21h18M5 21V10l7-6 7 6v11"/><path d="M9 21v-6h6v6"/>'],
 post:['#c2410c','<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 8l9 6 9-6"/>'],
 bank:['#166534','<path d="M3 10l9-6 9 6"/><path d="M5 10v9M19 10v9M9 10v9M15 10v9M3 21h18"/>'],
 temple:['#c2410c','<path d="M12 2l4 4H8z"/><path d="M12 6v4M6 21V13l6-3 6 3v8"/><path d="M10 21v-4h4v4"/>'],
 mosque:['#0f766e','<path d="M4 21V11a8 8 0 0 1 16 0v10"/><path d="M4 21h16M12 3v2M9 21v-5a3 3 0 0 1 6 0v5"/>'],
 church:['#7c3aed','<path d="M12 2v6M9 5h6M6 21V11l6-4 6 4v10"/><path d="M10 21v-5h4v5"/>'],
 mall:['#b45309','<path d="M4 8h16l-1.5 12h-13z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'],
 cinema:['#1d4ed8','<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 8h2M11 8h2M15 8h2"/>'],
 water:['#0284c7','<path d="M12 3c3 4 6 6 6 9a6 6 0 0 1-12 0c0-3 3-5 6-9z"/>'],
 power:['#ca8a04','<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>'],
 waste:['#15803d','<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>'],
 playground:['#0f766e','<path d="M4 4v16M20 4v16M4 6h16"/><path d="M9 6v6M15 6v6"/>'],
 signal:['#b45309','<rect x="8" y="2" width="8" height="14" rx="3"/><path d="M12 16v5M9 21h6"/><circle cx="12" cy="6" r="1.4"/><circle cx="12" cy="11" r="1.4"/>'],
 rail:['#4a5568','<path d="M8 3L6 21M16 3l2 18"/><path d="M4 7h16M4 12h16M4 17h16"/>'],
 metroline:['#0f766e','<path d="M3 17h18"/><path d="M6 17V9h12v8"/><path d="M4 21V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12"/><path d="M9 3v4M15 3v4"/>'],
 trafficpost:['#0f766e','<rect x="4" y="8" width="9" height="12" rx="1"/><path d="M8.5 8V5h4M6 12h5M6 16h5"/><circle cx="18" cy="6" r="2"/>'],
 parliament:['#7c2d12','<path d="M3 21h18M4 21V11l8-5 8 5v10M8 21v-6M12 21v-6M16 21v-6"/><path d="M12 2v4"/>'],
 party:['#b45309','<rect x="4" y="9" width="16" height="12" rx="1"/><path d="M4 13h16M9 21v-5h6v5"/><path d="M12 9V4h6l-2 2 2 2h-6"/>'],
 bikeshowroom:['#0f766e','<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6 17l4-6h5l3 6M9 11h6"/>'],
 carshowroom:['#1d4ed8','<path d="M3 17h18M5 17V12l2-4h10l2 4v5"/><circle cx="7.5" cy="17" r="1.6"/><circle cx="16.5" cy="17" r="1.6"/>'],
 business:['#b45309','<path d="M4 9h16v11H4z"/><path d="M4 9l2-5h12l2 5M9 20v-6h6v6"/><path d="M3 9h18"/>'],
 cutter:['#78716c','<path d="M4 20l7-7M20 20l-7-7"/><circle cx="12" cy="9" r="4"/><path d="M12 5V2"/>'],
 railtunnel:['#4a5568','<path d="M4 21V11a8 8 0 0 1 16 0v10"/><path d="M8 21v-6a4 4 0 0 1 8 0v6"/><path d="M3 3l3 3M21 3l-3 3"/>'],
 metrotunnel:['#0f766e','<path d="M3 21V12a9 9 0 0 1 18 0v9"/><path d="M7 21v-8a5 5 0 0 1 10 0v8"/><path d="M10 21v-6h4v6"/>'],
 road2:['#0f766e','<path d="M2 9h20v6H2z"/><path d="M2 12h20M6 9v6M18 9v6"/>'],
 path:['#a16207','<path d="M4 20l4-16M16 20l4-16"/><path d="M6 14h12M7 8h11"/>'],
 block:['#b45309','<path d="M3 21V9l9-6 9 6v12H3z"/><path d="M9 21v-6h6v6"/><path d="M3 9h18"/>'],
 rotate:['#4338ca','<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>'],
 penthouse:['#0f766e','<path d="M3 21h18M5 21V12h14v9M8 12V8l4-4 4 4v4M10 21v-4h4v4"/>'],
 hotel:['#b45309','<path d="M3 20V8M3 20h18M21 20v-6a3 3 0 0 0-3-3H9v9"/><circle cx="6.5" cy="12.5" r="1.5"/>'],
 market:['#e02f6b','<path d="M3 9h18l-2-5H5L3 9zM5 9v11h14V9M9 20v-6h6v6"/>'],
 arcade:['#7c3aed','<path d="M3 21h18M4 21V11h16v10M8 21v-6h3v6M14 21v-6h3v6M2 11l2-5h16l2 5"/>']
};
const icon=k=>{const ic=IC[k]||IC.inspect;return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ic[1]}</svg>`};
const CATS=[['City','c'],['All',null],['Roads & River','r'],['Housing','h'],['Offices','o'],['Industry & Farm','i'],['Services','s'],['Transport','t'],['Civic & Leisure','l'],['Utilities','u'],['Parks','p']];
const TOOLS=[
 {id:'wall',n:'Boundary',cost:40,k:'c'},{id:'gate',n:'Entry Gate',cost:600,k:'c'},
 {id:'inspect',n:'Inspect',cost:0,k:'r',c:1},{id:'road',n:'Road (1 lane)',cost:50,k:'r'},{id:'path',n:'Footpath',cost:25,k:'r'},{id:'unroad',n:'Clear Roads (area)',cost:0,k:'r'},{id:'river',n:'River Canal',cost:120,k:'r'},{id:'clear',n:'Bulldoze',cost:0,k:'r',c:1},{id:'signal',n:'Traffic Signal',cost:180,k:'r'},{id:'cutter',n:'Rock Cutter',cost:250,k:'r'},{id:'rotate',n:'Rotate',cost:0,k:'r',c:1},
 {id:'house',n:'House',cost:800,k:'h'},{id:'block',n:'House Block',cost:450,k:'h'},{id:'villa',n:'Villa',cost:1800,k:'h'},{id:'apartment',n:'Apartment',cost:3200,k:'h'},
 {id:'office',n:'Office',cost:4500,k:'o'},{id:'tower',n:'Clock Tower',cost:6000,k:'o'},{id:'dome',n:'Dome Hall',cost:5000,k:'o'},
 {id:'factory',n:'Factory',cost:3500,k:'i'},{id:'godown',n:'Sand & Cement Godown',cost:4200,k:'i'},{id:'cement',n:'Cement Factory',cost:9500,k:'i'},{id:'tractorshow',n:'Tractor Showroom',cost:6800,k:'t'},{id:'turbine',n:'Wind Turbine',cost:2800,k:'i'},{id:'farm',n:'Farmland',cost:150,k:'i'},{id:'barn',n:'Red Barn',cost:900,k:'i'},{id:'silo',n:'Grain Silo',cost:700,k:'i'},
 {id:'hospital',n:'Hospital',cost:7000,k:'s'},{id:'fire',n:'Fire Station',cost:4500,k:'s'},{id:'school',n:'School',cost:3800,k:'s'},{id:'police',n:'Police Station',cost:6500,k:'s'},{id:'court',n:'Court House',cost:9000,k:'s'},{id:'busstand',n:'Bus Stand',cost:2600,k:'t'},{id:'busstop',n:'Bus Stop',cost:250,k:'t'},{id:'railway',n:'Railway Station',cost:12000,k:'t'},{id:'rail',n:'Railway Track',cost:90,k:'t'},
 {id:'metro',n:'Metro Station',cost:9000,k:'t'},{id:'metroline',n:'Metro Viaduct',cost:320,k:'t'},
 {id:'trafficpost',n:'Traffic Post',cost:400,k:'t'},{id:'addhouse',n:'Add Floor (on house)',cost:2600,k:'h'},{id:'railtunnel',n:'Railway Tunnel',cost:600,k:'t'},{id:'metrotunnel',n:'Metro Tunnel',cost:900,k:'t'},{id:'parking',n:'Parking Lot',cost:900,k:'t'},{id:'petrol',n:'Petrol Pump',cost:1400,k:'t'},{id:'ev',n:'EV Charging',cost:2200,k:'t'},{id:'stadium',n:'Stadium',cost:18000,k:'l'},{id:'helipad',n:'Helipad',cost:5200,k:'t'},{id:'event',n:'Grand Event Ground',cost:14000,k:'l'},{id:'airport',n:'Airport',cost:48000,k:'t'},{id:'mall',n:'Shopping Mall',cost:9500,k:'l'},{id:'cinema',n:'Cinema Hall',cost:6000,k:'l'},{id:'library',n:'Library',cost:3400,k:'l'},{id:'museum',n:'Museum',cost:6500,k:'l'},{id:'playground',n:'Playground',cost:700,k:'l'},{id:'post',n:'Post Office',cost:1800,k:'l'},{id:'bank',n:'Bank',cost:3000,k:'l'},{id:'temple',n:'Temple',cost:2400,k:'l'},{id:'mosque',n:'Mosque',cost:3200,k:'l'},{id:'church',n:'Church',cost:3200,k:'l'},{id:'parliament',n:'Government House',cost:25000,k:'l'},{id:'party',n:'Party Office',cost:4000,k:'l'},{id:'business',n:'Business House',cost:3500,k:'l'},{id:'bikeshowroom',n:'Bike Showroom',cost:4200,k:'l'},{id:'carshowroom',n:'Car Showroom',cost:7500,k:'l'},
 {id:'water',n:'Water Tower',cost:2800,k:'u'},{id:'power',n:'Power Substation',cost:4200,k:'u'},{id:'waste',n:'Waste Plant',cost:3600,k:'u'},
 {id:'penthouse',n:'Penthouse',cost:14000,k:'h'},{id:'hotel',n:'Grand Hotel',cost:11000,k:'o'},
 {id:'arcade',n:'Shopping Arcade',cost:8500,k:'o'},{id:'market',n:'Bazaar Market',cost:3000,k:'l'},
 {id:'tree',n:'Trees',cost:30,k:'p'},{id:'park',n:'Park',cost:400,k:'p'},{id:'plaza',n:'Fountain Plaza',cost:600,k:'p'}
];
const LABEL={house:'House',hblock:'Block house',villa:'Villa',apartment:'Apartment block',office:'Limestone office',tower:'Clock tower',dome:'Dome hall',factory:'Factory',godown:'Sand & Cement Godown',cement:'Cement Factory',tractorshow:'Tractor Showroom',turbine:'Wind turbine',barn:'Red barn',silo:'Grain silo',hospital:'Hospital',fire:'Fire station',school:'School',park:'Park',plaza:'Fountain plaza',wall:'Boundary wall',gate:'Entry gate',signal:'Traffic signal',police:'Police station',court:'Court house',busstand:'Bus stand',busstop:'Bus stop',railway:'Railway station',rail:'Railway track',metro:'Metro station',metroline:'Metro viaduct',trafficpost:'Traffic post',penthouse:'Penthouse',hotel:'Grand hotel',market:'Bazaar market',arcade:'Shopping arcade',railtunnel:'Railway tunnel',metrotunnel:'Metro tunnel',
 parliament:'Government house',party:'Party office',business:'Business house',bikeshowroom:'Bike showroom',carshowroom:'Car showroom',cutter:'Rock cutter',hill:'Rocky hill',parking:'Parking lot',petrol:'Petrol pump',ev:'EV charging hub',stadium:'Stadium',helipad:'Helipad',airport:'Airport terminal',mall:'Shopping mall',cinema:'Cinema hall',library:'Library',museum:'Museum',playground:'Playground',post:'Post office',bank:'Bank',temple:'Temple',mosque:'Mosque',church:'Church',water:'Water tower',power:'Power substation',waste:'Waste plant'};
const POP={house:4,villa:7,apartment:20,penthouse:14};
const THEMES={
 temperate:{wall:[0xf0e2c3,0xe8d3a8,0xd9b98a,0xf3ead7,0xe6c4a0,0xcfd8c0,0xc9d6e0,0xf2cfa0],roof:[0xc4572f,0xb84a2a,0xa8452b,0xcf6a3a,0x8f3d2b],flat:false,grass:0x7f9f55,conf:.25,tree:[0x7fae45,0x8fc24f,0x6c9e3b,0x9cc858,0x5f9440,0xb8d060,0xe0a050,0xe88f8f],con:[0x3f7a4a,0x4a8a52,0x356b43]},
 arid:{wall:[0xe8c99b,0xdcb98a,0xf0d9b0,0xd9a77a,0xefe0c0],roof:[0xc4572f],flat:true,grass:0xb0a465,conf:.1,tree:[0x9db04c,0x80a042,0xaab858,0xc0b25a],con:[0x5a8040,0x6a9048]},
 lush:{wall:[0xf4efe0,0xf2d6a8,0xe8b8a0,0xcfe0c8,0xf0e2c3,0xe3c98e],roof:[0xb84a2a,0x9c3f2a,0xc4572f,0x5f7f5a],flat:false,grass:0x5f9444,conf:.12,tree:[0x4f9a3a,0x62b045,0x78c452,0x58a03e,0xe88f8f,0xe0a050],con:[0x3a7a45,0x428850]},
 cold:{wall:[0xd8d2c4,0xc9c2b2,0xe3dccb,0xb8c0c4,0xe0cfae],roof:[0x59606b,0x6a5a52,0x7a4a40],flat:false,grass:0x8aa27a,conf:.55,tree:[0x8fb06a,0x9fc074,0xc09a58,0x7fa060],con:[0x3f7058,0x4d8068]}
};
// 35 cities in a 7 x 5 grid. name, country, theme, size, river(0 none,1..4 rivers,5 canals), seed
const CITIES=[
['New Delhi','India','arid',11,2,101],['Mumbai','India','lush',12,3,102],['Bhubaneswar','India','lush',9,1,103],
['Kolkata','India','lush',11,2,104],['Chennai','India','lush',10,3,105],['Bengaluru','India','temperate',10,4,106],
['Hyderabad','India','arid',10,4,107],['Jaipur','India','arid',9,0,108],['Varanasi','India','arid',8,1,109],
['Puri','India','lush',7,3,110],['Kochi','India','lush',9,5,112],['London','UK','temperate',12,1,113],
['Paris','France','temperate',12,1,114],['Rome','Italy','temperate',11,2,115],['Berlin','Germany','temperate',11,1,116],
['Amsterdam','Netherlands','temperate',10,5,117],['Prague','Czechia','temperate',9,2,118],['Vienna','Austria','temperate',10,3,119],
['Madrid','Spain','arid',10,4,120],['Venice','Italy','temperate',8,5,122],['Istanbul','Turkey','temperate',12,3,125],
['Edinburgh','UK','cold',9,4,124],['Cairo','Egypt','arid',11,2,126],['Dubai','UAE','arid',11,0,127]
];
const NAMES=['Arjun','Priya','Lipsa','Subhra','Biswajit','Smruti','Pradeep','Meera','Ravi','Sneha','Kiran','Anita','Dev','Rohit','Sana','Jagan'];
const CARCOL=[0xd9534f,0x3b82c4,0xf2c14e,0xf5f5f0,0x2f3e46,0x5aa469,0xe07a3f,0xb0b4ba];
const PEDCOL=[0xd9534f,0x3b82c4,0xf2c14e,0xf5f5f0,0x5aa469,0xe07a3f,0x8a5fb0,0x2f3e46,0xc0507a,0x3a9a9a];
const SKIN=[0xf1c9a5,0xe0ac82,0xc68863,0xa56a45,0x7a4a2d,0x5a3822];
const HAIRC=[0x1a1410,0x2b1d14,0x4a3020,0x8a5a2a,0x181818,0xb8a070];
const PANTS=[0x2b3a55,0x3a3a3f,0x5a4a3a,0x1f2a44,0x6a6a70,0x40503a];
// every city starts with just these 13 buildings; the player builds the rest
const STARTER=['house','house','house','apartment','apartment','villa','house','office','school','hospital','fire','plaza','tower'];

// ===== CITIES / WORLD (pure, deterministic) =====
const CI=[];
const cityIdx=(rx,rz)=>{if(rx<-3||rx>3||rz<-2||rz>2)return -1;const i=(rz+2)*7+(rx+3);return i<CITIES.length?i:-1};
function cityInfo(i){
 if(CI[i])return CI[i];const d=CITIES[i],rx=(i%7)-3,rz=Math.floor(i/7)-2;
 return CI[i]={i,name:d[0],country:d[1],theme:d[2],R:Math.round(d[3]*1.6),river:d[4],seed:d[5],rx,rz,mx:rx*REG+REG/2,mz:rz*REG+REG/2,S:h2(d[5],1,2)<.3?5:4,dens:.62+.25*h2(d[5],3,4),ia:h2(d[5],5,6)*6.28};
}
const cityOfTile=(gx,gz)=>{const ci=cityIdx(Math.floor(gx/REG),Math.floor(gz/REG));return ci>=0?cityInfo(ci):null};
const themeName=(gx,gz)=>{if(window.__STYLE_ID&&THEMES[window.__STYLE_ID])return window.__STYLE_ID;const c=cityOfTile(gx,gz);return c?c.theme:'temperate'};
function riverAtG(gx,gz,city){
 if(city){
  const ox=gx-city.mx,oz=gz-city.mz;
  if(city.river===0&&Math.abs(ox)<=city.R+5&&Math.abs(oz)<=city.R+5)return false;
  if(city.river===5&&Math.abs(ox)<=city.R&&Math.abs(oz)<=city.R&&(mod(oz,7)===3||mod(ox,7)===5))return true;
  if(city.river===4){const lx=city.mx+(h2(city.seed,7,8)<.5?-1:1)*(city.R+8),lz=city.mz+Math.round((h2(city.seed,9,1)-.5)*10);
   if(Math.hypot(gx-lx,gz-lz)+(vn(gx*.4,gz*.4,9)-.5)*3<6.5)return true}
 }
 const n=vn(gx*.016+3.7,gz*.016+9.1,WS),w=.012+.016*vn(gx*.05+1.3,gz*.05+4.4,WS+5);
 if(Math.abs(n-.5)<w)return true;
 return vn(gx*.03+8.1,gz*.03+2.2,WS+9)>.86;
}
function roadLineG(gx,gz){
 const rx=Math.floor(gx/REG),rz=Math.floor(gz/REG);
 if(rx<-4||rx>4||rz<-3||rz>3)return false;
 const mx=rx*REG+REG/2,mz=rz*REG+REG/2;
 if(gx===mx||gz===mz)return true;
 const ci=cityIdx(rx,rz);if(ci<0)return false;const c=cityInfo(ci);
 // only a small starter street grid around the centre; the player extends it
 const K=c.S*2;
 if(Math.abs(gx-mx)<=K&&Math.abs(gz-mz)<=K)return mod(gx-mx,c.S)===0||mod(gz-mz,c.S)===0;
 return false;
}
// rotation that turns a building's front towards a road it actually touches (null if none)
// NOTE: must never call tPeek here - tPeek builds a cell, and baseCell calls faceRotG.
function peekT(gx,gz){
 const c=loadedCell(gx,gz);
 if(c)return c.t;
 const e=edits.get(ekey(gx,gz));
 if(e)return e.t;
 return roadLineG(gx,gz)?1:0;
}
function roadTouchRot(gx,gz){
 const rd=(x,z)=>{const t=peekT(x,z);return t===1||t===5};
 if(rd(gx,gz+1))return 0;
 if(rd(gx,gz-1))return Math.PI;
 if(rd(gx+1,gz))return Math.PI/2;
 if(rd(gx-1,gz))return -Math.PI/2;
 return null;
}
function faceRotG(gx,gz){
 const r=roadTouchRot(gx,gz);
 if(r!==null)return r;
 // nothing touching: face the closest road within 3 tiles
 const rd=(x,z)=>{const t=peekT(x,z);return t===1||t===5};
 for(let rad=2;rad<=3;rad++){
  let best=null,bd=1e9;
  for(let a=-rad;a<=rad;a++)for(let b=-rad;b<=rad;b++){
   if(Math.max(Math.abs(a),Math.abs(b))!==rad)continue;
   if(!rd(gx+a,gz+b))continue;
   const d=a*a+b*b;if(d<bd){bd=d;best=[a,b]}
  }
  if(best){
   const a=best[0],b=best[1];
   if(Math.abs(a)>=Math.abs(b))return a>0?Math.PI/2:-Math.PI/2;
   return b>0?0:Math.PI;
  }
 }
 // inside a city: face the centre, so nothing looks randomly turned
 const c=cityOfTile(gx,gz);
 if(c){
  const dx=c.mx-gx,dz=c.mz-gz;
  if(dx===0&&dz===0)return 0;
  if(Math.abs(dx)>=Math.abs(dz))return dx>0?Math.PI/2:-Math.PI/2;
  return dz>0?0:Math.PI;
 }
 return Math.floor(h2(gx,gz,55)*4)*Math.PI/2;
}
const FRONT={house:1,villa:1,apartment:1,office:1,tower:1,dome:1,factory:1,hospital:1,fire:1,school:1,
 police:1,court:1,bank:1,post:1,library:1,museum:1,mall:1,cinema:1,temple:1,mosque:1,church:1,
 busstand:1,railway:1,metro:1,petrol:1,ev:1,stadium:1,barn:1,playground:1,parking:1,water:1,power:1,waste:1,penthouse:1,hotel:1,market:1,arcade:1};
// the 13 starter buildings of a city (deterministic)
const STK=new Map();
function starterOf(city){
 if(STK.has(city.i))return STK.get(city.i);
 const m=new Map(),K=Math.min(city.R,city.S*3),cand=[];
 for(let ox=-K;ox<=K;ox++)for(let oz=-K;oz<=K;oz++){
  const gx=city.mx+ox,gz=city.mz+oz;
  if(roadLineG(gx,gz)||riverAtG(gx,gz,city))continue;
  // only frontage: a plot has to touch a road
  const front=roadLineG(gx+1,gz)||roadLineG(gx-1,gz)||roadLineG(gx,gz+1)||roadLineG(gx,gz-1);
  if(!front)continue;
  cand.push([h2(gx,gz,city.seed),gx,gz,Math.max(Math.abs(ox),Math.abs(oz))]);
 }
 cand.sort((a,b)=>a[0]-b[0]);
 // the civic core of the town
 for(let i=0;i<STARTER.length&&i<cand.length;i++)m.set(ekey(cand[i][1],cand[i][2]),STARTER[i]);
 // every city keeps one helipad in its civic core
 if(cand.length>STARTER.length+3){const hq=cand[STARTER.length+2];m.set(ekey(hq[1],hq[2]),'helipad')}
 // then the blocks fill in: dense near the centre, thinning towards the edge
 let placed=0;
 for(let i=STARTER.length;i<cand.length&&placed<78;i++){
  const q=cand[i],gx=q[1],gz=q[2],d=q[3];
  const dens=clamp(1.02-d/(K+2),.10,.92);
  if(h2(gx,gz,city.seed+7)>dens)continue;
  const pick=h2(gx,gz,city.seed+13);
  let k;
  if(pick<.42)k='house';
  else if(pick<.56)k='villa';
  else if(pick<.70)k='apartment';
  else if(pick<.77)k='office';
  else if(pick<.81)k='business';
  else if(pick<.85)k='park';
  else if(pick<.88)k='playground';
  else if(pick<.90)k='parking';
  else if(pick<.92)k='temple';
  else if(pick<.94)k='school';
  else if(pick<.96)k='mall';
  else if(pick<.98)k='bank';
  else k='plaza';
  if(m.has(ekey(gx,gz)))continue;
  m.set(ekey(gx,gz),k);placed++;
 }
 STK.set(city.i,m);return m;
}
function mkB(kind,gx,gz,rot,text){return{kind,rot,seed:(h2(gx,gz,77)*4294967295)>>>0,text:text||'',pop:POP[kind]||0,wall:0xe8d9b5,mb:null,pending:false,skip:false,x:(gx+.5)*T,z:(gz+.5)*T}}
function addTreeC(c,rn,th){
 const u=rn(),k=u<th.conf?1:(u<th.conf+.12?2:0);
 c.trees.push({x:(c.gx+.5)*T+(rn()-.5)*2.5,z:(c.gz+.5)*T+(rn()-.5)*2.5,s:.65+rn()*.5,k,r:rn()*6.28,c:k===1?rp(rn,th.con):rp(rn,th.tree)});
}
function baseCell(gx,gz,withTrees){
 const c={gx,gz,t:0,crop:0,b:null,trees:[]};
 const city=cityOfTile(gx,gz),water=riverAtG(gx,gz,city),road=roadLineG(gx,gz);
 if(road)c.t=water?5:1;else if(water)c.t=2;
 // rocky hills away from the cities (they block building until cut)
 if(c.t===0&&!road&&!water){
  const inCity=city&&Math.max(Math.abs(gx-city.mx),Math.abs(gz-city.mz))<=city.R+6;
  if(!inCity&&vn(gx*.055,gz*.055,WS+11)>.70)c.t=9;
 }
 let ox=0,oz=0,D=9999,inside=false;
 if(city){ox=gx-city.mx;oz=gz-city.mz;D=Math.max(Math.abs(ox),Math.abs(oz));inside=D<=city.R}
 // city boundary: wall + gate
 if(city&&D===city.R+1&&!water){
  if(road&&c.t===1&&(ox===0||oz===0))c.b=mkB('gate',gx,gz,Math.abs(ox)===D?0:Math.PI/2,city.name);
  else if(!road){
   c.b=mkB('wall',gx,gz,0,'');
  }
 }
 if(c.t===0&&!c.b){
  if(inside){
   const sk=starterOf(city).get(ekey(gx,gz));
   if(sk==='plaza'){c.t=6;c.b=mkB('plaza',gx,gz,0,'')}
   else if(sk)c.b=mkB(sk,gx,gz,faceRotG(gx,gz),'');
  }else{
   const px=Math.floor(gx/5),pz=Math.floor(gz/4);let done=false;
   if(h2(px,pz,21)<.2&&!(city&&D<=city.R+4)){
    const pcx=px*5+2,pcz=pz*4+2,pci=cityIdx(Math.floor(pcx/REG),Math.floor(pcz/REG));let ok=true;
    if(pci>=0){const pc=cityInfo(pci);if(Math.abs(pcx-pc.mx)<=pc.R+5&&Math.abs(pcz-pc.mz)<=pc.R+5)ok=false}
    if(ok){const lx=gx-px*5,lz=gz-pz*4;
     if(lx<4){c.t=3;c.crop=Math.floor(h2(px,pz,22)*8);done=true}
     else if(lz===0){c.b=mkB('barn',gx,gz,faceRotG(gx,gz),'');done=true}
     else if(lz===1){c.b=mkB('silo',gx,gz,0,'');done=true}}
   }
   if(!done&&!(city&&D<=city.R+4)&&h2(gx,gz,31)<.003)c.b=mkB('turbine',gx,gz,0,'');
  }
 }
 if(withTrees){
  const th=THEMES[themeName(gx,gz)],rn=rng32((h2(gx,gz,41)*4294967295)>>>0);
  if(c.t===0&&!c.b){
   const n=vn(gx*.12,gz*.12,WS+3);let p=n>.62?.9:n>.52?.35:.05;
   if(inside)p*=.3;
   if(p<.3&&(riverAtG(gx+1,gz,city)||riverAtG(gx-1,gz,city)||riverAtG(gx,gz+1,city)||riverAtG(gx,gz-1,city)))p=.3;
   if(rn()<p){const k=n>.62?3:1+((rn()*2)|0);for(let q=0;q<k;q++)addTreeC(c,rn,th)}
  }
 }
 return c;
}

// ===== EDITS + CHUNK STORE =====
const chunks=new Map(),edits=new Map();let chunkArr=[],instDirty=true;
const chunkAtT=(gx,gz)=>chunks.get(ckey(Math.floor(gx/CH),Math.floor(gz/CH)));
const loadedCell=(gx,gz)=>{const ch=chunkAtT(gx,gz);return ch?ch.cells[(gz-ch.cz*CH)*CH+(gx-ch.cx*CH)]:null};
function applyEdit(c,e){
 c.t=e.t;c.crop=e.crop;c.b=e.kind?mkB(e.kind,c.gx,c.gz,e.rot,e.text):null;
 if(c.b&&e.grp!=null)c.b.grp=e.grp;
 if(c.b&&e.style)c.b.style=e.style;
 if(c.b&&e.stk>0)c.b.stack=Array.from({length:e.stk},()=>'house');
 if(c.b&&c.b.kind==='board')c.b=null;   // name boards are gone from the game
 if(c.b&&FRONT[c.b.kind]){const r=roadTouchRot(c.gx,c.gz);if(r!==null&&r!==c.b.rot)c.b.rot=r}c.trees=(e.trees||[]).map(a=>({x:a[0],z:a[1],s:a[2],k:a[3],r:a[4],c:a[5]}));return c}
function peekCell(gx,gz){const c=loadedCell(gx,gz);if(c)return c;const e=edits.get(ekey(gx,gz)),b=baseCell(gx,gz,false);return e?applyEdit(b,e):b}
function tPeek(gx,gz){const c=loadedCell(gx,gz);if(c)return c.t;const e=edits.get(ekey(gx,gz));return e?e.t:baseCell(gx,gz,false).t}
const isRoadT=t=>t===1||t===5,isWaterT=t=>t===2||t===5;
function bridgeInfo(gx,gz){
 const rd=(x,z)=>isRoadT(tPeek(x,z)),wt=(x,z)=>isWaterT(tPeek(x,z));
 const W=rd(gx-1,gz)||rd(gx+1,gz),V=rd(gx,gz-1)||rd(gx,gz+1);
 let ax='x';if(V&&!W)ax='z';else if(V&&W)ax=(wt(gx-1,gz)&&wt(gx+1,gz))?'z':'x';
 const nn=ax==='x'?tPeek(gx-1,gz):tPeek(gx,gz-1),np=ax==='x'?tPeek(gx+1,gz):tPeek(gx,gz+1);
 const junction=(rd(gx,gz-1)||rd(gx,gz+1))&&(rd(gx-1,gz)||rd(gx+1,gz));
 return{axis:ax,rL:nn!==5,rR:np!==5,junction};
}
function groundY(x,z){
 const gx=Math.floor(x/T),gz=Math.floor(z/T);if(tPeek(gx,gz)!==5)return 0;
 const bi=bridgeInfo(gx,gz),u=bi.axis==='x'?x-(gx+.5)*T:z-(gz+.5)*T;
 if(u<-.75)return bi.rL?.6*(1.5+u)/.75:.6;if(u>.75)return bi.rR?.6*(1.5-u)/.75:.6;return .6;
}
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
var RW=new Map();   // wide road tiles
var RL=new Map();   // lane count / one-way per road tile

// ===== THREE SETUP =====
// Graphics tiers.  MID is the default: every tree, building and shadow stays,
// the GPU just works on a smaller buffer so phones keep their WebGL context.
const QTIER={
 high:{ql:1,   pr:1.5, shadow:2048, shadows:true,  label:'HIGH'},
 mid: {ql:.85, pr:1.25,shadow:1024, shadows:true,  label:'MID'},
 low: {ql:.7,  pr:1,   shadow:512,  shadows:false, label:'LOW'}
};
let QLEVEL='mid';
let QL=QTIER[QLEVEL].ql;
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,QTIER[QLEVEL].pr));
renderer.setSize(innerWidth,innerHeight);
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=0.84;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
$('canvas-container').appendChild(renderer.domElement);
const cv=renderer.domElement;

// ---- resilience: never leave the player on a black or frozen screen ----
let lastFrameAt=performance.now(),lastSoftReload=-1e9,frameErrs=0;
// A lost WebGL context is what turns the whole screen black on phones.  Show
// what is happening, save, step one graphics tier down and reload once.
function gpuOverlay(msg,btn){
 let el=document.getElementById('gpu-overlay');
 if(!el){
  el=document.createElement('div');el.id='gpu-overlay';
  el.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;gap:14px;'+
   'align-items:center;justify-content:center;text-align:center;padding:26px;background:#f6f7f9;'+
   'color:#111827;font:600 13px/1.6 system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
  document.body.appendChild(el);
 }
 el.innerHTML='<div style="font-size:15px;font-weight:800">'+(msg||'Restoring your city…')+'</div>'+
  (btn?'<button id="gpu-reload" type="button" style="padding:10px 20px;border-radius:11px;'+
   'border:1px solid rgba(255,255,255,.22);background:#0f766e;color:#fff;font:800 13px system-ui,sans-serif">'+
   'Reload</button>':'');
 const b=document.getElementById('gpu-reload');
 if(b)b.onclick=function(){try{location.reload()}catch(e){}};
 return el;
}
function qTierNow(){try{return localStorage.getItem('owncity_quality')||'mid'}catch(e){return 'mid'}}
function qTierStep(t){const o=['high','mid','low'],i=o.indexOf(t);return i<0||i>=o.length-1?'low':o[i+1]}
function softReload(why){
 const now=performance.now();
 if(now-lastSoftReload<20000)return;       // never loop
 lastSoftReload=now;
 try{saveNow()}catch(e){}
 let n=0;try{n=Number(sessionStorage.getItem('owncity_reloads')||0)||0}catch(e){}
 if(n>=3&&qTierNow()==='low'){             // already at the safest tier: stop reloading
  gpuOverlay('This device stopped the 3D view. Tap reload to try again.',true);
  return;
 }
 try{sessionStorage.setItem('owncity_reloads',String(n+1))}catch(e){}
 if(n>0){try{localStorage.setItem('owncity_quality',qTierStep(qTierNow()))}catch(e){}}
 gpuOverlay(n>0?'Lowering graphics and restoring your city…':'Restoring your city…');
 setTimeout(function(){try{location.reload()}catch(e){}},500);
}
cv.addEventListener('webglcontextlost',function(e){e.preventDefault();softReload('gpu lost')},false);
cv.addEventListener('webglcontextrestored',function(){softReload('gpu back')},false);
function healthCheck(){
 if(document.visibilityState!=='visible')return;
 let lost=false;
 try{const gl=renderer.getContext();lost=!!(gl&&gl.isContextLost&&gl.isContextLost())}catch(e){}
 const stalled=performance.now()-lastFrameAt>14000;
 if(lost||stalled)softReload(lost?'gpu':'frozen');
}
setInterval(healthCheck,45000);            // health sweep
let hiddenAt=0;
document.addEventListener('visibilitychange',function(){
 if(document.visibilityState==='hidden'){
  hiddenAt=performance.now();
  try{saveNow()}catch(e){}
 }else{
  lastFrameAt=performance.now();           // the loop restarts with the tab
  const away=hiddenAt?performance.now()-hiddenAt:0;
  hiddenAt=0;
  if(away>15000)softReload('back from background');   // long stay in background: refresh
  else setTimeout(healthCheck,1500);
 }
});
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9dbcd6);scene.fog=new THREE.Fog(0x9dbcd6,100,320);
const cam=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.5,2000);
const hemi=new THREE.HemisphereLight(0xb4d2ea,0x47552a,.48);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d8,1.5);sun.castShadow=true;sun.shadow.mapSize.set(QTIER[QLEVEL].shadow,QTIER[QLEVEL].shadow);
{const s=sun.shadow.camera;s.left=-125;s.right=125;s.top=125;s.bottom=-125;s.near=10;s.far=620}
sun.shadow.bias=-.0005;sun.shadow.normalBias=.06;sun.shadow.radius=2.2;scene.add(sun);scene.add(sun.target);
const moon=new THREE.DirectionalLight(0x8fa8ff,0);moon.position.set(-60,120,40);scene.add(moon);

// ---- sky dome: three-band gradient with a sun glow, driven by the clock ----
const skyU={
 uTop:{value:new THREE.Color(0x1d4f8f)},uMid:{value:new THREE.Color(0x7fb3dd)},
 uBot:{value:new THREE.Color(0xd7e7f1)},uSunDir:{value:new THREE.Vector3(0,1,0)},
 uSunCol:{value:new THREE.Color(0xfff0d0)}
};
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(1400,32,20),new THREE.ShaderMaterial({
 uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:[
  'uniform vec3 uTop,uMid,uBot,uSunCol,uSunDir;varying vec3 vDir;',
  'void main(){',
  ' float h=clamp(vDir.y*1.18+0.05,0.0,1.0);',
  ' vec3 c=mix(uBot,uMid,smoothstep(0.0,0.26,h));',
  ' c=mix(c,uTop,smoothstep(0.20,0.88,h));',
  ' float s=max(dot(normalize(vDir),normalize(uSunDir)),0.0);',
  ' c+=uSunCol*pow(s,30.0)*0.60;',
  ' c+=uSunCol*pow(s,4.0)*0.05;',
  ' gl_FragColor=vec4(c,1.0);',
  '}'
 ].join('\n')
}));
skyDome.frustumCulled=false;skyDome.renderOrder=-1;scene.add(skyDome);
const matBody=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
const matGlass=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.1,emissive:lin(0xffc760),emissiveIntensity:0});
const matLine=new THREE.LineBasicMaterial({color:lin(0x1c1814)});
const matRed=new THREE.MeshStandardMaterial({color:lin(0xff2a2a),emissive:lin(0xff1010),emissiveIntensity:1});
const matBlue=new THREE.MeshStandardMaterial({color:lin(0x2a5aff),emissive:lin(0x1040ff),emissiveIntensity:1});
const swayU={value:0},waterU={uTime:{value:0},uDay:{value:1}};

// climate tint map (one texel per region)
const climTex=(()=>{
 const d=new Uint8Array(9*8*4);
 for(let j=0;j<8;j++)for(let i=0;i<9;i++){const ci=cityIdx(i-4,j-4),th=ci>=0?cityInfo(ci).theme:'temperate',col=lin(THEMES[th].grass);d[(j*9+i)*4]=col.r*255;d[(j*9+i)*4+1]=col.g*255;d[(j*9+i)*4+2]=col.b*255;d[(j*9+i)*4+3]=255}
 const t=new THREE.DataTexture(d,9,8,THREE.RGBAFormat);t.magFilter=t.minFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;return t;
})();
// endless procedural meadow — three texture octaves, dry patches, field mosaic
const matGrass=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.97,metalness:0});
matGrass.onBeforeCompile=sh=>{
 sh.uniforms.uClim={value:climTex};
 sh.uniforms.uDetail={value:FLORA.groundTex};
 sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
 sh.fragmentShader='uniform sampler2D uClim;uniform sampler2D uDetail;varying vec3 vWp;\n'+
  'float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+
  'float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1.,0.)),f.x),mix(hh(i+vec2(0.,1.)),hh(i+vec2(1.,1.)),f.x),f.y);}\n'+
  sh.fragmentShader.replace('#include <color_fragment>',
   '#include <color_fragment>\n'+
   'vec2 gp=vWp.xz;\n'+
   'vec3 dA=texture2D(uDetail,gp*0.035).rgb;\n'+
   'vec3 dB=texture2D(uDetail,gp*0.11).rgb;\n'+
   'vec3 dC=texture2D(uDetail,gp*0.62).rgb;\n'+
   'vec3 tint=texture2D(uClim,vec2((gp.x/216.+4.)/9.,(gp.y/216.+4.)/8.)).rgb;\n'+
   'vec3 base=mix(vec3(.024,.046,.012),tint*.54,.60);\n'+
   'float plot=smoothstep(.50,.64,nz(floor(gp/26.)*3.7+7.3));\n'+
   'base=mix(base,base*vec3(1.22,1.09,.62),plot*.50);\n'+
   'vec3 col=base*(.20+1.10*dB.g)*(.62+.52*dC.g);\n'+
   'col*=.68+.44*dA.g;\n'+
   'float dry=smoothstep(.60,.88,nz(gp*.018+13.1));\n'+
   'col=mix(col,vec3(.145,.125,.052)*(.72+.55*dC.g),dry*.38);\n'+
   'col*=.92+.16*nz(gp*2.6);\n'+
   'diffuseColor.rgb=col;');
};
matGrass.customProgramCacheKey=()=>'grass';
const grass=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800).rotateX(-Math.PI/2),matGrass);grass.receiveShadow=true;scene.add(grass);

// ground tile atlas (roads, water, farms, parks) — 128 px per tile
const atl=document.createElement('canvas');atl.width=atl.height=AN*AP;const ax=atl.getContext('2d');

// ---- ROADS -------------------------------------------------------------
// A tile is 3 world units. Sidewalk band, kerb, carriageway, then the
// markings: centre dashes, edge lines, lane arrows, crossings at junctions.
function aRoad(x,y,m){
 const S=AP,K=S/64;
 const SW=Math.round(S*.085),LW=Math.max(2,Math.round(2.6*K));
 const W=m&1,E=m&2,N=m&4,So=m&8,cnt=(W?1:0)+(E?1:0)+(N?1:0)+(So?1:0);
 const r=rng32(m*131+7);

 // ---------- sidewalk paving over the whole cell ----------
 ax.fillStyle='#c6c1b4';ax.fillRect(x,y,S,S);
 const slab=Math.round(15*K);
 ax.fillStyle='rgba(60,56,48,.10)';
 for(let i=0;i<S;i+=slab){ax.fillRect(x+i,y,1,S);ax.fillRect(x,y+i,S,1)}
 ax.fillStyle='rgba(255,255,255,.07)';
 for(let i=0;i<S;i+=slab){ax.fillRect(x+i+1,y,1,S);ax.fillRect(x,y+i+1,S,1)}
 for(let i=0;i<220;i++){
  const v=(182+r()*40)|0;
  ax.fillStyle='rgba('+v+','+(v-4)+','+(v-14)+','+(.04+r()*.09).toFixed(2)+')';
  ax.fillRect(x+r()*S,y+r()*S,2*K,2*K);
 }

 // ---------- carriageway ----------
 const cx0=W?0:SW, cx1=E?S:S-SW, cy0=N?0:SW, cy1=So?S:S-SW;
 const cw=cx1-cx0, chh=cy1-cy0;
 ax.fillStyle='#34373d';ax.fillRect(x+cx0,y+cy0,cw,chh);
 // grain stays strictly neutral: one luminance per speck, so the
 // surface never picks up coloured confetti when seen up close
 for(let i=0;i<520;i++){
  const v=(40+r()*44)|0;
  ax.fillStyle='rgba('+v+','+v+','+((v*1.05)|0)+','+(.06+r()*.15).toFixed(2)+')';
  ax.fillRect(x+cx0+r()*cw,y+cy0+r()*chh,2.4*K,2.4*K);
 }
 for(let i=0;i<90;i++){
  const v=(62+r()*30)|0;
  ax.fillStyle='rgba('+v+','+v+','+((v*1.04)|0)+','+(.05+r()*.09).toFixed(2)+')';
  const w=(5+r()*11)*K,h=(3+r()*7)*K;
  ax.fillRect(x+cx0+r()*Math.max(1,cw-w),y+cy0+r()*Math.max(1,chh-h),w,h);
 }
 // repair patches and tar seams
 for(let i=0;i<3;i++){
  const pw=(12+r()*26)*K,ph=(7+r()*15)*K;
  ax.fillStyle='rgba(26,27,31,.32)';
  ax.fillRect(x+cx0+r()*Math.max(1,cw-pw),y+cy0+r()*Math.max(1,chh-ph),pw,ph);
 }
 ax.strokeStyle='rgba(22,23,26,.28)';ax.lineWidth=1.5*K;
 for(let i=0;i<2;i++){
  ax.beginPath();
  const sx=x+cx0+r()*cw, sy=y+cy0+r()*chh;
  ax.moveTo(sx,sy);ax.lineTo(sx+(r()-.5)*40*K,sy+(r()-.5)*40*K);ax.stroke();
 }

 // ---------- kerb along every side that is not a road ----------
 const kerb=(a,b2,w,h)=>{ax.fillStyle='#9a9488';ax.fillRect(x+a,y+b2,w,h)};
 const kerbTop=(a,b2,w,h)=>{ax.fillStyle='#d2ccbd';ax.fillRect(x+a,y+b2,w,h)};
 if(!W){kerb(cx0-Math.round(3*K),cy0,Math.round(3*K),chh);kerbTop(cx0-Math.round(3*K),cy0,Math.round(1.2*K),chh)}
 if(!E){kerb(cx1,cy0,Math.round(3*K),chh);kerbTop(cx1+Math.round(1.8*K),cy0,Math.round(1.2*K),chh)}
 if(!N){kerb(cx0,cy0-Math.round(3*K),cw,Math.round(3*K));kerbTop(cx0,cy0-Math.round(3*K),cw,Math.round(1.2*K))}
 if(!So){kerb(cx0,cy1,cw,Math.round(3*K));kerbTop(cx0,cy1+Math.round(1.8*K),cw,Math.round(1.2*K))}

 // ---------- markings ----------
 const white='#eceae1',yellow='#e6c45a';
 const mx=(cx0+cx1)/2, my=(cy0+cy1)/2;
 const edgeIn=Math.round(7*K);          // white edge line inset from the kerb
 const dashOn=Math.round(12*K),dashOff=Math.round(22*K);

 if(W&&E&&!N&&!So){                      // straight, east-west
  // tyre polish in each lane
  ax.fillStyle='rgba(20,21,24,.13)';
  ax.fillRect(x+cx0,y+my-Math.round(16*K),cw,Math.round(7*K));
  ax.fillRect(x+cx0,y+my+Math.round(9*K),cw,Math.round(7*K));
  // centre dashes
  ax.fillStyle=white;
  for(let i=Math.round(4*K);i<S;i+=dashOn+dashOff)ax.fillRect(x+i,y+my-LW/2,dashOn,LW);
  // edge lines
  ax.fillStyle='rgba(232,230,220,.80)';
  ax.fillRect(x+cx0+edgeIn,y+cy0+edgeIn,cw-edgeIn*2,Math.max(2,LW*0.8));
  ax.fillRect(x+cx0+edgeIn,y+cy1-edgeIn-LW,cw-edgeIn*2,Math.max(2,LW*0.8));

 }else if(N&&So&&!W&&!E){                // straight, north-south
  ax.fillStyle='rgba(20,21,24,.13)';
  ax.fillRect(x+mx-Math.round(16*K),y+cy0,Math.round(7*K),chh);
  ax.fillRect(x+mx+Math.round(9*K),y+cy0,Math.round(7*K),chh);
  ax.fillStyle=white;
  for(let i=Math.round(4*K);i<S;i+=dashOn+dashOff)ax.fillRect(x+mx-LW/2,y+i,LW,dashOn);
  ax.fillStyle='rgba(232,230,220,.80)';
  ax.fillRect(x+cx0+edgeIn,y+cy0+edgeIn,Math.max(2,LW*0.8),chh-edgeIn*2);
  ax.fillRect(x+cx1-edgeIn-LW,y+cy0+edgeIn,Math.max(2,LW*0.8),chh-edgeIn*2);
 }else if(cnt>=3){
  // ---------- junction: crossings on every approach, no centre line ----------
  const barW=Math.round(4.5*K),barGap=Math.round(5.5*K),barLen=Math.round(13*K);
  // crossings only on one axis of the junction, so the box stays plain
  const ewCross=(W||E), nsCross=!ewCross&&(N||So);
  ax.fillStyle='rgba(238,236,227,.88)';
  if(ewCross){
   if(W)for(let yy=cy0+Math.round(5*K);yy<cy1-Math.round(5*K);yy+=barW+barGap)ax.fillRect(x+Math.round(4*K),y+yy,barLen,barW);
   if(E)for(let yy=cy0+Math.round(5*K);yy<cy1-Math.round(5*K);yy+=barW+barGap)ax.fillRect(x+S-Math.round(4*K)-barLen,y+yy,barLen,barW);
  }
  if(nsCross){
   if(N)for(let xx=cx0+Math.round(5*K);xx<cx1-Math.round(5*K);xx+=barW+barGap)ax.fillRect(x+xx,y+Math.round(4*K),barW,barLen);
   if(So)for(let xx=cx0+Math.round(5*K);xx<cx1-Math.round(5*K);xx+=barW+barGap)ax.fillRect(x+xx,y+S-Math.round(4*K)-barLen,barW,barLen);
  }
  // a single stop bar on each approach, just inside its crossing
  ax.fillStyle='rgba(240,238,229,.95)';
  const sb=Math.round(3.5*K);
  if(ewCross){
   if(W)ax.fillRect(x+Math.round(4*K)+barLen+Math.round(4*K),y+cy0+Math.round(8*K),sb,chh-Math.round(16*K));
   if(E)ax.fillRect(x+S-Math.round(4*K)-barLen-Math.round(4*K)-sb,y+cy0+Math.round(8*K),sb,chh-Math.round(16*K));
  }else{
   if(N)ax.fillRect(x+cx0+Math.round(8*K),y+Math.round(4*K)+barLen+Math.round(4*K),cw-Math.round(16*K),sb);
   if(So)ax.fillRect(x+cx0+Math.round(8*K),y+S-Math.round(4*K)-barLen-Math.round(4*K)-sb,cw-Math.round(16*K),sb);
  }
 }else if(cnt===2){
  // ---------- bend: follow the corner with a painted edge line ----------
  ax.strokeStyle='rgba(236,234,225,.85)';ax.lineWidth=LW;
  const rr=Math.min(cw,chh)*0.55;
  ax.beginPath();
  const cX=W?x+S-rr:x+rr, cY=N?y+S-rr:y+rr;
  const a0=(W&&N)?Math.PI:((E&&N)?Math.PI*1.5:((E&&So)?0:Math.PI*0.5));
  ax.arc(cX,cY,rr,a0,a0+Math.PI*0.5);ax.stroke();
 }
 // ---------- street furniture ----------
 // drain grates against the kerb
 ax.fillStyle='#2b2d31';
 const grate=(gx2,gy2,horiz)=>{if(horiz){ax.fillRect(x+gx2,y+gy2,Math.round(9*K),Math.round(4*K))}else{ax.fillRect(x+gx2,y+gy2,Math.round(4*K),Math.round(9*K))}};
 if(!W&&cy1-cy0>40*K){grate(cx0+Math.round(3*K),cy0+Math.round(18*K),false);grate(cx0+Math.round(3*K),cy1-Math.round(26*K),false)}
 if(!E&&cy1-cy0>40*K){grate(cx1-Math.round(7*K),cy0+Math.round(22*K),false);grate(cx1-Math.round(7*K),cy1-Math.round(30*K),false)}
 // manhole covers
 const manhole=(px2,py2,rad)=>{
  ax.fillStyle='#4a4c51';ax.beginPath();ax.arc(x+px2,y+py2,rad,0,6.2832);ax.fill();
  ax.strokeStyle='rgba(20,21,24,.55)';ax.lineWidth=1.4*K;ax.stroke();
  ax.strokeStyle='rgba(150,150,145,.35)';ax.lineWidth=1*K;
  ax.beginPath();ax.arc(x+px2,y+py2,rad*0.55,0,6.2832);ax.stroke();
 };
 if(cnt===2&&m===3)manhole(cx0+cw*0.42,cy0+chh*0.68,Math.round(5*K));
}

// ---- WATER -------------------------------------------------------------
function aWater(x,y,b){
 const S=AP,K=S/64,r=rng32(b*31+9);
 ax.fillStyle='#2c6b88';ax.fillRect(x,y,S,S);
 const gr=ax.createLinearGradient(x,y,x,y+S);
 gr.addColorStop(0,'rgba(10,52,78,.40)');gr.addColorStop(.5,'rgba(88,158,186,.10)');gr.addColorStop(1,'rgba(10,52,78,.40)');
 ax.fillStyle=gr;ax.fillRect(x,y,S,S);
 for(let i=0;i<520;i++){
  const v=(150+r()*70)|0;
  ax.fillStyle='rgba('+((v*.72)|0)+','+((v*.94)|0)+','+v+','+(.03+r()*.06).toFixed(3)+')';
  ax.fillRect(x+r()*S,y+r()*S,(2+r()*3)*K,(1+r()*2)*K);
 }
 const bw=Math.round(20*K),s=(a2,c,w,h)=>{ax.fillStyle='#c9b787';ax.fillRect(x+a2,y+c,w,h)},e=(a2,c,w,h)=>{ax.fillStyle='#a89763';ax.fillRect(x+a2,y+c,w,h)};
 if(b&1){s(0,0,bw,S);e(bw,0,3*K,S)}if(b&2){s(S-bw,0,bw,S);e(S-bw-3*K,0,3*K,S)}
 if(b&4){s(0,0,S,bw);e(0,bw,S,3*K)}if(b&8){s(0,S-bw,S,bw);e(0,S-bw-3*K,S,3*K)}
}

// ---- FARMLAND ----------------------------------------------------------
function aFarm(x,y,crop){
 const S=AP,K=S/64,r=rng32(crop*97+13),kind=crop%4,paddy=kind===1,vert=((crop>>2)&1)===1;
 ax.fillStyle=paddy?'#4c543a':'#5d4a35';ax.fillRect(x,y,S,S);
 for(let i=0;i<900;i++){
  ax.fillStyle='rgba('+(paddy?'70,84,58':'98,80,60')+','+(.10+r()*.26).toFixed(2)+')';
  ax.fillRect(x+r()*S,y+r()*S,2*K,2*K);
 }
 const rows=8,step=S/rows,band=['#c2a548','#79a44c','#5b9440','#b3a341'][kind];
 for(let i=0;i<rows;i++){
  const o=i*step;
  ax.fillStyle='rgba(26,20,13,.32)';
  if(vert)ax.fillRect(x+o,y,3*K,S);else ax.fillRect(x,y+o,S,3*K);
  ax.fillStyle=band;
  for(let k=0;k<90;k++){
   const t=k/90*S+r()*3*K,j=(r()-.5)*2*K;
   if(vert)ax.fillRect(x+o+3*K+j,y+t,step*.52,2.6*K);
   else ax.fillRect(x+t,y+o+3*K+j,2.6*K,step*.52);
  }
 }
 if(paddy){
  ax.fillStyle='rgba(64,112,120,.16)';ax.fillRect(x,y,S,S);
  ax.strokeStyle='rgba(214,236,242,.16)';ax.lineWidth=1.5*K;
  for(let i=0;i<26;i++){const px=x+5*K+r()*(S-20*K),py=y+5*K+r()*(S-20*K),w=8*K+r()*14*K;
   ax.beginPath();ax.moveTo(px,py);ax.quadraticCurveTo(px+w*.5,py-3*K,px+w,py);ax.stroke()}
 }
 ax.fillStyle='rgba(38,30,20,.45)';ax.fillRect(x,y,S,3*K);ax.fillRect(x,y,3*K,S);
}

// ---- PARK --------------------------------------------------------------
function aPark(x,y){
 const S=AP,K=S/64,r=rng32(3);
 ax.fillStyle='#71a44e';ax.fillRect(x,y,S,S);
 for(let i=0;i<900;i++){ax.fillStyle='rgba('+(88+r()*70|0)+','+(140+r()*60|0)+','+(70+r()*50|0)+','+(.20+r()*.35).toFixed(2)+')';ax.fillRect(x+r()*S,y+r()*S,2*K,2*K)}
 for(let i=0;i<S;i+=Math.round(14*K)){ax.fillStyle='rgba(255,255,255,.05)';ax.fillRect(x,y+i,S,7*K)}
 ax.fillStyle='#cfc3a2';ax.fillRect(x+S/2-9*K,y,18*K,S);ax.fillRect(x,y+S/2-9*K,S,18*K);
 ax.fillStyle='rgba(120,108,84,.35)';
 for(let i=0;i<160;i++){ax.fillRect(x+S/2-9*K+r()*18*K,y+r()*S,1.5*K,1.5*K);ax.fillRect(x+r()*S,y+S/2-9*K+r()*18*K,1.5*K,1.5*K)}
 ax.fillStyle='#8f6a4a';ax.fillRect(x+S/2-24*K,y+S/2-24*K,48*K,48*K);
 ax.fillStyle='#5e8a44';ax.fillRect(x+S/2-20*K,y+S/2-20*K,40*K,40*K);
 for(let i=0;i<70;i++){ax.fillStyle=['#e8c95a','#e07a7a','#f0f0e0','#c98fd0'][(r()*4)|0];ax.fillRect(x+S/2-18*K+r()*36*K,y+S/2-18*K+r()*36*K,2.5*K,2.5*K)}
}

// ---- PLAZA -------------------------------------------------------------
function aPlaza(x,y){
 const S=AP,K=S/64,r=rng32(11);
 ax.fillStyle='#d5cdba';ax.fillRect(x,y,S,S);
 ax.strokeStyle='#c3b9a3';ax.lineWidth=1.4*K;
 for(let i=0;i<=S;i+=Math.round(16*K)){
  ax.beginPath();ax.moveTo(x+i,y);ax.lineTo(x+i,y+S);ax.moveTo(x,y+i);ax.lineTo(x+S,y+i);ax.stroke();
 }
 for(let i=0;i<600;i++){ax.fillStyle='rgba('+(150+r()*70|0)+','+(144+r()*66|0)+','+(128+r()*60|0)+','+(.06+r()*.16).toFixed(2)+')';ax.fillRect(x+r()*S,y+r()*S,2*K,2*K)}
 ax.fillStyle='#b9b09a';ax.beginPath();ax.arc(x+S/2,y+S/2,52*K,0,6.2832);ax.fill();
 ax.fillStyle='#8fa8b8';ax.beginPath();ax.arc(x+S/2,y+S/2,44*K,0,6.2832);ax.fill();
 ax.fillStyle='rgba(230,245,250,.35)';ax.beginPath();ax.arc(x+S/2-8*K,y+S/2-8*K,20*K,0,6.2832);ax.fill();
}

function aPath(x,y){
 const S=AP,K=S/64,r=rng32(911);
 ax.fillStyle='#bdb7a4';ax.fillRect(x,y,S,S);
 ax.fillStyle='#d6d0be';ax.fillRect(x+5*K,y+5*K,S-10*K,S-10*K);
 const n=8,step=(S-12*K)/n;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const v=(206+r()*26)|0;
  ax.fillStyle='rgb('+v+','+(v-6)+','+(v-24)+')';
  ax.fillRect(x+6*K+i*step,y+6*K+j*step,step-1.4*K,step-1.4*K);
 }
 ax.fillStyle='rgba(120,110,92,.55)';
 for(let i=0;i<S;i+=18*K){ax.fillRect(x,y+i,2.5*K,18*K);ax.fillRect(x+S-2.5*K,y+i,2.5*K,18*K);ax.fillRect(x+i,y,18*K,2.5*K);ax.fillRect(x+i,y+S-2.5*K,18*K,2.5*K)}
 ax.fillStyle='#7f9a5a';ax.fillRect(x+S*.16,y+S*.16,S*.1,S*.1);ax.fillRect(x+S*.72,y+S*.72,S*.1,S*.1);
}
function aRoadWide(x,y,m){
 const S=AP,K=S/64,W=m&1,E=m&2,N=m&4,So=m&8,r=rng32(m*257+31);
 ax.fillStyle='#3a3d43';ax.fillRect(x,y,S,S);
 const cx0=W?0:S*.03,cx1=E?S:S-S*.03,cy0=N?0:S*.03,cy1=So?S:S-S*.03;
 ax.fillStyle='#2f3238';ax.fillRect(x+cx0,y+cy0,cx1-cx0,cy1-cy0);
 for(let i2=0;i2<700;i2++){
  const v=(38+r()*40)|0;
  ax.fillStyle='rgba('+v+','+v+','+((v*1.06)|0)+','+(.05+r()*.13).toFixed(2)+')';
  ax.fillRect(x+cx0+r()*(cx1-cx0),y+cy0+r()*(cy1-cy0),2.6*K,2.6*K);
 }
 const mx=(cx0+cx1)/2,my=(cy0+cy1)/2;
 const horiz=(W||E)&&!(N||So),vert=(N||So)&&!(W||E);
 ax.fillStyle='#8f9781';
 if(horiz){ax.fillRect(x+cx0,y+my-4*K,cx1-cx0,8*K);ax.fillStyle='#6f8a4a';ax.fillRect(x+cx0,y+my-2*K,cx1-cx0,4*K)}
 else if(vert){ax.fillRect(x+mx-4*K,y+cy0,8*K,cy1-cy0);ax.fillStyle='#6f8a4a';ax.fillRect(x+mx-2*K,y+cy0,4*K,cy1-cy0)}
 else{ax.fillRect(x+mx-4*K,y+cy0,8*K,cy1-cy0);ax.fillRect(x+cx0,y+my-4*K,cx1-cx0,8*K);ax.fillStyle='#6f8a4a';ax.fillRect(x+mx-2*K,y+cy0,4*K,cy1-cy0);ax.fillRect(x+cx0,y+my-2*K,cx1-cx0,4*K)}
 const dash=Math.round(13*K),gap=Math.round(9*K);
 ax.fillStyle='rgba(245,245,238,.9)';
 const lane=u=>{if(horiz){for(let i2=0;i2<S;i2+=dash+gap)ax.fillRect(x+cx0+i2,y+u,dash,1.5*K)}else{for(let i2=0;i2<S;i2+=dash+gap)ax.fillRect(x+u,y+cy0+i2,1.5*K,dash)}};
 if(horiz){lane(my-14*K);lane(my+12.6*K);lane(my-26*K);lane(my+24.6*K)}
 else if(vert){lane(mx-14*K);lane(mx+12.6*K);lane(mx-26*K);lane(mx+24.6*K)}
 else{lane(my-14*K);lane(my+12.6*K)}
 ax.fillStyle='rgba(250,220,120,.95)';
 if(horiz){ax.fillRect(x+cx0,y+my-5.4*K,cx1-cx0,1.4*K);ax.fillRect(x+cx0,y+my+4*K,cx1-cx0,1.4*K)}
 else if(vert){ax.fillRect(x+mx-5.4*K,y+cy0,1.4*K,cy1-cy0);ax.fillRect(x+mx+4*K,y+cy0,1.4*K,cy1-cy0)}
}
for(let i=0;i<64;i++){
 const x=(i%AN)*AP,y=Math.floor(i/AN)*AP;
 ax.save();ax.beginPath();ax.rect(x,y,AP,AP);ax.clip();
 if(i<16)aRoad(x,y,i);else if(i<32)aWater(x,y,i-16);else if(i<40)aFarm(x,y,i-32);else if(i===40)aPark(x,y);else if(i===41)aPlaza(x,y);else if(i===42)aPath(x,y);else if(i<59)aRoadWide(x,y,i-43);
 ax.restore();
}
// direction of travel for a water tile: the tangent to the river's own noise
// contour, so every tile along one river agrees on which way it flows
function waterFlow(gx,gz,m){
 const s=.016;
 const nE=vn((gx+.6)*s+3.7,gz*s+9.1,WS),nW=vn((gx-.6)*s+3.7,gz*s+9.1,WS);
 const nS=vn(gx*s+3.7,(gz+.6)*s+9.1,WS),nN=vn(gx*s+3.7,(gz-.6)*s+9.1,WS);
 let fx=-(nS-nN),fz=(nE-nW);
 const L=Math.hypot(fx,fz);
 if(L<1e-6){
  const ew=!(m&1)||!(m&2),ns=!(m&4)||!(m&8);
  if(ns&&!ew){fx=0;fz=1}else{fx=1;fz=0}
 }else{fx/=L;fz/=L}
 return [fx,fz];
}
const atlTex=new THREE.CanvasTexture(atl);atlTex.encoding=THREE.sRGBEncoding;atlTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const TCAP=12000,tileGeo=new THREE.PlaneGeometry(T,T).rotateX(-Math.PI/2);
tileGeo.setAttribute('aOff',new THREE.InstancedBufferAttribute(new Float32Array(TCAP*2),2));
tileGeo.setAttribute('aW',new THREE.InstancedBufferAttribute(new Float32Array(TCAP),1));
tileGeo.setAttribute('aM',new THREE.InstancedBufferAttribute(new Float32Array(TCAP),1));
tileGeo.setAttribute('aF',new THREE.InstancedBufferAttribute(new Float32Array(TCAP*2),2));
const matTile=new THREE.MeshStandardMaterial({map:atlTex,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
matTile.onBeforeCompile=sh=>{
 sh.uniforms.uTime=waterU.uTime;sh.uniforms.uDay=waterU.uDay;
 sh.vertexShader='attribute vec2 aOff;attribute float aW;attribute float aM;attribute vec2 aF;varying float vW;varying float vM;varying vec2 vF;varying vec3 vWp2;\n'+sh.vertexShader
  .replace('#include <uv_vertex>','vUv=(uv*0.992188+vec2(0.003906))/8.+aOff;')
  .replace('#include <begin_vertex>','#include <begin_vertex>\nvWp2=(instanceMatrix*vec4(transformed,1.)).xyz;vW=aW;vM=aM;vF=aF;');
 sh.fragmentShader='uniform float uTime;uniform float uDay;varying float vW;varying float vM;varying vec2 vF;varying vec3 vWp2;\n'
  +'float h21(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}\n'
  +'float nz2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}\n'
  +sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(vW>.5){\n vec2 fl=vF;if(dot(fl,fl)<1e-4)fl=vec2(1.,0.);\n vec2 pp=vWp2.xz,pr=vec2(-fl.y,fl.x);\n float al=dot(pp,fl),ac=dot(pp,pr),tt=uTime;\n vec2 fr=fract(pp/3.0);\n float bW=mod(vM,2.0),bE=mod(floor(vM/2.0),2.0),bN=mod(floor(vM/4.0),2.0),bS=mod(floor(vM/8.0),2.0);\n float eW=bW>.5?fr.x:9.0,eE=bE>.5?1.0-fr.x:9.0,eN=bN>.5?fr.y:9.0,eS=bS>.5?1.0-fr.y:9.0;\n float edge=min(min(eW,eE),min(eN,eS));\n float depth=clamp(edge*2.2,0.0,1.0);\n vec2 q=pp*1.15-fl*tt*0.62;\n float n1=nz2(q*0.9),n2=nz2(q*2.3+vec2(7.3,1.7)),n3=nz2(q*4.6+vec2(13.1,5.2));\n float turb=(n1*0.55+n2*0.30+n3*0.15)-0.5;\n float swell=sin(al*2.1-tt*1.15+n1*4.2)*0.5+0.5;\n vec3 deep=vec3(0.013,0.058,0.094),shallow=vec3(0.058,0.158,0.178);\n vec3 wcol=mix(shallow,deep,depth);\n wcol+=turb*0.055*(0.30+depth*0.70);\n wcol+=swell*0.008;\n float gl=smoothstep(0.74,0.97,n3)*smoothstep(0.55,0.95,swell);\n wcol+=vec3(0.48,0.60,0.64)*gl*0.22*uDay;\n float foam=smoothstep(0.125,0.008,edge)*(0.35+0.65*n2);\n wcol=mix(wcol,vec3(0.56,0.62,0.60),clamp(foam,0.0,1.0)*0.60);\n diffuseColor.rgb=mix(diffuseColor.rgb,wcol,0.86);\n}');
};
matTile.customProgramCacheKey=()=>'tile';
const tiles=new THREE.InstancedMesh(tileGeo,matTile,TCAP);tiles.count=0;tiles.frustumCulled=false;tiles.receiveShadow=true;scene.add(tiles);

// clouds (shadow only), birds
const clouds=[],birds=[];
{const cr=rng32(5),mc=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
 for(let i=0;i<8;i++){const g=new THREE.Group();for(let k=0;k<4;k++){const m=new THREE.Mesh(new THREE.SphereGeometry(1,8,5),mc);m.scale.set(12+cr()*14,3,9+cr()*10);m.position.set((cr()-.5)*24,(cr()-.5)*3,(cr()-.5)*16);m.castShadow=true;g.add(m)}
  g.position.set((cr()-.5)*420,90,(cr()-.5)*420);scene.add(g);clouds.push(g)}
 const br=rng32(9),mb2=new THREE.MeshBasicMaterial({color:0x1c1814,side:THREE.DoubleSide}),pg=new THREE.PlaneGeometry(.9,.35),bg=new THREE.BoxGeometry(.18,.14,.5);
 for(let i=0;i<10;i++){const g=new THREE.Group(),wl=new THREE.Group(),wr=new THREE.Group(),ml=new THREE.Mesh(pg,mb2),mr=new THREE.Mesh(pg,mb2);
  ml.rotation.x=mr.rotation.x=-Math.PI/2;ml.position.x=-.45;mr.position.x=.45;wl.add(ml);wr.add(mr);g.add(wl,wr,new THREE.Mesh(bg,mb2));g.scale.setScalar(1.6);scene.add(g);
  birds.push({g,wl,wr,a:br()*6.28,r:30+br()*50,cx:(br()-.5)*60,cz:(br()-.5)*60,y:24+br()*12,sp:.25+br()*.15,ph:br()*6})}}

// ===== MESH BUILDER =====
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_nm=new THREE.Matrix3(),_v=new THREE.Vector3();
const PRIM={};
function prismGeo(){const A=[-.5,0,-.5],B=[.5,0,-.5],C=[.5,0,.5],D=[-.5,0,.5],E=[0,1,-.5],F=[0,1,.5];
 const t=[A,D,F,A,F,E,B,E,F,B,F,C,D,C,F,B,A,E,A,B,C,A,C,D];const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(t.flat(),3));g.computeVertexNormals();return g}
function prim(n){
 if(PRIM[n])return PRIM[n];let g,edge=true;
 switch(n){
  case 'box':g=new THREE.BoxGeometry(1,1,1);g.translate(0,.5,0);break;
  case 'cyl':g=new THREE.CylinderGeometry(1,1,1,10);g.translate(0,.5,0);break;
  case 'cyl24':g=new THREE.CylinderGeometry(1,1,1,24);g.translate(0,.5,0);break;
  case 'taper':g=new THREE.CylinderGeometry(.6,1,1,10);g.translate(0,.5,0);break;
  case 'cone':g=new THREE.ConeGeometry(1,1,10);g.translate(0,.5,0);break;
  case 'cone6':g=new THREE.ConeGeometry(1,1,7);g.translate(0,.5,0);edge=false;break;
  case 'ico':g=new THREE.IcosahedronGeometry(1,0);edge=false;break;
  case 'pyr':g=new THREE.ConeGeometry(.7071,1,4);g.rotateY(Math.PI/4);g.translate(0,.5,0);break;
  case 'dome':g=new THREE.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2);break;
  case 'plane':g=new THREE.PlaneGeometry(1,1);edge=false;break;
  case 'torus':g=new THREE.TorusGeometry(1,.12,5,16,Math.PI);break;
  default:g=prismGeo();
 }
 g=g.index?g.toNonIndexed():g;
 PRIM[n]={pos:g.attributes.position.array,nor:g.attributes.normal.array,edges:edge?new THREE.EdgesGeometry(g,40).attributes.position.array:null};
 return PRIM[n];
}
function geo(p,n,c){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g}
class MB{
 constructor(){this.p=[];this.n=[];this.c=[];this.gp=[];this.gn=[];this.gc=[];this.l=[]}
 add(name,x,y,z,sx,sy,sz,color,o){
  o=o||{};const P=prim(name);
  _e.set(o.rx||0,o.ry||0,o.rz||0);_q.setFromEuler(_e);_p.set(x,y,z);_s.set(sx,sy,sz);_m.compose(_p,_q,_s);_nm.getNormalMatrix(_m);
  const pa=o.glass?this.gp:this.p,na=o.glass?this.gn:this.n,ca=o.glass?this.gc:this.c,col=lin(color),cnt=P.pos.length/3;
  for(let i=0;i<cnt;i++){
   _v.set(P.pos[i*3],P.pos[i*3+1],P.pos[i*3+2]).applyMatrix4(_m);pa.push(_v.x,_v.y,_v.z);
   _v.set(P.nor[i*3],P.nor[i*3+1],P.nor[i*3+2]).applyMatrix3(_nm).normalize();na.push(_v.x,_v.y,_v.z);
   ca.push(col.r,col.g,col.b);
  }
  if(!o.noEdge&&!o.glass&&P.edges){const e=P.edges;for(let i=0;i<e.length;i+=3){_v.set(e[i],e[i+1],e[i+2]).applyMatrix4(_m);this.l.push(_v.x,_v.y,_v.z)}}
 }
 win(x,y,z,w,h,side,color){this.add('plane',x,y,z,w,h,1,color||0x8fbfdc,{ry:[0,Math.PI,Math.PI/2,-Math.PI/2][side],glass:true})}
 freeze(){for(const k of['p','n','c','gp','gn','gc','l'])this[k]=Float32Array.from(this[k]);return this}
 build(cast){
  const g=new THREE.Group();
  if(this.p.length){const m=new THREE.Mesh(geo(this.p,this.n,this.c),matBody);m.castShadow=cast!==false;m.receiveShadow=true;g.add(m)}
  if(this.gp.length)g.add(new THREE.Mesh(geo(this.gp,this.gn,this.gc),matGlass));
  if(this.l.length){const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(this.l,3));g.add(new THREE.LineSegments(lg,matLine))}
  return g;
 }
}
function appendMB(d,s,ox,oy,oz,rot,sc){
 sc=sc||1;
 const cs=Math.cos(rot),sn=Math.sin(rot);
 const tf=(src,dst,pos)=>{for(let i=0;i<src.length;i+=3){const x=src[i],y=src[i+1],z=src[i+2];if(pos)dst.push((x*cs+z*sn)*sc+ox,y*sc+oy,(-x*sn+z*cs)*sc+oz);else dst.push(x*cs+z*sn,y,-x*sn+z*cs)}};
 tf(s.p,d.p,true);tf(s.n,d.n,false);for(let i=0;i<s.c.length;i++)d.c.push(s.c[i]);
 tf(s.gp,d.gp,true);tf(s.gn,d.gn,false);for(let i=0;i<s.gc.length;i++)d.gc.push(s.gc[i]);tf(s.l,d.l,true);
}
const disp=o=>o.traverse(c=>{if(c.geometry)c.geometry.dispose()});

// ===== BUILDING DESIGNS =====
function facade(mb,w,d,y0,fl,fh,cols,ww,wh,col,skipDoor){
 for(let f=0;f<fl;f++){const y=y0+f*fh+(fh-wh)/2+wh/2;
  for(let c=0;c<cols;c++){const x=-w/2+(c+.5)*w/cols,z=-d/2+(c+.5)*d/cols;
   if(!(skipDoor&&f===0&&c===(cols>>1)))mb.win(x,y,d/2+.012,ww,wh,0,col);
   mb.win(x,y,-d/2-.012,ww,wh,1,col);mb.win(w/2+.012,y,z,ww,wh,2,col);mb.win(-w/2-.012,y,z,ww,wh,3,col);
  }}
}
function striped(mb,x,z,H,r){const n=6;for(let i=0;i<n;i++)mb.add('cyl',x,i*H/n,z,r,H/n,r,i%2?0xf4f1ea:0xc8362f)}
function bench(mb,x,z){mb.add('box',x,.2,z,.6,.05,.2,0x8a5a36);mb.add('box',x,.25,z-.09,.6,.2,.04,0x8a5a36);mb.add('box',x-.25,0,z,.05,.2,.18,0x4a3a2a,{noEdge:true});mb.add('box',x+.25,0,z,.05,.2,.18,0x4a3a2a,{noEdge:true})}
function lamp(mb,x,z){mb.add('cyl',x,0,z,.03,.9,.03,0x2a2a2a,{noEdge:true});mb.add('dome',x,.9,z,.1,.1,.1,0xffe9a8,{glass:true})}
const B={};
B.house=(mb,r,th,o)=>{
 const wc=rp(r,th.wall),rc=rp(r,th.roof),w=1.85+r()*.35,d=1.55+r()*.3,h=1.28+r()*.28;o.wall=wc;
 mb.add('box',0,0,0,w,h,d,wc);mb.add('box',0,0,0,w+.06,.12,d+.06,0xb9ab92);
 if(th.flat){mb.add('box',0,h,0,w+.12,.1,d+.12,0xe3d9c3);mb.add('box',-w*.25,h+.1,-d*.1,.5,.45,.5,wc);mb.add('cyl',w*.28,h+.1,d*.15,.25,.3,.25,0x3a8fb0)}
 else{mb.add('prism',0,h,0,w+.35,.92+r()*.22,d+.3,rc);mb.add('box',w*.2,h+.3,-d*.15,.2,.7,.2,0x8f5a46)}
 mb.add('box',0,0,d/2,.34,.66,.06,0x5a3a2a);mb.win(-w*.3,h*.62,d/2+.015,.3,.34,0);mb.win(w*.3,h*.62,d/2+.015,.3,.34,0);
 mb.win(w/2+.015,h*.6,0,.34,.34,2);mb.win(-w/2-.015,h*.6,0,.34,.34,3);mb.add('box',0,0,d/2+.5,w*.9,.18,.22,0x5f8a3f);
};
B.villa=(mb,r,th,o)=>{
 const wc=rp(r,th.wall),rc=rp(r,th.roof);o.wall=wc;
 mb.add('box',-.15,0,-.2,2.2,1.55,1.5,wc);mb.add('box',.85,0,.55,.95,1.1,1.05,wc);
 if(th.flat){mb.add('box',-.15,1.25,-.2,2.2,.1,1.5,0xe3d9c3);mb.add('box',.85,.9,.55,1,.1,1.1,0xe3d9c3)}
 else{mb.add('prism',-.15,1.55,-.2,2.45,1.0,1.75,rc);mb.add('prism',.85,1.1,.55,1.2,.75,1.25,rc);mb.add('box',-.7,1.95,-.4,.22,.8,.22,0x8f5a46)}
 mb.add('box',.85,0,1.05,.32,.62,.06,0x5a3a2a);for(const x of[.5,1.2])mb.add('cyl',x,0,1.3,.05,.9,.05,0xf4ecd8,{noEdge:true});mb.add('box',.85,.9,1.3,1,.05,.3,0xd8cbb0);
 mb.win(-.8,.7,.52,.34,.4,0);mb.win(.4,.7,.52,.34,.4,0);mb.win(-.15,.7,-.92,.4,.4,1);mb.win(1.31,.5,.55,.3,.35,2);
};
B.apartment=(mb,r,th,o)=>{
 const fl=4+((r()*3)|0),fh=.86,h=fl*fh,w=2.2,d=2.2,wc=rp(r,[0xe9dcc3,0xdcc7a5,0xc9a98c,0xd8d2c4,0xe7c6b0,0xb9c3c8]);o.wall=wc;
 mb.add('box',0,0,0,w,h,d,wc);mb.add('box',0,0,0,w+.06,.32,d+.06,0xb9a98d);mb.add('box',0,h,0,w+.14,.12,d+.14,0xd8cdb5);
 mb.add('box',0,h+.12,0,w-.25,.28,d-.25,0x4c4f57);mb.add('box',.55,h+.4,.45,.25,.45,.25,0x7a4a3a);
 facade(mb,w,d,.4,fl-1,fh,3,.4,.42,0x8fbfdc,true);mb.add('box',0,0,d/2,.5,.6,.06,0x34475a);
 for(let f=1;f<fl;f++)mb.add('box',0,f*fh+.02,d/2+.04,w*.9,.04,.1,0xcfc3a8,{noEdge:true});
};
B.office=(mb,r,th,o)=>{
 const fl=6+((r()*4)|0),fh=.62,h=fl*fh,w=2.1,d=2.1,st=rp(r,[0xd9d2bd,0xe0d8c3,0xcfc8b4,0xd8cdb8]);o.wall=st;
 mb.add('box',0,0,0,w,h,d,st);mb.add('box',0,0,0,w+.08,.3,d+.08,0xb7ad96);
 for(const sx of[-1,1])for(const sz of[-1,1])mb.add('box',sx*(w/2-.07),0,sz*(d/2-.07),.16,h+.05,.16,0xe9e2cf);
 mb.add('box',0,h,0,w+.12,.1,d+.12,0xcfc6ae);
 if(r()<.6)mb.add('pyr',0,h+.1,0,w*.85,.9,d*.85,0x4f8f78);else{mb.add('box',0,h+.1,0,w*.6,.5,d*.6,0xbab29c);mb.add('box',.4,h+.6,.3,.25,.5,.25,0x888e96)}
 facade(mb,w,d,.4,fl-1,fh,3,.4,.34,0x86b4d2,true);mb.add('box',0,0,d/2,.5,.55,.06,0x34475a);mb.add('box',0,.6,d/2+.15,.9,.05,.35,0x2f6b5a);
};
B.tower=(mb,r,th,o)=>{
 o.wall=0xb04e35;
 mb.add('box',0,0,.3,2.5,1,2,0xb04e35);mb.add('prism',0,1,.3,2.7,.8,2.2,0xc4572f);
 mb.add('box',0,0,-.45,1.2,3.4,1.2,0xa8452f);mb.add('box',0,3.4,-.45,1.35,.14,1.35,0xd8cdb5);mb.add('box',0,3.54,-.45,1,.7,1,0xb9573b);mb.add('pyr',0,4.24,-.45,1.3,1.7,1.3,0x3f8f74);
 const cy=3.0,cl=0xf3efe3;
 mb.add('cyl',0,cy,.15,.32,.05,.32,cl,{rx:Math.PI/2});mb.add('cyl',0,cy,-1.05,.32,.05,.32,cl,{rx:-Math.PI/2});
 mb.add('cyl',.6,cy,-.45,.32,.05,.32,cl,{rz:-Math.PI/2});mb.add('cyl',-.6,cy,-.45,.32,.05,.32,cl,{rz:Math.PI/2});
 mb.add('box',0,cy,.2,.03,.16,.02,0x222222,{noEdge:true});mb.add('box',0,cy,.2,.12,.03,.02,0x222222,{noEdge:true});
 mb.win(0,2.2,.152,.22,.5,0);mb.win(0,2.2,-1.052,.22,.5,1);mb.win(.602,2.2,-.45,.22,.5,2);mb.win(-.602,2.2,-.45,.22,.5,3);
 mb.add('box',0,0,1.3,.5,.7,.06,0x5a3a2a);mb.win(-.8,.55,1.302,.34,.4,0);mb.win(.8,.55,1.302,.34,.4,0);
};
B.dome=(mb,r,th,o)=>{
 const cr=0xe8dcc0,dc=rp(r,[0x3a8f86,0xc79b3a,0x4f7fb0]);o.wall=cr;
 mb.add('box',0,0,0,2.3,1.4,2.3,cr);mb.add('box',0,1.4,0,2.4,.1,2.4,0xd2c6a6);mb.add('cyl',0,1.5,0,.8,.55,.8,cr);
 mb.add('dome',0,2.05,0,.85,.85,.85,dc);mb.add('cyl',0,2.9,0,.1,.3,.1,0xd8b24a);mb.add('cone',0,3.2,0,.1,.35,.1,0xd8b24a);
 for(let i=-2;i<=2;i++)mb.add('cyl',i*.42,0,1.25,.07,1.3,.07,0xf4ecd8,{noEdge:true});
 mb.add('prism',0,1.3,1.2,2.3,.5,.5,0xd8cbb0);mb.win(-.8,.8,1.162,.3,.5,0);mb.win(.8,.8,1.162,.3,.5,0);
};
B.factory=(mb,r,th,o)=>{
 o.wall=0x8c8378;
 mb.add('box',0,0,0,2.4,1.3,1.7,0x8c8378);for(const x of[-.8,0,.8])mb.add('prism',x,1.3,0,.8,.5,1.7,0x5b6068);
 striped(mb,-1.0,-.95,5,.2);striped(mb,-.5,-1.1,4,.17);mb.add('cyl',.95,0,1.15,.45,1.2,.45,0xb8bcc2);mb.add('dome',.95,1.2,1.15,.45,.3,.45,0x9aa0a8);
 mb.add('box',.3,0,.86,.9,.75,.05,0x3a3f46);mb.win(-.8,.8,.862,.4,.3,0);mb.win(-.8,.8,-.862,.4,.3,1);mb.add('box',1.0,0,-.3,.1,.2,.9,0x6a6e75);
};
B.turbine=(mb,r,th,o)=>{o.wall=0xf1f1ef;mb.add('cyl',0,0,0,.3,.25,.3,0xdedede);mb.add('taper',0,.25,0,.2,5.5,.2,0xf1f1ef);mb.add('box',-.15,5.65,-.1,.3,.3,.8,0xe7e7e3)};
B.barn=(mb,r,th,o)=>{
 o.wall=0xb23a2b;
 mb.add('box',0,0,0,2,1.15,2.4,0xb23a2b);mb.add('prism',0,1.15,0,2.3,1,2.7,0x4a4f57);mb.add('box',0,0,1.2,1,.95,.06,0x8f2f23);
 mb.add('box',0,.93,1.24,1.1,.05,.03,0xf1ece0,{noEdge:true});mb.add('box',-.52,0,1.24,.05,.95,.03,0xf1ece0,{noEdge:true});mb.add('box',.52,0,1.24,.05,.95,.03,0xf1ece0,{noEdge:true});mb.add('box',0,0,1.24,.04,.95,.03,0xf1ece0,{noEdge:true});
 mb.add('box',0,1.35,1.2,.45,.3,.04,0xf1ece0);mb.win(1.012,.7,0,.4,.3,2);mb.win(-1.012,.7,0,.4,.3,3);
};
B.godown=(mb,r,th,o)=>{
 o.wall=0xd9d2c2;
 mb.add('box',0,0,0,2.4,1.9,2.1,0xd9d2c2);
 mb.add('prism',0,1.9,0,2.6,.55,2.3,0x9aa0a8);
 mb.add('box',0,0,1.05,1.5,1.15,.06,0x6b6f75);
 for(let i=0;i<3;i++)mb.add('box',-.8+i*.8,0,1.12,.06,1.15,.02,0xb9bec4,{noEdge:true});
 mb.add('box',.9,.06,-.7,.9,.55,.9,0xcfc3a0);
 mb.add('box',-.85,.06,.55,.8,.45,.8,0xc9c9c9);
 mb.add('box',0,2.45,.9,1.1,.3,.05,0x2f6f9f);
 mb.win(-.7,1.1,1.03,.4,.35,0);
};
B.cement=(mb,r,th,o)=>{
 o.wall=0xb9bec4;
 mb.add('box',0,0,0,2.5,3.2,2.2,0xb9bec4);
 mb.add('box',0,3.2,0,2.7,.16,2.4,0x8d949b);
 for(let i=0;i<3;i++)mb.add('cyl',-.7+i*.7,3.35,0,.24,1.9,.24,0xcfd3d8);
 mb.add('box',0,0,1.12,1.4,1.4,.06,0x5a6068);
 mb.add('box',.95,.06,.9,.7,.7,.7,0xa8a090);
 mb.add('box',0,1.4,1.16,2.2,.18,.05,0xd9534f,{noEdge:true});
 mb.win(-.75,2.2,1.11,.5,.5,0);mb.win(.1,2.2,1.11,.5,.5,0);
};
B.tractorshow=(mb,r,th,o)=>{
 o.wall=0xe8e4d8;
 mb.add('box',0,0,0,2.5,2.2,2.2,0xe8e4d8);
 mb.add('box',0,2.2,0,2.7,.14,2.4,0x2f8f4a);
 mb.add('box',0,0,1.12,2.0,1.2,.05,0x9fc0d8,{glass:true});
 for(let i=0;i<2;i++)mb.add('box',-.45+i*.9,.05,.6,.7,.5,1.1,i?0x2f8f4a:0xd9a12a);
 for(let i=0;i<2;i++)for(const z of[-.3,.3])mb.add('cyl',-.45+i*.9,.16,.6+z,.2,.16,.2,0x25262a,{rz:Math.PI/2,noEdge:true});
 mb.add('box',0,2.42,0,1.5,.34,.06,0xf4f4f0);
};
B.silo=(mb,r,th,o)=>{
 o.wall=0xc9ccd0;
 mb.add('cyl',-.4,0,0,.55,3,.55,0xc9ccd0);mb.add('dome',-.4,3,0,.55,.5,.55,0x9aa0a8);for(const y of[.6,1.4,2.2])mb.add('cyl',-.4,y,0,.57,.06,.57,0x8a8e95,{noEdge:true});
 mb.add('cyl',.65,0,.2,.4,2.2,.4,0xd6d8dc);mb.add('dome',.65,2.2,.2,.4,.4,.4,0xa5aab2);mb.add('box',.1,0,.3,.1,2.4,.04,0x888e96,{noEdge:true});
 mb.add('box',.8,0,-.9,.5,.35,.4,0xd9b84a);mb.add('box',.2,0,-1,.5,.35,.4,0xd9b84a);
};
B.hospital=(mb,r,th,o)=>{
 o.wall=0xf0eee8;
 mb.add('box',0,0,0,2.5,2,1.8,0xf0eee8);mb.add('box',0,0,0,2.56,.25,1.86,0xb7b2a6);mb.add('box',0,1.05,0,2.56,.1,1.86,0x4a86c4);mb.add('box',0,2,0,2.6,.1,1.9,0xcfcac0);
 mb.add('cyl',.5,2.1,0,.6,.03,.6,0x3a3f46);mb.add('box',.5,2.14,0,.08,.01,.4,0xffffff,{noEdge:true});mb.add('box',.5,2.14,0,.4,.01,.08,0xffffff,{noEdge:true});
 mb.add('box',0,1.25,.9,.14,.5,.04,0xd43a34,{noEdge:true});mb.add('box',0,1.43,.9,.5,.14,.04,0xd43a34,{noEdge:true});
 facade(mb,2.5,1.8,.35,2,.8,4,.34,.36,0x86b4d2,true);mb.add('box',0,0,.9,.6,.7,.06,0x34475a);mb.add('box',0,.75,1.1,1,.05,.4,0x4a86c4);
};
B.fire=(mb,r,th,o)=>{
 o.wall=0xa93a2c;
 mb.add('box',0,0,0,2.4,1.3,1.7,0xa93a2c);mb.add('box',0,.85,0,2.46,.1,1.76,0xf1ece0);mb.add('box',0,1.3,0,2.5,.1,1.8,0x6a6e75);
 for(const x of[-.55,.55]){mb.add('box',x,0,.86,.8,.95,.05,0xc9ccd0);for(let k=1;k<5;k++)mb.add('box',x,k*.19,.89,.8,.02,.02,0x8a8e94,{noEdge:true})}
 mb.add('box',-.95,1.3,-.45,.55,1.5,.55,0xa93a2c);mb.add('box',-.95,2.8,-.45,.65,.1,.65,0x6a6e75);mb.win(.95,1.0,.862,.35,.3,0);mb.win(-.95,.6,.862,.3,.3,0);
};
B.school=(mb,r,th,o)=>{
 o.wall=0xe9d49a;
 mb.add('box',0,0,-.1,2.7,1.2,1.3,0xe9d49a);mb.add('box',0,1.2,-.1,2.76,.1,1.36,0xb85a3c);mb.add('box',0,0,.45,1,1.55,.9,0xe0c680);mb.add('prism',0,1.55,.45,1.2,.6,1,0xc4572f);
 mb.add('cyl',0,1.15,.92,.18,.04,.18,0xf3efe3,{rx:Math.PI/2});mb.add('box',0,0,.9,.4,.7,.06,0x5a3a2a);
 for(const x of[-1.05,-.65,.65,1.05])mb.win(x,.8,.552,.3,.4,0);mb.win(-1.352,.8,-.1,.4,.4,3);mb.win(1.352,.8,-.1,.4,.4,2);
 mb.add('cyl',1.2,0,1,.03,2.2,.03,0xcfcfcf,{noEdge:true});mb.add('plane',1.4,2,1,.4,.25,1,0xe0702a);
};
B.park=(mb,r,th,o)=>{
 o.wall=0x8fc062;bench(mb,-.95,.6);bench(mb,.95,-.6);lamp(mb,-1.2,-1.2);lamp(mb,1.2,1.2);
 for(let i=0;i<9;i++)mb.add('box',-1.2+r()*2.4,0,-1.2+r()*2.4,.12,.12,.12,rp(r,[0xe6578a,0xf2c14e,0xffffff,0xb06ad9]),{noEdge:true});
};
B.plaza=(mb,r,th,o)=>{
 o.wall=0xd8d0bd;
 mb.add('cyl',0,0,0,.95,.28,.95,0xa7a091);mb.add('cyl',0,.22,0,.78,.04,.78,0x5aa8d8,{noEdge:true});mb.add('cyl',0,0,0,.14,.85,.14,0xb9b2a2);
 mb.add('dome',0,.8,0,.4,.2,.4,0xa7a091);mb.add('cone',0,1,0,.08,.4,.08,0xa9d8f0,{noEdge:true});bench(mb,-1.1,1.1);bench(mb,1.1,-1.1);lamp(mb,1.25,1.2);lamp(mb,-1.25,-1.2);
};
B.police=(mb,r,th,o)=>{
 o.wall=0xdfe4ea;
 mb.add('box',0,0,-.15,2.5,1.35,1.65,0xdfe4ea);mb.add('box',0,0,-.15,2.56,.22,1.71,0x9aa3ac);
 mb.add('box',0,1.35,-.15,2.58,.12,1.73,0x6c7681);
 facade(mb,2.5,1.65,.35,2,.62,4,.36,.32,0x8fbfdc,true);
 mb.add('box',0,0,1.0,.85,.62,.06,0x2f4258);
 mb.add('box',0,1.55,-.15,1.15,.26,.06,0x1e3a8a);
 mb.add('box',0,1.55,-.15,.16,.16,.02,0xffffff,{noEdge:true});mb.add('box',0,1.55,-.15,.06,.06,.02,0x1e3a8a,{noEdge:true});
 mb.add('cyl',1.02,0,.55,.028,2.05,.028,0xcfd3d8,{noEdge:true});mb.add('plane',1.24,1.75,.55,.44,.27,1,0x1e3a8a);
 mb.add('box',-.95,1.35,.55,.22,.3,.22,0x1e3a8a);
 mb.add('box',0,0,1.55,2.2,.02,1.1,0x8e959c,{noEdge:true});
 for(const x of[-.85,0,.85])mb.add('box',x,0,1.55,.55,.02,.02,0xf1f1ee,{noEdge:true});
 mb.add('box',.95,0,1.4,.5,.45,.4,0x1f2937);mb.add('box',.95,.45,1.4,.42,.12,.32,0x1e3a8a,{noEdge:true});
};
B.court=(mb,r,th,o)=>{
 o.wall=0xece5d4;
 mb.add('box',0,0,0,2.8,.3,2.15,0xd8cfba);mb.add('box',0,.3,0,2.6,.3,1.95,0xe4dbc6);
 mb.add('box',0,.6,-.12,2.25,1.55,1.55,0xece5d4);
 mb.add('box',0,2.15,-.12,2.35,.14,1.65,0xd6cbb2);
 mb.add('prism',0,2.29,-.12,2.4,.85,1.7,0xc9bda2);
 for(let i=-2;i<=2;i++)mb.add('cyl',i*.42,.6,.62,.09,1.55,.09,0xf4efe2,{noEdge:true});
 mb.add('box',0,2.15,.62,2.25,.14,.26,0xe8e0cc);
 mb.add('box',0,.6,.66,1.5,.18,.22,0xd8cfba);
 mb.win(-.85,1.35,-.9,.42,.55,1);mb.win(.85,1.35,-.9,.42,.55,1);
 mb.add('box',0,.6,-.9,.5,.95,.06,0x6b5b45);
 mb.add('cyl',0,2.3,-.12,.07,.55,.07,0xd8b24a,{noEdge:true});mb.add('box',0,2.85,-.12,.1,.16,.1,0xd8b24a,{noEdge:true});
 mb.add('box',0,1.55,-.92,.9,.06,.02,0x8a7a5a,{noEdge:true});
};
B.busstand=(mb,r,th,o)=>{
 o.wall=0xe8e2d4;
 mb.add('box',0,0,0,2.7,.06,2.7,0x9aa0a6,{noEdge:true});
 mb.add('box',0,.06,-.75,2.4,.85,1.0,0xe8e2d4);mb.add('box',0,.91,-.75,2.5,.14,1.1,0xb9573b);
 facade(mb,2.4,1.0,.3,1,.5,3,.34,.3,0x86b4d2,true);
 mb.add('box',0,.06,1.0,2.7,.08,1.1,0x7f868c,{noEdge:true});
 for(const x of[-1.05,-.35,.35,1.05])mb.add('box',x,.07,1.42,.05,.02,.5,0xf1f1ee,{noEdge:true});
 for(const x of[-.95,.95])mb.add('cyl',x,.06,.55,.04,1.55,.04,0xcfd3d8,{noEdge:true});
 mb.add('box',0,1.61,.55,2.5,.09,1.5,0xf1f1ee);
 mb.add('box',0,1.7,.55,2.3,.04,1.3,0x2f7fc1,{noEdge:true});
 mb.add('box',-.55,.1,1.0,1.35,.5,1.85,0x2f7fc1);mb.add('box',-.55,.6,1.0,1.39,.06,1.89,0xe9e9e6);
 for(const z of[.3,1.7])for(const x of[-1.16,.06])mb.add('cyl',x,.2,z,.15,.06,.15,0x25262a,{rz:Math.PI/2,noEdge:true});
};
B.busstop=(mb,r,th,o)=>{
 o.wall=0xdfe3e8;
 mb.add('box',0,0,0,1.7,.03,1.1,0x9aa0a6,{noEdge:true});
 for(const x of[-.75,.75])mb.add('cyl',x,0,-.25,.04,.95,.04,0xcfd3d8,{noEdge:true});
 mb.add('box',0,.95,-.25,1.7,.08,.8,0x2f6f9f);
 mb.add('box',0,0,-.62,1.5,.4,.08,0xcfe0ea,{noEdge:true});
 bench(mb,-.15,.15);
 mb.add('cyl',.72,0,.35,.035,.9,.035,0xcfd3d8,{noEdge:true});mb.add('box',.72,1.0,.35,.34,.22,.04,0x2f6f9f);
};
B.railway=(mb,r,th,o)=>{
 o.wall=0xe4d6b8;
 mb.add('box',0,0,0,2.85,.05,2.85,0xb9b2a4,{noEdge:true});
 mb.add('box',0,.05,-1.0,2.85,.4,1.0,0xd8d0c0);
 for(const z of[-.62,-.22])mb.add('box',0,.07,z,2.85,.03,.06,0x8a8e95,{noEdge:true});
 for(let x=-1.3;x<=1.3;x+=.32)mb.add('box',x,.06,-.42,.1,.04,.44,0x6b5a44,{noEdge:true});
 mb.add('box',0,.4,1.0,2.4,1.15,.95,0xe4d6b8);mb.add('box',0,1.55,1.0,2.5,.12,1.05,0x8a5a46);
 mb.add('prism',0,1.67,1.0,2.5,.5,1.05,0xb9573b);
 facade(mb,2.4,.95,.6,1,.5,3,.34,.3,0x86b4d2,true);
 mb.add('box',0,.4,1.44,.65,.7,.06,0x4a3a2a);
 for(const x of[-1.2,0,1.2])mb.add('cyl',x,.45,-.95,.04,1.25,.04,0xcfd3d8,{noEdge:true});
 mb.add('box',0,1.7,-.95,2.7,.08,1.25,0xf1f1ee);
 mb.add('box',.1,.1,-.55,2.3,.5,.5,0x2f6f9f);mb.add('box',.1,.62,-.55,2.34,.05,.54,0xe9e9e6);
 for(const x of[-.8,.9])mb.add('cyl',x,.12,-.55,.14,.05,.14,0x25262a,{rz:Math.PI/2,noEdge:true});
};
B.metro=(mb,r,th,o)=>{
 o.wall=0xc4cad0;
 const H=4.15;                                   // exactly the viaduct deck height
 for(const x of[-1.2,1.2])for(const z of[-1.2,1.2])mb.add('box',x,0,z,.26,H,.26,0xc4cad0);
 // platform ring: the middle stays open so the train runs straight through
 mb.add('box',0,H,-1.15,2.9,.16,.72,0xe3e8ed);
 mb.add('box',0,H,1.15,2.9,.16,.72,0xe3e8ed);
 mb.add('box',-1.15,H,0,.72,.16,1.6,0xe3e8ed);
 mb.add('box',1.15,H,0,.72,.16,1.6,0xe3e8ed);
 // edge walls, same as the viaduct parapet
 mb.add('box',0,H+.16,-1.42,2.9,.28,.1,0xeff2f5,{noEdge:true});
 mb.add('box',0,H+.16,1.42,2.9,.28,.1,0xeff2f5,{noEdge:true});
 mb.add('box',-1.42,H+.16,0,.1,.28,2.9,0xeff2f5,{noEdge:true});
 mb.add('box',1.42,H+.16,0,.1,.28,2.9,0xeff2f5,{noEdge:true});
 // roof
 for(const x of[-1.28,1.28])for(const z of[-1.28,1.28])mb.add('cyl',x,H+.16,z,.07,1.5,.07,0xcfd6dd,{noEdge:true});
 mb.add('box',0,H+1.66,0,2.92,.12,2.92,0x2f6f9f);
 mb.add('box',0,H+1.78,0,2.6,.06,2.6,0xdfe6ec,{noEdge:true});
 mb.add('box',0,H+1.42,1.44,1.5,.3,.06,0xf2c14e,{glass:true});
 // stair tower down to the street
 mb.add('box',1.28,0,.95,.46,H,.86,0xd8dee4);
 for(let i=0;i<8;i++)mb.add('box',1.28,i*.52,.95,.5,.05,.9,0xb9c2ca,{noEdge:true});
 mb.add('box',-1.28,0,.95,.7,.75,.7,0xf4f1ea);mb.add('box',-1.28,.75,.95,.78,.08,.78,0x2f6f9f);
};
B.parking=(mb,r,th,o)=>{
 o.wall=0x8f959b;
 mb.add('box',0,0,0,2.75,.05,2.75,0x8f959b,{noEdge:true});
 for(const z of[-.8,.0,.8])mb.add('box',0,.06,z,2.55,.02,.03,0xf1f1ee,{noEdge:true});
 for(let x=-1.15;x<=1.2;x+=.55)mb.add('box',x,.06,0,.03,.02,2.55,0xf1f1ee,{noEdge:true});
 const cols=[0xd9534f,0x3b82c4,0xf2c14e,0x5aa469];
 for(let i=0;i<4;i++){const x=-1.05+(i%2)*1.15,z=i<2?-.4:.42;
  mb.add('box',x,.08,z,.44,.16,.85,cols[i]);mb.add('box',x,.24,z-.06,.42,.15,.45,0x31485f);
  for(const dz of[-.28,.28])for(const dx of[-.2,.2])mb.add('cyl',x+dx,.09,z+dz,.07,.03,.07,0x25262a,{rz:Math.PI/2,noEdge:true})}
 mb.add('cyl',1.25,0,1.2,.04,.55,.04,0xcfd3d8,{noEdge:true});mb.add('box',1.1,.55,1.2,.55,.05,.05,0xd9534f,{noEdge:true});
};
B.petrol=(mb,r,th,o)=>{
 o.wall=0xe8e2d4;
 mb.add('box',0,0,0,2.6,.05,2.6,0x9aa0a6,{noEdge:true});
 mb.add('box',0,0,-1.05,1.5,.6,.55,0xf1f1ee);mb.add('box',0,.6,-1.05,1.6,.08,.65,0xb9573b);
 mb.add('box',0,.3,-.77,.5,.2,.03,0x2f7fc1,{glass:true});
 for(const x of[-.65,.65]){
  mb.add('cyl',x,0,.15,.05,1.45,.05,0xcfd3d8,{noEdge:true});
  mb.add('box',x,.05,.15,.32,.85,.32,0xd9534f);mb.add('box',x,.5,.32,.22,.28,.05,0x2a2c30,{noEdge:true});
 }
 mb.add('box',0,1.45,.15,2.5,.12,1.7,0xf1f1ee);
 mb.add('box',0,1.57,.15,2.2,.04,1.4,0x2f7fc1,{noEdge:true});
 mb.add('box',0,.05,1.15,.4,.02,.6,0xf1f1ee,{noEdge:true});
};
B.ev=(mb,r,th,o)=>{
 o.wall=0xdfe3e8;
 mb.add('box',0,0,0,2.4,.05,2.4,0x9aa0a6,{noEdge:true});
 for(const x of[-.8,.8]){
  mb.add('box',x,0,0,.32,1.2,.32,0xf1f1ee);
  mb.add('box',x,.85,.17,.22,.3,.04,0x22c55e,{glass:true});
  mb.add('cyl',x,0,.4,.03,.55,.03,0x2a2c30,{noEdge:true});
 }
 mb.add('box',0,1.25,0,2.2,.1,1.1,0xf1f1ee);
 mb.add('box',0,1.35,0,2.0,.04,.9,0x22c55e,{noEdge:true});
 mb.add('box',0,.05,.95,.55,.02,.55,0x22c55e,{noEdge:true});
};

// ---- aviation --------------------------------------------------------
B.helipad=(mb,r,th,o)=>{
 o.wall=0x8a8f96;
 const pad=0x3c4046,mark=0xf2f2ec,conc=0x9aa0a6;
 // paved apron with a touchdown circle, ring and H
 mb.add('box',0,0,0,2.94,.06,2.94,conc,{noEdge:true});
 mb.add('cyl24',0,.06,0,1.30,.03,1.30,pad);
 mb.add('cyl24',0,.090,0,1.19,.006,1.19,0x4a4f56,{noEdge:true});
 mb.add('cyl24',0,.096,0,1.14,.005,1.14,mark,{noEdge:true});
 mb.add('cyl24',0,.101,0,1.06,.005,1.06,pad,{noEdge:true});
 mb.add('box',-.26,.107,0,.16,.005,.84,mark,{noEdge:true});
 mb.add('box',.26,.107,0,.16,.005,.84,mark,{noEdge:true});
 mb.add('box',0,.107,0,.36,.005,.16,mark,{noEdge:true});
 for(let i=0;i<8;i++){
  const a=i/8*6.2832+0.39;
  mb.add('dome',Math.cos(a)*1.25,.092,Math.sin(a)*1.25,.055,.05,.055,0xffd45a,{noEdge:true});
 }
 // windsock
 mb.add('cyl',1.15,.06,-1.12,.03,1.15,.03,0xd8d4ca,{noEdge:true});
 mb.add('cone',1.15,1.21,-1.12,.15,.44,.15,0xe2602f,{rx:Math.PI/2,noEdge:true});
 // control hut
 mb.add('box',-1.10,.06,.98,.74,.52,.62,0xe7e3d7);
 mb.add('box',-1.10,.58,.98,.82,.07,.70,0xb7b1a2,{noEdge:true});
 mb.add('box',-1.10,.32,1.29,.52,.18,.04,0x7fb6d6,{glass:true});
 // a light helicopter parked on the apron — cabin, glazing, tail boom,
 // tail rotor, exhaust, skids, door lines and a rotor head
 const hx=-.86,hz=-.92,bd=0x2f6fb0,bd2=0x2a6199,gl=0x223a4e;
 mb.add('box',hx,.34,hz-.06,.36,.30,.86,bd);
 mb.add('box',hx,.50,hz-.10,.34,.14,.60,bd2,{noEdge:true});
 mb.add('box',hx,.46,hz+.20,.30,.20,.30,gl,{glass:true});
 mb.add('box',hx-.18,.42,hz-.10,.02,.16,.34,gl,{glass:true});
 mb.add('box',hx+.18,.42,hz-.10,.02,.16,.34,gl,{glass:true});
 mb.add('box',hx,.40,hz-.46,.32,.22,.06,gl,{glass:true});
 mb.add('box',hx,.30,hz+.30,.26,.20,.05,bd2,{noEdge:true});
 mb.add('box',hx,.20,hz+.34,.20,.06,.10,0x2a2d32,{noEdge:true});
 mb.add('box',hx,.36,hz-.50,.13,.13,.62,bd2);
 mb.add('box',hx,.42,hz-.80,.10,.16,.18,bd,{noEdge:true});
 mb.add('box',hx,.56,hz-.82,.02,.30,.14,0x3a3f45,{noEdge:true});
 mb.add('box',hx,.42,hz-.90,.02,.10,.20,0x3a3f45,{noEdge:true});
 mb.add('box',hx-.06,.42,hz-.90,.01,.30,.05,0x8a9096,{noEdge:true});
 mb.add('box',hx+.06,.42,hz-.90,.01,.30,.05,0x8a9096,{noEdge:true});
 mb.add('box',hx+.12,.36,hz-.62,.05,.05,.16,0x6b7076,{noEdge:true});
 mb.add('cyl',hx,.50,hz-.02,.026,.16,.026,0x3a3f45,{noEdge:true});
 mb.add('cyl',hx,.66,hz-.02,.05,.05,.05,0x555b61,{noEdge:true});
 mb.add('box',hx,.68,hz,1.06,.016,.075,0x4a4f55,{noEdge:true});
 mb.add('box',hx,.68,hz,.075,.016,1.06,0x4a4f55,{noEdge:true});
 mb.add('box',hx,.70,hz,.05,.02,.05,0xc9ccd0,{noEdge:true});
 for(const s of[-1,1]){
  mb.add('box',hx+s*.20,.09,hz-.06,.045,.045,.86,0x2a2d32,{noEdge:true});
  mb.add('box',hx+s*.20,.06,hz+.34,.045,.05,.10,0x2a2d32,{noEdge:true});
  mb.add('box',hx+s*.20,.06,hz-.40,.045,.05,.10,0x2a2d32,{noEdge:true});
  mb.add('box',hx+s*.12,.22,hz+.16,.03,.20,.04,0x3a3f45,{noEdge:true});
  mb.add('box',hx+s*.12,.22,hz-.28,.03,.20,.04,0x3a3f45,{noEdge:true});
  mb.add('box',hx+s*.19,.34,hz+.02,.01,.20,.42,0xd8dee6,{noEdge:true});
  mb.add('box',hx+s*.19,.24,hz+.02,.02,.03,.06,0x2a2d32,{noEdge:true});
 }
 mb.add('box',hx,.60,hz-.30,.02,.06,.02,0xd83a34,{glass:true});
 mb.add('box',hx,.16,hz-.02,.02,.02,.30,0xc9ccd0,{noEdge:true});
};

B.airport=(mb,r,th,o)=>{
 o.wall=0xe2e6ea;
 const asp=0x3a3d43,conc=0xa2a7ab,white=0xeeeeea,glass=0x7fb6d6;
 // apron / airfield slab
 mb.add('box',0,0,0,6.2,.05,4.4,conc,{noEdge:true});
 mb.add('box',0,.05,0,6.0,.02,4.2,0x8f959b,{noEdge:true});
 // runway with centre dashes and threshold bars
 mb.add('box',0,.07,-1.50,5.9,.07,1.55,asp);
 for(let i=-2.5;i<=2.5;i+=.86)mb.add('box',i,.135,-1.55,.52,.008,.10,white,{noEdge:true});
 for(const sx of[-2.75,2.75])for(let k=-2;k<=2;k++)
  mb.add('box',sx,.135,-1.55+k*.24,.42,.008,.10,white,{noEdge:true});
 // taxiway with a yellow lead-in line
 mb.add('box',-.4,.07,-.42,1.15,.06,.95,asp);
 mb.add('box',-.4,.135,-.42,.10,.008,.95,0xe8c65a,{noEdge:true});
 // terminal with a glazed frontage
 mb.add('box',.5,.05,1.40,3.1,1.05,1.4,0xdfe3e8);
 mb.add('box',.5,1.10,1.40,3.2,.10,1.5,0xb2b8c0,{noEdge:true});
 mb.add('box',.5,.34,2.11,2.6,.58,.04,glass,{glass:true});
 mb.add('box',.5,1.22,1.40,1.3,.32,.95,0x9aa2ac,{noEdge:true});
 mb.add('box',.5,1.54,1.40,.9,.06,.65,0x828a95,{noEdge:true});
 // control tower
 mb.add('cyl24',-2.30,.05,1.55,.26,2.10,.26,0xc4cad2);
 mb.add('cyl24',-2.30,2.15,1.55,.46,.36,.46,0x6f8fa8);
 mb.add('cyl24',-2.30,2.51,1.55,.52,.08,.52,0x5f6a74,{noEdge:true});
 mb.add('cyl',-2.30,2.59,1.55,.03,.40,.03,0xa8aeb6,{noEdge:true});
 // hangar with a barrel roof
 mb.add('box',2.25,.05,1.45,1.7,.72,1.3,0xa9b2bc);
 mb.add('dome',2.25,.77,1.45,.88,.40,.68,0x8f99a4,{noEdge:true});
 mb.add('box',2.25,.05,2.11,1.4,.60,.04,0x77808a,{noEdge:true});
 // a parked airliner on the apron
 const px=-.5,pz=-.55;
 mb.add('box',px,.34,pz,.62,.42,2.5,0xf3f5f7,{noEdge:true});
 mb.add('dome',px,.34,pz+1.24,.31,.21,.28,0xf3f5f7,{noEdge:true});
 mb.add('box',px,.30,pz,.07,.28,1.9,0xd6dbe1,{noEdge:true});
 mb.add('box',px,.31,pz-.10,3.05,.06,.52,0xe9ecf0,{noEdge:true});
 mb.add('box',px,.56,pz-.90,.05,.28,.50,0xd2d7dd,{noEdge:true});
 mb.add('box',px,.56,pz-.90,1.05,.05,.22,0xd2d7dd,{noEdge:true});
 for(const s of[-1,1])mb.add('box',px+s*.52,.22,pz-.05,.17,.17,.62,0xc9ced6,{noEdge:true});
 // windsock at the runway head
 mb.add('cyl',2.95,.05,-2.05,.03,1.05,.03,0xd8d4ca,{noEdge:true});
 mb.add('cone',2.95,1.10,-2.05,.14,.40,.14,0xe2602f,{rx:Math.PI/2,noEdge:true});
};

B.stadium=(mb,r,th,o)=>{
 // a real stadium: much wider and taller than an ordinary building
 o.wall=0xd8d0c0;
 mb.add('cyl',0,0,0,3.35,.55,3.35,0xb9b2a4);              // outer plinth
 mb.add('cyl',0,.55,0,3.15,.85,3.15,0xd8d0c0);             // lower stand
 mb.add('cyl',0,1.4,0,2.85,.7,2.85,0xc9c2b4);              // upper stand
 mb.add('cyl',0,2.1,0,2.5,.28,2.5,0xb9573b);               // terracotta rim
 mb.add('cyl',0,.6,0,2.2,.05,2.2,0x8fbf7a,{noEdge:true});  // pitch
 mb.add('cyl',0,.62,0,1.0,.04,1.0,0xa8cf92,{noEdge:true}); // inner pitch
 // pitch markings
 for(const s of[-1,1])mb.add('box',0,.66,s*.9,1.6,.02,.08,0xf4f4f2,{noEdge:true});
 mb.add('cyl',0,.66,0,.55,.02,.55,0xf4f4f2,{noEdge:true});
 // roof ring on pillars
 for(let i=0;i<10;i++){
  const a=i/10*6.283;
  mb.add('cyl',Math.sin(a)*3.0,1.6,Math.cos(a)*3.0,.07,1.5,.07,0xcfd3d8,{noEdge:true});
 }
 mb.add('cyl',0,3.1,0,3.1,.16,3.1,0xe3e8ed);
 mb.add('cyl',0,3.26,0,2.4,.06,2.4,0x8fbf7a,{noEdge:true});
 // eight floodlight towers
 for(let i=0;i<8;i++){
  const a=i/8*6.283,x=Math.sin(a)*3.3,z=Math.cos(a)*3.3;
  mb.add('cyl',x,.55,z,.06,3.1,.06,0xcfd3d8,{noEdge:true});
  mb.add('box',x,3.65,z,.42,.16,.1,0xfff2c0,{glass:true});
 }
};
B.library=(mb,r,th,o)=>{
 o.wall=0xe9e2cf;
 mb.add('box',0,0,0,2.5,.3,2.0,0xd8cfba);
 mb.add('box',0,.3,-.05,2.2,1.4,1.6,0xe9e2cf);
 mb.add('box',0,1.7,-.05,2.3,.12,1.7,0xd6cbb2);
 mb.add('prism',0,1.82,-.05,2.3,.6,1.7,0xc9bda2);
 for(let i=-1;i<=1;i++)mb.add('cyl',i*.55,.3,.72,.07,1.4,.07,0xf4efe2,{noEdge:true});
 mb.add('box',0,.3,.76,.85,.9,.06,0x6b5b45);
 mb.win(-.75,1.0,-.86,.4,.5,1);mb.win(.75,1.0,-.86,.4,.5,1);
 mb.add('box',0,1.9,-.05,.5,.2,.05,0xd8b24a,{noEdge:true});
};
B.museum=(mb,r,th,o)=>{
 o.wall=0xece6d6;
 mb.add('box',0,0,0,2.6,.25,2.2,0xd8cfba);
 mb.add('box',0,.25,-.05,2.3,1.6,1.7,0xece6d6);
 mb.add('box',0,1.85,-.05,2.4,.12,1.8,0xd6cbb2);
 mb.add('dome',0,1.97,-.05,.9,.55,.9,0x3a8f86);
 mb.add('cyl',0,2.45,-.05,.08,.35,.08,0xd8b24a,{noEdge:true});
 for(const x of[-1.05,1.05])mb.add('box',x,.25,.72,.22,1.5,.22,0xf4efe2);
 mb.add('box',0,.25,.78,1.0,.95,.06,0x4a3a2a);
 mb.win(0,1.3,-.9,.6,.6,1);
};
B.playground=(mb,r,th,o)=>{
 o.wall=0xd8c9a8;
 mb.add('box',0,0,0,2.5,.03,2.5,0xd8c9a8,{noEdge:true});
 for(const x of[-.7,-.25])mb.add('cyl',x,0,-.45,.05,.9,.05,0x8a5a36,{noEdge:true});
 mb.add('box',-.47,.9,-.45,.55,.05,.05,0x8a5a36,{noEdge:true});
 mb.add('box',-.6,.45,-.45,.02,.4,.02,0x8a5a36,{noEdge:true});mb.add('box',-.32,.45,-.45,.02,.4,.02,0x8a5a36,{noEdge:true});
 mb.add('box',-.46,.05,-.45,.16,.03,.14,0x2f6f9f,{noEdge:true});
 mb.add('box',.55,.35,.45,.28,.05,.9,0xd9534f,{rx:.42});
 mb.add('cyl',.55,.7,.05,.03,.35,.03,0xcfd3d8,{noEdge:true});
 mb.add('cyl',.95,0,-.55,.03,.65,.03,0x8a5a36,{noEdge:true});mb.add('torus',.95,.65,-.55,.22,.22,.22,0xd9534f,{ry:Math.PI/2,noEdge:true});
};
B.post=(mb,r,th,o)=>{
 o.wall=0xdfe8e0;
 mb.add('box',0,0,0,2.0,1.1,1.7,0xdfe8e0);
 mb.add('box',0,1.1,0,2.1,.12,1.8,0x2f6f5f);
 mb.add('box',0,.92,0,2.06,.16,.06,0xd9534f,{noEdge:true});
 mb.add('box',0,0,.87,.6,.75,.06,0x34475a);
 mb.win(-.68,.6,.86,.4,.35,0);mb.win(.68,.6,.86,.4,.35,0);
 mb.add('box',0,1.22,.45,.55,.3,.08,0xf1f1ee);
 mb.add('box',0,1.35,.5,.3,.1,.02,0x2f6f5f,{noEdge:true});
};
B.bank=(mb,r,th,o)=>{
 o.wall=0xe6e2d8;
 mb.add('box',0,0,0,2.4,.28,2.0,0xcfc8b8);
 mb.add('box',0,.28,-.05,2.2,1.3,1.6,0xe6e2d8);
 mb.add('box',0,1.58,-.05,2.3,.14,1.7,0xb9ad96);
 for(let i=-1;i<=1;i++)mb.add('cyl',i*.6,.28,.7,.08,1.3,.08,0xf4efe2,{noEdge:true});
 mb.add('box',0,.28,.74,.7,.85,.06,0x3a3f46);
 mb.add('box',0,1.32,-.05,1.2,.22,.06,0x1f6f4a,{noEdge:true});
 mb.add('cyl',0,1.72,-.05,.12,.5,.12,0xd8b24a,{noEdge:true});
};
B.temple=(mb,r,th,o)=>{
 o.wall=0xf1e6d0;
 mb.add('box',0,0,0,2.2,.3,2.0,0xd8cfba);
 mb.add('box',0,.3,-.1,1.7,.9,1.5,0xf1e6d0);
 mb.add('box',0,1.2,-.1,1.85,.12,1.6,0xd6cbb2);
 for(let i=0;i<4;i++)mb.add('box',0,1.32+i*.28,-.1,1.15-i*.22,.28,1.05-i*.2,0xe8dcc0);
 mb.add('dome',0,2.44,-.1,.34,.3,.34,0xd8b24a);
 mb.add('cyl',0,2.72,-.1,.05,.35,.05,0xd8b24a,{noEdge:true});
 mb.add('box',0,3.05,-.1,.22,.12,.02,0xd9534f,{noEdge:true});
 mb.add('box',0,.3,.68,.6,.7,.06,0x8a5a36);
 for(const x of[-.75,.75])mb.add('cyl',x,.3,.7,.06,.6,.06,0xf4efe2,{noEdge:true});
 lamp(mb,-1.0,1.0);lamp(mb,1.0,1.0);
};
B.mosque=(mb,r,th,o)=>{
 o.wall=0xf2efe6;
 mb.add('box',0,0,0,2.2,.9,1.8,0xf2efe6);
 mb.add('box',0,.9,0,2.3,.12,1.9,0xe3ddcd);
 mb.add('dome',0,1.02,0,.85,.7,.85,0x2f8f7a);
 mb.add('cyl',0,1.72,0,.06,.28,.06,0xd8b24a,{noEdge:true});
 for(const x of[-1.02,1.02]){
  mb.add('cyl',x,0,.7,.13,1.9,.13,0xf2efe6);
  mb.add('dome',x,1.9,.7,.15,.18,.15,0x2f8f7a);
 }
 mb.add('box',0,0,1.0,.5,.7,.06,0x2f8f7a);
 mb.add('box',0,.55,1.0,.3,.25,.04,0x2f8f7a,{noEdge:true});
 mb.add('box',0,.9,1.0,.9,.16,.04,0xe3ddcd,{noEdge:true});
};
B.church=(mb,r,th,o)=>{
 o.wall=0xf4f1e8;
 mb.add('box',0,0,0,1.8,1.2,2.2,0xf4f1e8);
 mb.add('prism',0,1.2,0,1.9,.7,2.3,0x8a4a3a);
 mb.add('box',0,0,-1.15,.9,2.2,.9,0xf4f1e8);
 mb.add('prism',0,2.2,-1.15,1.0,1.0,1.0,0x8a4a3a);
 mb.add('box',0,3.2,-1.15,.06,.4,.06,0xd8b24a,{noEdge:true});
 mb.add('box',0,3.38,-1.15,.26,.06,.06,0xd8b24a,{noEdge:true});
 mb.win(0,.9,1.11,.4,.6,0);mb.win(-.91,.8,0,.3,.5,3);mb.win(.91,.8,0,.3,.5,2);
 mb.add('box',0,0,1.13,.42,.8,.06,0x6b4a32);
 mb.add('cyl',.62,2.1,-1.15,.28,.03,.28,0xf4f1e8,{rx:Math.PI/2});
};
B.mall=(mb,r,th,o)=>{
 o.wall=0xe3e7ec;
 mb.add('box',0,0,0,2.6,1.3,2.2,0xe3e7ec);
 mb.add('box',0,1.3,0,2.7,.14,2.3,0xc9d0d8);
 mb.add('box',0,1.44,-.25,1.7,.5,1.1,0xb9c2cc);
 mb.add('box',0,1.94,-.25,1.8,.08,1.2,0x2f6f9f,{noEdge:true});
 facade(mb,2.6,2.2,.3,1,.8,4,.4,.5,0x86b4d2,true);
 mb.add('box',0,0,1.12,1.0,1.0,.06,0x34475a);
 mb.add('box',0,1.05,1.16,.8,.18,.04,0xf2c14e,{glass:true});
 mb.add('box',0,2.02,1.0,1.2,.28,.06,0xd9534f);
 for(const x of[-1.0,1.0])mb.add('box',x,0,1.3,.5,.02,.5,0x8f959b,{noEdge:true});
};
B.cinema=(mb,r,th,o)=>{
 o.wall=0x2f3440;
 mb.add('box',0,0,0,2.4,1.2,2.0,0x2f3440);
 mb.add('box',0,1.2,0,2.5,.12,2.1,0x1f242e);
 mb.add('box',0,1.32,0,1.6,.5,1.4,0x3a4150);
 mb.add('box',0,1.0,.98,1.4,.28,.06,0xd9534f,{glass:true});
 mb.add('box',0,0,1.02,.8,.9,.06,0x11151c);
 for(const x of[-1.0,1.0])mb.add('cyl',x,1.32,.6,.05,.9,.05,0xcfd3d8,{noEdge:true});
 mb.add('box',0,1.36,1.02,.9,.2,.03,0xf2c14e,{glass:true});
};
B.water=(mb,r,th,o)=>{
 o.wall=0xdfe3e8;
 for(const x of[-.6,.6])for(const z of[-.6,.6])mb.add('cyl',x,0,z,.07,1.5,.07,0xb9c2cc,{noEdge:true});
 mb.add('cyl',0,1.5,0,.9,.9,.9,0xdfe3e8);
 mb.add('dome',0,2.4,0,.9,.35,.9,0xb9c2cc);
 mb.add('cyl',0,0,0,.12,.5,.12,0x9aa3ac);
 mb.add('box',0,0,0,.8,.12,.8,0x9aa3ac,{noEdge:true});
 mb.add('cyl',0,2.75,0,.04,.3,.04,0x9aa3ac,{noEdge:true});
};
B.power=(mb,r,th,o)=>{
 o.wall=0xb9c2cc;
 mb.add('box',0,0,0,2.3,.1,1.9,0x8f959b,{noEdge:true});
 for(const x of[-.7,.1,.9]){
  mb.add('box',x,.1,-.3,.5,.8,.4,0x6c7681);
  mb.add('cyl',x,.9,-.3,.1,.25,.1,0xd8b24a,{noEdge:true});
 }
 for(const x of[-1.05,1.05])for(const z of[-.85,.85])mb.add('cyl',x,.1,z,.05,1.1,.05,0xcfd3d8,{noEdge:true});
 mb.add('box',0,1.2,0,2.4,.08,2.0,0xcfd3d8);
 mb.add('box',0,0,.75,1.2,.5,.06,0x8f959b);
 mb.add('box',0,1.28,0,.5,.3,.5,0x9aa3ac);
};
B.waste=(mb,r,th,o)=>{
 o.wall=0x8a8f95;
 mb.add('box',0,0,0,2.4,.2,2.0,0x8f959b,{noEdge:true});
 mb.add('box',0,.2,-.2,1.8,.9,1.4,0x8a8f95);
 mb.add('box',0,1.1,-.2,1.9,.1,1.5,0x6c7681);
 mb.add('cyl',.65,.2,.6,.3,.8,.3,0x6c7681);mb.add('dome',.65,1.0,.6,.3,.2,.3,0x8a8f95);
 for(const x of[-.55,-.05,.45])mb.add('box',x,.2,.72,.32,.26,.26,0x3f8f5f,{noEdge:true});
 mb.add('box',0,1.2,-.2,.5,.35,.5,0x9aa3ac);
};
B.signal=(mb,r,th,o)=>{o.wall=0x2b3034};
B.railline=(mb,r,th,o)=>{o.wall=0x6b655c};
B.metroline=(mb,r,th,o)=>{o.wall=0xc4cad0};
B.railtunnel=(mb,r,th,o)=>{o.wall=0x8f8578};
B.metrotunnel=(mb,r,th,o)=>{o.wall=0x8f8578};
B.trafficpost=(mb,r,th,o)=>{
 // kept on the kerb (x +1.05) so cars drive past it, never through it
 o.wall=0xf4f1ea;
 const X=1.05;
 mb.add('box',X,0,0,.55,.06,1.5,0x9aa0a6,{noEdge:true});
 mb.add('box',X,0,-.45,.9,1.15,.9,0xf4f1ea);
 mb.add('box',X,1.15,-.45,1.0,.1,1.0,0x2f6f9f);
 mb.add('box',X-.45,.55,-.4,.04,.4,.6,0x8fbfdc,{glass:true});
 mb.add('cyl',X,0,.55,.04,1.5,.04,0xcfd3d8,{noEdge:true});
 mb.add('box',X,1.5,.55,.5,.3,.04,0x2f6f9f);
 // the officer on duty: same build as the other people, khaki uniform + white cap
 const OX=X-.05,OZ=.15,uni=0x8a7a4a,uniD=0x6f6238,skin=0xf1c9a5;
 mb.add('cyl',OX-.09,0,OZ,.06,.85,.06,uniD,{noEdge:true});
 mb.add('cyl',OX+.09,0,OZ,.06,.85,.06,uniD,{noEdge:true});
 mb.add('box',OX-.09,.01,OZ+.04,.11,.07,.26,0x2a2c30,{noEdge:true});
 mb.add('box',OX+.09,.01,OZ+.04,.11,.07,.26,0x2a2c30,{noEdge:true});
 mb.add('box',OX,.85,OZ,.42,.6,.22,uni);
 mb.add('box',OX,.83,OZ,.44,.08,.24,0x2a2c30,{noEdge:true});
 mb.add('cyl',OX-.26,1.42,OZ,.055,.58,.055,uni,{noEdge:true});
 mb.add('cyl',OX+.26,1.42,OZ,.055,.58,.055,uni,{noEdge:true});
 mb.add('box',OX+.30,1.92,OZ,.14,.14,.14,skin,{noEdge:true});
 mb.add('dome',OX,1.45,OZ,.12,.24,.12,skin);
 mb.add('box',OX,1.66,OZ,.26,.07,.26,0xf4f4f2,{noEdge:true});
 mb.add('box',OX,1.63,OZ+.14,.22,.04,.12,0x2f6f9f,{noEdge:true});
};
B.parliament=(mb,r,th,o)=>{
 o.wall=0xece5d4;
 mb.add('box',0,0,0,2.9,.3,2.4,0xd8cfba);
 mb.add('box',0,.3,0,2.7,.3,2.2,0xe4dbc6);
 mb.add('box',0,.6,-.1,2.4,1.7,1.8,0xece5d4);
 mb.add('box',0,2.3,-.1,2.5,.14,1.9,0xd6cbb2);
 mb.add('prism',0,2.44,-.1,2.56,.9,1.95,0xc9bda2);
 for(let i=-2;i<=2;i++)mb.add('cyl',i*.46,.6,.7,.1,1.7,.1,0xf4efe2,{noEdge:true});
 mb.add('box',0,2.3,.7,2.4,.14,.28,0xe8e0cc);
 mb.add('box',0,.6,.74,1.2,.18,.24,0xd8cfba);
 mb.add('cyl',0,3.34,-.1,.07,.8,.07,0xd8b24a,{noEdge:true});
 mb.add('box',0,4.1,-.1,.5,.3,.06,0xe0702a,{glass:true});
};
B.bikeshowroom=(mb,r,th,o)=>{
 o.wall=0xe8eef2;
 mb.add('box',0,0,0,2.4,.1,2.0,0x8f959b,{noEdge:true});
 mb.add('box',0,.1,-.35,2.2,1.3,1.3,0xe8eef2);
 mb.add('box',0,1.4,-.35,2.3,.14,1.4,0x2f6f9f);
 mb.add('box',0,.15,.62,2.2,.02,1.0,0x9aa0a6,{noEdge:true});
 for(const x of[-.55,.55]){mb.add('cyl',x,.17,.62,.28,.16,.28,0x1b1d21);mb.add('cyl',x-.0,.2,.62,.24,.12,.24,0x9aa0a6,{noEdge:true})}
 mb.add('box',0,.9,.32,1.8,.5,.05,0x8fbfdc,{glass:true});
 mb.add('box',0,1.58,-.35,1.6,.3,.06,0xd9534f,{glass:true});
};
B.carshowroom=(mb,r,th,o)=>{
 o.wall=0xeef2f6;
 mb.add('box',0,0,0,2.6,.1,2.2,0x8f959b,{noEdge:true});
 mb.add('box',0,.1,-.4,2.4,1.5,1.5,0xeef2f6);
 mb.add('box',0,1.6,-.4,2.5,.14,1.6,0x2f6f9f);
 mb.add('box',0,.15,.72,2.4,.02,1.1,0x9aa0a6,{noEdge:true});
 for(const x of[-.7,.1]){mb.add('box',x,.18,.72,.5,.2,1.0,0xd9534f);mb.add('box',x,.38,.68,.46,.14,.5,0x31485f)}
 mb.add('box',0,1.0,.32,2.0,.6,.05,0x8fbfdc,{glass:true});
 mb.add('box',0,1.78,-.4,1.8,.3,.06,0x2f6f9f,{glass:true});
};
B.business=(mb,r,th,o)=>{
 o.wall=0xe9e3d6;
 mb.add('box',0,0,0,2.3,1.2,1.9,0xe9e3d6);
 mb.add('box',0,1.2,0,2.4,.14,2.0,0x8a5a46);
 mb.add('box',0,0,1.0,.9,.75,.06,0x34475a);
 mb.add('box',0,.78,1.06,2.0,.34,.1,0xd9534f,{noEdge:true});
 for(let i=-2;i<=2;i++)mb.add('box',i*.4,.78,1.12,.2,.34,.04,0xf4f4f2,{noEdge:true});
 mb.add('box',0,1.42,1.02,1.6,.4,.06,0x2f6f9f);
 mb.win(-.65,.6,1.0,.4,.4,0);mb.win(.65,.6,1.0,.4,.4,0);
 mb.add('cyl',.95,1.34,-.5,.03,1.0,.03,0xcfd3d8,{noEdge:true});
 mb.add('plane',1.15,1.9,-.5,.45,.28,1,0x2f6f9f);
};
B.party=(mb,r,th,o)=>{
 o.wall=0xf1ece0;
 mb.add('box',0,0,0,1.9,1.1,1.6,0xf1ece0);
 mb.add('box',0,1.1,0,2.0,.12,1.7,0xb9573b);
 mb.add('box',0,0,.82,.6,.75,.06,0x34475a);
 mb.win(-.55,.6,.81,.4,.35,0);mb.win(.55,.6,.81,.4,.35,0);
 mb.add('cyl',.85,1.22,-.4,.03,1.1,.03,0xcfd3d8,{noEdge:true});
 mb.add('plane',1.05,1.9,-.4,.5,.3,1,0xd9534f);
 mb.add('box',0,1.22,.55,.8,.24,.05,0xf2c14e,{glass:true});
};
B.railline=(mb,r,th,o)=>{o.wall=0x6b655c};
B.metroline=(mb,r,th,o)=>{o.wall=0xc4cad0};
function bGeo(b,gx,gz){
 if(b.mb)return b.mb;
 if(b.stack&&b.stack.length){b.mb=floorMB(b,gx,gz);return b.mb}   // a house that grew upwards
 const mb=new MB(),o={wall:b.wall};
 const th=THEMES[b.style||themeName(gx,gz)];
 B[b.kind](mb,rng32(b.seed),th,o);b.wall=o.wall;
 b.mb=mb.freeze();return b.mb;
}
// A floor added on top rebuilds the house as one taller building: the same
// footprint, one more storey, and the roof moved up to the new top. Nothing
// of the old roof is left poking out under the new floor.
function floorMB(b,gx,gz){
 const mb=new MB(),th=THEMES[b.style||themeName(gx,gz)];
 const probe=new MB();B[b.kind](probe,rng32(b.seed),th,{wall:b.wall});probe.freeze();
 let mnx=1e9,mxx=-1e9,mnz=1e9,mxz=-1e9;
 for(let i=0;i<probe.p.length;i+=3){const x=probe.p[i],z=probe.p[i+2];
  if(x<mnx)mnx=x;if(x>mxx)mxx=x;if(z<mnz)mnz=z;if(z>mxz)mxz=z}
 const w=Math.max(1.6,(mxx-mnx)*.92),d=Math.max(1.5,(mxz-mnz)*.92);
 const wall=b.wall||0xe8d9b5,trim=0xd8cdb5,stone=0xb9ab92;
 const base=b.kind==='apartment'?4+((rng32(b.seed)()*3)|0):1;   // the storeys the house already had
 const floors=base+(b.stack?b.stack.length:0),FH=b.kind==='apartment'?.88:.98;
 const G=.18+FH*1.12,top=G+(floors-1)*FH;
 mb.add('box',0,0,0,w+.12,.18,d+.12,stone);
 mb.add('box',0,.18,0,w,G-.18,d,wall);
 mb.add('box',0,.18,d/2+.012,.44,.8,.05,0x5a3a2a,{noEdge:true});
 mb.add('box',0,1.02,d/2+.12,.95,.07,.34,0x6b4a34,{noEdge:true});
 for(const s of[-1,1]){
  mb.win(s*w*.28,.18+FH*.5,d/2+.012,.36,.4,0);
  mb.win(s*w*.28,.18+FH*.5,-d/2-.012,.36,.4,1);
  mb.win(w/2+.012,.18+FH*.5,s*d*.24,.36,.4,2);
  mb.win(-w/2-.012,.18+FH*.5,s*d*.24,.36,.4,3);
 }
 for(let f=1;f<floors;f++){
  const y=G+(f-1)*FH,wy=y+FH*.52;
  mb.add('box',0,y,0,w,FH,d,wall);
  mb.add('box',0,y+FH,0,w+.09,.08,d+.09,trim,{noEdge:true});
  const n=Math.max(1,Math.round(w/.95)),m=Math.max(1,Math.round(d/.95));
  for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n;
   mb.win(x,wy,d/2+.012,.36,.4,0);mb.win(x,wy,-d/2-.012,.36,.4,1)}
  for(let i=0;i<m;i++){const z=-d/2+(i+.5)*d/m;
   mb.win(w/2+.012,wy,z,.36,.4,2);mb.win(-w/2-.012,wy,z,.36,.4,3)}
 }
 mb.add('box',0,top,0,w+.14,.1,d+.14,trim,{noEdge:true});
 for(const s of[-1,1]){
  mb.add('box',s*(w/2-.05),top+.1,0,.1,.3,d+.14,wall,{noEdge:true});
  mb.add('box',0,top+.1,s*(d/2-.05),w+.14,.3,.1,wall,{noEdge:true});
 }
 mb.add('box',-w*.2,top+.1,-d*.16,.5,.42,.5,trim,{noEdge:true});
 mb.add('cyl',w*.24,top+.1,d*.18,.2,.32,.2,0x3a8fb0);
 b.wall=wall;
 return mb.freeze();
}
// ===== BLOCK-BY-BLOCK HOUSE BUILDING =====
// A house is built one block at a time, the way a real house grows: put a
// block down, put the next block right beside it and the two become one
// bigger house. Every block that touches a block house joins that house.
const GRPKEY=b=>b&&b.kind==='hblock'?(b.grp||0):null;
function grpCells(gx,gz){
 const seed=peekCell(gx,gz),g=GRPKEY(seed.b);
 if(g===null)return [];
 const seen=new Set([ekey(gx,gz)]),out=[{gx,gz,c:seed}],q=[[gx,gz]];
 while(q.length){
  const p=q.pop();
  for(const d of DIRS){
   const nx=p[0]+d[0],nz=p[1]+d[1],k=ekey(nx,nz);
   if(seen.has(k))continue;seen.add(k);
   const c=peekCell(nx,nz);
   if(GRPKEY(c.b)!==g)continue;
   out.push({gx:nx,gz:nz,c});q.push([nx,nz]);
  }
 }
 return out;
}
function grpMaster(cells){
 let m=null;for(const q of cells)if(!m||q.gz<m.gz||(q.gz===m.gz&&q.gx<m.gx))m=q;
 return m;
}
const GRPFACE=[[0,1,0],[0,-1,1],[1,0,2],[-1,0,3]];
function hblockMB(cells,b){
 const m=grpMaster(cells),th=THEMES[b.style||themeName(m.gx,m.gz)],r=rng32(b.seed);
 const wall=b.wall||rp(r,th.wall),roof=rp(r,th.roof);
 const floors=1+((b.stack&&b.stack.length)||0),FH=1.15,H=floors*FH;
 let minx=1e9,maxx=-1e9,minz=1e9,maxz=-1e9;
 for(const q of cells){if(q.gx<minx)minx=q.gx;if(q.gx>maxx)maxx=q.gx;if(q.gz<minz)minz=q.gz;if(q.gz>maxz)maxz=q.gz}
 const longZ=(maxz-minz)>=(maxx-minx),set=new Set(cells.map(q=>ekey(q.gx,q.gz))),mb=new MB();
 // a full rectangle of blocks gets one roof over the whole house, an L-shaped
 // house gets a roof over every block, so no roof ever floats over bare ground
 const rect=cells.length===((maxx-minx+1)*(maxz-minz+1));
 for(const q of cells){
  const x=(q.gx-m.gx)*T,z=(q.gz-m.gz)*T;
  mb.add('box',x,0,z,T+.02,.18,T+.02,0xb9ab92,{noEdge:true});
  mb.add('box',x,.18,z,T+.02,H-.18,T+.02,wall);
  for(let f=1;f<floors;f++)mb.add('box',x,f*FH,z,T+.05,.07,T+.05,0xd8cdb5,{noEdge:true});
  if(!rect){
   if(th.flat)mb.add('box',x,H,z,T+.08,.12,T+.08,0xe3d9c3,{noEdge:true});
   else mb.add('prism',x,H,z,T+.14,.72+.2*r(),T+.14,roof,{ry:longZ?0:Math.PI/2});
  }
 }
 {
  const W=(maxx-minx+1)*T,D=(maxz-minz+1)*T,cx=((minx+maxx)/2-m.gx)*T,cz=((minz+maxz)/2-m.gz)*T,rh=.78+.24*r();
  if(rect){
   if(th.flat)mb.add('box',cx,H,cz,W+.1,.14,D+.1,0xe3d9c3,{noEdge:true});
   else if(longZ)mb.add('prism',cx,H,cz,W+.18,rh,D+.18,roof,{});
   else mb.add('prism',cx,H,cz,D+.18,rh,W+.18,roof,{ry:Math.PI/2});
  }
 }
 let door=null;
 for(const q of cells){for(const d of DIRS){
  if(set.has(ekey(q.gx+d[0],q.gz+d[1])))continue;
  if(!isRoadT(tPeek(q.gx+d[0],q.gz+d[1])))continue;
  door={q,d};break}
  if(door)break}
 if(!door)for(const q of cells){for(const d of DIRS){
  if(set.has(ekey(q.gx+d[0],q.gz+d[1])))continue;
  door={q,d};break}
  if(door)break}
 for(const q of cells){
  const x=(q.gx-m.gx)*T,z=(q.gz-m.gz)*T;
  for(const f of GRPFACE){
   const dx=f[0],dz=f[1],side=f[2];
   if(set.has(ekey(q.gx+dx,q.gz+dz)))continue;
   for(let l=0;l<floors;l++){
    if(l===0&&door&&door.q===q&&door.d[0]===dx&&door.d[1]===dz)continue;
    const y=l*FH+FH*.55;
    if(side<2)mb.win(x,y,z+dz*(T/2+.04),.5,.5,side);
    else mb.win(x+dx*(T/2+.04),y,z,.5,.5,side);
   }
  }
 }
 if(door){
  const x=(door.q.gx-m.gx)*T,z=(door.q.gz-m.gz)*T,dx=door.d[0],dz=door.d[1];
  if(dz){
   mb.add('box',x,.18,z+dz*(T/2+.01),.44,.8,.05,0x5a3a2a,{noEdge:true});
   mb.add('box',x,.02,z+dz*(T/2+.3),1,.12,.45,0xa8a292,{noEdge:true});
  }else{
   mb.add('box',x+dx*(T/2+.01),.18,z,.05,.8,.44,0x5a3a2a,{noEdge:true});
   mb.add('box',x+dx*(T/2+.3),.02,z,.45,.12,1,0xa8a292,{noEdge:true});
  }
 }
 return mb.freeze();
}
// boundary wall, entry gate, name board, bridge, fence
function wallMB(arms){
 const mb=new MB(),S=0xcfc3a8,D=0xa89c80;
 mb.add('box',0,0,0,.5,1.05,.5,S);mb.add('pyr',0,1.05,0,.62,.3,.62,D);
 for(const [dx,dz] of arms){
  if(dx){mb.add('box',dx*.875,0,0,1.25,.7,.26,S);mb.add('box',dx*.875,.7,0,1.25,.08,.34,D)}
  else{mb.add('box',0,0,dz*.875,.26,.7,1.25,S);mb.add('box',0,.7,dz*.875,.34,.08,1.25,D)}
 }
 return mb;
}
const GATE=(()=>{
 const mb=new MB(),S=0xd8cdb0,D=0x9a8f74,R=0xb23a2b;
 for(const s of[-1,1]){mb.add('box',0,0,s*1.2,.7,.3,.7,D);mb.add('box',0,.3,s*1.2,.55,2.2,.55,S);mb.add('pyr',0,2.5,s*1.2,.75,.55,.75,R);mb.add('dome',0,.3,s*1.2,.01,.01,.01,S,{noEdge:true})}
 mb.add('box',0,2.0,0,.5,.5,2.95,S);mb.add('prism',0,2.5,0,.6,.45,3.0,R);mb.add('box',.28,1.5,0,.04,.45,1.9,0xe8dcc0);
 mb.add('box',0,1.55,-.9,.5,.02,.02,0x9a8f74,{noEdge:true});
 for(const s of[-1,1])mb.add('dome',0,2.05,s*1.2,.11,.11,.11,0xffe9a8,{glass:true});
 return mb.freeze();
})();
// ---- rail and metro lines: geometry follows the neighbours, so the track joins up ----
function cellB(gx,gz){
 const c=loadedCell(gx,gz);
 if(c)return c.b;
 const e=edits.get(ekey(gx,gz));
 return e&&e.kind?{kind:e.kind}:null;
}
const RAILK={railline:1,railtunnel:1},METROK={metroline:1,metrotunnel:1,metro:1};
const railAt=(gx,gz)=>{const b=cellB(gx,gz);return !!(b&&RAILK[b.kind])};
const metroAt=(gx,gz)=>{const b=cellB(gx,gz);return !!(b&&METROK[b.kind])};
function lineMask(gx,gz,kind){
 const set=kind==='railline'?RAILK:METROK;
 const at=(x,z)=>{const b=cellB(x,z);return !!(b&&set[b.kind])};
 let m=0;if(at(gx,gz+1))m|=1;if(at(gx,gz-1))m|=2;if(at(gx+1,gz))m|=4;if(at(gx-1,gz))m|=8;
 return m||5;
}
const RAILMB={},RAILBMB={},METROMB={};
// rail carried over water on a bridge deck with piers
function railBridgeMB(mask){
 if(RAILBMB[mask])return RAILBMB[mask];
 const mb=new MB();
 for(const s of [-1,1])mb.add('cyl',0,0,s*.8,.17,.46,.17,0xb9b2a4,{noEdge:true});
 mb.add('box',0,.45,0,2.92,.14,2.92,0xd8d0c0);
 mb.add('box',0,.59,0,2.6,.04,2.6,0x9aa0a6,{noEdge:true});
 if(mask&3)for(const sx of[-.45,.45])mb.add('box',sx,.65,0,.1,.1,3,0xa8aeb4,{noEdge:true});
 if(mask&12)for(const sz of[-.45,.45])mb.add('box',0,.65,sz,3,.1,.1,0xa8aeb4,{noEdge:true});
 if(!(mask&1))mb.add('box',0,.6,1.4,2.92,.22,.1,0xeff2f5,{noEdge:true});
 if(!(mask&2))mb.add('box',0,.6,-1.4,2.92,.22,.1,0xeff2f5,{noEdge:true});
 if(!(mask&4))mb.add('box',1.4,.6,0,.1,.22,2.92,0xeff2f5,{noEdge:true});
 if(!(mask&8))mb.add('box',-1.4,.6,0,.1,.22,2.92,0xeff2f5,{noEdge:true});
 return RAILBMB[mask]=mb.freeze();
}
const METRO_Y=4.15;
function railMB(mask){
 if(RAILMB[mask])return RAILMB[mask];
 const mb=new MB();
 mb.add('box',0,.01,0,2.96,.05,2.96,0x6b655c,{noEdge:true});
 const armZ=()=>{
  for(const sx of[-.45,.45])mb.add('box',sx,.13,0,.1,.1,3,0xa8aeb4,{noEdge:true});
  for(let i=-1;i<=1;i++)mb.add('box',0,.08,i*.95,2.1,.06,.18,0x5a4a34,{noEdge:true});
 };
 const armX=()=>{
  for(const sz of[-.45,.45])mb.add('box',0,.13,sz,3,.1,.1,0xa8aeb4,{noEdge:true});
  for(let i=-1;i<=1;i++)mb.add('box',i*.95,.08,0,.18,.06,2.1,0x5a4a34,{noEdge:true});
 };
 if(mask&3)armZ();
 if(mask&12)armX();
 if(!(mask&3)&&!(mask&12))armZ();
 return RAILMB[mask]=mb.freeze();
}
function metroMB(mask){
 if(METROMB[mask])return METROMB[mask];
 const mb=new MB(),H=METRO_Y;
 mb.add('cyl',0,0,0,.27,H,.27,0xc4cad0);
 mb.add('box',0,H,0,2.96,.16,2.96,0xe3e8ed);
 mb.add('box',0,H+.16,0,2.7,.04,2.7,0x9aa0a6,{noEdge:true});
 if(mask&3)for(const sx of[-.45,.45])mb.add('box',sx,H+.22,0,.1,.1,3,0x8f959b,{noEdge:true});
 if(mask&12)for(const sz of[-.45,.45])mb.add('box',0,H+.22,sz,3,.1,.1,0x8f959b,{noEdge:true});
 if(!(mask&1))mb.add('box',0,H+.18,1.4,2.96,.26,.12,0xeff2f5,{noEdge:true});
 if(!(mask&2))mb.add('box',0,H+.18,-1.4,2.96,.26,.12,0xeff2f5,{noEdge:true});
 if(!(mask&4))mb.add('box',1.4,H+.18,0,.12,.26,2.96,0xeff2f5,{noEdge:true});
 if(!(mask&8))mb.add('box',-1.4,H+.18,0,.12,.26,2.96,0xeff2f5,{noEdge:true});
 return METROMB[mask]=mb.freeze();
}

// raised kerbs along every side of a road tile that is not another road
const KERBMB=[];
function roadMaskAt(gx,gz){
 return (isRoadT(tPeek(gx-1,gz))?1:0)|(isRoadT(tPeek(gx+1,gz))?2:0)|(isRoadT(tPeek(gx,gz-1))?4:0)|(isRoadT(tPeek(gx,gz+1))?8:0);
}
function kerbMB(m){
 if(KERBMB[m])return KERBMB[m];
 const mb=new MB(),SW=.45,KW=.14,KH=.10,base=0xb3aea0,cap=0xcbc6b8;
 const c=1.5-SW+KW/2;
 const run=(x,z,sx,sz)=>{
  mb.add('box',x,0.03,z,sx,KH,sz,base,{noEdge:true});
  mb.add('box',x,0.03+KH,z,sx+.04,.025,sz+.04,cap,{noEdge:true});
 };
 if(!(m&1))run(-c,0,KW,3);
 if(!(m&2))run(c,0,KW,3);
 if(!(m&4))run(0,-c,3,KW);
 if(!(m&8))run(0,c,3,KW);
 return KERBMB[m]=mb.freeze();
}

// ---- rocky hills ----
const HILLMB=[];
// ---- rock kernels -------------------------------------------------
// A subdivided icosahedron pushed around by three octaves of 3-D value
// noise: lumpy like weathered stone rather than spiky like a crystal.
// High-detail kernels for crags and shoulders, low-detail for debris.
const ROCKVAR=(function(){
 const out=[],R=rng32(90210);
 const h3=(x,y,z,s)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(z|0,1442695041)^Math.imul(s|0,2246822519);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295};
 function nz3(x,y,z,s){
  const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z);
  const xf=x-xi,yf=y-yi,zf=z-zi;
  const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf);
  const c=(a,b,d)=>h3(xi+a,yi+b,zi+d,s);
  const x00=c(0,0,0)+(c(1,0,0)-c(0,0,0))*u,x10=c(0,1,0)+(c(1,1,0)-c(0,1,0))*u;
  const x01=c(0,0,1)+(c(1,0,1)-c(0,0,1))*u,x11=c(0,1,1)+(c(1,1,1)-c(0,1,1))*u;
  const y0=x00+(x10-x00)*v,y1=x01+(x11-x01)*v;
  return y0+(y1-y0)*w;
 }
 for(let v=0;v<12;v++){
  const det=v<8?2:1;
  const g=new THREE.IcosahedronGeometry(1,det);
  const pos=Array.from(g.attributes.position.array);
  const seen=new Map(),seed=v*37+5;
  // fracture planes: each boulder is the sphere with a handful of flat
  // cuts taken off it, which gives real arrises instead of a round blob
  const planes=[],np=8+(v%4);
  for(let i=0;i<np;i++){
   const a=R()*6.2832,bb=(R()*2-1)*0.85;
   let nx=Math.cos(a)*Math.cos(bb),ny=Math.sin(bb)*0.9+0.22,nz=Math.sin(a)*Math.cos(bb);
   const L=Math.hypot(nx,ny,nz)||1;
   planes.push([nx/L,ny/L,nz/L,0.58+R()*0.28]);
  }
  for(let i=0;i<pos.length;i+=3){
   const x=pos[i],y=pos[i+1],z=pos[i+2];
   const k=x.toFixed(3)+'|'+y.toFixed(3)+'|'+z.toFixed(3);
   let q=seen.get(k);
   if(q===undefined){
    const lump=0.55*nz3(x*1.9+seed,y*1.9+seed,z*1.9+seed,11)
             +0.30*nz3(x*4.2+seed,y*4.2+seed,z*4.2+seed,23)
             +0.15*nz3(x*8.6+seed,y*8.6+seed,z*8.6+seed,37);
    let px=x*(0.96+0.12*lump),py=y*(0.96+0.12*lump),pz=z*(0.96+0.12*lump);
    // heavier, wider base before the cuts are taken
    const w=1+0.16*Math.max(0,0.35-py);
    px*=w;pz*=w;
    for(let j=0;j<planes.length;j++){
     const pl=planes[j],d=px*pl[0]+py*pl[1]+pz*pl[2];
     if(d>pl[3]){const e=d-pl[3];px-=pl[0]*e;py-=pl[1]*e;pz-=pl[2]*e}
    }
    q=[px,py*0.92,pz];seen.set(k,q);
   }
   pos[i]=q[0];pos[i+1]=q[1];pos[i+2]=q[2];
  }
  const nrm=new Array(pos.length).fill(0);
  for(let i=0;i<pos.length;i+=9){
   const ax=pos[i+3]-pos[i],ay=pos[i+4]-pos[i+1],az=pos[i+5]-pos[i+2];
   const bx=pos[i+6]-pos[i],by=pos[i+7]-pos[i+1],bz=pos[i+8]-pos[i+2];
   let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
   const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
   for(let k=0;k<3;k++){nrm[i+k*3]=nx;nrm[i+k*3+1]=ny;nrm[i+k*3+2]=nz}
  }
  g.dispose();
  out.push({p:pos,n:nrm,det});
 }
 return out;
})();

function rockShade(type,up,wy,seed,R,tone,warm,grain){
 if(type==='earth'){
  const n=.5+.5*Math.sin(wy*5.3+seed*.9);
  let L=.052+.030*n+.014*(R()-.5);
  let r=L*1.55,g=L*1.08,b=L*.60;
  const grass=sstep(.30,.85,up)*.50;
  r=r*(1-grass)+.048*grass;g=g*(1-grass)+.096*grass;b=b*(1-grass)+.026*grass;
  return [r,g,b];
 }
 // strata banding down the rock face
 const strata=.5+.5*Math.sin(wy*7.5+seed*.7);
 // stone grain: fine per-facet speckle keeps flat faces from looking plastic
 const band=.5+.5*Math.sin(wy*21.0+seed*1.7);
 let L=(.082+.058*strata+.022*band+.022*(R()-.5))*(tone||1)*(0.78+0.44*grain);
 let r=L*1.10,g=L*1.05,b=L*.97;
 r*=(1+(warm||0)*.22);b*=(1-(warm||0)*.24);
 // sunlit tops read warm and light, shaded sides cool and dark
 const sun=sstep(-.55,.80,up);
 r*=0.68+0.58*sun;g*=0.70+0.55*sun;b*=0.76+0.46*sun;
 // lichen and moss on the ledges, broken up by grain
 const moss=sstep(.18,.80,up)*(.45+.35*grain);
 r=r*(1-moss)+.086*moss;g=g*(1-moss)+.138*moss;b=b*(1-moss)+.046*moss;
 // crevices and undersides go dark
 const crev=sstep(-.02,-.70,up)*.48;
 r*=1-crev;g*=1-crev;b*=1-crev;
 // soil splashed up around the base
 if(type==='rock'||type==='scree'){
  const soil=clamp((.34-wy)*1.9,0,.55);
  r=r*(1-soil)+.082*soil;g=g*(1-soil)+.062*soil;b=b*(1-soil)+.038*soil;
 }
 if(type==='scree'){r*=1.06;g*=1.04;b*=.95}
 return [r,g,b];
}
const hshg=(x,y,z)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(z|0,1442695041);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295};
function addRock(mb,src,x,y,z,sx,sy,sz,ry,rx,seed,type,tone,warm){
 _e.set(rx||0,ry||0,0);_q.setFromEuler(_e);_p.set(x,y,z);_s.set(sx,sy,sz);_m.compose(_p,_q,_s);
 _nm.getNormalMatrix(_m);
 const P=src.p,N=src.n,R=rng32(seed|0);
 for(let i=0;i<P.length;i+=9){
  _v.set(N[i],N[i+1],N[i+2]).applyMatrix3(_nm).normalize();
  const nx=_v.x,ny=_v.y,nz=_v.z;
  const cx=(P[i]+P[i+3]+P[i+6])/3,cy=(P[i+1]+P[i+4]+P[i+7])/3,cz=(P[i+2]+P[i+5]+P[i+8])/3;
  const wy=cy*sy+y;
  const grain=hshg(cx*23+seed,cy*23+seed,cz*23+seed);
  const blotch=hshg(Math.floor(cx*3.1)+seed,Math.floor(cy*3.1)+seed,Math.floor(cz*3.1));
  const col=rockShade(type,ny,wy,seed,R,tone,warm,grain);
  const bl=0.90+0.20*blotch;
  // contact shadow where the mass meets the ground
  const contact=0.62+0.38*sstep(-0.02,0.30,wy);
  col[0]*=bl*contact;col[1]*=bl*contact;col[2]*=bl*contact;
  for(let k=0;k<9;k+=3){
   _v.set(P[i+k],P[i+k+1],P[i+k+2]).applyMatrix4(_m);
   mb.p.push(_v.x,_v.y,_v.z);mb.n.push(nx,ny,nz);mb.c.push(col[0],col[1],col[2]);
  }
 }
}

function hillMB(v,hb){
 const key=v*64+hb;
 if(HILLMB[key])return HILLMB[key];
 const mb=new MB(),R=rng32(1000+v*977),seed=v*31+7;
 const H=hb/10;                        // 0.6 .. 1.7 across a cluster
 const tone=.88+R()*.24,warm=R()*.9-.25;
 // bare earth under the outcrop
 // (no dirt disc: the rock's own contact shading and the shadow map ground it)
 // the crag: one big leaning mass, the tallest thing on the tile
 const a0=R()*6.283,r0=.04+R()*.44;
 if(v!==5){
  const ch=Math.min((2.05+R()*.55)*H,3.15);
  addRock(mb,ROCKVAR[v%8],Math.cos(a0)*r0,-0.26,Math.sin(a0)*r0,
   (1.02+R()*.30)*H,ch,(.94+R()*.28)*H,R()*6.283,(R()-.5)*.20,seed+3,'rock',tone,warm);
  // on the crest of a cluster, a second mass leans against the crag
  if(H>1.08){
   const a1=a0+1.1+R()*1.4,d1=(.30+R()*.24)*H;
   addRock(mb,ROCKVAR[(v+2)%8],Math.cos(a1)*d1,.55*H,Math.sin(a1)*d1,
    (.62+R()*.24)*H,(1.05+R()*.45)*H,(.58+R()*.22)*H,R()*6.283,(R()-.5)*.5,seed+29,'rock',tone*(.94+R()*.12),warm);
  }
 }
 // shoulders packed against it
 const nb=2+(R()<.6?1:0);
 for(let i=0;i<nb;i++){
  const a=a0+2.0+i*2.0+(R()-.5)*.6,d=(.52+R()*.36)*H;
  const w=(.66+R()*.30)*H,h=(1.05+R()*.55)*H;
  addRock(mb,ROCKVAR[(v+i+3)%8],Math.cos(a)*d,-0.20,Math.sin(a)*d,
   w,h,w*.94,R()*6.283,(R()-.5)*.55,seed+17+i*13,'rock',tone*(.92+R()*.16),warm*(.6+R()*.6));
 }
 // fallen slabs and chips around the base
 for(let i=0;i<4;i++){
  const a=R()*6.283,d=(.62+R()*.55)*H,s=(.18+R()*.16)*H;
  addRock(mb,ROCKVAR[8+((v+i)%4)],Math.cos(a)*d,-0.05,Math.sin(a)*d,
   s*1.05,s*.62,s,R()*6.283,(R()-.5)*1.0,seed+41+i*7,'rock',tone*(.90+R()*.20),warm);
 }
 // scree on the bare ground
 for(let i=0;i<7;i++){
  const a=R()*6.283,d=(.34+R()*.82)*H,s=(.06+R()*.09)*H;
  addRock(mb,ROCKVAR[8+((v+i+2)%4)],Math.cos(a)*d,-0.02,Math.sin(a)*d,
   s,s*.72,s,R()*6.283,(R()-.5)*1.2,seed+71+i*5,'scree',tone*(.88+R()*.24),warm);
 }
 // dry scrub clinging to the foot of the rock
 for(let i=0;i<5;i++){
  const a=R()*6.283,d=(.66+R()*.72)*H;
  mb.add('ico',Math.cos(a)*d,.01,Math.sin(a)*d,.11+R()*.09,.08+R()*.06,.11+R()*.09,
   [0x4d6b30,0x5a7a36,0x3f5a28,0x6b7a3a][(R()*4)|0],{ry:R()*6.28,noEdge:true});
 }
 return HILLMB[key]=mb.freeze();
}
// ---- tunnels through the rock ----
const TUNMB={};
function tunnelMB(kind,mask){
 const key=kind+mask;if(TUNMB[key])return TUNMB[key];
 const mb=new MB(),rock=0x8f8578,rock2=0x7d7468;
 const tall=kind==='metro'?5.2:2.8;
 const armZ=!!(mask&3),armX=!!(mask&12);
 if(armZ||!armX){
  mb.add('box',-1.35,0,0,.62,tall,2.95,rock,{noEdge:true});
  mb.add('box',1.35,0,0,.62,tall,2.95,rock2,{noEdge:true});
  mb.add('box',0,tall,0,2.95,.85,2.95,rock,{noEdge:true});
 }else{
  mb.add('box',0,0,-1.35,2.95,tall,.62,rock,{noEdge:true});
  mb.add('box',0,0,1.35,2.95,tall,.62,rock2,{noEdge:true});
  mb.add('box',0,tall,0,2.95,.85,2.95,rock,{noEdge:true});
 }
 if(kind==='rail'){
  if(armZ)for(const sx of[-.45,.45])mb.add('box',sx,.12,0,.1,.1,3,0xa8aeb4,{noEdge:true});
  if(armX)for(const sz of[-.45,.45])mb.add('box',0,.12,sz,3,.1,.1,0xa8aeb4,{noEdge:true});
  mb.add('box',0,.05,0,2.2,.05,3,0x5a4a34,{noEdge:true});
 }else{
  mb.add('box',0,METRO_Y,0,2.9,.16,2.9,0xe3e8ed,{noEdge:true});
  if(armZ)for(const sx of[-.45,.45])mb.add('box',sx,METRO_Y+.2,0,.1,.1,3,0x8f959b,{noEdge:true});
  if(armX)for(const sz of[-.45,.45])mb.add('box',0,METRO_Y+.2,sz,3,.1,.1,0x8f959b,{noEdge:true});
 }
 return TUNMB[key]=mb.freeze();
}
// ---- level crossings ----
function crossingInfo(gx,gz){
 if(tPeek(gx,gz)!==1)return null;
 const nz=railAt(gx,gz+1)&&railAt(gx,gz-1),nx=railAt(gx+1,gz)&&railAt(gx-1,gz);
 if(nz&&!nx)return 'z';if(nx&&!nz)return 'x';
 return null;
}
const XMB={};
function crossingMB(axis){
 if(XMB[axis])return XMB[axis];
 const mb=new MB();
 mb.add('box',0,.02,0,3,.04,3,0x8a8478,{noEdge:true});
 if(axis==='z'){
  for(const sx of[-.45,.45])mb.add('box',sx,.1,0,.1,.1,3,0xa8aeb4,{noEdge:true});
  for(let i=-1;i<=1;i++)mb.add('box',0,.06,i*.95,2.4,.05,.16,0x5a4a34,{noEdge:true});
  for(const sz of[-1,1])mb.add('box',0,.14,sz*.45,3,.03,.06,0xf4f4f2,{noEdge:true});
  for(const sx of[-1.32,1.32])for(const sz of[-1.15,1.15])mb.add('cyl',sx,0,sz,.06,1.05,.06,0xd9dde2,{noEdge:true});
 }else{
  for(const sz of[-.45,.45])mb.add('box',0,.1,sz,3,.1,.1,0xa8aeb4,{noEdge:true});
  for(let i=-1;i<=1;i++)mb.add('box',i*.95,.06,0,.16,.05,2.4,0x5a4a34,{noEdge:true});
  for(const sx of[-1,1])mb.add('box',sx*.45,.14,0,.06,.03,3,0xf4f4f2,{noEdge:true});
  for(const sz of[-1.32,1.32])for(const sx of[-1.15,1.15])mb.add('cyl',sx,0,sz,.06,1.05,.06,0xd9dde2,{noEdge:true});
 }
 return XMB[axis]=mb.freeze();
}
const gateArms=[],gateState=new Map();
const gGateArm=new THREE.BoxGeometry(.09,.09,2.4).translate(0,0,1.2);
const matGateArm=new THREE.MeshStandardMaterial({color:lin(0xf2f4f7),roughness:.7});
const matGateStripe=new THREE.MeshStandardMaterial({color:lin(0xd9534f),roughness:.7});
function gateFrac(gx,gz){const g=gateState.get(ekey(gx,gz));return g?g.frac:0}
function buildGates(ch,extra,gx,gz,axis,px,pz){
 const mk=(x,z,ry)=>{
  const grp=new THREE.Group();grp.position.set(x,.95,z);grp.rotation.y=ry;
  const arm=new THREE.Mesh(gGateArm,matGateArm);
  arm.add(new THREE.Mesh(new THREE.BoxGeometry(.1,.1,.6).translate(0,0,1.9),matGateStripe));
  grp.add(arm);extra.add(grp);return arm;
 };
 const list=axis==='z'
  ?[mk(px-1.32,pz+1.15,0),mk(px-1.32,pz-1.15,Math.PI),mk(px+1.32,pz+1.15,0),mk(px+1.32,pz-1.15,Math.PI)]
  :[mk(px+1.15,pz-1.32,Math.PI/2),mk(px-1.15,pz-1.32,Math.PI/2),mk(px+1.15,pz+1.32,Math.PI/2),mk(px-1.15,pz+1.32,Math.PI/2)];
 for(const arm of list)gateArms.push({ch,arm,gx,gz});
 gateState.set(ekey(gx,gz),{frac:0,axis});
}
const gJib=new THREE.BoxGeometry(2.6,.12,.12).translate(1.3,0,0);
const matJib=new THREE.MeshStandardMaterial({color:lin(0xe0a400),roughness:.7});
const BR={};
function bridgeMB(rL,rR,junction){
 const key=(rL?1:0)+(rR?2:0)+(junction?4:0);if(BR[key])return BR[key];
 const mb=new MB(),S=0xd2c7a8,D=0x9a8f74,A=0x4a494c;
 if(junction){
  // a crossing: one clean deck, no side rails or arches poking into the other road
  mb.add('box',0,.36,0,3,.24,3,S);
  mb.add('box',0,.6,0,1.5,.03,3,A);
  mb.add('box',0,.635,0,3,.03,1.5,A);
  for(const sx of[-1,1])for(const sz of[-1,1])mb.add('box',sx*1.34,.36,sz*1.34,.3,.52,.3,S);
  mb.add('box',0,.88,1.34,1.1,.06,.14,0xe0d6b8,{noEdge:true});
  mb.add('box',0,.88,-1.34,1.1,.06,.14,0xe0d6b8,{noEdge:true});
  return BR[key]=mb.freeze();
 }
 mb.add('box',0,.36,0,1.5,.24,3,S);mb.add('box',0,.6,0,1.5,.03,2.1,A);
 for(const sg of[-1,1]){
  const ramp=sg<0?rL:rR;
  if(ramp){const th=-sg*.64;mb.add('box',sg*.98,.108,0,.98,.24,3,S,{rz:th});mb.add('box',sg*1.123,.3,0,.98,.03,2.1,A,{rz:th,noEdge:true});mb.add('box',sg*1.123,.3,1.4,.98,.35,.2,S,{rz:th});mb.add('box',sg*1.123,.3,-1.4,.98,.35,.2,S,{rz:th})}
  else{mb.add('box',sg*1.125,.36,0,.75,.24,3,S);mb.add('box',sg*1.125,.6,0,.75,.03,2.1,A,{noEdge:true});mb.add('box',sg*1.125,.63,1.4,.75,.35,.2,S);mb.add('box',sg*1.125,.63,-1.4,.75,.35,.2,S)}
 }
 for(const sz of[-1,1]){mb.add('box',0,.63,sz*1.4,1.5,.35,.2,S);mb.add('box',0,.98,sz*1.4,1.54,.06,.26,0xe0d6b8);mb.add('torus',0,0,sz*1.52,.75,.5,.75,D,{noEdge:true});lamp(mb,.6,sz*1.4)}
 return BR[key]=mb.freeze();
}
/* ===== RIVER BANKS + BRIDGE MASONRY (added) =====
   Sloped sand banks, wet sand line, pebbles, reeds and a grass lip on every
   water tile that touches land; a stone revetment where a road runs along the
   water; stone fascia and end abutments under every bridge. */
const BANKC={},ABUTC={};
function bankMB(gx,gz){
 let mask=0,urb=0;
 for(let i=0;i<4;i++){
  const d=DIRS[i],t=tPeek(gx+d[0],gz+d[1]);
  if(!isWaterT(t)){mask|=1<<i;if(t===1||t===5)urb|=1<<i}
 }
 if(!mask)return null;
 const vr=Math.floor(h2(gx,gz,307)*3);
 const key=mask|(urb<<4)|(vr<<8);
 const hit=BANKC[key];if(hit!==undefined)return hit;
 const mb=new MB(),r=rng32(((gx*73856093)^(gz*19349663)^(vr*83492791))>>>0);
 const SAND=0xbfab7c,WET=0x9c8d68,MUD=0x87795a,GRASS=0x6b8a45,
       STONE=0xb2a893,STONED=0x8e8471,REED=0x5d7f42,PEB=0x9d9682,PEB2=0x8a8474;
 for(let i=0;i<4;i++){
  if(!(mask&(1<<i)))continue;
  const dx=DIRS[i][0],dz=DIRS[i][1],ax=!!dx,urban=!!(urb&(1<<i));
  const rot=ax?{rz:-dx*0.30}:{rx:dz*0.30};
  const at=(u,v)=>[dx*u-dz*v,dz*u+dx*v];
  const p1=at(1.14,0),p2=at(0.76,0),p3=at(1.42,0),p4=at(1.24,0);
  if(urban){
   const w1=at(1.26,0);
   mb.add('box',w1[0],-0.16,w1[1],ax?0.30:3.0,0.42,ax?3.0:0.30,STONE);
   mb.add('box',w1[0],0.26,w1[1],ax?0.36:3.0,0.06,ax?3.0:0.36,STONED,{noEdge:true});
  }else{
   mb.add('box',p1[0],0.05,p1[1],ax?0.72:3.0,0.12,ax?3.0:0.72,SAND,rot);
   mb.add('box',p2[0],0.155,p2[1],ax?0.24:3.0,0.05,ax?3.0:0.24,GRASS,{noEdge:true});
   for(let k=0;k<7;k++){
    const q=at(1.14+r()*0.30,-1.26+r()*2.52),s=0.07+r()*0.11;
    mb.add('box',q[0],-0.02,q[1],s,s*0.65,s,k%2?PEB:PEB2,{ry:r()*3.14,noEdge:true});
   }
   for(let k=0;k<6;k++){
    const q=at(1.33+r()*0.13,-1.30+r()*2.60),h=0.24+r()*0.34;
    mb.add('cone',q[0],-0.05,q[1],0.042,h,0.042,REED,{noEdge:true,rx:(r()-0.5)*0.30,rz:(r()-0.5)*0.30});
   }
  }
  mb.add('box',p3[0],-0.04,p3[1],ax?0.24:3.0,0.08,ax?3.0:0.24,WET,{noEdge:true});
  mb.add('box',p4[0],-0.17,p4[1],ax?0.62:3.0,0.06,ax?3.0:0.62,MUD,{noEdge:true});
 }
 return BANKC[key]=mb.freeze();
}
function abutMB(gx,gz,bi){
 if(bi.junction)return null;
 const nn=bi.axis==='x'?tPeek(gx-1,gz):tPeek(gx,gz-1);
 const np=bi.axis==='x'?tPeek(gx+1,gz):tPeek(gx,gz+1);
 const l=!isWaterT(nn),r2=!isWaterT(np);
 const key=(l?1:0)+(r2?2:0);
 if(!key)return null;
 const hit=ABUTC[key];if(hit!==undefined)return hit;
 const mb=new MB(),S=0xb2a893,SD=0x8e8471,MOSS=0x6b7a52;
 for(const sz of[-1,1]){
  mb.add('box',0,-0.16,sz*1.40,2.98,0.44,0.14,S);
  mb.add('box',0,-0.02,sz*1.45,2.98,0.09,0.05,MOSS,{noEdge:true});
  mb.add('box',0,0.24,sz*1.40,2.98,0.06,0.18,SD,{noEdge:true});
 }
 for(const sg of[-1,1]){
  if(sg<0?!l:!r2)continue;
  mb.add('box',sg*1.30,-0.10,0,0.42,0.40,2.90,S);
  mb.add('box',sg*1.30,0.30,0,0.48,0.07,2.96,SD,{noEdge:true});
  for(const sz of[-1,1])mb.add('box',sg*1.18,-0.06,sz*1.20,0.55,0.34,0.30,S);
 }
 return ABUTC[key]=mb.freeze();
}
function fenceMB(gx,gz){
 let mb=null;const o={noEdge:true};
 for(const [dx,dz] of DIRS){if(tPeek(gx+dx,gz+dz)===3)continue;mb=mb||new MB();
  for(let i=-1.35;i<=1.36;i+=.9){if(dz)mb.add('box',i,0,dz*1.42,.08,.55,.08,0x7a5a38,o);else mb.add('box',dx*1.42,0,i,.08,.55,.08,0x7a5a38,o)}
  for(const h of[.18,.38]){if(dz)mb.add('box',0,h,dz*1.42,3,.05,.05,0xb08a5a,o);else mb.add('box',dx*1.42,h,0,.05,.05,3,0xb08a5a,o)}}
 return mb;
}
const texCache=new Map();
function makeRotor(){const mb=new MB();for(let k=0;k<3;k++)mb.add('box',0,0,0,.14,2.7,.04,0xf4f4f1,{rz:k*Math.PI*2/3,noEdge:true});mb.add('cyl',0,0,-.08,.13,.25,.13,0xdadad6,{rx:Math.PI/2,noEdge:true});return mb.build()}
const rotorProto=makeRotor();
function interiorFor(b){
 // A real ground-floor plan instead of one empty box: entrance lobby,
 // reception counter, workstations with chairs, a glazed meeting room,
 // a staircase you can climb, ceiling strips and a few plants.
 const mb=new MB(),k=b.kind;
 const floorCol={house:0xc9a877,villa:0xc9a877,apartment:0xd8c9a8,office:0x8d9298,
   hospital:0xe3e8ea,school:0xd9c28a,factory:0x7d7f83,fire:0x8a8e94,barn:0xb08a5a,
   silo:0xb0b4ba,tower:0xb08a5a,dome:0xe8dcc0,bank:0xd6cbb4,court:0xd8cfb8}[k]||0xd8c9a8;
 const wc=b.wall, WALL=0.9, HALF=1.38, TH=0.08;
 const glass=0x7fb6d6, wood=0x8a5a36, wood2=0xa9743f, steel=0x9aa0a6,
   dark=0x2a2f36, fabric=0x2f4a6a, paper=0xf2efe6;

 // floor: tiles with a darker border strip
 mb.add('box',0,0,0,2.78,.05,2.78,floorCol,{noEdge:true});
 mb.add('box',0,.052,0,2.78,.004,2.78,0xffffff,{noEdge:true});
 mb.add('box',0,.05,1.30,2.78,.006,.12,0xb9b1a0,{noEdge:true});
 mb.add('box',0,.05,-1.30,2.78,.006,.12,0xb9b1a0,{noEdge:true});

 // outer walls, with the front split for a doorway
 mb.add('box',0,.05,-HALF,2.78,WALL,TH,wc);
 mb.add('box',-HALF,.05,0,TH,WALL,2.78,wc);
 mb.add('box',HALF,.05,0,TH,WALL,2.78,wc);
 mb.add('box',-.92,.05,HALF,1.0,WALL,TH,wc);
 mb.add('box',.92,.05,HALF,1.0,WALL,TH,wc);
 mb.add('box',0,.05+HALF,0,2.78,.04,2.78,0xf2efe6,{noEdge:true});   // ceiling

 // ceiling light strips
 for(const z of [-.7,0,.7]) mb.add('box',0,.05+HALF-.06,z,1.5,.03,.10,0xfff6dd,{glass:true});

 // reception counter + monitor + chair
 mb.add('box',-.85,.05,.95,.95,.42,.30,wood);
 mb.add('box',-.85,.47,.95,1.00,.05,.36,wood2,{noEdge:true});
 mb.add('box',-.85,.52,1.02,.30,.22,.03,dark,{noEdge:true});
 mb.add('box',-.85,.60,1.02,.24,.14,.01,0x8fbfdc,{glass:true});
 mb.add('cyl',-1.10,.05,.55,.03,.28,.03,steel,{noEdge:true});
 mb.add('box',-1.10,.33,.55,.30,.06,.30,fabric,{noEdge:true});

 // four workstations: desk, chair, monitor, partition
 const desk=(x,z,face)=>{
  mb.add('box',x,.05,z,.78,.06,.44,wood2,{noEdge:true});
  for(const sx of [-1,1])for(const sz of [-1,1])
    mb.add('box',x+sx*.34,.05,z+sz*.18,.05,.34,.05,dark,{noEdge:true});
  mb.add('box',x,.42,z-.16,.44,.30,.03,dark,{noEdge:true});          // monitor
  mb.add('box',x,.42,z-.175,.38,.24,.01,0x8fbfdc,{glass:true});
  mb.add('box',x,.36,z-.16,.06,.10,.05,dark,{noEdge:true});
  mb.add('box',x,.32,z+.20,.30,.22,.04,0x6a7076,{noEdge:true});      // chair back
  mb.add('box',x,.20,z+.20,.28,.04,.28,fabric,{noEdge:true});
  mb.add('cyl',x,.05,z+.20,.025,.18,.025,steel,{noEdge:true});
  if(face!==false) mb.add('box',x,.40,z-.30,.80,.34,.04,0xb9c0c6,{noEdge:true}); // partition
 };
 desk(-.10,-.10); desk(.75,-.10); desk(-.10,-.70,false); desk(.75,-.70,false);

 // glazed meeting room in the back corner
 mb.add('box',.95,.05,-1.02,.86,.02,.60,0x9a8f78,{noEdge:true});
 mb.add('box',.95,.34,-1.02,.80,.06,.46,wood);
 for(const sx of [-1,1])for(const sz of [-1,1])
  mb.add('box',.95+sx*.34,.05,-1.02+sz*.18,.04,.30,.04,dark,{noEdge:true});
 for(const dx of [-.30,0,.30]) for(const s of [-1,1]) {
  mb.add('box',.95+dx,.22,-1.02+s*.34,.26,.30,.03,fabric,{noEdge:true});
  mb.add('box',.95+dx,.05,-1.02+s*.34,.04,.18,.04,steel,{noEdge:true});
 }
 for(const z of [-1.30,-.72]) mb.add('box',.95,.55,z,.86,.02,.04,steel,{noEdge:true});
 mb.add('box',.52,.05,-1.02,.04,.60,.62,glass,{glass:true});

 // staircase along the left wall: steps + stringer + handrail
 const sx=-1.16;
 for(let i=0;i<7;i++){
  const y=.05+i*.13;
  mb.add('box',sx,y+.065,-.55+i*.22,.44,.13,.22,0xb0a693,{noEdge:true});
  mb.add('box',sx,y+.135,-.55+i*.22,.44,.012,.22,0x8d8474,{noEdge:true});
 }
 mb.add('box',sx-.24,.05,-.10,.03,.95,1.60,steel,{noEdge:true});
 mb.add('box',sx-.24,1.02,-.10,.04,.04,1.62,0x6a7076,{noEdge:true});
 for(let i=0;i<5;i++) mb.add('box',sx-.24,.35+i*.16,-.75+i*.32,.03,.30,.03,0x8a9096,{noEdge:true});

 // plants and a notice board
 for(const p of [[1.12,.95],[-.30,1.12]]){
  mb.add('cyl',p[0],.05,p[1],.10,.16,.10,0x8a5a36,{noEdge:true});
  mb.add('dome',p[0],.28,p[1],.20,.22,.20,0x3f8a3f);
 }
 mb.add('box',.95,.62,.05,.60,.42,.02,0x8a6a3f,{noEdge:true});
 for(let i=0;i<3;i++) mb.add('box',.95,.72+i*.10,.06,.42,.06,.005,paper,{noEdge:true});

 const g=mb.build(false);g.position.set(b.x,.05,b.z);return g;
}

// ===== CHUNKS =====
function makeChunk(cx,cz){
 const cells=[],gx0=cx*CH,gz0=cz*CH;
 for(let lz=0;lz<CH;lz++)for(let lx=0;lx<CH;lx++){
  const gx=gx0+lx,gz=gz0+lz,c=baseCell(gx,gz,true),e=edits.get(ekey(gx,gz));cells.push(e?applyEdit(c,e):c);
 }
 const ch={cx,cz,cells,grp:null,extra:null,rotors:[],dirty:true};chunks.set(ckey(cx,cz),ch);chunkArr=[...chunks.values()];instDirty=true;return ch;
}
function dropChunk(ch){
 if(ch.grp){scene.remove(ch.grp);disp(ch.grp)}if(ch.extra)scene.remove(ch.extra);
 chunks.delete(ckey(ch.cx,ch.cz));chunkArr=[...chunks.values()];instDirty=true;
}
function rebuildChunk(ch){
 const d=new MB(),extra=new THREE.Group();ch.rotors=[];
 for(let i=gateArms.length-1;i>=0;i--)if(gateArms[i].ch===ch)gateArms.splice(i,1);const x0=ch.cx*CH,z0=ch.cz*CH;
 for(let lz=0;lz<CH;lz++)for(let lx=0;lx<CH;lx++){
  const c=ch.cells[lz*CH+lx],gx=x0+lx,gz=z0+lz,px=(gx+.5)*T,pz=(gz+.5)*T,b=c.b;
  if(b&&!b.pending&&!b.skip&&b.build){
   appendMB(d,siteMB(b.build.stage,b.build.style),px,0,pz,0);

  }else if(b&&!b.pending&&!b.skip){
   const k=b.kind;
   if(k==='wall'){const arms=[];for(const [dx,dz] of DIRS){const nb=peekCell(gx+dx,gz+dz).b;if(nb&&(nb.kind==='wall'||nb.kind==='gate'))arms.push([dx,dz])}appendMB(d,wallMB(arms),px,0,pz,0)}
   else if(k==='gate')appendMB(d,GATE,px,0,pz,b.rot);
   else if(k==='turbine'){appendMB(d,bGeo(b,gx,gz),px,0,pz,0);const r=rotorProto.clone();r.position.set(px,5.8,pz+.45);extra.add(r);ch.rotors.push(r)}
   else if(k==='railline')appendMB(d,(c.t===2?railBridgeMB(lineMask(gx,gz,'railline')):railMB(lineMask(gx,gz,'railline'))),px,0,pz,0);
   else if(k==='railtunnel')appendMB(d,tunnelMB('rail',lineMask(gx,gz,'railline')),px,0,pz,0);
   else if(k==='metrotunnel')appendMB(d,tunnelMB('metro',lineMask(gx,gz,'metroline')),px,0,pz,0);
   else if(k==='metroline'){
    appendMB(d,metroMB(lineMask(gx,gz,'metroline')),px,0,pz,0);
    // a boundary the viaduct was built over stays standing underneath
    if(b.text==='wall'){
     const arms=[];
     for(const [dx,dz] of DIRS){
      const nb=peekCell(gx+dx,gz+dz).b;
      if(nb&&(nb.kind==='wall'||nb.kind==='gate'||(nb.kind==='metroline'&&nb.text==='wall')))arms.push([dx,dz]);
     }
     appendMB(d,wallMB(arms),px,0,pz,0);
    }else if(b.text==='gate')appendMB(d,GATE,px,0,pz,b.rot);
   }
   else if(k==='hblock'){
    const cells=grpCells(gx,gz),m=cells.length?grpMaster(cells):null;
    if(m&&m.gx===gx&&m.gz===gz)appendMB(d,hblockMB(cells,b),px,0,pz,0);
   }
   else{const sc=(k==='stadium'?1.14:1)*(1+0.12*((b.lvl||1)-1));appendMB(d,bGeo(b,gx,gz),px,0,pz,(k==='park'||k==='plaza')?0:b.rot,sc);
    if(window.__snowCaps&&!(b.stack&&b.stack.length)){const cap=snowCapMB(k,sc);if(cap)appendMB(d,cap,px,0,pz,(k==='park'||k==='plaza')?0:b.rot,1)}}
  }
  if(c.t===3){const fm=fenceMB(gx,gz);if(fm)appendMB(d,fm,px,0,pz,0)}
  else if(c.t===5){const bi=bridgeInfo(gx,gz);appendMB(d,bridgeMB(bi.rL,bi.rR,bi.junction),px,0,pz,bi.axis==='z'?-Math.PI/2:0);const ab=abutMB(gx,gz,bi);if(ab)appendMB(d,ab,px,0,pz,bi.axis==='z'?-Math.PI/2:0)}
  else if(c.t===2){const bk=bankMB(gx,gz);if(bk)appendMB(d,bk,px,0,pz,0)}
  else if(c.t===9&&!b){
  const hv=vn(gx*.055,gz*.055,WS+11),hn=vn(gx*.11,gz*.11,WS+21),bk=hv>.78?3:hv>.745?2:hv>.722?1:0;
  const hb=Math.round(10*clamp(.62+.30*(bk/3)+.46*hn,.55,1.70));
  appendMB(d,hillMB(Math.floor(h2(gx,gz,91)*6),hb),px,0,pz,h2(gx,gz,17)*6.283);
 }
  else if(c.t===1){const cr=crossingInfo(gx,gz);if(cr){appendMB(d,crossingMB(cr),px,0,pz,0);buildGates(ch,extra,gx,gz,cr,px,pz)}appendMB(d,kerbMB(roadMaskAt(gx,gz)),px,0,pz,0)}
 }
 if(ch.grp){scene.remove(ch.grp);disp(ch.grp)}if(ch.extra)scene.remove(ch.extra);
 ch.grp=d.build(true);ch.extra=extra;scene.add(ch.grp);scene.add(extra);ch.dirty=false;
}
const SNOWCAPS={};
const CAPH={house:2.25,villa:2.5,apartment:5.0,office:6.2,tower:6.6,dome:4.8,factory:4.0,barn:2.3,silo:3.4,
 school:3.1,hospital:4.3,fire:3.2,police:3.2,court:4.4,mall:4.0,cinema:3.4,library:3.2,museum:3.6,
 bank:3.0,post:2.6,temple:3.3,mosque:3.8,church:3.8,parliament:4.8,party:2.5,business:2.3,
 bikeshowroom:2.3,carshowroom:2.5,stadium:4.6,water:4.6,power:2.8,waste:2.8,godown:2.6,cement:4.0,tractorshow:2.6,penthouse:2.6,hotel:4.4,market:1.4,arcade:2.0};
function snowCapMB(kind,sc){
 const h0=CAPH[kind];if(!h0)return null;
 const key=kind+'_'+Math.round(sc*10);
 if(SNOWCAPS[key]!==undefined)return SNOWCAPS[key];
 const mb=new MB(),h=h0*sc,w=2.05*sc,d=1.85*sc;
 mb.add('box',0,h-.08,0,w,.14,d,0xf7fbff,{noEdge:true});
 mb.add('box',0,h-.14,0,w*1.02,.06,d*1.02,0xdfeaf5,{noEdge:true});
 for(let i=-1;i<=1;i+=2)mb.add('box',i*w*.42,h+.02,0,.5*sc,.1,.5*sc,0xffffff,{noEdge:true});
 return SNOWCAPS[key]=mb.freeze();
}
function markDirty(gx,gz){
 const cx=Math.floor(gx/CH),cz=Math.floor(gz/CH);
 const own=chunkAtT(gx,gz);if(own)own.dirty=true;
 // only touch a neighbouring chunk when the edited cell sits on that border
 const lx=gx-cx*CH,lz=gz-cz*CH;
 if(lx===0){const q=chunks.get(ckey(cx-1,cz));if(q)q.dirty=true}
 if(lx===CH-1){const q=chunks.get(ckey(cx+1,cz));if(q)q.dirty=true}
 if(lz===0){const q=chunks.get(ckey(cx,cz-1));if(q)q.dirty=true}
 if(lz===CH-1){const q=chunks.get(ckey(cx,cz+1));if(q)q.dirty=true}
}

// ===== INSTANCES =====
function instMat(o){
 const m=new THREE.MeshStandardMaterial({vertexColors:!!o.vc,roughness:.9,flatShading:!!o.flat,color:0xffffff});
 m.onBeforeCompile=sh=>{
  sh.uniforms.uTime=swayU;
  sh.vertexShader='attribute vec3 iCol;varying vec3 vIC;uniform float uTime;\n'+sh.vertexShader.replace('#include <begin_vertex>',o.sway?'vec3 transformed=vec3(position);float sw=sin(uTime*2.2+instanceMatrix[3].x*.5+instanceMatrix[3].z*.35)*.14*position.y;transformed.x+=sw;transformed.z+=sw*.5;vIC=iCol;':'vec3 transformed=vec3(position);vIC=iCol;');
  sh.fragmentShader='varying vec3 vIC;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vIC;');
 };
 m.customProgramCacheKey=()=>'ic'+(o.sway?'s':'n')+(o.vc?'v':'x');return m;
}
function inst(g,mat,cap,cast,withCol){
 g=g||new THREE.BufferGeometry();
 if(withCol)g.setAttribute('iCol',new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3));
 const m=new THREE.InstancedMesh(g,mat,cap);m.count=0;m.castShadow=!!cast;m.frustumCulled=false;scene.add(m);return m;
}
const matPedI=instMat({});
// =====================================================================
//  FLORA — procedural, naturalistic vegetation
//  Bark / leaf / grass / crop textures are painted into canvases at
//  load time, so the build stays a single offline file.
// =====================================================================
const FLORA=(function(){
  const cvNew=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  function cvTex(c,repeat,linear){
    const t=new THREE.CanvasTexture(c);
    t.encoding=linear?THREE.LinearEncoding:THREE.sRGBEncoding;
    t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.needsUpdate=true;return t;
  }
  const hsh=(x,y,s)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,1442695041);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295};
  function pnz(x,y,per,s){
    const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
    const w=(a,b)=>hsh(((a%per)+per)%per,((b%per)+per)%per,s);
    const a=w(xi,yi),b=w(xi+1,yi),c=w(xi,yi+1),d=w(xi+1,yi+1);
    return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;
  }

  // ---------- ground detail (tiling, greyscale-green modulation) -------
  const groundTex=(function(){
    const S=256,c=cvNew(S,S),g=c.getContext('2d'),img=g.createImageData(S,S),d=img.data;
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){
      const u=x/S,v=y/S;
      const macro=.5*pnz(u*3,v*3,3,17)+.32*pnz(u*7,v*7,7,18)+.18*pnz(u*15,v*15,15,19);
      const blade=pnz(u*26,v*9,26,20);
      const clump=pnz(u*11,v*11,11,21);
      let l=.30+.86*macro+.36*(clump-.5)-.30*(blade-.5);
      l=Math.max(.06,Math.min(1.30,l));
      const i=(y*S+x)*4;
      d[i]=Math.min(255,255*l*.95);d[i+1]=Math.min(255,255*l*1.04);d[i+2]=Math.min(255,255*l*.78);d[i+3]=255;
    }
    g.putImageData(img,0,0);
    const R=rng32(31337);
    for(let i=0;i<1400;i++){
      const x=R()*S,y=R()*S,len=3+R()*11,ang=(R()-.5)*1.2;
      g.strokeStyle='rgba('+(96+R()*130|0)+','+(112+R()*120|0)+','+(64+R()*80|0)+','+(.16+R()*.44).toFixed(2)+')';
      g.lineWidth=0.9+R()*1.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.sin(ang)*len,y-Math.cos(ang)*len);g.stroke();
    }
    return cvTex(c,true,true);
  })();

  // ---------- bark (tiling) -------------------------------------------
  const barkTex=(function(){
    const W=128,H=256,c=cvNew(W,H),g=c.getContext('2d'),R=rng32(8123);
    g.fillStyle='#9a8a76';g.fillRect(0,0,W,H);
    for(let i=0;i<1400;i++){
      const x=R()*W,w=1+R()*4,h=18+R()*120,y=R()*H;
      const t=R();
      g.fillStyle='rgba('+(120+t*70|0)+','+(105+t*62|0)+','+(88+t*55|0)+','+(.25+R()*.5).toFixed(2)+')';
      g.fillRect(x,y,w,h);
      if(x+w>W)g.fillRect(x-W,y,w,h);
    }
    for(let i=0;i<90;i++){
      const x=R()*W,y=R()*H,w=6+R()*22;
      g.strokeStyle='rgba(58,46,34,'+(.18+R()*.35).toFixed(2)+')';g.lineWidth=1+R()*1.4;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w*.5,y+3+R()*6,x+w,y+1);g.stroke();
    }
    return cvTex(c,true);
  })();

  // ---------- leaf atlas, 2x2 -----------------------------------------
  // each cell is a dense foliage mass with ragged edges: a soft blob
  // underneath keeps the crown solid, leaves on top give the silhouette
  const leafTex=(function(){
    const S=512,C=256,c=cvNew(S,S),g=c.getContext('2d'),R=rng32(9182);
    g.clearRect(0,0,S,S);
    const leaf=(x,y,w,h,rot,shade)=>{
      g.save();g.translate(x,y);g.rotate(rot);
      const v=Math.round(255*shade);
      const grd=g.createLinearGradient(-w/2,0,w/2,0);
      grd.addColorStop(0,'rgba('+v+','+v+','+Math.round(v*.94)+',.80)');
      grd.addColorStop(.5,'rgba('+v+','+v+','+Math.round(v*.94)+',1)');
      grd.addColorStop(1,'rgba('+v+','+v+','+Math.round(v*.94)+',.88)');
      g.fillStyle=grd;g.beginPath();g.ellipse(0,0,w/2,h/2,0,0,6.2832);g.fill();
      g.strokeStyle='rgba(96,100,80,.22)';g.lineWidth=1;
      g.beginPath();g.moveTo(-w/2+1,0);g.lineTo(w/2-1,0);g.stroke();
      g.restore();
    };
    const blob=(cx,cy,rad,alpha)=>{
      const grd=g.createRadialGradient(cx,cy,rad*.15,cx,cy,rad);
      grd.addColorStop(0,'rgba(238,244,226,'+alpha+')');
      grd.addColorStop(.62,'rgba(232,238,218,'+(alpha*.92).toFixed(3)+')');
      grd.addColorStop(1,'rgba(226,232,210,0)');
      g.fillStyle=grd;g.beginPath();g.arc(cx,cy,rad,0,6.2832);g.fill();
    };
    for(let cell=0;cell<4;cell++){
      const ox=(cell&1)*C,oy=Math.floor(cell/2)*C,cx=ox+C/2,cy=oy+C/2;
      g.save();g.beginPath();g.rect(ox,oy,C,C);g.clip();
      g.fillStyle='rgba(236,242,224,0.02)';g.fillRect(ox,oy,C,C);
      if(cell===1){                       // conifer: needle sprays
        for(let i=0;i<8;i++){
          const by=oy+C*(.22+i*.085),len=C*(.50-i*.025);
          g.strokeStyle='rgba(226,232,206,.95)';g.lineWidth=2.6;
          g.beginPath();g.moveTo(cx-len*.55,by);g.lineTo(cx+len*.55,by+(R()-.5)*7);g.stroke();
          for(let k=0;k<20;k++){
            const t=k/19,px=cx-len*.55+len*t,py=by+(R()-.5)*4;
            const nl=(1-t*.6)*C*.13+7,ang=.5+R()*.4;
            g.strokeStyle='rgba(236,242,220,'+(.72+R()*.28).toFixed(2)+')';g.lineWidth=2.3;
            g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(ang)*nl,py+Math.sin(ang)*nl);g.stroke();
            g.beginPath();g.moveTo(px,py);g.lineTo(px-Math.cos(ang)*nl*.85,py+Math.sin(ang)*nl*.95);g.stroke();
          }
        }
      }else{
        blob(cx,cy,C*(cell===2?.34:.38),.86);
        const n=cell===3?110:cell===2?170:200;
        for(let i=0;i<n;i++){
          const a=R()*6.2832,r=Math.pow(R(),.42)*C*.47;
          leaf(cx+Math.cos(a)*r,cy+Math.sin(a)*r,(cell===2?8:10)+R()*9,7+R()*7,R()*6.2832,.74+R()*.26);
        }
        // leaves breaking the blob edge give a ragged silhouette
        for(let i=0;i<34;i++){
          const a=R()*6.2832,r=C*(.38+R()*.11);
          leaf(cx+Math.cos(a)*r,cy+Math.sin(a)*r,9+R()*10,7+R()*7,R()*6.2832,.70+R()*.30);
        }
      }
      g.restore();
    }
    return cvTex(c,false);
  })();

  // ---------- grass tuft atlas, 2x2 -----------------------------------
  const tuftTex=(function(){
    const S=512,C=256,c=cvNew(S,S),g=c.getContext('2d'),R=rng32(5150);
    g.clearRect(0,0,S,S);
    const blade=(bx,base,hgt,lean,w,shade)=>{
      const r=Math.round(255*shade),gg=Math.round(255*shade),b=Math.round(252*shade);
      g.fillStyle='rgb('+r+','+gg+','+b+')';
      g.beginPath();
      g.moveTo(bx-w/2,base);
      g.quadraticCurveTo(bx-w*.35+lean*.55,base-hgt*.55,bx+lean,base-hgt);
      g.quadraticCurveTo(bx+w*.35+lean*.55,base-hgt*.55,bx+w/2,base);
      g.closePath();g.fill();
    };
    for(let cell=0;cell<4;cell++){
      const ox=(cell&1)*C,oy=Math.floor(cell/2)*C,base=oy+C;
      g.save();g.beginPath();g.rect(ox,oy,C,C);g.clip();
      g.fillStyle='rgba(196,214,150,0.03)';g.fillRect(ox,oy,C,C);
      const n=cell===1?38:cell===2?24:30;
      for(let i=0;i<n;i++){
        const bx=ox+C*.5+(R()-.5)*C*(cell===1?.86:.74);
        const hgt=C*(cell===1?.84:.50)+R()*C*(cell===1?.16:.30);
        blade(bx,base,hgt,(R()-.5)*C*.34,5+R()*6,.82+R()*.18);
      }
      if(cell===2){
        for(let i=0;i<10;i++){
          const fx=ox+C*.5+(R()-.5)*C*.62,fy=oy+C*.28+R()*C*.38,rr=5+R()*5;
          g.fillStyle='rgba(255,'+(215+R()*40|0)+','+(120+R()*90|0)+',1)';
          for(let p=0;p<5;p++){
            const a=p/5*6.2832;
            g.beginPath();g.ellipse(fx+Math.cos(a)*rr*.8,fy+Math.sin(a)*rr*.8,rr*.62,rr*.46,a,0,6.2832);g.fill();
          }
          g.fillStyle='rgba(252,240,172,1)';g.beginPath();g.arc(fx,fy,rr*.46,0,6.2832);g.fill();
        }
      }
      g.restore();
    }
    return cvTex(c,false);
  })();

  // ---------- crop atlas, 2x2 -----------------------------------------
  const cropTex=(function(){
    const S=512,C=256,c=cvNew(S,S),g=c.getContext('2d'),R=rng32(6161);
    g.clearRect(0,0,S,S);
    for(let cell=0;cell<4;cell++){
      const ox=(cell&1)*C,oy=Math.floor(cell/2)*C,base=oy+C;
      g.save();g.beginPath();g.rect(ox,oy,C,C);g.clip();
      g.fillStyle='rgba(242,244,226,0.02)';g.fillRect(ox,oy,C,C);
      if(cell===0){                       // wheat / barley with awns
        for(let i=0;i<22;i++){
          const bx=ox+C*.5+(R()-.5)*C*.74,hgt=C*(.64+R()*.28),lean=(R()-.5)*18;
          const sh=.72+R()*.28;
          g.strokeStyle='rgba('+(255*sh|0)+','+(248*sh|0)+','+(206*sh|0)+',1)';g.lineWidth=3.4;
          g.beginPath();g.moveTo(bx,base);g.quadraticCurveTo(bx+lean*.4,base-hgt*.55,bx+lean,base-hgt);g.stroke();
          g.lineWidth=2.2;
          for(let k=0;k<6;k++){
            const t=k/5,px=bx+lean*(.5+t*.5),py=base-hgt*(.5+t*.5);
            g.beginPath();g.moveTo(px,py);g.lineTo(px+5+R()*3,py-8-R()*4);g.stroke();
            g.beginPath();g.moveTo(px,py);g.lineTo(px-5-R()*3,py-8-R()*4);g.stroke();
          }
        }
      }else if(cell===1){                 // rice / paddy clump
        for(let i=0;i<28;i++){
          const bx=ox+C*.5+(R()-.5)*C*.68,hgt=C*(.42+R()*.26),lean=(R()-.5)*C*.28;
          const sh=.70+R()*.30;
          g.strokeStyle='rgba('+(255*sh|0)+','+(252*sh|0)+','+(230*sh|0)+',1)';g.lineWidth=4;
          g.beginPath();g.moveTo(bx,base);g.quadraticCurveTo(bx+lean*.5,base-hgt*.6,bx+lean,base-hgt);g.stroke();
        }
      }else if(cell===2){                 // maize: stalk + broad leaves
        for(let i=0;i<8;i++){
          const bx=ox+C*.5+(R()-.5)*C*.54,sh=.70+R()*.30;
          g.strokeStyle='rgba('+(255*sh|0)+','+(250*sh|0)+','+(226*sh|0)+',1)';g.lineWidth=5.5;
          g.beginPath();g.moveTo(bx,base);g.lineTo(bx+(R()-.5)*8,base-C*(.74+R()*.2));g.stroke();
          for(let k=0;k<5;k++){
            const t=.22+k*.16,py=base-C*t,side=k%2?1:-1,len=C*(.28-t*.16);
            g.strokeStyle='rgba('+(255*sh|0)+','+(248*sh|0)+','+(220*sh|0)+',1)';g.lineWidth=8;
            g.beginPath();g.moveTo(bx,py);
            g.quadraticCurveTo(bx+side*len*.6,py-len*.5,bx+side*len,py-len*.95);g.stroke();
          }
        }
      }else{                              // mustard / rapeseed
        for(let i=0;i<16;i++){
          const bx=ox+C*.5+(R()-.5)*C*.68,hgt=C*(.48+R()*.24),lean=(R()-.5)*16,sh=.70+R()*.30;
          g.strokeStyle='rgba('+(255*sh|0)+','+(252*sh|0)+','+(226*sh|0)+',1)';g.lineWidth=3.8;
          g.beginPath();g.moveTo(bx,base);g.quadraticCurveTo(bx+lean*.4,base-hgt*.6,bx+lean,base-hgt);g.stroke();
          for(let k=0;k<8;k++){
            const a=R()*6.2832,rr=4+R()*6;
            g.fillStyle='rgba(255,'+(228+R()*27|0)+','+(96+R()*80|0)+',.98)';
            g.beginPath();g.ellipse(bx+lean+Math.cos(a)*rr,base-hgt+Math.sin(a)*rr*.7,rr*.75,rr*.55,a,0,6.2832);g.fill();
          }
        }
      }
      g.restore();
    }
    return cvTex(c,false);
  })();

  // ---------- geometry builder ----------------------------------------
  const GB=()=>({p:[],n:[],uv:[],c:[]});
  function gbPush(g,x,y,z,nx,ny,nz,u,v,col){g.p.push(x,y,z);g.n.push(nx,ny,nz);g.uv.push(u,v);g.c.push(col.r,col.g,col.b)}
  function gbGeo(g){
    const o=new THREE.BufferGeometry();
    o.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));
    o.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));
    o.setAttribute('uv',new THREE.Float32BufferAttribute(g.uv,2));
    o.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));
    return o;
  }
  const cellUV=cell=>({u:(cell&1)*.5,v:.5-Math.floor(cell/2)*.5});
  // centre, right vector, up vector (full widths), atlas cell, colours
  function gbQuad(g,cx,cy,cz,rx,ry,rz,ux,uy,uz,cell,cTop,cBot,nx,ny,nz){
    const m=cellUV(cell),hx=rx*.5,hy=ry*.5,hz=rz*.5,ex=ux*.5,ey=uy*.5,ez=uz*.5;
    const P=[
      [cx-hx-ex,cy-hy-ey,cz-hz-ez,m.u,m.v,cBot],
      [cx+hx-ex,cy+hy-ey,cz+hz-ez,m.u+.5,m.v,cBot],
      [cx+hx+ex,cy+hy+ey,cz+hz+ez,m.u+.5,m.v+.5,cTop],
      [cx-hx+ex,cy-hy+ey,cz-hz+ez,m.u,m.v+.5,cTop]
    ];
    for(const i of[0,1,2,0,2,3]){const q=P[i];gbPush(g,q[0],q[1],q[2],nx,ny,nz,q[3],q[4],q[5])}
  }
  function gbTube(g,ax,ay,az,bx,by,bz,r0,r1,seg,col0,col1){
    const dx=bx-ax,dy=by-ay,dz=bz-az,L=Math.hypot(dx,dy,dz)||1e-4;
    const dxn=dx/L,dyn=dy/L,dzn=dz/L;
    let rx=0,ry=1,rz=0;if(Math.abs(dyn)>.92){rx=1;ry=0;rz=0}
    let ux=ry*dzn-rz*dyn,uy=rz*dxn-rx*dzn,uz=rx*dyn-ry*dxn;
    const ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;
    const vx=dyn*uz-dzn*uy,vy=dzn*ux-dxn*uz,vz=dxn*uy-dyn*ux;
    const ring=[];
    for(let i=0;i<=seg;i++){
      const a=i/seg*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);
      ring.push([ux*ca+vx*sa,uy*ca+vy*sa,uz*ca+vz*sa]);
    }
    for(let i=0;i<seg;i++){
      const A=ring[i],B=ring[i+1],uA=i/seg*1.5,uB=(i+1)/seg*1.5;
      const pA=[ax+A[0]*r0,ay+A[1]*r0,az+A[2]*r0];
      const pB=[ax+B[0]*r0,ay+B[1]*r0,az+B[2]*r0];
      const pC=[bx+B[0]*r1,by+B[1]*r1,bz+B[2]*r1];
      const pD=[bx+A[0]*r1,by+A[1]*r1,bz+A[2]*r1];
      gbPush(g,pA[0],pA[1],pA[2],A[0],A[1],A[2],uA,0,col0);
      gbPush(g,pB[0],pB[1],pB[2],B[0],B[1],B[2],uB,0,col0);
      gbPush(g,pC[0],pC[1],pC[2],B[0],B[1],B[2],uB,1,col1);
      gbPush(g,pA[0],pA[1],pA[2],A[0],A[1],A[2],uA,0,col0);
      gbPush(g,pC[0],pC[1],pC[2],B[0],B[1],B[2],uB,1,col1);
      gbPush(g,pD[0],pD[1],pD[2],A[0],A[1],A[2],uA,1,col1);
    }
  }
  // opaque crown mass: seen through the gaps between leaf cards
  function gbSphere(g,cx,cy,cz,rx,ry,rz,colTop,colBot){
    const seg=10,rings=7;
    const pt=(u,v)=>{
      const th=u*Math.PI*2,ph=v*Math.PI;
      const nx=Math.sin(ph)*Math.cos(th),ny=Math.cos(ph),nz=Math.sin(ph)*Math.sin(th);
      return{x:cx+nx*rx,y:cy+ny*ry,z:cz+nz*rz,nx,ny,nz,v};
    };
    for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){
      const u0=i/seg,u1=(i+1)/seg,v0=j/rings,v1=(j+1)/rings;
      const A=pt(u0,v0),B=pt(u1,v0),C=pt(u1,v1),D=pt(u0,v1);
      const cA=v0>.5?colTop:colBot,cD=v1>.5?colTop:colBot;
      gbPush(g,A.x,A.y,A.z,A.nx,A.ny,A.nz,u0,v0,cA);
      gbPush(g,B.x,B.y,B.z,B.nx,B.ny,B.nz,u1,v0,cA);
      gbPush(g,C.x,C.y,C.z,C.nx,C.ny,C.nz,u1,v1,cD);
      gbPush(g,A.x,A.y,A.z,A.nx,A.ny,A.nz,u0,v0,cA);
      gbPush(g,C.x,C.y,C.z,C.nx,C.ny,C.nz,u1,v1,cD);
      gbPush(g,D.x,D.y,D.z,D.nx,D.ny,D.nz,u0,v1,cD);
    }
  }

  // ---------- tree species --------------------------------------------
  const shade=v=>new THREE.Color(v,v,v);
  function treeParts(kind){
    const wood=GB(),leaf=GB(),R=rng32(9100+kind*37);
    const bark0=lin(0x4a3728),bark1=lin(0x6b5137),bark2=lin(0x83664a);
    const coreHi=lin(0x4e6a34),coreLo=lin(0x354a26);

    if(kind===0){                       // broadleaf — mango / neem habit
      gbTube(wood,0,0,0,0.03,1.02,0.02,0.145,0.08,9,bark0,bark1);
      for(let i=0;i<5;i++){
        const a=i/5*6.2832+0.55,r=0.34+R()*0.14;
        gbTube(wood,0.02,0.90+R()*0.12,0.01,Math.cos(a)*r,1.48+R()*0.3,Math.sin(a)*r,0.066,0.026,5,bark1,bark2);
      }
      const cy=1.58,rx=0.94,ry=0.72,rz=0.94;
      gbSphere(wood,0,cy,0,rx*0.56,ry*0.58,rz*0.56,coreHi,coreLo);
      const N=36;
      for(let i=0;i<N;i++){
        const t=(i+.5)/N,phi=Math.acos(1-2*t),th=i*2.39996;
        const dx=Math.sin(phi)*Math.cos(th),dy=Math.cos(phi),dz=Math.sin(phi)*Math.sin(th);
        const sh=0.34+0.72*Math.pow(R(),.42);
        const px=dx*rx*sh,py=cy+dy*ry*sh*0.94,pz=dz*rz*sh;
        let nx=dx*0.42,ny=1.0+dy*0.30,nz=dz*0.42;
        const nl=Math.hypot(nx,ny,nz);nx/=nl;ny/=nl;nz/=nl;
        let ax=0,ay=1,az=0;if(Math.abs(ny)>.9){ax=1;ay=0;az=0}
        let tx=ay*nz-az*ny,ty=az*nx-ax*nz,tz=ax*ny-ay*nx;
        const tl=Math.hypot(tx,ty,tz)||1;tx/=tl;ty/=tl;tz/=tl;
        const bx2=ny*tz-nz*ty,by2=nz*tx-nx*tz,bz2=nx*ty-ny*tx;
        const rot=R()*6.2832,cs=Math.cos(rot),sn=Math.sin(rot);
        const w=0.86+R()*0.44,h=0.74+R()*0.36;
        const Rx=(tx*cs+bx2*sn)*w,Ry=(ty*cs+by2*sn)*w,Rz=(tz*cs+bz2*sn)*w;
        const Ux=(-tx*sn+bx2*cs)*h,Uy=(-ty*sn+by2*cs)*h,Uz=(-tz*sn+bz2*cs)*h;
        const lv=0.62+0.42*((py-cy+ry)/(2*ry));
        gbQuad(leaf,px,py,pz,Rx,Ry,Rz,Ux,Uy,Uz,R()<0.22?3:0,shade(lv*1.20),shade(lv*0.80),nx,ny,nz);
      }
    }else if(kind===1){                 // conifer — spruce / deodar
      gbTube(wood,0,0,0,0,2.60,0,0.105,0.02,7,bark0,bark1);
      gbSphere(wood,0,1.50,0,0.26,0.80,0.26,coreHi,coreLo);
      const N=30;
      for(let i=0;i<N;i++){
        const t=i/(N-1),y=0.46+2.02*t,rad=0.96*Math.pow(1-t,1.06)+0.05;
        const a=i*2.39996,ox=Math.cos(a),oz=Math.sin(a);
        const w=rad*1.85+0.12,h=rad*0.92+0.07;
        const Rx=-oz*w,Ry=0,Rz=ox*w;
        const Ux=ox*w*0.44,Uy=-h*0.58,Uz=oz*w*0.44;
        let nx=ox*0.40,ny=0.90,nz=oz*0.40;
        const nl=Math.hypot(nx,ny,nz);nx/=nl;ny/=nl;nz/=nl;
        const lv=0.54+0.52*t;
        gbQuad(leaf,ox*rad*0.52,y,oz*rad*0.52,Rx,Ry,Rz,Ux,Uy,Uz,1,shade(lv*1.16),shade(lv*0.74),nx,ny,nz);
      }
      gbQuad(leaf,0,2.64,0,0.28,0,0,0,0.34,0,1,shade(1.16),shade(.84),0,1,0);
    }else{                              // poplar / cypress column
      gbTube(wood,0,0,0,0.02,2.46,0,0.08,0.022,6,bark0,bark1);
      const cy=1.55,rx=0.40,ry=1.02,rz=0.40;
      gbSphere(wood,0,cy,0,rx*0.50,ry*0.60,rz*0.50,coreHi,coreLo);
      const N=28;
      for(let i=0;i<N;i++){
        const t=(i+.5)/N,phi=Math.acos(1-2*t),th=i*2.39996;
        const dx=Math.sin(phi)*Math.cos(th),dy=Math.cos(phi),dz=Math.sin(phi)*Math.sin(th);
        const sh=0.52+0.48*Math.pow(R(),.4);
        const px=dx*rx*sh,py=cy+dy*ry*sh,pz=dz*rz*sh;
        let nx=dx*0.45,ny=1.0+dy*0.30,nz=dz*0.45;
        const nl=Math.hypot(nx,ny,nz);nx/=nl;ny/=nl;nz/=nl;
        let ax=0,ay=1,az=0;if(Math.abs(ny)>.9){ax=1;ay=0;az=0}
        let tx=ay*nz-az*ny,ty=az*nx-ax*nz,tz=ax*ny-ay*nx;
        const tl=Math.hypot(tx,ty,tz)||1;tx/=tl;ty/=tl;tz/=tl;
        const bx2=ny*tz-nz*ty,by2=nz*tx-nx*tz,bz2=nx*ty-ny*tx;
        const rot=R()*6.2832,cs=Math.cos(rot),sn=Math.sin(rot);
        const w=0.52+R()*0.30,h=0.50+R()*0.28;
        const Rx=(tx*cs+bx2*sn)*w,Ry=(ty*cs+by2*sn)*w,Rz=(tz*cs+bz2*sn)*w;
        const Ux=(-tx*sn+bx2*cs)*h,Uy=(-ty*sn+by2*cs)*h,Uz=(-tz*sn+bz2*cs)*h;
        const lv=0.60+0.44*((py-cy+ry)/(2*ry));
        gbQuad(leaf,px,py,pz,Rx,Ry,Rz,Ux,Uy,Uz,2,shade(lv*1.20),shade(lv*0.78),nx,ny,nz);
      }
    }
    return {wood:gbGeo(wood),leaf:gbGeo(leaf)};
  }

  // ---------- small plants (grass tufts / crops) ----------------------
  function plantGeo(cell,w,h,count){
    const g=GB(),colTop=lin(0xffffff),colBot=lin(0x6f7d55);
    for(let i=0;i<count;i++){
      const a=i*Math.PI/count,ca=Math.cos(a),sa=Math.sin(a);
      // upward normals: billboard grass catches the sun like the ground it grows from
      const hw=w*.5,nx=0,ny=1,nz=0,m=cellUV(cell);
      const P=(x,y)=>({x:x*ca,z:x*sa,y});
      const A=P(-hw,0),B=P(hw,0),C=P(hw,h),D=P(-hw,h);
      gbPush(g,A.x,A.y,A.z,nx,ny,nz,m.u,m.v,colBot);
      gbPush(g,B.x,B.y,B.z,nx,ny,nz,m.u+.5,m.v,colBot);
      gbPush(g,C.x,C.y,C.z,nx,ny,nz,m.u+.5,m.v+.5,colTop);
      gbPush(g,A.x,A.y,A.z,nx,ny,nz,m.u,m.v,colBot);
      gbPush(g,C.x,C.y,C.z,nx,ny,nz,m.u+.5,m.v+.5,colTop);
      gbPush(g,D.x,D.y,D.z,nx,ny,nz,m.u,m.v+.5,colTop);
      // mirrored winding: both sides keep the upward normal, so a blade
      // never goes dark just because we are looking at its back face
      gbPush(g,A.x,A.y,A.z,nx,ny,nz,m.u,m.v,colBot);
      gbPush(g,C.x,C.y,C.z,nx,ny,nz,m.u+.5,m.v+.5,colTop);
      gbPush(g,B.x,B.y,B.z,nx,ny,nz,m.u+.5,m.v,colBot);
      gbPush(g,A.x,A.y,A.z,nx,ny,nz,m.u,m.v,colBot);
      gbPush(g,D.x,D.y,D.z,nx,ny,nz,m.u,m.v+.5,colTop);
      gbPush(g,C.x,C.y,C.z,nx,ny,nz,m.u+.5,m.v+.5,colTop);
    }
    return gbGeo(g);
  }

  // ---------- materials ------------------------------------------------
  function cardMat(map,alphaTest,vc,sway,side){
    const m=new THREE.MeshStandardMaterial({
      map,alphaTest,vertexColors:vc,side:(side===undefined?THREE.DoubleSide:side),
      roughness:.93,metalness:0,color:0xffffff
    });
    m.onBeforeCompile=sh=>{
      sh.uniforms.uTime=swayU;
      sh.vertexShader='attribute vec3 iCol;varying vec3 vIC;uniform float uTime;\n'+sh.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvIC=iCol;\n#ifdef USE_INSTANCING\nvec3 iwp=(instanceMatrix*vec4(0.0,0.0,0.0,1.0)).xyz;\n#else\nvec3 iwp=vec3(0.0);\n#endif\nfloat phw=iwp.x*0.31+iwp.z*0.24;float s1=sin(uTime*1.55+phw);float s2=sin(uTime*2.75+phw*1.6);float kh=max(0.0,position.y);transformed.x+=(s1*'+
        sway.toFixed(4)+'+s2*'+(sway*0.42).toFixed(4)+')*kh*kh;transformed.z+=(s2*'+sway.toFixed(4)+')*kh*kh;'
      );
      sh.fragmentShader='varying vec3 vIC;\n'+sh.fragmentShader.replace(
        '#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vIC;'
      );
    };
    m.customProgramCacheKey=()=>'flora'+alphaTest+(vc?'v':'')+sway;
    return m;
  }
  const leafMat=cardMat(leafTex,0.42,true,0.055);
  const leafDepth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:leafTex,alphaTest:0.42});
  const tuftMat=cardMat(tuftTex,0.32,true,0.075,THREE.FrontSide);
  const cropMat=cardMat(cropTex,0.30,true,0.030,THREE.FrontSide);
  const woodMat=new THREE.MeshStandardMaterial({map:barkTex,vertexColors:true,roughness:.96,metalness:0});

  // ---------- instanced meshes ----------------------------------------
  const TREECAP=[4200,2600,1400];
  const iWood=[],iLeaf=[];
  for(let k=0;k<3;k++){
    const parts=treeParts(k);
    iWood.push(inst(parts.wood,woodMat,TREECAP[k],true,false));
    const lm=inst(parts.leaf,leafMat,TREECAP[k],true,true);
    lm.customDepthMaterial=leafDepth;
    iLeaf.push(lm);
  }
  const GRASS_CAP=[5400,1800,520,420];
  const tufts=[];
  for(let c=0;c<4;c++){
    const h=c===1?0.74:c===2?0.50:0.44;
    tufts.push(inst(plantGeo(c,0.56,h,3),tuftMat,GRASS_CAP[c],false,true));
  }
  const CROP_CAP=[7000,5000,5000,5000];
  const crops=[];
  for(let c=0;c<4;c++){
    const h=[0.86,0.56,1.04,0.74][c];
    crops.push(inst(plantGeo(c,0.66,h,2),cropMat,CROP_CAP[c],false,true));
  }

  // ---------- per-tree tint -------------------------------------------
  const natural={0:lin(0x4f7f3a),1:lin(0x38603a),2:lin(0x5b8a3f)};
  function treeShape(q){
    const a=h2((q.x*13)|0,(q.z*13)|0,61),b=h2((q.x*17)|0,(q.z*17)|0,62);
    return {sx:0.88+a*0.28,sz:0.88+b*0.28,sy:0.90+a*0.22};
  }
  function treeTint(q){
    const c=lin(q.c).clone();
    c.lerp(natural[q.k]||natural[0],0.66);
    const hsl={};c.getHSL(hsl);
    const hue=clamp(hsl.h*0.35+0.205,0.175,0.305);
    const sat=clamp(hsl.s,0.28,0.58);
    const lig=clamp(hsl.l,0.13,0.36);
    c.setHSL(hue,sat,lig);
    const v=0.82+h2((q.x*9)|0,(q.z*9)|0,57)*0.30;
    c.multiplyScalar(v);
    return c;
  }

  // ---------- crop tints ----------------------------------------------
  const cropBase=[lin(0xd6b856),lin(0x7fae54),lin(0x5e9a3e),lin(0xc3ad3f)];
  function cropTint(ci,r){
    const c=cropBase[ci].clone();
    c.multiplyScalar(0.82+r()*0.36);
    if(ci===3)c.lerp(lin(0xe8c93c),0.25*r());
    return c;
  }

  // ---------- grass carpet around the viewer --------------------------
  let gcx=1e9,gcz=1e9,gq=-1;
  function grassTint(gx,gz,hv){
    const th=THEMES[themeName(gx,gz)]||THEMES.temperate;
    const c=lin(th.grass).clone();
    c.multiplyScalar(0.80+hv*0.34);
    c.r*=0.72;c.b*=0.92;
    c.lerp(lin(0x6d8c42),0.30);
    if(hv>0.90)c.lerp(lin(0xc9b878),0.45);
    return c;
  }
  function updateGrass(force){
    let f;
    try{f=focus()}catch(e){return}
    const dx=f.x-gcx,dz=f.z-gcz;
    if(!force&&gq===QL&&dx*dx+dz*dz<36)return;
    gcx=f.x;gcz=f.z;gq=QL;
    const zoom=(typeof dist==='number'&&isFinite(dist))?dist:30;
    const R=Math.max(22,Math.min(56,zoom*0.56)),N=QL<1?0.55:1;
    const n=[0,0,0,0];
    const gx1=Math.floor((f.x-R)/T),gx2=Math.floor((f.x+R)/T);
    const gz1=Math.floor((f.z-R)/T),gz2=Math.floor((f.z+R)/T);
    for(let gz=gz1;gz<=gz2;gz++)for(let gx=gx1;gx<=gx2;gx++){
      const c=loadedCell(gx,gz);
      if(!c||c.t!==0||c.b)continue;
      const d=Math.hypot((gx+0.5)*T-f.x,(gz+0.5)*T-f.z);
      if(d>R)continue;
      const fade=1-Math.pow(clamp((d-R*0.58)/(R*0.42),0,1),2);
      if(fade<0.05)continue;
      const k=Math.round((7+(h2(gx,gz,71)*5|0))*N*(R<34?1:0.55));
      for(let i=0;i<k;i++){
        const hx=h2(gx*7+i,gz*13+i,72),hz=h2(gx*13+i,gz*7+i,73),hc=h2(gx+i,gz-i,74);
        const cell=hc<0.012?2:hc<0.08?3:hc<0.40?1:0;
        if(n[cell]>=GRASS_CAP[cell])continue;
        const s=(0.32+h2(gx+i,gz+i,75)*0.30)*fade;
        put(tufts[cell],n[cell],(gx+hx)*T,0,(gz+hz)*T,s*(0.85+hx*0.4),s,s*(0.85+hz*0.4),hx*6.2832);
        const col=grassTint(gx,gz,hc),a=tufts[cell].geometry.attributes.iCol.array,j=n[cell]*3;
        a[j]=col.r;a[j+1]=col.g;a[j+2]=col.b;
        n[cell]++;
      }
    }
    for(let c=0;c<4;c++){
      const m=tufts[c];m.count=n[c];m.instanceMatrix.needsUpdate=true;
      m.geometry.attributes.iCol.needsUpdate=true;
    }
  }

  return {groundTex,leafTex,tuftTex,cropTex,barkTex,iWood,iLeaf,tufts,crops,treeTint,treeShape,cropTint,updateGrass,GRASS_CAP,CROP_CAP};
})();

const matPole=new THREE.MeshStandardMaterial({color:lin(0x2a2a2e),roughness:.7}),matLamp=new THREE.MeshBasicMaterial({color:lin(0xcfc8a8)});
const matSmoke=new THREE.MeshBasicMaterial({color:0xd9d9d9,transparent:true,opacity:.5,depthWrite:false});
const gPole=new THREE.CylinderGeometry(.04,.05,1,5).translate(0,.5,0),gLampG=new THREE.SphereGeometry(.13,6,5);
// ---- realistic human parts (modelled in metres, ~1.75 m tall) ----
// ---- human figures: ~1.75 m, tapered limbs, narrow waist --------------
function lathePts(pts,seg){
 const v=pts.map(p=>new THREE.Vector2(p[0],p[1]));
 return new THREE.LatheGeometry(v,seg||12);
}
const gTorso=(function(){
 const g=lathePts([[.128,0],[.140,.05],[.132,.18],[.140,.30],[.166,.42],[.182,.50],[.176,.56],[.120,.61],[.075,.635]],14);
 g.scale(1,1,.66);                       // shallow, chest-to-back
 return g;
})();
const gHips=(function(){
 const g=lathePts([[.118,-.10],[.132,-.04],[.136,.02],[.128,.06]],12);
 g.scale(1,1,.70);return g;
})();
const gNeck=new THREE.CylinderGeometry(.048,.056,.10,8).translate(0,.05,0);
const gHeadH=new THREE.SphereGeometry(.106,12,10).scale(.90,1.12,.94).translate(0,.106,0);
const gHairC=new THREE.SphereGeometry(.112,12,8,0,Math.PI*2,0,Math.PI*.58).translate(0,.112,-.004).scale(.96,1.06,.98);
const gHairB=new THREE.CylinderGeometry(.075,.055,.30,10).translate(0,-.15,-.055).scale(.94,1,.42);
const gLeg=(function(){
 const g=lathePts([[.046,-.90],[.052,-.80],[.062,-.62],[.068,-.46],[.076,-.28],[.086,-.10],[.090,0]],10);
 g.scale(1,1,.92);return g;
})();
const gShoe=new THREE.BoxGeometry(.095,.062,.235).translate(0,-.031,.045);
const gArm=(function(){
 const g=lathePts([[.038,-.58],[.040,-.46],[.044,-.34],[.050,-.16],[.055,-.02],[.052,0]],8);
 return g;
})();
const gHand=new THREE.SphereGeometry(.043,8,6).scale(.85,1.25,.6);
const gSkirt=(function(){
 const g=lathePts([[.155,-.40],[.170,-.30],[.165,-.16],[.150,-.04],[.140,.02]],12);
 g.scale(1,1,.80);return g;
})();
const iRound=FLORA.iLeaf[0],iCone=FLORA.iLeaf[1],iPop=FLORA.iLeaf[2];
const iWood=FLORA.iWood;
const iPole=inst(gPole,matPole,1600,false,false),iLamp=inst(gLampG,matLamp,1600,false,false);
const PC=90;
const iPedHp=inst(gHips,matPedI,PC,false,true),iPedNk=inst(gNeck,matPedI,PC,false,true),
 iPedT=inst(gTorso,matPedI,PC,false,true),iPedH=inst(gHeadH,matPedI,PC,false,true),iPedHr=inst(gHairC,matPedI,PC,false,true),iPedHb=inst(gHairB,matPedI,PC,false,true),
 iPedL=inst(gLeg,matPedI,PC*2,false,true),iPedS=inst(gShoe,matPedI,PC*2,false,true),iPedA=inst(gArm,matPedI,PC*2,false,true),iPedHd=inst(gHand,matPedI,PC*2,false,true),iPedSk=inst(gSkirt,matPedI,PC,false,true);
const pedMeshes=[iPedT,iPedHp,iPedNk,iPedH,iPedHr,iPedHb,iPedL,iPedS,iPedA,iPedHd,iPedSk];
const iSmoke=inst(new THREE.IcosahedronGeometry(1,0),matSmoke,280,false,false);iSmoke.renderOrder=3;
const _M=new THREE.Matrix4(),_Q=new THREE.Quaternion(),_P=new THREE.Vector3(),_S=new THREE.Vector3(),_E=new THREE.Euler();
function put(m,i,x,y,z,sx,sy,sz,ry){_E.set(0,ry||0,0);_Q.setFromEuler(_E);_P.set(x,y,z);_S.set(sx,sy,sz);_M.compose(_P,_Q,_S);m.setMatrixAt(i,_M)}
// human body part helpers (parent matrix _B, local _L)
const _B=new THREE.Matrix4(),_L=new THREE.Matrix4(),_C=new THREE.Matrix4(),_T=new THREE.Matrix4();
function part(m,i,lx,ly,lz,rx,sx,sy,sz){_E.set(rx,0,0);_Q.setFromEuler(_E);_P.set(lx,ly,lz);_S.set(sx,sy,sz);_L.compose(_P,_Q,_S);_C.multiplyMatrices(_B,_L);m.setMatrixAt(i,_C)}
function sub(m,i,cx,cy,cz){_T.makeTranslation(cx,cy,cz);_C.multiplyMatrices(_B,_L).multiply(_T);m.setMatrixAt(i,_C)}
function setCol(m,i,c){const a=m.geometry.attributes.iCol.array;a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}
const SHOE=lin(0x1b1b1f);
const stats={road:0,farm:0,water:0};let ems=[];const emMap=new Map();
function nT(ch,lx,lz,dx,dz){const x=lx+dx,z=lz+dz;if(x>=0&&x<CH&&z>=0&&z<CH)return ch.cells[z*CH+x].t;return tPeek(ch.cx*CH+x,ch.cz*CH+z)}
function rebuildInst(){
 const A=tileGeo.attributes.aOff.array,W=tileGeo.attributes.aW.array;
 const MM=tileGeo.attributes.aM.array,MF=tileGeo.attributes.aF.array;
 const aR=iRound.geometry.attributes.iCol.array,aC=iCone.geometry.attributes.iCol.array,aP=iPop.geometry.attributes.iCol.array;
 const aK=[0,1,2,3].map(i=>FLORA.crops[i].geometry.attributes.iCol.array);
 let nTile=0,nR=0,nC=0,nP=0,nL=0,roads=0,farms=0,waters=0,skipOdd=QLEVEL==='low',ti=0,crN=[0,0,0,0];ems=[];
 for(const ch of chunkArr){
  for(let lz=0;lz<CH;lz++)for(let lx=0;lx<CH;lx++){
   const c=ch.cells[lz*CH+lx],t=c.t,px=(c.gx+.5)*T,pz=(c.gz+.5)*T;
   if(t){
    let idx=-1,w=0,m=0;
    if(t===1){m=(isRoadT(nT(ch,lx,lz,-1,0))?1:0)|(isRoadT(nT(ch,lx,lz,1,0))?2:0)|(isRoadT(nT(ch,lx,lz,0,-1))?4:0)|(isRoadT(nT(ch,lx,lz,0,1))?8:0);idx=((c.rw||(c.lanes&&c.lanes>=2))?43+m:m);roads++}
    else if(t===2||t===5){m=(isWaterT(nT(ch,lx,lz,-1,0))?0:1)|(isWaterT(nT(ch,lx,lz,1,0))?0:2)|(isWaterT(nT(ch,lx,lz,0,-1))?0:4)|(isWaterT(nT(ch,lx,lz,0,1))?0:8);idx=16+m;w=1;waters++}
    else if(t===8){idx=42}
    else if(t===3){idx=32+(c.crop&7);farms++}else if(t===4)idx=40;else if(t===6)idx=41;
    if(idx>=0&&nTile<TCAP){
     _M.makeTranslation(px,.03,pz);tiles.setMatrixAt(nTile,_M);
     A[nTile*2]=(idx%AN)/AN;A[nTile*2+1]=1-(Math.floor(idx/AN)+1)/AN;W[nTile]=w;
     if(w){const f=waterFlow(c.gx,c.gz,m);MF[nTile*2]=f[0];MF[nTile*2+1]=f[1];MM[nTile]=m}
     nTile++;
    }
    if(t===1&&nL<1500){if((m&3)===3&&!(m&12)&&(c.gx&1)===0){put(iPole,nL,px,0,pz+1.38,1,1.5,1);put(iLamp,nL,px,1.55,pz+1.38,1,1,1);nL++}
     else if((m&12)===12&&!(m&3)&&(c.gz&1)===0){put(iPole,nL,px+1.38,0,pz,1,1.5,1);put(iLamp,nL,px+1.38,1.55,pz,1,1,1);nL++}}
    if(t===3){
     const ci=c.crop&3,ripe=(c.crop>>2)&1,r=rng32(c.gx*91+c.gz*17+WS);
     const sc=[0.90,0.58,1.06,0.78][ci]*(ripe?1:0.76);
     for(let a=0;a<6;a++)for(let b=0;b<3;b++){
      const n=crN[ci];if(n>=FLORA.CROP_CAP[ci])continue;
      const x=px-1.05+b*1.00+(r()-.5)*0.12,z=pz-1.20+a*0.50+(r()-.5)*0.07;
      put(FLORA.crops[ci],n,x,0,z,sc*(0.90+r()*0.20),sc,sc*(0.90+r()*0.20),r()*6.2832);
      const col=FLORA.cropTint(ci,r),j=n*3;aK[ci][j]=col.r;aK[ci][j+1]=col.g;aK[ci][j+2]=col.b;
      crN[ci]++;
     }
    }
   }
   const tr=c.trees;
   for(let i=0;i<tr.length;i++){
    const q=tr[i];if(skipOdd&&((++ti)&1))continue;
    const s=q.s,col=FLORA.treeTint(q);
    const shp=FLORA.treeShape(q);
    if(q.k===0&&nR<4200){put(iWood[0],nR,q.x,0,q.z,s*shp.sx,s*shp.sy,s*shp.sz,q.r);put(iRound,nR,q.x,0,q.z,s*shp.sx,s*shp.sy,s*shp.sz,q.r);aR[nR*3]=col.r;aR[nR*3+1]=col.g;aR[nR*3+2]=col.b;nR++}
    else if(q.k===1&&nC<2600){put(iWood[1],nC,q.x,0,q.z,s*shp.sx,s*shp.sy,s*shp.sz,q.r);put(iCone,nC,q.x,0,q.z,s*shp.sx,s*shp.sy,s*shp.sz,q.r);aC[nC*3]=col.r;aC[nC*3+1]=col.g;aC[nC*3+2]=col.b;nC++}
    else if(q.k===2&&nP<1400){put(iWood[2],nP,q.x,0,q.z,s*shp.sx,s*shp.sy,s*shp.sz,q.r);put(iPop,nP,q.x,0,q.z,s*shp.sx,s*shp.sy,s*shp.sz,q.r);aP[nP*3]=col.r;aP[nP*3+1]=col.g;aP[nP*3+2]=col.b;nP++}
   }
   const b=c.b;
   if(b&&b.kind==='factory'){const cs=Math.cos(b.rot),sn=Math.sin(b.rot);[[-1,5.1,-.95],[-.5,4.1,-1.1]].forEach((q,i)=>{const key=ekey(c.gx,c.gz)*4+i,o=emMap.get(key)||{t:Math.random()};emMap.set(key,o);ems.push({x:b.x+q[0]*cs+q[2]*sn,y:q[1],z:b.z-q[0]*sn+q[2]*cs,o})})}
  }
 }
 tiles.count=nTile;tiles.instanceMatrix.needsUpdate=true;tileGeo.attributes.aOff.needsUpdate=true;tileGeo.attributes.aW.needsUpdate=true;tileGeo.attributes.aM.needsUpdate=true;tileGeo.attributes.aF.needsUpdate=true;
 iRound.count=nR;iCone.count=nC;iPop.count=nP;iPole.count=iLamp.count=nL;
 iWood[0].count=nR;iWood[1].count=nC;iWood[2].count=nP;
 for(const m of[iRound,iCone,iPop,iWood[0],iWood[1],iWood[2],iPole,iLamp])m.instanceMatrix.needsUpdate=true;
 for(const m of[iRound,iCone,iPop])m.geometry.attributes.iCol.needsUpdate=true;
 for(let i=0;i<4;i++){const m=FLORA.crops[i];m.count=crN[i];m.instanceMatrix.needsUpdate=true;m.geometry.attributes.iCol.needsUpdate=true}
 stats.road=roads;stats.farm=farms;stats.water=waters;instDirty=false;
}

// ===== VEHICLES =====
const VT={car:{speed:5.2},bus:{speed:4.2},ambulance:{speed:6},firetruck:{speed:5},police:{speed:6.6},suv4x4:{speed:6.4},monster:{speed:7.2},train:{speed:7.4},metro:{speed:9.6},tractor:{speed:1.8},boat:{speed:1.6}},VS=.6;
let vehicles=[],peds=[],smoke=[],pops=[],vid=0,nameN={};
function wheel(mb,x,r,z,wd){mb.add('cyl',x+wd*.52,r,z,r,wd*1.04,r,0x25262a,{rz:Math.PI/2,noEdge:true});mb.add('cyl',x+wd*.54,r,z,r*.5,wd*1.08,r*.5,0xb9bcc2,{rz:Math.PI/2,noEdge:true})}
function lightbar(g,y,z,wd){const bg=new THREE.BoxGeometry(wd/2-.02,.12,.22);const a=new THREE.Mesh(bg,matRed),b=new THREE.Mesh(bg,matBlue);a.position.set(-wd/4,y,z);b.position.set(wd/4,y,z);g.add(a,b)}

// ---- modern car bodies ------------------------------------------------
// L length, W width, H roof height, CAB cabin length, CZ cabin offset, RW roof width
const CARSPEC={
 sedan:[2.18,1.00,.88,1.12,-.06,.78],
 hatch:[1.96,.98,.96,1.04,-.14,.76],
 suv  :[2.32,1.06,1.06,1.30,-.04,.86],
 coupe:[2.22,1.04,.80,1.02,-.12,.82],
 pickup:[2.46,1.10,1.04,1.26,.20,.90],
 taxi :[2.18,1.00,.92,1.14,-.06,.78]
};
function mkCar(mb,col,style){
 const P=CARSPEC[style]||CARSPEC.sedan;
 const L=P[0],W=P[1],H=P[2],CAB=P[3],CZ=P[4],RW=P[5];
 const dark=0x24272c,glass=0x36506b,lamp=0xfff3cf,tail=0xd8342c;
 const y0=.20,hBody=.30;
 // wheels sit under the body
 for(const s of[-1,1]){wheel(mb,s*W*.47,.21,L*.31,.17);wheel(mb,s*W*.47,.21,-L*.33,.17)}
 // lower body and sill
 mb.add('box',0,y0,0,W,hBody,L,col);
 mb.add('box',0,y0-.04,0,W*.97,.09,L*.90,dark,{noEdge:true});
 // shoulder line and bonnet / boot decks
 mb.add('box',0,y0+hBody,0,W*.99,.13,L*.94,col,{noEdge:true});
 const deckY=y0+hBody+.13;
 mb.add('box',0,deckY,L*.29,W*.90,.06,L*.34,col,{noEdge:true});
 mb.add('box',0,deckY,-L*.33,W*.90,.06,L*.26,col,{noEdge:true});
 // cabin: glass box with a body-coloured roof
 const cabH=H-hBody-.26;
 mb.add('box',0,deckY+.05,CZ,W*.80,cabH-.05,CAB,col,{noEdge:true});
 mb.add('box',0,deckY+.05+cabH-.05,CZ,RW,.05,CAB*.88,col,{noEdge:true});
 mb.add('box',0,deckY+.08,CZ+CAB*.50,W*.72,cabH-.16,.035,glass,{glass:true});
 mb.add('box',0,deckY+.08,CZ-CAB*.50,W*.72,cabH-.19,.035,glass,{glass:true});
 for(const s of[-1,1])mb.add('box',s*W*.405,deckY+.08,CZ,.035,cabH-.16,CAB*.86,glass,{glass:true});
 // bumpers, grille, lamps, mirrors
 mb.add('box',0,y0+.02,L*.5+.02,W*.97,.16,.06,dark,{noEdge:true});
 mb.add('box',0,y0+.02,-L*.5-.02,W*.97,.16,.06,dark,{noEdge:true});
 mb.add('box',0,y0+.15,L*.5+.03,W*.54,.11,.03,dark,{noEdge:true});
 for(const s of[-1,1]){
  mb.add('box',s*W*.32,y0+.17,L*.5+.04,W*.22,.09,.03,lamp,{glass:true});
  mb.add('box',s*W*.33,y0+.17,-L*.5-.04,W*.20,.08,.03,tail,{glass:true});
  mb.add('box',s*W*.54,deckY+.12,CZ+CAB*.38,.10,.05,.06,dark,{noEdge:true});
 }
 if(style==='suv')for(const s of[-1,1])mb.add('box',s*RW*.40,deckY+.05+cabH,CZ,.05,.04,CAB*.78,0x3a3f45,{noEdge:true});
 if(style==='taxi'){
  mb.add('box',0,deckY+.05+cabH+.05,CZ,.30,.10,.16,0xf2c14e,{noEdge:true});
  mb.add('box',0,y0+hBody*.5,0,W*1.002,.05,L*.86,0x1f2933,{noEdge:true});
 }
 return mb.build();
}
// ===== OFF-ROAD VEHICLES (SUV 4x4 + Monster SUV) =====
// --- small helpers: centred tube primitives (cyl24) -------------------
function tX(mb,cx,y,cz,len,r,col,o){mb.add('cyl24',cx+len/2,y,cz,r,len,r,col,Object.assign({rz:Math.PI/2,noEdge:true},o||{}))}
function tY(mb,cx,y,cz,len,r,col,o){mb.add('cyl24',cx,y,cz,r,len,r,col,Object.assign({noEdge:true},o||{}))}
function tZ(mb,cx,y,cz,len,r,col,o){mb.add('cyl24',cx,y,cz-len/2,r,len,r,col,Object.assign({rx:Math.PI/2,noEdge:true},o||{}))}
function dome(mb,x,y,z,s,col,o){mb.add('dome',x,y,z,s,s,s,col,Object.assign({noEdge:true},o||{}))}

// chunky off-road wheel: carcass, sidewall, tread lugs, beadlocked rim
function offWheel(mb,x,r,z,wd,rim,lugs){
 const X=x+wd*.5,sg=x>=0?1:-1,F=t=>sg>0?X+wd*.5:X-wd*.5+t;
 mb.add('cyl24',X+wd*.5,r,z,r,wd,r,0x1b1d21,{rz:Math.PI/2,noEdge:true});
 mb.add('cyl24',X+wd*.42,r,z,r*.93,wd*.16,r*.93,0x232529,{rz:Math.PI/2,noEdge:true});
 if(lugs)for(let i=0;i<12;i++){const a=i*Math.PI/6+.15;
  mb.add('box',X,r+Math.cos(a)*r*.94,z+Math.sin(a)*r*.94,wd*.86,.04,.07,0x121417,{rx:a,noEdge:true})}
 mb.add('cyl24',F(.012),r,z,r*.86,.012,r*.86,0x15171a,{rz:Math.PI/2,noEdge:true});
 mb.add('cyl24',F(.05),r,z,r*.50,.05,r*.50,rim,{rz:Math.PI/2,noEdge:true});
 mb.add('cyl24',F(.055),r,z,r*.42,.055,r*.42,0x2a2e33,{rz:Math.PI/2,noEdge:true});
 mb.add('cyl24',F(.015),r,z,r*.535,.015,r*.535,0xa8adb3,{rz:Math.PI/2,noEdge:true});
 mb.add('cyl24',F(.03),r,z,r*.17,.03,r*.17,0x7d838a,{rz:Math.PI/2,noEdge:true});
 for(let i=0;i<6;i++){const a=i*Math.PI/3;
  mb.add('box',X+sg*wd*.46,r,z,.026,r*.36,.045,rim,{rx:a,noEdge:true});
  mb.add('cyl',X+sg*wd*.47,r+Math.cos(a+.5)*r*.33,z+Math.sin(a+.5)*r*.33,.017,.016,.017,0x9aa0a7,{rz:Math.PI/2,noEdge:true})}
}

// ---- detailed overland 4x4 (boxy silhouette, but rounded panels) ----
function mkSuv4x4(mb,col){
 const W=1.14,L=2.58,r=.248,wd=.21;
 const dk=0x212429,cl=0x2b2f35,glass=0x2a4054,lamp=0xfff4d6,tail=0xc02b22;
 const cop=0xa87a45,chr=0xb9bec4,wh=0xf2f0e9,olive=0x6f7455;
 const wx=W*.452,fz=.82,bz=-.86;
 for(const s of[-1,1]){offWheel(mb,s*wx,r,fz,wd,0x8a9096,1);offWheel(mb,s*wx,r,bz,wd,0x8a9096,1)}
 // chassis rails, skid plates, rock sliders
 for(const s of[-1,1])mb.add('box',s*.40,.16,0,.10,.10,L*.86,dk,{noEdge:true});
 mb.add('box',0,.20,L*.40,W*.62,.05,.30,0x9aa1a8,{noEdge:true});
 for(const s of[-1,1]){
  mb.add('box',s*W*.46,.17,0,.09,.06,L*.56,cl,{noEdge:true});
  tZ(mb,s*W*.47,.16,0,L*.52,.035,0x8d9298);            // side-step tube
  mb.add('box',s*W*.47,.21,0,.11,.02,L*.54,0x9aa1a8,{noEdge:true});
 }
 // ---- lower body: copper cladding band, slightly flared at the bottom
 mb.add('box',0,.30,0,W*.945,.04,L*.95,cop,{noEdge:true});
 mb.add('box',0,.34,0,W*.932,.04,L*.945,cop,{noEdge:true});
 mb.add('box',0,.36,0,W*.92,.28,L*.94,cop);
 mb.add('box',0,.63,0,W*.96,.05,L*.955,col,{noEdge:true});   // shoulder crease
 // ---- upper body / belt line
 mb.add('box',0,.68,0,W*.94,.10,L*.96,col);
 for(const s of[-1,1]){
  mb.add('box',s*W*.472,.55,0,.012,.22,L*.60,0x8f6a3c,{noEdge:true});
  mb.add('box',s*W*.474,.645,0,.010,.018,L*.90,chr,{noEdge:true});
 }
 // ---- bonnet: sloped nose built from a stack of shrinking decks
 mb.add('box',0,.78,L*.36,W*.86,.07,L*.26,col,{noEdge:true});
 mb.add('box',0,.85,L*.34,W*.60,.03,L*.20,0xb4afa2,{noEdge:true});   // power dome
 for(const s of[-1,1]){                                                // bonnet vents
  mb.add('box',s*W*.26,.85,L*.40,.13,.015,.10,dk,{noEdge:true});
  mb.add('box',s*W*.26,.855,L*.40,.11,.010,.08,0x3a3f45,{noEdge:true});
 }
 mb.add('box',0,.78,L*.47,W*.84,.045,L*.06,col,{noEdge:true});
 mb.add('box',0,.74,L*.49,W*.82,.045,L*.05,col,{noEdge:true});
 mb.add('box',0,.70,L*.50,W*.80,.045,L*.04,col,{noEdge:true});
 mb.add('box',0,.66,L*.50,W*.78,.045,L*.03,col,{noEdge:true});
 // ---- rear deck + tailgate
 mb.add('box',0,.78,-L*.44,W*.86,.07,L*.12,col,{noEdge:true});
 // ---- greenhouse: belt, glass block, roof (tapering inwards)
 const gz0=-.99,gz1=.54,gW=W*.84;
 mb.add('box',0,.78,gz0/2+gz1/2,gW,.09,gz1-gz0,col,{noEdge:true});          // belt rail
 mb.add('box',0,.87,gz0/2+gz1/2,gW*.94,.29,gz1-gz0,col);                     // cabin core
 // slanted windscreen + A pillars
 mb.add('box',0,.84,gz1+.035,W*.80,.38,.035,glass,{rx:-.33,glass:true});
 for(const s of[-1,1])mb.add('box',s*gW*.46,.84,gz1+.045,.055,.38,.045,col,{rx:-.33,noEdge:true});
 // rear screen + C pillars
 mb.add('box',0,.88,gz0-.02,W*.76,.28,.035,glass,{glass:true});
 for(const s of[-1,1])mb.add('box',s*gW*.46,.86,gz0,.055,.31,.04,col,{noEdge:true});
 // side glass: three panes with pillars between
 for(const s of[-1,1]){
  const x=s*(gW*.47+.012);
  mb.add('box',x,.88,gz1-.30,.03,.27,.52,glass,{glass:true});
  mb.add('box',x,.88,gz1-.95,.03,.27,.62,glass,{glass:true});
  mb.add('box',x,.88,gz0+.22,.03,.25,.20,glass,{glass:true});
  mb.add('box',s*gW*.47,.86,gz1-.56,.045,.31,.06,dk,{noEdge:true});   // B pillar
  mb.add('box',s*gW*.47,.86,gz0+.32,.045,.31,.05,dk,{noEdge:true});   // C pillar
  // door shut lines, handles, mirror arm
  mb.add('box',s*(W*.47),.40,gz1-.56,.02,.34,.02,0x7a5a34,{noEdge:true});
  mb.add('box',s*(W*.47),.40,gz0+.32,.02,.34,.02,0x7a5a34,{noEdge:true});
  mb.add('box',s*(W*.475),.60,gz1-.24,.025,.045,.14,chr,{noEdge:true});
  mb.add('box',s*(W*.475),.60,gz0+.52,.025,.045,.14,chr,{noEdge:true});
  tX(mb,s*(W*.47),.68,gz1-.06,.10,.018,dk);
  mb.add('box',s*(W*.55),.68,gz1-.06,.10,.055,.13,dk,{noEdge:true});
  mb.add('box',s*(W*.56),.685,gz1-.06,.02,.05,.11,0x9fb4c4,{glass:true});
 }
 // roof: two stacked decks give a rounded edge
 mb.add('box',0,1.16,gz0/2+gz1/2,gW*.98,.04,gz1-gz0,col,{noEdge:true});
 mb.add('box',0,1.20,gz0/2+gz1/2+.01,gW*.88,.045,gz1-gz0-.08,cl,{noEdge:true});
 for(const s of[-1,1])tZ(mb,s*gW*.49,1.18,gz0/2+gz1/2,gz1-gz0-.04,.012,0x8d9298);
 // ---- roof rack: tube frame, slats, overland box, awning, boards, ladder
 const ry=1.25,rz0=-.94,rz1=.56,rzm=(rz0+rz1)/2,rl=rz1-rz0;
 for(const s of[-1,1]){tZ(mb,s*.50,ry+.03,rzm,rl,.022,0x2a2d33);tZ(mb,s*.50,ry+.10,rzm,rl,.018,0x2a2d33)}
 for(const z of[rz0,rzm,rz1])tX(mb,0,ry+.10,z,1.0,.018,0x2a2d33);
 for(let i=0;i<6;i++)mb.add('box',0,ry+.10,rz0+.14+i*(rl-.28)/5,.94,.012,.045,0x24272c,{noEdge:true});
 for(const s of[-1,1])for(const z of[rz0+.18,rz1-.18])mb.add('box',s*.44,ry+.03,z,.06,.05,.10,dk,{noEdge:true});
 // white overland box with rounded ends
 mb.add('box',-.26,ry+.12,-.10,.28,.17,.38,wh,{noEdge:true});
 tX(mb,-.26,ry+.205,-.29,.28,.085,wh);tX(mb,-.26,ry+.205,.09,.28,.085,wh);
 mb.add('box',-.26,ry+.29,-.10,.29,.02,.39,0xd8d6cd,{noEdge:true});
 // awning roll on the right, recovery boards on the left
 tZ(mb,.505,ry+.16,.05,1.06,.055,olive);
 mb.add('box',.505,ry+.10,.05,.03,.06,1.06,dk,{noEdge:true});
 for(let i=0;i<2;i++)mb.add('box',-.42+i*.10,ry+.13,.30,.085,.03,.42,0xd2703a,{noEdge:true});
 for(let i=0;i<3;i++)mb.add('box',-.42,ry+.155,.20+i*.10,.20,.01,.03,0x8f4a26,{noEdge:true});
 // folded ladder on the rack
 for(const s of[-1,1])tZ(mb,.40+s*.045,ry+.145,rzm+.14,.52,.013,dk);
 for(let i=0;i<4;i++)tX(mb,.40,ry+.145,rzm-.04+i*.13,.09,.010,dk);
 // ---- wheel arches: curved flares instead of blocks
 for(const s of[-1,1])for(const z of[fz,bz]){
  mb.add('torus',s*(W*.47),r,z,r*1.13,r*1.13,1.7,cl,{ry:Math.PI/2,noEdge:true});
  mb.add('box',s*(W*.472),.53,z,.09,.045,.56,cl,{noEdge:true});
  mb.add('box',s*(W*.44),.20,z-.34,.13,.20,.02,dk,{noEdge:true});      // mud flap
 }
 // ---- front end: grille, round lamps, bumper, skid plate, fog lamps
 mb.add('box',0,.56,L*.5+.005,W*.62,.20,.05,dk,{noEdge:true});
 for(let i=0;i<3;i++)mb.add('box',0,.60+i*.055,L*.5+.03,W*.56,.018,.02,chr,{noEdge:true});
 mb.add('box',0,.665,L*.5+.03,W*.16,.035,.03,0x9aa1a8,{noEdge:true});   // badge bar
 for(const s of[-1,1]){
  mb.add('cyl24',s*W*.33,.635,L*.5+.005,.088,.03,.088,chr,{rx:Math.PI/2,noEdge:true});
  mb.add('cyl24',s*W*.33,.635,L*.5+.01,.075,.05,.075,lamp,{rx:Math.PI/2,glass:true});
  dome(mb,s*W*.33,.635,L*.5+.045,.068,.055,.068,lamp,{rx:Math.PI/2,glass:true});
  mb.add('box',s*W*.33,.575,L*.5+.03,.15,.022,.02,0xffb43a,{glass:true});
  mb.add('cyl24',s*W*.29,.36,L*.5+.045,.05,.03,.05,0xd9dde1,{rx:Math.PI/2,glass:true});
  mb.add('box',s*W*.40,.30,L*.5+.06,.07,.05,.03,0x8d9298,{noEdge:true});
 }
 mb.add('box',0,.34,L*.5+.02,W*.98,.17,.09,cl);
 mb.add('box',0,.51,L*.5+.03,W*.94,.03,.07,cl,{noEdge:true});
 mb.add('box',0,.36,L*.5+.05,W*.30,.03,.06,0x9aa1a8,{noEdge:true});
 for(const s of[-1,1])mb.add('cyl',s*W*.30,.30,L*.5+.09,.022,.09,.022,0x6e747b,{rz:Math.PI/2,noEdge:true});
 // ---- rear end: tailgate, spare wheel with cover, lamps, bumper, exhaust
 mb.add('box',0,.36,-L*.5-.02,W*.94,.36,.05,cop);
 mb.add('box',0,.60,-L*.5-.02,W*.94,.20,.05,col,{noEdge:true});
 mb.add('box',0,.80,-L*.5-.02,W*.86,.06,.04,col,{noEdge:true});
 for(const s of[-1,1]){
  mb.add('box',s*W*.42,.44,-L*.5-.03,.10,.20,.035,tail,{glass:true});
  mb.add('box',s*W*.42,.65,-L*.5-.03,.10,.05,.03,0xd9a13a,{glass:true});
 }
 mb.add('cyl24',0,.62,-L*.5-.16,r*.98,.14,r*.98,0x1b1d21,{rx:Math.PI/2,noEdge:true});
 mb.add('cyl24',0,.62,-L*.5-.15,r*.60,.05,r*.60,0x2f3338,{rx:Math.PI/2,noEdge:true});
 mb.add('cyl24',0,.62,-L*.5-.19,r*.50,.03,r*.50,wh,{rx:Math.PI/2,noEdge:true});
 mb.add('box',0,.32,-L*.5-.05,W*.97,.16,.09,cl);
 for(const s of[-1,1])mb.add('cyl24',s*.30,.24,-L*.5-.10,.032,.10,.032,0x8d9298,{rx:Math.PI/2,noEdge:true});
 mb.add('box',0,.24,-L*.5-.14,.09,.09,.10,0x6e747b,{noEdge:true});
 // antenna
 mb.add('cyl',-.30,1.24,.42,.008,.34,.008,0x2a2d33,{noEdge:true});
 return mb.build();
}

// ---- detailed monster SUV: big tyres, tube work, lifted body ----
function mkMonster(mb,col){
 const W=1.30,L=2.54,r=.40,wd=.31;
 const dk=0x1d2024,cl=0x2b2f35,glass=0x263a4c,lamp=0xfff6d2,tail=0xc42a20,chr=0x9ea4ab;
 const wx=W*.49,fz=.80,bz=-.82;
 for(const s of[-1,1]){offWheel(mb,s*wx,r,fz,wd,0x8f959c,1);offWheel(mb,s*wx,r,bz,wd,0x8f959c,1)}
 // ---- solid axles, diffs, coilovers, 4-link, ladder frame
 for(const z of[fz,bz]){
  tX(mb,0,r,z,W*.92,.075,0x3d4248);
  mb.add('cyl24',W*.06,r,z,.15,.20,.15,0x4a4f56,{rz:Math.PI/2,noEdge:true});
  dome(mb,W*.05,r,z,.13,0x50565d,{rz:Math.PI/2});
  for(const s of[-1,1]){
   mb.add('cyl24',s*W*.40,r,z,.10,.07,.10,0x2a2e33,{rz:Math.PI/2,noEdge:true});
   // coilover: shock body + spring rings
   mb.add('cyl24',s*.30,.46,z+(z>0?-.12:.12),.048,.30,.048,0x8b9096,{rx:z>0?-.18:.18,noEdge:true});
   for(let i=0;i<4;i++)mb.add('cyl24',s*.30,.50+i*.06,z+(z>0?-.12:.12),.072,.018,.072,0xc0a13a,{rx:z>0?-.18:.18,noEdge:true});
   // link arms
   mb.add('cyl',s*.26,.50,z+(z>0?-.30:.30),.032,.34,.032,0x3d4248,{rx:(z>0?-1:1)*.5,noEdge:true});
  }
 }
 for(const s of[-1,1])mb.add('box',s*W*.28,.62,0,.09,.10,L*.86,dk,{noEdge:true});
 for(const z of[fz,bz,0])mb.add('box',0,.62,z,W*.56,.06,.07,dk,{noEdge:true});
 // ---- body: tub, main shell, bonnet with scoop
 mb.add('box',0,.72,0,W*.90,.14,L*.92,dk);
 mb.add('box',0,.86,0,W*.88,.34,L*.90,col);
 mb.add('box',0,.86,L*.42,W*.86,.34,.12,col,{noEdge:true});
 mb.add('box',0,1.20,L*.34,W*.82,.06,L*.24,col,{noEdge:true});
 mb.add('box',0,1.26,L*.32,W*.42,.10,.34,cl,{noEdge:true});
 mb.add('box',0,1.36,L*.30,W*.36,.03,.28,0x3a3f45,{noEdge:true});
 for(const s of[-1,1]){                                             // bonnet vents
  mb.add('box',s*W*.28,1.26,L*.20,.12,.02,.16,dk,{noEdge:true});
  mb.add('box',s*W*.30,1.20,L*.44,.05,.06,.05,chr,{noEdge:true});
 }
 // ---- cabin: slanted pillars, tapering roof
 const cz0=-.74,cz1=.50,cW=W*.80;
 mb.add('box',0,.86,(cz0+cz1)/2,cW,.36,cz1-cz0,col);
 mb.add('box',0,1.22,(cz0+cz1)/2,cW*.96,.04,cz1-cz0,col,{noEdge:true});
 mb.add('box',0,1.26,(cz0+cz1)/2,cW*.92,.38,cz1-cz0,col);
 mb.add('box',0,1.26,cz1+.03,W*.74,.34,.035,glass,{rx:-.30,glass:true});
 for(const s of[-1,1])mb.add('box',s*cW*.44,1.26,cz1+.04,.055,.34,.04,col,{rx:-.30,noEdge:true});
 mb.add('box',0,1.28,cz0-.02,W*.72,.30,.035,glass,{glass:true});
 for(const s of[-1,1])mb.add('box',s*cW*.44,1.26,cz0,.05,.34,.04,col,{noEdge:true});
 for(const s of[-1,1]){
  mb.add('box',s*(cW*.48+.012),1.28,cz1-.32,.03,.26,.44,glass,{glass:true});
  mb.add('box',s*(cW*.48+.012),1.28,cz0+.28,.03,.26,.44,glass,{glass:true});
  mb.add('box',s*cW*.48,1.26,cz1-.60,.045,.34,.05,dk,{noEdge:true});
  mb.add('box',s*(W*.47),1.14,cz1-.24,.03,.05,.14,chr,{noEdge:true});
  tX(mb,s*(W*.46),1.06,cz1-.02,.10,.02,dk);
  mb.add('box',s*(W*.54),1.06,cz1-.02,.09,.05,.12,dk,{noEdge:true});
  mb.add('box',s*(W*.55),1.065,cz1-.02,.02,.045,.10,0x9fb4c4,{glass:true});
 }
 // roof + light bar with six lamps
 mb.add('box',0,1.64,(cz0+cz1)/2,cW*.94,.05,cz1-cz0-.04,cl,{noEdge:true});
 mb.add('box',0,1.69,(cz0+cz1)/2,cW*.80,.04,cz1-cz0-.14,cl,{noEdge:true});
 mb.add('box',0,1.69,cz1-.10,1.00,.06,.13,dk,{noEdge:true});
 for(let i=0;i<6;i++){
  const x=-.40+i*.16;
  mb.add('cyl24',x,1.735,cz1-.10,.058,.05,.058,lamp,{rx:Math.PI/2,glass:true});
  dome(mb,x,1.735,cz1-.045,.056,lamp,{rx:Math.PI/2,glass:true});
 }
 // ---- roll cage over the bed
 for(const s of[-1,1]){
  tY(mb,s*.40,1.24,cz0-.06,.52,.035,dk);
  mb.add('cyl',s*.40,1.70,cz0-.20,.032,.34,.032,dk,{rx:.55,noEdge:true});
 }
 tX(mb,0,1.72,cz0-.06,.80,.035,dk);
 tX(mb,0,1.72,cz0-.30,.80,.030,dk);
 for(const s of[-1,1])tY(mb,s*.40,1.24,cz0-.30,.44,.030,dk);
 // bed floor, fuel cell, toolbox
 mb.add('box',0,1.20,-.98,W*.80,.03,.42,0x24272c,{noEdge:true});
 mb.add('box',-.26,1.23,-1.02,.30,.14,.26,0xb9bec4,{noEdge:true});
 tX(mb,-.26,1.30,-1.02,.30,.07,0xb9bec4);
 mb.add('box',.26,1.23,-1.02,.26,.12,.24,0xd2703a,{noEdge:true});
 // ---- twin stacks with heat shields
 for(const s of[-1,1]){
  tY(mb,s*.34,1.20,cz0-.02,.66,.048,chr);
  for(let i=0;i<3;i++)mb.add('cyl24',s*.34,1.30+i*.16,cz0-.02,.058,.02,.058,0x6e747b,{noEdge:true});
  mb.add('cyl24',s*.34,1.86,cz0-.02,.062,.04,.062,0x4a4f56,{noEdge:true});
 }
 // ---- bull bar: tube frame with braces and driving lamps
 for(const s of[-1,1]){
  tY(mb,s*W*.34,.56,L*.45+.11,.62,.045,chr);
  mb.add('cyl',s*W*.34,.98,L*.45+.06,.038,.24,.038,chr,{rx:-1.05,noEdge:true});
 }
 tX(mb,0,1.14,L*.45+.11,W*.68,.045,chr);
 tX(mb,0,.86,L*.45+.11,W*.68,.040,chr);
 tX(mb,0,.70,L*.45+.11,W*.60,.038,chr);
 for(const s of[-1,1]){
  mb.add('cyl24',s*.26,.90,L*.45+.13,.085,.05,.085,lamp,{rx:Math.PI/2,glass:true});
  dome(mb,s*.26,.90,L*.45+.17,.083,.05,.083,lamp,{rx:Math.PI/2,glass:true});
  mb.add('box',s*W*.32,1.02,L*.45+.02,.22,.14,.04,lamp,{glass:true});
  mb.add('box',s*W*.40,.94,-L*.45-.02,.15,.16,.04,tail,{glass:true});
 }
 // ---- curved flares over the huge tyres
 for(const s of[-1,1])for(const z of[fz,bz]){
  mb.add('torus',s*(W*.47),r,z,r*1.10,r*1.10,1.7,cl,{ry:Math.PI/2,noEdge:true});
  mb.add('box',s*(W*.475),.86,z,.10,.06,.70,cl,{noEdge:true});
  mb.add('box',s*(W*.44),.50,z-.42,.14,.24,.02,dk,{noEdge:true});
 }
 // ---- bumpers, skid plate, tow hook
 mb.add('box',0,.66,L*.45+.05,W*.90,.18,.10,cl);
 mb.add('box',0,.52,L*.45-.10,W*.70,.08,.34,0x9aa1a8,{noEdge:true});
 mb.add('box',0,.64,-L*.45-.05,W*.90,.16,.10,cl);
 mb.add('box',0,.56,-L*.45-.13,.10,.10,.10,0x6e747b,{noEdge:true});
 return mb.build();
}

const CARSTYLES=['sedan','sedan','hatch','hatch','suv','taxi','coupe','pickup'];
function vehicleMesh(type,col,style){
 const mb=new MB(),W=0x31485f;let g;
 if(type==='car'){
  const st=style||CARSTYLES[(Math.random()*CARSTYLES.length)|0];
  g=mkCar(mb,st==='taxi'?0xe8c14a:col,st);
 }else if(type==='bus'){
  mb.add('box',0,.3,0,1.8,1.5,5.2,col);mb.add('box',0,1.8,0,1.76,.08,5.1,0xe9e9e6);mb.add('box',0,.3,0,1.84,.3,5.24,0xf1f1ee,{noEdge:true});
  mb.add('box',0,.9,-.1,1.84,.62,4,W,{noEdge:true});for(let i=0;i<6;i++)mb.add('box',0,.9,-2.1+i*.8,1.86,.62,.1,col,{noEdge:true});
  mb.add('box',0,.85,2.61,1.6,.8,.04,W);mb.add('box',0,.85,-2.61,1.5,.6,.04,W);mb.add('box',0,1.62,2.62,1.1,.18,.04,0xffb94a,{glass:true});
  mb.add('box',0,1.88,-1.2,1,.22,1,0xdfe3e6);mb.add('box',0,1.88,1,1,.22,1,0xdfe3e6);
  for(const s of[-1,1]){mb.add('box',s*.65,.5,2.62,.3,.18,.04,0xfff2c0,{glass:true});mb.add('box',s*.65,.5,-2.62,.3,.18,.04,0xd83030,{glass:true});wheel(mb,s*.85,.45,1.7,.28);wheel(mb,s*.85,.45,-1.5,.28)}
  mb.add('box',.91,.35,1.5,.02,1.2,.9,0x24323f,{noEdge:true});g=mb.build();
 }else if(type==='ambulance'){
  const wh=0xf4f4f2;
  mb.add('box',0,.4,-.6,1.8,1.7,2.8,wh);mb.add('box',0,.35,1.4,1.7,1.1,1.2,wh);mb.add('box',0,.3,2.02,1.74,.3,.16,0x2a2d32);
  mb.add('box',0,.95,2.01,1.5,.5,.04,W);mb.add('box',0,.9,1.4,1.74,.4,.7,W,{noEdge:true});mb.add('box',0,.85,-.6,1.84,.18,2.82,0xd83a34,{noEdge:true});
  for(const s of[-1,1]){mb.add('box',s*.92,1.2,-.6,.04,.5,.14,0xd83a34,{noEdge:true});mb.add('box',s*.92,1.38,-.6,.04,.14,.5,0xd83a34,{noEdge:true});
   mb.add('box',s*.6,.5,2.1,.28,.16,.04,0xfff2c0,{glass:true});mb.add('box',s*.6,.5,-2.02,.28,.16,.04,0xd83030,{glass:true});wheel(mb,s*.8,.38,1.5,.26);wheel(mb,s*.8,.38,-1.3,.26)}
  mb.add('box',0,1.45,1.35,1.2,.07,.28,0x333333);g=mb.build();lightbar(g,1.56,1.35,1.2);
 }else if(type==='firetruck'){
  const rd=0xc8312a;
  mb.add('box',0,.4,1.6,1.9,1.55,1.3,rd);mb.add('box',0,.45,-.9,1.95,1.25,3,rd);mb.add('box',0,1.18,-.9,1.99,.1,3,0xf1f1f1,{noEdge:true});
  mb.add('box',0,1.1,2.26,1.7,.55,.04,W);mb.add('box',0,1.2,1.6,1.94,.5,.8,W,{noEdge:true});mb.add('box',0,.3,2.28,1.94,.3,.12,0x2a2d32);
  for(const s of[-1,1]){mb.add('box',s*.985,.55,-.9,.04,.55,2.2,0xb9bcc0,{noEdge:true});for(let k=0;k<4;k++)mb.add('box',s*1,.6+k*.13,-.9,.045,.02,2.2,0x7a7e84,{noEdge:true});
   mb.add('box',s*.7,.5,2.28,.3,.16,.04,0xfff2c0,{glass:true});mb.add('box',s*.7,.5,-2.42,.3,.16,.04,0xd83030,{glass:true});wheel(mb,s*.88,.45,1.6,.3);wheel(mb,s*.88,.45,-.4,.3);wheel(mb,s*.88,.45,-1.7,.3);
   mb.add('box',s*.28,1.7,-.9,.06,.08,3.4,0xc9ccd0,{noEdge:true})}
  for(let z=-2.4;z<=.6;z+=.4)mb.add('box',0,1.7,z,.6,.05,.05,0xc9ccd0,{noEdge:true});
  mb.add('box',0,1.95,1.6,1.2,.07,.28,0x333333);g=mb.build();lightbar(g,2.06,1.6,1.2);
 }else if(type==='suv4x4'){
  g=mkSuv4x4(mb,col);
 }else if(type==='monster'){
  g=mkMonster(mb,col);
 }else if(type==='police'){
  // patrol saloon in white with a blue band and a roof light bar
  mb.add('box',0,.20,0,1.00,.30,2.16,0xf7f8fa);
  mb.add('box',0,.50,0,1.00,.16,2.02,0x1e3a8a,{noEdge:true});
  g=mkCar(mb,0xf7f8fa,'sedan');
  lightbar(g,1.02,-.06,.86);
 }else if(type==='train'){
  // locomotive + one coach, long and low like a real train
  const bd=0x2f4f6f,co=0x3c6285,gl=0x27384a;
  mb.add('box',0,.22,2.0,1.08,.92,3.2,bd);
  mb.add('box',0,1.14,2.0,1.12,.1,3.24,0xd8dde2);
  mb.add('box',0,.72,2.0,1.1,.24,3.22,gl,{noEdge:true});
  mb.add('box',0,.55,3.6,.9,.5,.16,bd,{rx:.2});
  for(const s of[-1,1])mb.add('box',s*.55,.78,2.0,.02,.24,2.5,W,{noEdge:true});
  mb.add('box',0,.22,-1.55,1.08,.88,3.2,co);
  mb.add('box',0,1.1,-1.55,1.12,.1,3.24,0xd8dde2);
  for(const s of[-1,1])mb.add('box',s*.55,.74,-1.55,.02,.26,2.4,W,{noEdge:true});
  for(const dz of[.5,1.1,2.9,3.5])for(const s of[-1,1])wheel(mb,s*.5,.2,dz,.17);
  for(const dz of[-.2,-.9,-2.2,-2.9])for(const s of[-1,1])wheel(mb,s*.5,.2,dz,.17);
  mb.add('box',0,1.22,2.6,.4,.14,.5,0xd8b24a,{noEdge:true});
  g=mb.build();
 }else if(type==='metro'){
  // two articulated cars with a continuous window band and a pantograph
  const bd=0xeef2f6,st=0x2f6f9f,gl=0x2b3a4a;
  for(const zc of[-1.95,1.95]){
   mb.add('box',0,.24,zc,1.12,.92,3.5,bd);
   mb.add('box',0,1.16,zc,1.16,.1,3.54,0xd3dae0);
   mb.add('box',0,.6,zc,1.15,.2,3.52,st,{noEdge:true});
   for(const s of[-1,1]){
    mb.add('box',s*.57,.8,zc,.02,.28,3.0,gl,{noEdge:true});
    for(const dz of[-.85,.85])mb.add('box',s*.57,.42,zc+dz,.02,.5,.46,0xc9d2d9,{noEdge:true});
   }
   for(const dz of[-1.15,1.15])for(const s of[-1,1])wheel(mb,s*.5,.24,zc+dz,.16);
  }
  mb.add('box',0,.62,0,1.02,.72,.45,0xbfc8cf);                 // gangway
  for(const s of[-1,1])mb.add('box',0,.62,s*3.78,1.05,.7,.42,bd,{rx:s*.16});
  mb.add('box',0,1.3,1.95,.06,.06,1.1,0x8a9096,{noEdge:true});  // pantograph arm
  mb.add('box',0,1.42,1.95,.5,.05,.06,0x8a9096,{noEdge:true});
  g=mb.build();
 }else if(type==='boat'){
  mb.add('box',0,.12,0,1.1,.4,2.6,0x8a3a2c);mb.add('box',0,.52,0,1.14,.08,2.64,0xf1ece0,{noEdge:true});
  mb.add('box',0,.6,-.3,.8,.6,1,0xf4f4f0);mb.add('box',0,.8,-.3,.82,.22,1.02,W,{noEdge:true});mb.add('box',0,1.2,-.3,.9,.06,1.1,0xb23a2b);
  mb.add('cyl',0,1.2,-.85,.12,.5,.12,0xc8362f);mb.add('box',0,.6,1.0,.6,.04,.5,0x6a4a2f);mb.add('box',0,.64,1.0,.5,.2,.5,0xd9b84a);g=mb.build();
 }else{
  mb.add('box',0,.45,.35,.8,.6,1.3,col);mb.add('box',0,.4,-.65,.9,.2,1.1,0x333333);mb.add('box',0,.6,-.55,.85,.9,.9,W);mb.add('box',0,1.5,-.55,.95,.06,1,col);
  mb.add('cyl',.25,1.0,.9,.04,.5,.04,0x333333,{noEdge:true});for(const s of[-1,1]){mb.add('box',s*.3,.7,1.02,.2,.14,.04,0xfff2c0,{glass:true});wheel(mb,s*.62,.55,-.55,.3);wheel(mb,s*.5,.32,.95,.2)}
  g=mb.build();
 }
 return g;
}
const passable=(type,gx,gz)=>{
 if(type==='train')return railAt(gx,gz);
 if(type==='metro')return metroAt(gx,gz);
 const t=tPeek(gx,gz);return type==='tractor'?t===3:type==='boat'?(t===2||t===5):(t===1||t===5);
};
const cc=(gx,gz)=>({x:(gx+.5)*T,z:(gz+.5)*T});
function pickNext(v){
 const opts=[];
 for(const [dx,dz] of DIRS){const nx=v.cx+dx,nz=v.cz+dz;if(passable(v.type,nx,nz)&&!(nx===v.px&&nz===v.pz))opts.push({nx,nz,w:(v.cx-v.px===dx&&v.cz-v.pz===dz)?3:1})}
 if(v.path&&v.path.length&&(Math.abs(v.path[0].gx-v.cx)>1||Math.abs(v.path[0].gz-v.cz)>1))v.path=null;
 if(v.path&&v.path.length){
  while(v.path.length&&v.path[0].gx===v.cx&&v.path[0].gz===v.cz)v.path.shift();
  const nx2=v.path[0];
  if(nx2){for(const o of opts){if(o.nx===nx2.gx&&o.nz===nx2.gz){v.nx=o.nx;v.nz=o.nz;return true}}}
 }
 if(v.dest&&opts.length){
  let best=null,bd=1e9;
  for(const o of opts){const dd=Math.hypot((o.nx+.5)*T-v.dest.x,(o.nz+.5)*T-v.dest.z);if(dd<bd){bd=dd;best=o}}
  if(best&&Math.random()<.86){v.nx=best.nx;v.nz=best.nz;return true}
 }
 if(!opts.length){for(const [dx,dz] of DIRS){const nx=v.cx+dx,nz=v.cz+dz;if(passable(v.type,nx,nz))opts.push({nx,nz,w:1})}}
 if(!opts.length){v.nx=v.cx;v.nz=v.cz;return false}
 let t=0;for(const o of opts)t+=o.w;let u=Math.random()*t,pick=opts[0];for(const o of opts){u-=o.w;if(u<=0){pick=o;break}}
 v.nx=pick.nx;v.nz=pick.nz;return true;
}
function newVehicleAt(type,color,isFleet,gx,gz){
 const style=type==='car'?CARSTYLES[(Math.random()*CARSTYLES.length)|0]:null;
 const mesh=vehicleMesh(type,color,style);mesh.scale.setScalar(VS);scene.add(mesh);
 const p=cc(gx,gz),v={id:++vid,type,mesh,cx:gx,cz:gz,px:-9999,pz:-9999,nx:gx,nz:gz,t:0,h:Math.random()*6.28,x:p.x,z:p.z,speed:0,mode:'auto',wait:0,fleet:!!isFleet,driver:rp(Math.random,NAMES),label:''};
 pickNext(v);vehicles.push(v);return v;
}
function removeVehicle(v){scene.remove(v.mesh);disp(v.mesh);vehicles=vehicles.filter(x=>x!==v)}
function focus(){return walk.on?{x:walk.x,z:walk.z}:{x:tx,z:tz}}
function randomCellNear(pred,rad){
 const f=focus();
 for(let k=0;k<50;k++){const ch=chunkArr[Math.floor(Math.random()*chunkArr.length)];if(!ch)return null;const c=ch.cells[Math.floor(Math.random()*CH*CH)];
  if(Math.hypot((c.gx+.5)*T-f.x,(c.gz+.5)*T-f.z)<rad&&pred(c))return c}
 return null;
}
function snapToPassable(v){
 const q={cx:Math.floor(v.x/T),cz:Math.floor(v.z/T)};
 for(let r=0;r<14;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;
  if(passable(v.type,q.cx+a,q.cz+b)){v.cx=q.cx+a;v.cz=q.cz+b;v.px=-9999;v.pz=-9999;v.t=0;pickNext(v);const p=cc(v.cx,v.cz);v.x=p.x;v.z=p.z;v.mesh.visible=true;return true}}
 v.mode='parked';v.mesh.visible=false;return false;
}
// true when another vehicle is right on top of v (same lane, overlapping)
function overlapsOther(v){
 const fx=Math.sin(v.h),fz=Math.cos(v.h);
 for(const o of vehicles){
  if(o===v)continue;
  const dx=o.x-v.x,dz=o.z-v.z;
  if(dx*dx+dz*dz>4.2)continue;
  const along=Math.abs(dx*fx+dz*fz),lat=Math.abs(dx*fz-dz*fx);
  if(along<1.75&&lat<0.55)return true;
 }
 return false;
}
// second pass each frame: no two cars may share the same spot
function separateVehicles(){
 for(let i=0;i<vehicles.length;i++){
  const a=vehicles[i];
  for(let j=i+1;j<vehicles.length;j++){
   const b=vehicles[j];
   const dx=b.x-a.x,dz=b.z-a.z;
   if(dx*dx+dz*dz>4.2)continue;
   const fx=Math.sin(a.h),fz=Math.cos(a.h);
   const along=Math.abs(dx*fx+dz*fz),lat=Math.abs(dx*fz-dz*fx);
   if(along<1.75&&lat<0.55){
    const push=(1.75-along)+0.08;
    b.x-=Math.sin(b.h)*push;b.z-=Math.cos(b.h)*push;
    b.speed=0;
    placeV(b);
   }
  }
 }
}
const input={up:false,down:false,left:false,right:false,lookUp:false,lookDown:false};
const walk={on:false,x:0,z:0,yaw:0,pitch:0,near:null},drive={v:null};
function placeV(v){
 let y=v.type==='metro'?METRO_Y+.26:(v.type==='boat'?Math.sin(performance.now()/500+v.id)*.02:groundY(v.x,v.z));
 if(v.type==='train')y=(tPeek(v.cx,v.cz)===2)?.68:.2;
 v.mesh.position.set(v.x,y,v.z);v.mesh.rotation.y=v.h;
}
function stepV(v,dt){
 const def=VT[v.type];
 if(v.mode==='manual'){
  const acc=((input.up?1:0)-(input.down?1:0))+((input.lookUp?1:0)-(input.lookDown?1:0));v.speed+=acc*10*dt;v.speed-=v.speed*1.3*dt;v.speed=clamp(v.speed,-4,def.speed*1.7);
  v.h+=((input.left?1:0)-(input.right?1:0))*1.9*dt*clamp(v.speed/3,-1,1);
  const nx=v.x+Math.sin(v.h)*v.speed*dt,nz=v.z+Math.cos(v.h)*v.speed*dt,gx=Math.floor(nx/T),gz=Math.floor(nz/T),t=tPeek(gx,gz),lc2=loadedCell(gx,gz);
  if(t!==2&&!(lc2&&lc2.b&&!['park','plaza','gate','signal','metroline','trafficpost'].includes(lc2.b.kind))){
   const ox=v.x,oz=v.z;v.x=nx;v.z=nz;
   if(overlapsOther(v)){v.x=ox;v.z=oz;v.speed=0}
  }else v.speed=0;
  placeV(v);return;
 }
 if(v.mode==='parked'){placeV(v);return}
 if(!passable(v.type,v.cx,v.cz)){if(!snapToPassable(v))return}
 let target=def.speed;
 // look for the vehicle in front: stop for it and never push through
 {
  const fx=Math.sin(v.h),fz=Math.cos(v.h);
  let gapAhead=1e9;
  for(const o of vehicles){
   if(o===v)continue;
   const dx=o.x-v.x,dz=o.z-v.z;
   const along=dx*fx+dz*fz,lat=Math.abs(dx*fz-dz*fx);
   if(along<=0.05||along>4.5)continue;
   const wide=(o.type==='bus'||o.type==='firetruck'||o.type==='train'||o.type==='metro')?1.0:0.72;
   if(lat>wide)continue;
   if(along<gapAhead)gapAhead=along;
  }
  if(gapAhead<2.6)target=0;
 }
 if((v.type==='train'||v.type==='metro')&&!v.urgent){
  const stn=v.type==='train'?'railway':'metro';
  const hasStn=(x,z)=>{const c=loadedCell(x,z);return !!(c&&c.b&&c.b.kind===stn)};
  if(!v.dwell&&(hasStn(v.nx,v.nz)||hasStn(v.nx+1,v.nz)||hasStn(v.nx-1,v.nz)||hasStn(v.nx,v.nz+1)||hasStn(v.nx,v.nz-1)))v.dwell=2.2;
  if(v.dwell>0){v.dwell-=dt;target=0}
 }
 if(!v.urgent&&v.t<.72&&(v.type==='car'||v.type==='bus'||v.type==='tractor')&&gateFrac(v.nx,v.nz)>.55){target=0;v.t=Math.min(v.t,.70)}
 if(!v.urgent&&v.t<.72&&sigRed(v)){
  v.sigW=(v.sigW||0)+dt;
  if(v.sigW<22){target=0;v.t=Math.min(v.t,.70)} else v.sigW=0;   // never wait forever
 } else v.sigW=0;
 v.wait=target===0?(v.wait+dt):0;   // no timed release: a blocked car stays blocked
 if(v.wait>22){v.wait=0;if(!v.fleet)pickNext(v);}   // long jam: find another way round
 v.speed+=(target-v.speed)*Math.min(1,dt*4);v.t+=v.speed*dt/T;
 while(v.t>=1){v.t-=1;v.px=v.cx;v.pz=v.cz;v.cx=v.nx;v.cz=v.nz;if(!pickNext(v)){v.t=0;v.speed=0;break}}
 const a=cc(v.cx,v.cz),b=cc(v.nx,v.nz);
 if(v.nx!==v.cx||v.nz!==v.cz){const th=Math.atan2(b.x-a.x,b.z-a.z);v.h+=Math.atan2(Math.sin(th-v.h),Math.cos(th-v.h))*Math.min(1,dt*8)}
 const lane=(v.type==='tractor'||v.type==='boat'||v.type==='train'||v.type==='metro')?0:.42;
 const ox=v.x,oz=v.z;
 v.x=lerp(a.x,b.x,v.t)-Math.cos(v.h)*lane;v.z=lerp(a.z,b.z,v.t)+Math.sin(v.h)*lane;
 if(overlapsOther(v)){v.x=ox;v.z=oz;v.speed=0;v.t=Math.min(v.t,.9)}
 placeV(v);
}
function spawnPed(){
 const c=randomCellNear(c=>c.t===1,120);if(!c)return;const p=cc(c.gx,c.gz),R=Math.random,fem=R()<.5;
 const v={id:++vid,type:'ped',cx:c.gx,cz:c.gz,px:-9999,pz:-9999,nx:c.gx,nz:c.gz,t:R(),h:0,x:p.x,z:p.z,speed:.9+R()*.6,side:R()<.5?1:-1,
  fem,skirt:fem&&R()<.45,longHair:fem&&R()<.65,hs:(fem?.93:1)*(.94+R()*.12),ph:R()*6.28,sleeveSkin:R()<.35,
  skin:lin(rp(R,SKIN)),hair:lin(rp(R,HAIRC)),shirt:lin(rp(R,PEDCOL)),pants:lin(rp(R,PANTS)),skirtCol:lin(rp(R,PEDCOL))};
 pickNext(v);peds.push(v);
}
function stepPed(p,dt){
 if(!isRoadT(tPeek(p.cx,p.cz))){p.dead=true;return}
 p.t+=p.speed*dt/T;p.ph+=dt*p.speed*7;
 while(p.t>=1){p.t-=1;p.px=p.cx;p.pz=p.cz;p.cx=p.nx;p.cz=p.nz;if(!pickNext(p)){p.t=0;break}}
 const a=cc(p.cx,p.cz),b=cc(p.nx,p.nz);
 if(p.nx!==p.cx||p.nz!==p.cz){const th=Math.atan2(b.x-a.x,b.z-a.z);p.h+=Math.atan2(Math.sin(th-p.h),Math.cos(th-p.h))*Math.min(1,dt*8)}
 const L=1.2*p.side;p.x=lerp(a.x,b.x,p.t)-Math.cos(p.h)*L;p.z=lerp(a.z,b.z,p.t)+Math.sin(p.h)*L;
}
let pendingFleet=[],fleetBadge=0;
const FLEET_LABEL={bus:'City Coach Bus',ambulance:'Emergency Ambulance',firetruck:'Fire Rescue Truck',police:'Police Patrol Car',tractor:'Farm Tractor',suv4x4:'Overland 4x4 SUV',monster:'Monster SUV'},FLEET_COL={bus:0x2f7fc1,ambulance:0xffffff,firetruck:0xc8312a,police:0x1e3a8a,tractor:0x2f8f4a,suv4x4:0xc9c3b6,monster:0xd8442a};
function addFleet(type){
 const c=randomCellNear(c=>c.t===1,90);if(!c)return null;
 const v=newVehicleAt(type,FLEET_COL[type],true,c.gx,c.gz);v.label=FLEET_LABEL[type]+' #'+(nameN[type]=(nameN[type]||0)+1);return v;
}
let vehLimit=24,popLimit=0;
function civCount(){let n=0;for(const v of vehicles)if(!v.fleet)n++;return n}
function enforceFleet(){
 // player's own vehicles: at most 6
 const perm=[];for(const v of vehicles)if(v.fleet&&!v.temp)perm.push(v);
 if(perm.length>6)for(let i=6;i<perm.length;i++)removeVehicle(perm[i]);
 // emergency units: one per service, three in total
 const temps=[];for(const v of vehicles)if(v.temp)temps.push(v);
 const seen={};
 for(const v of temps){
  if(seen[v.type]||tempUnits()>3){removeVehicle(v);continue}
  seen[v.type]=1;
 }
}
function syncTraffic(){
 const f=focus();
 for(const v of vehicles.slice())if(!v.fleet&&Math.hypot(v.x-f.x,v.z-f.z)>190)removeVehicle(v);
 peds=peds.filter(p=>!p.dead&&Math.hypot(p.x-f.x,p.z-f.z)<190);
 if(chunkArr.length<6)return;
 while(pendingFleet.length){const v=addFleet(pendingFleet[0]);if(!v)break;pendingFleet.shift();renderFleet()}
 const cnt=t=>vehicles.filter(v=>v.type===t&&!v.fleet).length;
 let civ=civCount();
 const spawn=(type,col,pred,target)=>{let n=cnt(type),tries=0,added=0;while(n<target&&tries++<6&&added<1){if(civ>=vehLimit)break;const c=randomCellNear(pred,130);if(!c)continue;newVehicleAt(type,col,false,c.gx,c.gz);n++;civ++;added++}};
 spawn('car',rp(Math.random,CARCOL),c=>c.t===1,Math.max(2,Math.round(Math.min(16,Math.floor(stats.road/22))*(1-Math.min(.55,transitN*.045)))));
 spawn('tractor',0x3e8a3f,c=>c.t===3,Math.min(3,Math.floor(stats.farm/8)));
 spawn('suv4x4',rp(Math.random,[0xc9c3b6,0x6b7a5e,0x33414f,0x8d5a3b]),c=>c.t===1,Math.min(2,Math.floor(stats.road/60)));
 spawn('boat',0,c=>c.t===2,Math.min(4,Math.floor(stats.water/40)));
 // over the limit: stop spawning and quietly trim only cars far from the camera,
 // never the queue the player is looking at (that used to wipe whole jams)
 let over=civCount()-vehLimit;
 if(over>0){
  const far=vehicles.filter(v=>!v.fleet&&Math.hypot(v.x-f.x,v.z-f.z)>120)
   .sort((a,b)=>Math.hypot(b.x-f.x,b.z-f.z)-Math.hypot(a.x-f.x,a.z-f.z));
  let killed=0;
  for(const v of far){ if(killed>=1)break; removeVehicle(v); killed++; }
 }
 let tries=0;while(peds.length<Math.min(60,Math.floor(stats.road/8))&&tries++<6)spawnPed();
 // one train per rail network, one metro per viaduct
 let railN=0,metroN=0;
 for(const ch of chunkArr)for(const c of ch.cells){const b=c.b;if(!b)continue;if(b.kind==='railline')railN++;else if(b.kind==='metroline')metroN++}
 const lineCell=kind=>{let best=null,bd=1e9;for(const ch of chunkArr)for(const c of ch.cells){
  if(!c.b||c.b.kind!==kind)continue;
  const dd=Math.hypot((c.gx+.5)*T-f.x,(c.gz+.5)*T-f.z);
  if(dd<bd){bd=dd;best=c}}
  return best};
 const trains=vehicles.filter(v=>v.type==='train'),metros=vehicles.filter(v=>v.type==='metro');
 if(railN<2){for(const v of trains)removeVehicle(v)}
 else if(trains.length<1){const c=lineCell('railline');if(c)newVehicleAt('train',0,false,c.gx,c.gz)}
 else if(trains.length>1){for(let i=1;i<trains.length;i++)removeVehicle(trains[i])}
 let stnN=0;for(const ch of chunkArr)for(const c of ch.cells)if(c.b&&c.b.kind==='metro')stnN++;
 if(metroN<2){for(const v of metros)removeVehicle(v)}
 else{
  const owned=Math.max(1,window.__metroOwned||1);
  const want=Math.min(Math.max(stnN,1),owned);
  if(metros.length>want){for(let i=want;i<metros.length;i++)removeVehicle(metros[i])}
  else if(metros.length<want){const c=lineCell('metroline');if(c)newVehicleAt('metro',0,false,c.gx,c.gz)}
 }
}


// ===== CIVIC SERVICES: TRAFFIC SIGNALS, POLICE, INCIDENTS, COURTS =====
const CIV={police:0,court:0,hospital:0,fire:0,factory:0,policeCell:null,courtCell:null,hospitalCell:null,fireCell:null};
let transitN=0,parkingN=0,utilN=0,leisureN=0,stadiumN=0,devBonus=1,matchT=80,trafficPosts=0,govN=0,bizN=0;

// ===== CITY OFFICE: people ask the player for permission =====
let people=[],requests=[],reqSeq=0,reqTimer=28;
let tradeDeal=false,tradeExp=0,tradeImp=0,tradeTimer=18,jobsN=0,pendingPlace=null,talkIdx=-1;
let taxRate=10,taxCollected=0,roadTaxCollected=0,taxTimer=20;
const TALK={leader:['Our party wants to serve this ward — may we open an office here?','We can bring funds for the roads if you let us build.','Give us a plot and we will stand with your city.'],
 business:['My shop will pay good taxes to the city.','Give me a plot near the market and I will hire local people.','I can expand twice more if the city allows.'],
 traffic:['I will keep this junction moving, sir.','Traffic is heavy today — I will manage it.'],
 exporter:['Our trucks will carry your goods to other cities.','Every truck we load adds to your city income.']};
const SURNAME=['Patra','Mohanty','Das','Sahoo','Nayak','Behera','Rao','Sharma','Panda','Jena'];
const BIZKIND=['textile shop','sweet shop','hardware store','cyber cafe','grocery mart','mobile shop'];
function officeName(){return rp(Math.random,NAMES)+' '+rp(Math.random,SURNAME)}
function freeGrassNear(cx,cz,rad){
 for(let r=1;r<=rad;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
  if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;
  const c=loadedCell(cx+a,cz+b);
  if(c&&c.t===0&&!c.b)return {gx:cx+a,gz:cz+b};
 }
 return null;
}
function freePost(){
 for(const ch of chunkArr)for(const c of ch.cells){
  if(c.b&&c.b.kind==='trafficpost'&&!c.b.text)return c;
 }
 return null;
}
function newRequest(kind){
 const ci=nearestCity(),nm=officeName();
 const r={id:++reqSeq,kind,name:nm,city:ci,t0:performance.now()};
 if(kind==='business'){r.title='open a '+rp(Math.random,BIZKIND);r.cost=1200;}
 else if(kind==='party'){r.title='open a party office';r.cost=2000;}
 else if(kind==='exporter'){r.title='buy our farm and factory goods for export';r.cost=0;}
 else if(kind==='showroom'){r.title='open a '+rp(Math.random,['bike showroom','car showroom'])+' and pay showroom tax';r.cost=1500;r.showroom=rp(Math.random,['bikeshowroom','carshowroom']);}
 else {r.title='be posted as a traffic officer';r.cost=600;}
 requests.push(r);
 toast(nm+' asks your permission to '+r.title+' — City Office');
 return r;
}
function renderOffice(){
 const rq=$('office-requests');if(!rq)return;
 rq.innerHTML=requests.length?requests.map(r=>
  '<div class="svc-row"><span class="svc-dot" style="background:#b45309"></span><div style="flex:1 1 auto"><b>'+r.name+'</b><br><span class="svc-st">wants to '+r.title+'</span></div>'+
  '<div style="display:flex;gap:5px"><button class="ui-btn primary" onclick="__approveReq('+r.id+',1)">Allow</button>'+
  '<button class="ui-btn" onclick="__approveReq('+r.id+',0)">No</button></div></div>').join('')
  :'<div class="svc-empty">Nobody is waiting for permission right now.</div>';
 const ps=$('office-posts');
 if(ps){
  const posts=[];
  for(const ch of chunkArr)for(const c of ch.cells)if(c.b&&c.b.kind==='trafficpost')posts.push(c);
  ps.innerHTML=posts.length?posts.slice(0,12).map(c=>{
   const has=!!c.b.text;
   return '<div class="svc-row"><span class="svc-dot" style="background:'+(has?'#15803d':'#b45309')+'"></span>'+
   '<div style="flex:1 1 auto"><b>'+(has?c.b.text:'Unmanned post')+'</b><br><span class="svc-st">'+(has?'managing traffic':'no officer yet')+'</span></div>'+
   (has?'<span class="svc-st">on duty</span>':'<button class="ui-btn primary" onclick="__appointPost('+c.gx+','+c.gz+')">Post officer</button>')+'</div>';
  }).join(''):'<div class="svc-empty">No traffic posts yet — build one from the Transport tools.</div>';
 }
 const pp=$('office-people');
 if(pp){
  const roleName={traffic:'Traffic officer',leader:'Political leader',business:'Business owner',exporter:'Exporter'};
  pp.innerHTML=people.length?people.map((p,i)=>{
   const where=p.cell?(' · plot '+p.cell[0]+','+p.cell[1]):'';
   return '<div class="svc-row"><span class="svc-dot" style="background:'+(p.waiting?'#b45309':'#0f766e')+'"></span>'+
    '<div style="flex:1 1 auto"><b>'+p.name+'</b><br><span class="svc-st">'+roleName[p.role]+(p.waiting?' · waiting for a plot':where)+'</span></div>'+
    (p.waiting?'<button class="ui-btn primary" onclick="__givePlot('+i+')">Give a plot</button>'
              :'<button class="ui-btn" onclick="__talk('+i+')">Talk</button>')+'</div>';
  }).join(''):'<div class="svc-empty">No appointments yet. Allow someone and they appear here.</div>';
  if(talkIdx>=0&&people[talkIdx]){
   const p=people[talkIdx],lines=TALK[p.role]||TALK.business;
   pp.innerHTML='<div class="svc-row" style="display:block"><b>'+p.name+' says:</b><br>'+
    '<span class="svc-st">“'+rp(Math.random,lines)+'”</span>'+
    '<div style="display:flex;gap:6px;margin-top:7px">'+
    '<button class="ui-btn primary" onclick="__givePlot('+talkIdx+')">Give a plot</button>'+
    '<button class="ui-btn" onclick="__talkClose()">Later</button></div></div>'+pp.innerHTML;
  }
 }
 const nt=$('office-note');
 if(nt)nt.textContent='Nobody builds, opens a party office or takes a post without your permission. '+
  people.filter(p=>p.role==='traffic').length+' officers · '+
  people.filter(p=>p.role==='leader').length+' leaders · '+
  people.filter(p=>p.role==='business').length+' businesses approved.';
}
window.__approveReq=function(id,ok){
 const i=requests.findIndex(r=>r.id===id);if(i<0)return;
 const r=requests[i];requests.splice(i,1);
 if(!ok){toast('Permission refused — '+r.name+' leaves the office');renderOffice();updateCivicHud();return}
 if(r.kind==='exporter'){
  tradeDeal=true;
  people.push({name:r.name,role:'exporter'});
  toast(r.name+' is now your export partner — goods leave the city and money comes in');
  scanCivic();renderOffice();updateCivicHud();return;
 }
 if(r.kind==='traffic'){
  const post=freePost();
  if(!post){toast('No traffic post needs an officer — build one first');renderOffice();return}
  post.b.text=r.name;touch(post);sigDirty=true;
  people.push({name:r.name,role:'traffic'});
  toast(r.name+' posted as traffic officer');
 }else{
  // the applicant pays the permit charge first - no money, no plot
  const fee=r.cost||800;
  cash+=fee;
  taxCollected+=fee;
  people.push({name:r.name,role:r.kind==='party'?'leader':'business',waiting:true,
   kind:r.showroom||(r.kind==='party'?'party':'business'),fee:fee});
  toast(r.name+' paid the $'+fee.toLocaleString('en-US')+' permit charge');
  toast(r.name+' has your permission — tap “Give a plot” in the City Office');
 }
 scanCivic();renderOffice();updateCivicHud();
};
window.__clearOffice=function(all){
 requests.length=0;
 if(all){people.length=0;talkIdx=-1;}
 renderOffice();updateCivicHud();
 toast(all?'City Office cleared — old plots and requests removed':'Pending requests cleared');
};
window.__talk=function(i){talkIdx=i;renderOffice()};
window.__talkClose=function(){talkIdx=-1;renderOffice()};
window.__givePlot=function(i){
 const p=people[i];if(!p)return;
 pendingPlace={kind:p.kind||(p.role==='leader'?'party':'business'),name:p.name,cost:0};
 talkIdx=-1;
 closeModal('modal-office');
 toast('Tap an empty plot inside '+cityName(nearestCity())+' for '+p.name);
};
window.__appointPost=function(gx,gz){
 const c=loadedCell(gx,gz);
 if(!c||!c.b||c.b.kind!=='trafficpost')return;
 if(c.b.text){toast('This post already has an officer');return}
 if(!spend(600))return;
 c.b.text=officeName();touch(c);sigDirty=true;
 people.push({name:c.b.text,role:'traffic'});
 toast(c.b.text+' posted at this traffic post');
 renderOffice();
};
if(document.getElementById('menu-office'))document.getElementById('menu-office').onclick=()=>{
 closeMenu();renderOffice();openModal('modal-office');
};
let crimeIdx=14,civ={arrests:0,convictions:0,fines:0,crimes:0,fires:0,accidents:0},cases=[],incidents=[],incSeq=0,incTimer=7,lastVerdictToast=0,lastCivScan=0,lastSvcPaint=0;
const svcModal=document.getElementById('modal-services');

/* ---------- traffic signals ---------- */
function isSigCell(gx,gz){
 const c=loadedCell(gx,gz);
 if(!c||!isRoadT(c.t))return false;
 if(c.b&&c.b.kind==='signal')return true;
 return !!(c.b&&c.b.kind==='trafficpost'&&c.b.text);   // a post only works when an officer is posted
}
const SIG_CYC=16;
function sigPhaseAt(gx,gz){
 const p=(performance.now()/1000+h2(gx,gz,91)*SIG_CYC)%SIG_CYC;
 return {ns:p<6.4?'g':p<7.4?'y':'r',ew:(p>=8&&p<14.4)?'g':(p>=14.4&&p<15.4)?'y':'r'};
}
function sigRed(v){
 const nx=v.nx,nz=v.nz;
 if(nx===v.cx&&nz===v.cz)return false;
 if(!isSigCell(nx,nz))return false;
 return sigPhaseAt(nx,nz)[(nz!==v.cz)?'ns':'ew']!=='g';
}
function instBasicMat(){
 const m=new THREE.MeshBasicMaterial({color:0xffffff});
 m.onBeforeCompile=sh=>{
  sh.vertexShader='attribute vec3 iCol;varying vec3 vIC;\n'+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=vec3(position);vIC=iCol;');
  sh.fragmentShader='varying vec3 vIC;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=vIC;');
 };
 m.customProgramCacheKey=()=>'icb';return m;
}
const matSigPole=new THREE.MeshStandardMaterial({color:lin(0x2b3034),roughness:.75});
const matSigHead=new THREE.MeshStandardMaterial({color:lin(0x191d20),roughness:.85});
const gSigPole=new THREE.CylinderGeometry(.045,.055,1.3,6).translate(0,.65,0);
const gSigHead=new THREE.BoxGeometry(.18,.46,.18).translate(0,.23,0);
const gSigLamp=new THREE.BoxGeometry(.1,.1,.03);
const iSigPole=inst(gSigPole,matSigPole,1100,false,false),iSigHead=inst(gSigHead,matSigHead,1100,false,false),iSigLamp=inst(gSigLamp,instBasicMat(),2200,false,true);
const SIGCOL={g:lin(0x2ee06a),y:lin(0xffc02e),r:lin(0xf23b3b)};
let sigList=[],sigBuiltAt=-1e9,sigDirty=true;
const sigAt={x:1e9,z:1e9};
function rebuildSignals(){
 const f=focus(),R=84,lim=Math.ceil(R/T),cgx=Math.floor(f.x/T),cgz=Math.floor(f.z/T);
 let n=0,l=0;sigList=[];
 for(let dz=-lim;dz<=lim;dz++)for(let dx=-lim;dx<=lim;dx++){
  if(n>=240)break;
  const gx=cgx+dx,gz=cgz+dz;if(!isSigCell(gx,gz))continue;
  const p=cc(gx,gz);if(Math.hypot(p.x-f.x,p.z-f.z)>R)continue;
  const y=groundY(p.x,p.z);
  // one post on each of the four corners, so all four approaches see a light
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const ox=p.x+sx*T*.40,oz=p.z+sz*T*.40;
   put(iSigPole,n,ox,y,oz,1,1,1,0);
   put(iSigHead,n,ox,y+1.28,oz,1,1,1,0);
   put(iSigLamp,l,ox,y+1.52,oz-sz*.1,1,1,1,0);            // faces along the road
   put(iSigLamp,l+1,ox-sx*.1,y+1.52,oz,1,1,1,Math.PI/2);  // faces across it
   n++;l+=2;
  }
  sigList.push({gx,gz,base:l-8});
 }
 iSigPole.count=iSigHead.count=n;iSigLamp.count=l;
 iSigPole.instanceMatrix.needsUpdate=true;iSigHead.instanceMatrix.needsUpdate=true;iSigLamp.instanceMatrix.needsUpdate=true;
 sigDirty=false;sigBuiltAt=performance.now();
}
function updateSignalColors(){
 if(!sigList.length)return;
 for(const s of sigList){
  const ph=sigPhaseAt(s.gx,s.gz);
  for(let k=0;k<4;k++){
   setCol(iSigLamp,s.base+k*2,SIGCOL[ph.ns]);
   setCol(iSigLamp,s.base+k*2+1,SIGCOL[ph.ew]);
  }
 }
 iSigLamp.geometry.attributes.iCol.needsUpdate=true;
}

/* ---------- stations ---------- */
function scanCivic(){
 const f=focus();let pol=null,cou=null,hos=null,fir=null,fac=0,tr=0,pk=0,ut=0,le=0,st=0,tp=0,gov=0,bz=0,jobs=0;
 const nearer=(cur,c)=>!cur||Math.hypot(c.b.x-f.x,c.b.z-f.z)<Math.hypot(cur.b.x-f.x,cur.b.z-f.z)?c:cur;
 for(const ch of chunkArr)for(const c of ch.cells){
  const b=c.b;if(!b)continue;
  if(b.kind==='police')pol=nearer(pol,c);
  else if(b.kind==='court')cou=nearer(cou,c);
  else if(b.kind==='hospital')hos=nearer(hos,c);
  else if(b.kind==='fire')fir=nearer(fir,c);
  else if(b.kind==='factory'||b.kind==='silo')fac++;
  else if(b.kind==='busstand'||b.kind==='railway'||b.kind==='metro'||b.kind==='busstop'){
   tr++;
   if(b.kind==='railway'||b.kind==='metro')tr++;
  }
  else if(b.kind==='parking')pk++;
  else if(b.kind==='trafficpost')tp++;
  else if(b.kind==='business'){le++;bz++;jobs+=8;}
  else if(b.kind==='office'||b.kind==='tower'||b.kind==='dome'){jobs+=12;}
  else if(b.kind==='factory'||b.kind==='silo'){jobs+=15;}
  else if(b.kind==='mall'){jobs+=10;}
  else if(b.kind==='parliament'){le+=2;gov++;}
  else if(b.kind==='party'){le++;gov++;}
  else if(b.kind==='water'||b.kind==='power'||b.kind==='waste')ut++;
  else if(b.kind==='stadium'){st++;le++;}
  else if(b.kind==='mall'||b.kind==='cinema'){le+=2;}
  else if(b.kind==='library'||b.kind==='museum'||b.kind==='post'||b.kind==='bank'||b.kind==='playground'||
          b.kind==='temple'||b.kind==='mosque'||b.kind==='church'||b.kind==='park'||b.kind==='plaza')le++;
 }
 CIV.police=pol?1:0;CIV.court=cou?1:0;CIV.hospital=hos?1:0;CIV.fire=fir?1:0;CIV.factory=fac;
 transitN=tr;parkingN=pk;utilN=ut;leisureN=le;stadiumN=st;trafficPosts=tp;govN=gov;bizN=bz;jobsN=jobs;
 devBonus=1+Math.min(.30,tr*.02)+Math.min(.25,ut*.06)+Math.min(.22,le*.012)+Math.min(.10,pk*.02)
  +Math.min(.16,bz*.02)+Math.min(.08,gov*.01);
 CIV.policeCell=pol;CIV.courtCell=cou;CIV.hospitalCell=hos;CIV.fireCell=fir;
 crimeIdx=clamp(12+pop/60-(pol?8:0)-(cou?3:0),2,60);
}

/* ---------- incidents ---------- */
const INC_META={
 crime:{col:0xef4444,label:'Crime',unit:'police',station:'police',need:'police station'},
 fire:{col:0xf97316,label:'Fire',unit:'firetruck',station:'fire',need:'fire station'},
 accident:{col:0x3b82f6,label:'Accident',unit:'ambulance',station:'hospital',need:'hospital'}
};
const gBeam=new THREE.CylinderGeometry(.34,.5,6,10,1,true).translate(0,3,0);
const gRing=new THREE.RingGeometry(.55,.8,18).rotateX(-Math.PI/2);
function mkMarker(inc){
 const g=new THREE.Group();
 const b=new THREE.Mesh(gBeam,new THREE.MeshBasicMaterial({color:inc.col,transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide}));
 const r=new THREE.Mesh(gRing,new THREE.MeshBasicMaterial({color:inc.col,transparent:true,opacity:.72,depthWrite:false,side:THREE.DoubleSide}));
 r.position.y=.05;g.add(b,r);g.position.set(inc.x,groundY(inc.x,inc.z),inc.z);
 scene.add(g);inc.mark=g;inc.ring=r;inc.beam=b;
}
function dropMarker(inc){if(inc.mark){scene.remove(inc.mark);disp(inc.mark);inc.mark=null;inc.ring=null;inc.beam=null}}
const INC_BLDG=['house','villa','apartment','office','factory','barn','silo','school','hospital'];
function incidentSpot(type){
 const pred=type==='accident'?(c=>c.t===1):(c=>!!c.b&&INC_BLDG.indexOf(c.b.kind)>=0);
 for(let k=0;k<6;k++){const c=randomCellNear(pred,120);if(c)return c}
 const f=focus();let best=null,bd=1e9;
 for(const ch of chunkArr)for(const c of ch.cells){
  if(!pred(c))continue;
  const dd=Math.hypot((c.gx+.5)*T-f.x,(c.gz+.5)*T-f.z);
  if(dd<125&&dd<bd){bd=dd;best=c}
 }
 return best;
}
function spawnIncident(type){
 const c=incidentSpot(type);if(!c)return null;
 const p=cc(c.gx,c.gz);
 const inc={id:++incSeq,type,col:INC_META[type].col,gx:c.gx,gz:c.gz,x:p.x,z:p.z,t0:performance.now(),state:'open',unit:null,mark:null,ring:null,beam:null,arrived:0};
 mkMarker(inc);incidents.push(inc);
 if(type==='crime')civ.crimes++;else if(type==='fire')civ.fires++;else civ.accidents++;
 const cty=cityOfTile(c.gx,c.gz),meta=INC_META[type];
 toast(meta.label+' reported '+(cty?'in '+cty.name:'nearby')+' — '+(CIV[meta.station]?'unit dispatched':'no '+meta.need+' yet'));
 return inc;
}
function findPath(sx,sz,tx,tz,type,maxN){
 const key=(x,z)=>(x+8192)*16384+(z+8192);
 const start=key(sx,sz),goal=key(tx,tz);
 if(start===goal)return [];
 const prev=new Map(),seen=new Set([start]),memo=new Map();
 const q=[[sx,sz]];let head=0,n=0;
 while(head<q.length&&n<maxN){
  const cur=q[head++];n++;
  for(const dd of DIRS){
   const nx=cur[0]+dd[0],nz=cur[1]+dd[1],k=key(nx,nz);
   if(seen.has(k))continue;
   if(Math.abs(nx-sx)>90||Math.abs(nz-sz)>90)continue;
   let ok=memo.get(k);
   if(ok===undefined){ok=passable(type,nx,nz);memo.set(k,ok)}
   if(!ok)continue;
   seen.add(k);prev.set(k,cur);
   if(k===goal){
    const path=[];let node=cur;
    while(node){path.push({gx:node[0],gz:node[1]});node=prev.get(key(node[0],node[1]))}
    path.reverse();path.shift();
    return path;
   }
   q.push([nx,nz]);
  }
 }
 return null;
}
function roadNear(gx,gz,rad){
 for(let r=1;r<=rad;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
  if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;
  if(tPeek(gx+a,gz+b)===1)return {gx:gx+a,gz:gz+b};
 }
 return null;
}
function freeUnit(type){
 for(const v of vehicles){
  if(v.type!==type||!v.fleet)continue;
  if(v.mode==='manual'||v.mode==='parked')continue;
  if(v.dest)continue;
  return v;
 }
 return null;
}
function tempUnits(type){let n=0;for(const v of vehicles)if(v.temp&&(!type||v.type===type))n++;return n}
function makeUnit(type,cell){
 if(tempUnits(type)>=1||tempUnits()>=3)return null;   // one unit of each service, three in all
 const spot=roadNear(cell.gx,cell.gz,12);if(!spot)return null;
 const v=newVehicleAt(type,FLEET_COL[type],true,spot.gx,spot.gz);
 v.label=(FLEET_LABEL[type]||'Service unit')+' #'+(nameN[type]=(nameN[type]||0)+1);
 v.temp=true;v.urgent=false;v.idleAt=performance.now();
 return v;
}
function resyncPath(v){
 if(!v.path||!v.path.length)return;
 while(v.path.length&&(Math.abs(v.path[0].gx-v.cx)>1||Math.abs(v.path[0].gz-v.cz)>1))v.path.shift();
 if(v.path.length&&passable(v.type,v.path[0].gx,v.path[0].gz)){
  v.px=-9999;v.pz=-9999;v.nx=v.path[0].gx;v.nz=v.path[0].gz;
 }else v.path=null;
}
function assignUnit(u,inc,route){
 u.dest={x:inc.x,z:inc.z};u.urgent=true;u.incident=inc.id;u.idleAt=0;
 u.path=route&&route.length?route.slice():null;
 resyncPath(u);
 inc.unit=u;inc.state='dispatched';inc.dispatchedAt=performance.now();
 return true;
}
function routeFor(u,inc){
 const stop=roadNear(inc.gx,inc.gz,12)||{gx:inc.gx,gz:inc.gz};
 return findPath(u.cx,u.cz,stop.gx,stop.gz,u.type,14000);
}
function spawnUnitNear(inc,type){
 if(tempUnits(type)>=1||tempUnits()>=3)return null;
 const spot=roadNear(inc.gx,inc.gz,6);
 if(!spot)return null;
 const v=newVehicleAt(type,FLEET_COL[type],true,spot.gx,spot.gz);
 v.label=(FLEET_LABEL[type]||'Service unit')+' #'+(nameN[type]=(nameN[type]||0)+1);
 v.temp=true;v.urgent=true;v.idleAt=performance.now();
 return v;
}
function dispatchFor(inc){
 const meta=INC_META[inc.type];
 // police always attend a road accident as well, like real life
 if(inc.type==='accident'&&CIV.police&&!inc.policeSent){
  inc.policeSent=true;
  let pu=freeUnit('police');
  if(!pu&&CIV.policeCell)pu=makeUnit('police',CIV.policeCell);
  if(pu){pu.dest={x:inc.x,z:inc.z};pu.urgent=true;pu.idleAt=0}
 }
 // a unit already on patrol nearby can take the call
 const u=freeUnit(meta.unit);
 if(u&&Math.hypot(u.x-inc.x,u.z-inc.z)<50){
  const r=routeFor(u,inc);
  if(r)return assignUnit(u,inc,r);
 }
 // otherwise the nearest station of that service rolls a unit
 if(!CIV[meta.station])return false;
 const cell=CIV[meta.station+'Cell'];
 if(cell){
  const nu=makeUnit(meta.unit,cell);
  if(nu){
   const r2=routeFor(nu,inc);
   if(r2)return assignUnit(nu,inc,r2);
   removeVehicle(nu);
  }
 }
 const w=spawnUnitNear(inc,meta.unit);
 if(w){
  const r3=routeFor(w,inc);
  if(r3&&r3.length)return assignUnit(w,inc,r3);
  // already at the scene: the crew walks the last few metres
  if(Math.hypot(w.x-inc.x,w.z-inc.z)<14){w.dest=null;w.idleAt=performance.now();inc.unit=w;inc.state='onscene';inc.arrived=performance.now();return true}
  return assignUnit(w,inc,[]);
 }
 // nothing can reach the scene at all: officers respond on foot
 if(!roadNear(inc.gx,inc.gz,20)){inc.state='onscene';inc.arrived=performance.now();return true}
 return false;
}
function resolveIncident(inc){
 dropMarker(inc);
 const u=inc.unit;
 if(u){u.dest=null;u.path=null;u.urgent=false;u.incident=null;u.idleAt=performance.now()}
 const cty=cityOfTile(inc.gx,inc.gz),name=cty?cty.name:'the city';
 if(inc.type==='crime'){
  civ.arrests++;
  if(CIV.court){cases.push({fine:900+Math.floor(Math.random()*1600),t:8+Math.random()*6,name});toast('Arrest made in '+name+' — case sent to court');}
  else{crimeIdx=clamp(crimeIdx+2.5,2,60);toast('Suspect arrested but released — build a court house to prosecute');}
 }else if(inc.type==='fire'){cash=Math.max(0,cash-250);toast('Fire put out in '+name+' — repairs ¤250');}
 else{cash=Math.max(0,cash-180);toast('Accident cleared in '+name+' — ¤180');}
 updateHud();
}
function failIncident(inc){
 dropMarker(inc);
 const cty=cityOfTile(inc.gx,inc.gz),name=cty?cty.name:'the city';
 if(inc.type==='crime'){crimeIdx=clamp(crimeIdx+4,2,60);cash=Math.max(0,cash-700);toast('Crime unsolved in '+name+' — build a police station');}
 else if(inc.type==='fire'){cash=Math.max(0,cash-1400);toast('Fire burned out in '+name+' — ¤1,400 damage');}
 else{cash=Math.max(0,cash-500);toast('Accident left unattended in '+name+' — ¤500');}
 updateHud();
}

/* ---------- HUD + services panel ---------- */
let lastCrimeTxt='',lastBadgeTxt='';
function updateCivicHud(){
 const el=$('hud-crime');
 if(el){
  const txt=String(Math.round(crimeIdx));
  if(txt!==lastCrimeTxt){
   lastCrimeTxt=txt;el.textContent=txt;
   el.style.color=crimeIdx<15?'#15803d':crimeIdx<30?'#b45309':'#b91c1c';
  }
 }
 const badge=$('svc-badge');
 if(badge){const b=String(incidents.length);if(b!==lastBadgeTxt){lastBadgeTxt=b;badge.textContent=b}}
 const ob=$('office-badge');
 if(ob){const t=String(requests.length);if(ob.textContent!==t)ob.textContent=t}
}
function cityScore(){
 const s=Math.round(clamp(pop/6+(60-crimeIdx)*.6+(devBonus-1)*90+transitN*2+utilN*3+parkingN*1,0,100));
 return s;
}
function renderServices(){
 const g=$('svc-grid');if(!g)return;
 const card=(k,v,sub)=>'<div class="svc-card"><div class="svc-k">'+k+'</div><div class="svc-v">'+v+'</div>'+(sub?'<div class="svc-sub">'+sub+'</div>':'')+'</div>';
 g.innerHTML=[
  card('City score',cityScore(),cityScore()>70?'thriving':cityScore()>40?'growing':'needs work'),
  card('Crime index',Math.round(crimeIdx),crimeIdx<15?'safe':crimeIdx<30?'watch':'high'),
  card('Open incidents',incidents.length,cases.length?cases.length+' in court':''),
  card('Police stations',CIV.police,CIV.police?'on duty':'build one'),
  card('Court house',CIV.court,CIV.court?'hearing cases':'build one'),
  card('Arrests',civ.arrests,''),
  card('Convictions',civ.convictions,''),
  card('Fines collected','¤'+civ.fines.toLocaleString('en-US'),''),
  card('Traffic signals',sigList.length,'in view'),
  card('Public transport',transitN,transitN?'fewer cars on the road':'build a bus stand'),
  card('Utilities',utilN,utilN?'water / power / waste':'none yet'),
  card('Leisure',leisureN,leisureN?'':'parks, malls, stadium'),
  card('Parking',parkingN,parkingN?'lots':'no parking'),
  card('Traffic posts',trafficPosts,trafficPosts?'officers on duty':'none yet'),
  card('Government',govN,govN?'in session':'no house yet'),
  card('Businesses',bizN,bizN?'approved':'none yet'),
  card('Jobs',jobsN,jobsN?'workplaces':'none yet'),
  card('Income tax',taxRate+'%','¤'+taxCollected.toLocaleString('en-US')+' collected'),
  card('Road tax','¤'+roadTaxCollected.toLocaleString('en-US'),'from '+civCount()+' vehicles'),
  card('Exports','¤'+tradeExp.toLocaleString('en-US'),tradeDeal?'trade open':'no exporter yet'),
  card('Imports','¤'+tradeImp.toLocaleString('en-US'),''),
  card('City bonus','+'+(Math.round((devBonus-1)*1000)/10)+'%','on all income')
 ].join('');
 const list=$('svc-incidents');
 if(!incidents.length){
  list.innerHTML='<div class="svc-empty">All quiet right now. Crimes, fires and road accidents appear here the moment they happen.</div>';
 }else{
  list.innerHTML=incidents.map(inc=>{
   const meta=INC_META[inc.type],cty=cityOfTile(inc.gx,inc.gz);
   const st=inc.state==='open'?'waiting for a unit':inc.state==='dispatched'?'unit en route':'unit on scene';
   return '<div class="svc-row"><span class="svc-dot" style="background:#'+inc.col.toString(16).padStart(6,'0')+'"></span><div><b>'+meta.label+'</b> &middot; '+(cty?cty.name:'open country')+'<br><span class="svc-st">'+st+'</span></div></div>';
  }).join('');
 }
 const note=$('svc-note');
 if(note)note.textContent=cases.length?cases.length+' case'+(cases.length>1?'s':'')+' in court — fines are collected when the judge rules.'
  :(CIV.court?'Court house is ready: arrests get prosecuted and fines come back to the city.'
  :'No court house yet, so arrested suspects are released without a fine.');
}

/* ---------- per-frame civic update ---------- */
function civicFrame(dt,now){
 const f=focus();
 if(sigDirty||Math.hypot(f.x-sigAt.x,f.z-sigAt.z)>26||now-sigBuiltAt>15000){sigAt.x=f.x;sigAt.z=f.z;rebuildSignals()}
 updateSignalColors();

 if(now-lastCivScan>2200){lastCivScan=now;scanCivic()}

 incTimer-=dt;
 if(incTimer<=0){
  incTimer=13+Math.random()*10;
  if(incidents.length<4&&pop>0&&tempUnits()<3){
   const pool=[];
   if(pop>8)pool.push(['crime',clamp(crimeIdx/95,.12,.45)]);
   if(CIV.factory>0)pool.push(['fire',.09]);
   if(stats.road>40&&vehicles.length>5)pool.push(['accident',.13]);
   let tot=0;for(const p of pool)tot+=p[1];
   if(tot>0){
    let rr=Math.random()*tot,type='crime';
    for(const p of pool){rr-=p[1];if(rr<=0){type=p[0];break}}
    spawnIncident(type);
   }
  }
 }

 for(let i=incidents.length-1;i>=0;i--){
  const inc=incidents[i],age=(now-inc.t0)/1000;
  if(inc.ring)inc.ring.scale.setScalar(1+Math.sin(now/220+inc.id)*.18);
  if(inc.beam)inc.beam.material.opacity=.18+.12*Math.sin(now/300+inc.id);
  if(inc.state==='open'){
   if(!dispatchFor(inc)&&age>40){failIncident(inc);incidents.splice(i,1)}
  }else if(inc.state==='dispatched'){
   const u=inc.unit;
   if(!u||vehicles.indexOf(u)<0){inc.unit=null;inc.state='open';continue}
   const age2=(now-(inc.dispatchedAt||now))/1000;
   if(!u.path&&u.dest&&Math.random()<.12){const r2=routeFor(u,inc);if(r2&&r2.length){u.path=r2;resyncPath(u)}}
   if(age2>14&&Math.hypot(u.x-inc.x,u.z-inc.z)>40){
    const w2=spawnUnitNear(inc,INC_META[inc.type].unit);
    if(w2){u.dest=null;u.path=null;u.urgent=false;u.incident=null;u.idleAt=now;assignUnit(w2,inc,[]);continue}
   }
   if(Math.hypot(u.x-inc.x,u.z-inc.z)<5){inc.state='onscene';inc.arrived=now}
  }else if(inc.state==='onscene'){
   if(now-inc.arrived>2400){resolveIncident(inc);incidents.splice(i,1)}
  }
 }

 if(cases.length){
  for(let i=cases.length-1;i>=0;i--){
   cases[i].t-=dt;
   if(cases[i].t<=0){
    const c=cases[i];civ.convictions++;civ.fines+=c.fine;cash+=c.fine;cases.splice(i,1);
    if(now-lastVerdictToast>9000){lastVerdictToast=now;toast('Court verdict in '+c.name+' — fine $'+c.fine.toLocaleString('en-US')+' collected')}
    updateHud();
   }
  }
 }

 // service fleet stays tiny: 4 units, 2 of each kind, gone 15 s after the job
 for(const v of vehicles.slice()){
  if(!v.temp)continue;
  if(Math.hypot(v.x-f.x,v.z-f.z)>200){removeVehicle(v);continue}
  if(!v.dest){
   if(!v.idleAt)v.idleAt=now;
   if(now-v.idleAt>15000)removeVehicle(v);
  }else v.idleAt=0;
 }
 enforceFleet();
 enforceFleet();
 // hard ceiling: city rule + a small allowance for emergency units
 const capTotal=vehLimit+6;
 if(vehicles.length>capTotal){
  const extra=vehicles.slice().sort((a,b)=>Math.hypot(b.x-f.x,b.z-f.z)-Math.hypot(a.x-f.x,a.z-f.z));
  let kill=vehicles.length-capTotal;
  for(const v of extra){
   if(kill<=0)break;
   if(v.type==='train'||v.type==='metro')continue;
   removeVehicle(v);kill--;
  }
 }

 if(stadiumN>0){
  matchT-=dt;
  if(matchT<=0){
   matchT=80+Math.random()*60;
   const gate=1200*stadiumN+Math.floor(Math.random()*900);
   cash+=gate;updateHud();
   toast('Match day at the stadium — gate receipts +$'+gate.toLocaleString('en-US'));
  }
 }
 // taxes: businesses and parties pay income tax, every vehicle pays road tax
 taxTimer-=dt;
 if(taxTimer<=0){
  taxTimer=20;
  const bizIncome=bizN*45+govN*30+jobsN*2;
  const it=Math.round(bizIncome*taxRate/100);
  const rt=civCount()*2;
  if(it>0||rt>0){
   cash+=it+rt;taxCollected+=it;roadTaxCollected+=rt;updateHud();
  }
 }
 // export / import: approved exporters move goods out of the city
 if(tradeDeal){
  tradeTimer-=dt;
  if(tradeTimer<=0){
   tradeTimer=18;
   const goods=Math.min(60,Math.floor(stats.farm*2+CIV.factory*4));
   if(goods>0){
    const sale=goods*9;
    const imp=Math.floor(goods*0.3)*7;
    cash+=sale-imp;tradeExp+=sale;tradeImp+=imp;
    updateHud();
    if(Math.random()<.35)toast('Trucks exported goods worth $'+sale.toLocaleString('en-US'));
   }
  }
 }
 reqTimer-=dt;
 if(reqTimer<=0){
  reqTimer=42+Math.random()*30;
  if(requests.length<3&&pop>0&&chunkArr.length>4)newRequest(rp(Math.random,['business','business','party','traffic']));
 }
 if(now-lastSvcPaint>800){lastSvcPaint=now;if(svcModal&&svcModal.classList.contains('open'))renderServices()}
 updateCivicHud();
}
if(document.getElementById('menu-services'))document.getElementById('menu-services').onclick=()=>{closeMenu();scanCivic();renderServices();openModal('modal-services')};

// ===== TOOLS & EDITS =====
let cur='inspect',chain=null,catKey='c',cash=850000,pop=0,saveT=0,placeRot=null;
window.__setPlaceRot=function(deg){
 placeRot=(deg===null||deg===undefined||deg==='auto')?null:Math.round(deg)*Math.PI/180;
 if(cur!=='inspect'&&cur!=='clear')toast('New buildings will face '+(({0:'north',90:'east',180:'south',270:'west'})[Math.round(deg)]||'the road'));
};
function ensureCell(gx,gz){let ch=chunkAtT(gx,gz);if(!ch){ch=makeChunk(Math.floor(gx/CH),Math.floor(gz/CH))}return ch.cells[(gz-ch.cz*CH)*CH+(gx-ch.cx*CH)]}
function touch(c){
 popDirty=true;
 edits.set(ekey(c.gx,c.gz),{t:c.t,crop:c.crop,kind:c.b?c.b.kind:'',rot:c.b?c.b.rot:0,text:c.b?c.b.text:'',grp:c.b&&c.b.grp!=null?c.b.grp:0,stk:c.b&&c.b.stack?c.b.stack.length:0,style:c.b&&c.b.style?c.b.style:'',trees:c.trees.map(t=>[+t.x.toFixed(2),+t.z.toFixed(2),+t.s.toFixed(2),t.k,+t.r.toFixed(2),t.c])});
 markDirty(c.gx,c.gz);instDirty=true;scheduleSave();
}
let popDirty=true,lastPop=0;
function recalcPop(){popDirty=false;lastPop=performance.now();let p=0;for(const ch of chunkArr)for(const c of ch.cells)if(c.b)p+=c.b.pop;pop=popLimit>0?Math.min(p,popLimit):p;updateHud()}
function spend(n){if(cash<n){toast('Not enough cash');return false}cash-=n;updateHud();return true}
const hasRoadNear=(gx,gz)=>{for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(isRoadT(tPeek(gx+a,gz+b)))return true;return false};
// ===== REAL CONSTRUCTION: a building grows in four stages, with machines on site =====
const DUR={house:8,villa:9,apartment:13,office:13,tower:16,dome:12,factory:17,godown:10,cement:16,tractorshow:11,hospital:16,fire:12,
 school:13,police:13,court:17,business:12,bikeshowroom:12,carshowroom:14,mall:16,cinema:14,library:12,
 museum:15,parliament:22,party:10,temple:12,mosque:13,church:13,water:10,power:12,waste:12,busstand:12,
 busstop:4,railway:18,metro:16,petrol:8,ev:8,stadium:22,helipad:1,airport:8,parking:6,playground:5,barn:6,silo:6,turbine:8,helipad:7,event:16,airport:26,penthouse:15,hotel:19,market:7,arcade:11};
const SITEMB={};
function siteWorker(mb,x,z){
 mb.add('cyl',x,0,z,.05,.5,.05,0x3a4a6b,{noEdge:true});
 mb.add('box',x,.5,z,.24,.34,.16,0xe86a17);
 mb.add('dome',x,.86,z,.09,.18,.09,0xf1c9a5);
 mb.add('box',x,.96,z,.2,.06,.2,0xf2c94c,{noEdge:true});
}
const SITESTYLE={house:'res',villa:'res',apartment:'res',barn:'res',playground:'res',
 factory:'ind',silo:'ind',turbine:'ind',power:'ind',waste:'ind',water:'ind',
 petrol:'ind',ev:'ind',parking:'trn',busstand:'trn',busstop:'trn',railway:'trn',metro:'trn',
 office:'off',tower:'off',dome:'off',mall:'off',cinema:'off',library:'off',museum:'off',
 business:'off',bikeshowroom:'off',carshowroom:'off',
 hospital:'civ',school:'civ',police:'civ',court:'civ',parliament:'civ',party:'civ',temple:'civ',
 mosque:'civ',church:'civ',stadium:'sprt',helipad:'pad',event:'civ',airport:'air',penthouse:'res',hotel:'off',market:'civ',arcade:'off'};
function siteStyle(k){return SITESTYLE[k]||'res'}

// every type of building gets its own site: different groundwork,
// different skeleton, different plant standing around it
const SITEKIT={
 res :{hoard:0x2f6f9f,hw:2.86,wall:0xb06a4a,roof:0xc4572f,frame:'brick', crane:'tower'},
 off :{hoard:0x334155,hw:2.90,wall:0x9aa6b4,roof:0x6b7280,frame:'steel', crane:'tower'},
 civ :{hoard:0x1f6f5f,hw:2.90,wall:0xb9a68a,roof:0xcbbfa6,frame:'stone', crane:'tower'},
 ind :{hoard:0x2f6f9f,hw:2.90,wall:0x9aa3ac,roof:0x7f868d,frame:'girder',crane:'mobile'},
 trn :{hoard:0xb45309,hw:2.90,wall:0x9aa3ac,roof:0x8f959b,frame:'rail',  crane:'none'},
 air :{hoard:0x1d4ed8,hw:4.30,wall:0xc9ced6,roof:0x9aa2ac,frame:'hangar',crane:'tower'},
 sprt:{hoard:0xb91c1c,hw:3.60,wall:0xd8d0c0,roof:0xb9573b,frame:'ring',  crane:'tower'},
 pad :{hoard:0x0f766e,hw:2.50,wall:0x8a8f96,roof:0x6b7076,frame:'pad',   crane:'none'}
};

function siteMB(stage,style){
 style=SITEKIT[style]?style:'res';
 const key=stage+'|'+style;
 if(SITEMB[key])return SITEMB[key];
 const K=SITEKIT[style],mb=new MB();
 const dirt=0x7d6549,dirt2=0x66512f,conc=0xc2c7cd,conc2=0xa8aeb5,steel=0x707a86,steel2=0x4d5560,
       yel=0xf0b429,yel2=0xc98f14,sand=0xe0cd9a,white=0xf6f7f8,glass=0x2b3a4a,
       wood=0xc9a06a,stone=0xcbbfa6,asph=0x3a3d43;
 const cone=(x,z)=>{mb.add('box',x,.02,z,.22,.05,.22,0xe8542f,{noEdge:true});
   mb.add('cone6',x,.05,z,.09,.3,.09,0xf26b3d,{noEdge:true});
   mb.add('box',x,.2,z,.1,.03,.1,white,{noEdge:true})};
 const worker=(x,z,vest)=>{mb.add('cyl',x,0,z,.055,.48,.055,0x39445a,{noEdge:true});
   mb.add('box',x,.48,z,.26,.36,.17,vest?0xef7b1f:0x4a6fa5);
   mb.add('box',x,.5,z,.27,.08,.18,0xf5f5f2,{noEdge:true});
   mb.add('dome',x,.84,z,.09,.18,.09,0xf1c9a5);
   mb.add('box',x,.94,z,.2,.06,.2,0xf5c518,{noEdge:true})};
 const hoard=(x,z,w,alongX)=>{
   if(alongX){mb.add('box',x,.05,z,w,.85,.05,white,{noEdge:true});mb.add('box',x,.05,z,w,.12,.06,K.hoard,{noEdge:true});
     mb.add('cyl',x-w/2,0,z,.04,1,.04,steel,{noEdge:true});mb.add('cyl',x+w/2,0,z,.04,1,.04,steel,{noEdge:true})}
   else{mb.add('box',x,.05,z,.05,.85,w,white,{noEdge:true});mb.add('box',x,.05,z,.06,.12,w,K.hoard,{noEdge:true});
     mb.add('cyl',x,0,z-w/2,.04,1,.04,steel,{noEdge:true});mb.add('cyl',x,0,z+w/2,.04,1,.04,steel,{noEdge:true})}};
 const gate=(w)=>{
   mb.add('cyl',-w*.46,0,w*.5,.05,1.05,.05,steel,{noEdge:true});
   mb.add('cyl',w*.46,0,w*.5,.05,1.05,.05,steel,{noEdge:true});
   mb.add('box',0,.92,w*.5,w*.94,.1,.1,yel,{noEdge:true});
   mb.add('box',.4,.5,w*.5,.9,.62,.06,white);mb.add('box',.4,.72,w*.5,.8,.2,.02,K.hoard,{noEdge:true})};
 const board=(x,z,alongX)=>{
   if(alongX){mb.add('box',x,.5,z,1.1,.6,.05,white);mb.add('box',x,.72,z,1.0,.18,.02,K.hoard,{noEdge:true})}
   else{mb.add('box',x,.5,z,.05,.6,1.1,white);mb.add('box',x,.72,z,.02,.18,1.0,K.hoard,{noEdge:true})}};
 const craneTower=(x,z)=>{
   for(const [dx,dz] of [[-.1,-.1],[.1,-.1],[-.1,.1],[.1,.1]])mb.add('box',x+dx,0,z+dz,.05,3.2,.05,yel,{noEdge:true});
   for(let y=.4;y<3.2;y+=.55)mb.add('box',x,y,z,.26,.04,.04,yel2,{noEdge:true});
   mb.add('box',x,3.2,z,.4,.14,.4,yel2);
   mb.add('box',x-.75,3.32,z,1.9,.1,.1,yel,{noEdge:true});
   mb.add('box',x+.55,3.32,z,.9,.1,.1,yel,{noEdge:true});
   mb.add('box',x+.95,3.24,z,.3,.2,.3,steel2,{noEdge:true});
   mb.add('box',x+.9,2.55,z,.04,1.3,.04,steel,{noEdge:true});
   mb.add('box',x+.9,1.9,z,.16,.16,.16,steel2,{noEdge:true})};
 const craneMobile=(x,z)=>{
   mb.add('box',x,.2,z,.7,.3,.5,yel);mb.add('box',x,.5,z,.45,.3,.4,yel2);
   mb.add('box',x+.4,.62,z,1.0,.1,.1,yel,{rz:.25});
   for(const dx of[-.2,.2])for(const dz of[-.15,.15])mb.add('cyl',x+dx,.12,z+dz,.12,.12,.12,0x25262a,{rz:Math.PI/2,noEdge:true})};
 const mixer=(x,z)=>{
   mb.add('box',x,.16,z,.6,.3,.42,0x33383f,{noEdge:true});
   mb.add('box',x,.46,z,.5,.2,.36,yel);
   mb.add('dome',x,.66,z,.26,.3,.26,0xd9d5cb,{rx:-.5,noEdge:true});
   for(const dz of[-.18,.18])mb.add('cyl',x-.18,.1,z+dz,.1,.1,.1,0x25262a,{rz:Math.PI/2,noEdge:true})};

 // ---------- ground breaking ----------
 if(stage===0){
  mb.add('cyl',0,.01,0,1.45,.05,1.45,dirt,{noEdge:true});
  mb.add('cyl',0,.05,0,1.18,.02,1.18,dirt2,{noEdge:true});
  hoard(0,-K.hw*.48,K.hw,true);hoard(-K.hw*.48,0,K.hw*.94,false);hoard(K.hw*.48,0,K.hw*.94,false);
  gate(K.hw);
  if(K.frame==='hangar'||K.frame==='rail'||K.frame==='ring'||K.frame==='pad'){
   // heavy ground: pegs and a survey tripod
   for(const [x,z] of [[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]])mb.add('cyl',x,.02,z,.03,.5,.03,0xe8542f,{noEdge:true});
   mb.add('cyl',-.5,.05,.5,.02,.9,.02,steel,{noEdge:true});
   mb.add('cyl',-.42,.9,.5,.02,.55,.02,steel,{noEdge:true,rz:.4});
   mb.add('box',-.3,1.3,.5,.14,.1,.1,0x2b2f36,{noEdge:true});
  }
  if(K.frame==='brick'){mb.add('cone6',.3,.02,-.2,.4,.42,.4,sand,{noEdge:true});
   mb.add('box',-.8,.02,-.3,.6,.18,.4,0xb06a4a);mb.add('box',-.8,.2,-.3,.6,.18,.4,0xb06a4a)}
  if(K.frame==='steel'){for(let i=0;i<3;i++)mb.add('box',-.6+i*.14,.02,-.2,.1,.16,1.0,steel,{noEdge:true});
   mb.add('box',.6,.02,.4,.7,.1,.5,conc2,{noEdge:true})}
  if(K.frame==='stone'){mb.add('box',-.75,.02,.2,.7,.2,.5,stone);mb.add('box',-.75,.22,.2,.6,.2,.42,0xc2b79c)}
  if(K.frame==='girder'){mb.add('box',-.7,.02,.2,.9,.1,.4,steel2,{noEdge:true});mb.add('box',-.7,.12,.2,.9,.12,.16,steel)}
  if(K.frame==='rail'){mb.add('box',0,.02,-.6,2.0,.06,.2,0x6b6f75,{noEdge:true});
   for(let i=-3;i<=3;i++)mb.add('box',i*.3,.08,-.6,.16,.05,.2,wood,{noEdge:true})}
  cone(-.5,.9);cone(.8,.85);worker(1.0,-.5,true);
  board(-1.1,-K.hw*.48,false);
 }
 // ---------- foundation ----------
 else if(stage===1){
  mb.add('cyl',0,.01,0,1.45,.05,1.45,0x8f7a5f,{noEdge:true});
  if(K.frame==='hangar'){
   // graded apron and the first tarmac strip
   mb.add('box',0,.06,0,3.6,.08,2.6,conc2);
   mb.add('box',0,.14,-.5,3.4,.06,.8,asph);
   for(let i=-2;i<=2;i++)mb.add('box',i*.66,.2,-.5,.4,.01,.1,white,{noEdge:true});
  }else if(K.frame==='rail'){
   mb.add('box',0,.06,0,3.2,.1,2.4,0x9c8f78,{noEdge:true});
   for(const z of[-.42,.42]){mb.add('box',0,.16,z,3.2,.06,.1,0x8f959b,{noEdge:true})}
   for(let i=-4;i<=4;i++)mb.add('box',i*.34,.1,-.42,.16,.05,.9,wood,{noEdge:true});
  }else if(K.frame==='ring'){
   mb.add('cyl24',0,.06,0,1.5,.1,1.5,conc2);
   mb.add('cyl24',0,.16,0,1.1,.02,1.1,0x8fbf7a,{noEdge:true});
   for(let i=0;i<12;i++){const a=i/12*6.283;mb.add('box',Math.cos(a)*1.3,.16,Math.sin(a)*1.3,.16,.1,.16,steel2,{noEdge:true})}
  }else if(K.frame==='pad'){
   mb.add('cyl24',0,.06,0,1.35,.1,1.35,conc);
   mb.add('cyl24',0,.16,0,1.2,.02,1.2,0x9aa0a6,{noEdge:true});
  }else if(K.frame==='brick'){
   // cottage footings, brick stacks, sand heap
   mb.add('box',0,.06,0,2.0,.1,2.0,dirt2,{noEdge:true});
   for(const [x,z] of [[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]])mb.add('box',x,.14,z,.42,.16,.42,conc);
   mb.add('box',-.62,.3,-.5,.7,.2,.45,0xb06a4a);mb.add('box',-.62,.5,-.5,.7,.2,.45,0xb06a4a);
   mb.add('cone6',.62,.16,.52,.4,.4,.4,sand,{noEdge:true});
  }else if(K.frame==='steel'){
   // raft slab with column pads and a bundle of steel
   mb.add('box',0,.06,0,2.4,.14,2.4,conc);
   for(const [x,z] of [[-.85,-.85],[0,-.85],[.85,-.85],[-.85,.85],[0,.85],[.85,.85]])mb.add('box',x,.2,z,.26,.1,.26,steel2);
   for(let i=0;i<3;i++)mb.add('box',-.15+i*.06,.32,-.15,.1,.1,1.5,steel,{noEdge:true});
  }else if(K.frame==='stone'){
   // stone plinth and column drums
   mb.add('box',0,.06,0,1.95,.14,1.95,0xb2a488);
   mb.add('box',0,.20,0,1.45,.10,1.45,0xa2937a,{noEdge:true});
   for(const x of[-.62,.62])mb.add('cyl24',x,.30,0,.14,.72,.14,0xcfc3aa,{noEdge:true});
  }else{
   // heavy slab, girders and a site container
   mb.add('box',0,.06,0,2.4,.16,2.4,conc2);
   mb.add('box',-.5,.24,.45,.95,.12,.42,steel2,{noEdge:true});
   mb.add('box',.5,.24,-.45,.95,.12,.42,steel2,{noEdge:true});
   mb.add('box',.72,.24,-.95,.7,.8,.6,0x2f6f9f);
  }
  if(K.frame!=='pad'&&K.frame!=='ring'){
   mixer(-.95,.9);
   for(const x of[-.75,-.4])for(const z of[.75,.98])mb.add('cyl',x,.1,z,.11,.1,.11,0x25262a,{rz:Math.PI/2,noEdge:true});
  }
  worker(.85,-.85,true);worker(-.7,.7,false);cone(.2,1.1);
 }
 // ---------- structure going up ----------
 else if(stage===2){
  mb.add('cyl',0,.01,0,1.45,.05,1.45,0x8f7a5f,{noEdge:true});
  if(K.frame==='hangar'){
   // runway being surfaced, hangar portal frame, tower core
   mb.add('box',0,.06,0,3.8,.1,2.8,conc2);
   mb.add('box',0,.16,-.55,3.6,.08,.95,asph);
   for(let i=-2;i<=2;i++)mb.add('box',i*.7,.24,-.55,.45,.01,.1,white,{noEdge:true});
   for(const x of[-1.2,1.2])mb.add('box',x,.2,1.1,.2,1.9,.2,steel2,{noEdge:true});
   mb.add('box',0,2.1,1.1,2.6,.16,.2,steel2,{noEdge:true});
   mb.add('cyl24',-1.5,.2,1.3,.28,1.5,.28,conc,{noEdge:true});
   for(let i=0;i<5;i++)mb.add('dome',-1.9+i*.2,.1,-.55,.06,.05,.06,0xffd45a,{noEdge:true});
   mb.add('cyl',1.7,.2,-1.2,.03,1.1,.03,0xd8d4ca,{noEdge:true});
   mb.add('cone',1.7,1.3,-1.2,.13,.4,.13,0xe2602f,{rx:Math.PI/2,noEdge:true});
  }else if(K.frame==='rail'){
   mb.add('box',0,.06,0,3.3,.12,2.4,0x9c8f78,{noEdge:true});
   for(const z of[-.42,.42])mb.add('box',0,.2,z,3.3,.08,.1,0x9aa0a6,{noEdge:true});
   for(let i=-4;i<=4;i++)mb.add('box',i*.34,.12,-.42,.16,.06,.9,wood,{noEdge:true});
   for(const x of[-1.2,1.2]){mb.add('cyl',x,.2,.9,.04,2.0,.04,steel,{noEdge:true});
    mb.add('box',x,2.2,.9,1.0,.06,.06,steel,{noEdge:true})}
   mb.add('box',0,.2,1.1,3.0,.12,1.0,conc);
  }else if(K.frame==='ring'){
   mb.add('cyl24',0,.06,0,1.55,.12,1.55,conc2);
   mb.add('cyl24',0,.18,0,1.15,.02,1.15,0x8fbf7a,{noEdge:true});
   for(let i=0;i<16;i++){const a=i/16*6.283,x=Math.cos(a)*1.45,z=Math.sin(a)*1.45;
    mb.add('box',x,.18,z,.1,1.5,.1,steel,{noEdge:true});
    mb.add('box',x,1.7,z,.2,.08,.2,steel2,{noEdge:true})}
   mb.add('cyl24',0,1.75,0,1.55,.1,1.55,0xd8d0c0,{noEdge:true});
   for(const x of[-1.6,1.6]){mb.add('cyl',x,.18,0,.05,2.6,.05,steel,{noEdge:true});
    mb.add('box',x,2.8,0,.34,.16,.12,0xfff2c0,{glass:true})}
  }else if(K.frame==='pad'){
   mb.add('cyl24',0,.06,0,1.4,.1,1.4,conc);
   mb.add('cyl24',0,.16,0,1.26,.02,1.26,0x3c4046,{noEdge:true});
   mb.add('box',-.24,.2,0,.14,.005,.7,white,{noEdge:true});
   mb.add('box',.24,.2,0,.14,.005,.7,white,{noEdge:true});
   mb.add('box',0,.2,0,.34,.005,.14,white,{noEdge:true});
   for(let i=0;i<8;i++){const a=i/8*6.283;mb.add('dome',Math.cos(a)*1.2,.18,Math.sin(a)*1.2,.05,.05,.05,0xffd45a,{noEdge:true})}
   mb.add('cyl',1.15,.06,-1.1,.03,1.0,.03,0xd8d4ca,{noEdge:true});
   mb.add('cone',1.15,1.1,-1.1,.12,.36,.12,0xe2602f,{rx:Math.PI/2,noEdge:true});
  }else if(K.frame==='girder'){
   for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])mb.add('box',x,.18,z,.18,2.0,.18,steel2);
   for(const z of[-1,1])mb.add('box',0,2.16,z,2.2,.16,.18,steel2);
   for(let i=-1;i<=1;i++)mb.add('box',-1.05,.3,i*.66,.05,1.7,.62,0x9aa3ac,{noEdge:true});
   mb.add('box',.8,.2,-.9,.7,.9,.6,0x2f6f9f);mb.add('box',.8,.2,.1,.7,.9,.6,0x244f70);
  }else if(K.frame==='steel'){
   for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])mb.add('box',x,.18,z,.2,2.4,.2,steel2);
   for(let y=.9;y<=2.4;y+=.7){mb.add('box',0,y,-1,2.2,.12,.2,steel2);mb.add('box',0,y,1,2.2,.12,.2,steel2);
    mb.add('box',-1,y,0,.2,.12,2.2,steel2);mb.add('box',1,y,0,.2,.12,2.2,steel2)}
   for(let f=0;f<2;f++)for(const s of[-1,1])mb.add('box',s*1.02,.4+f*.7,0,.03,.5,1.8,glass,{glass:true});
  }else if(K.frame==='stone'){
   for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])mb.add('box',x,.18,z,.28,2.1,.28,stone);
   for(const z of[-1,1])mb.add('box',0,2.3,z,2.3,.2,.28,stone);
   for(let i=-2;i<=2;i++)mb.add('box',i*.42,.5,1.02,.14,.9,.08,0xcbbfa6,{noEdge:true});
  }else{
   for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])mb.add('box',x,.18,z,.24,1.7,.24,K.wall);
   mb.add('box',0,.9,1.0,1.4,.9,.1,K.wall);
   mb.add('box',0,1.0,-1.0,1.4,.7,.1,K.wall);
   for(const x of[-1.25])for(const z of[-1.2,0,1.2])mb.add('cyl',x,0,z,.035,2.3,.035,steel,{noEdge:true});
   for(const y of[.8,1.6,2.2])mb.add('box',-1.25,y,0,.05,.05,2.6,steel,{noEdge:true});
  }
  if(K.crane==='tower')craneTower(1.15,-1.1);else if(K.crane==='mobile')craneMobile(-1.0,-.95);
  cone(-1.1,1.2);cone(.4,1.25);worker(-.75,-.85,true);worker(.6,-1.1,true);
 }
 // ---------- finishing ----------
 else{
  mb.add('box',0,.06,0,2.4,.12,2.4,conc);
  if(K.frame==='hangar'){
   mb.add('box',0,.12,0,3.8,.1,2.8,conc2);
   mb.add('box',0,.2,-.55,3.7,.1,1.0,asph);
   for(let i=-2;i<=2;i++)mb.add('box',i*.72,.3,-.55,.46,.01,.1,white,{noEdge:true});
   mb.add('box',0,.3,1.25,2.6,1.0,1.2,0xdfe3e8);
   mb.add('dome',0,1.3,1.25,1.35,.5,.65,0xc2c7cf,{noEdge:true});
   mb.add('box',0,.45,1.86,2.2,.55,.04,0x7fb6d6,{glass:true});
   mb.add('cyl24',-1.55,.2,1.25,.28,2.0,.28,0xc4cad2,{noEdge:true});
   mb.add('cyl24',-1.55,2.2,1.25,.44,.32,.44,0x6f8fa8,{noEdge:true});
   mb.add('box',.2,.3,-.55,.6,.4,2.2,0xf3f5f7,{noEdge:true});
   mb.add('box',.2,.34,-.55,2.6,.05,.5,0xe9ecf0,{noEdge:true});
  }else if(K.frame==='rail'){
   mb.add('box',0,.12,0,3.3,.14,2.4,0x9c8f78,{noEdge:true});
   for(const z of[-.42,.42])mb.add('box',0,.26,z,3.3,.08,.1,0x9aa0a6,{noEdge:true});
   for(const x of[-1.2,1.2]){mb.add('cyl',x,.26,.9,.04,2.0,.04,steel,{noEdge:true});
    mb.add('box',x,2.26,.9,1.0,.06,.06,steel,{noEdge:true})}
   mb.add('box',0,.26,1.15,3.0,.14,1.0,conc);
   mb.add('box',0,1.0,1.35,2.2,.12,1.4,0xd7dbe0);
   mb.add('box',0,1.12,1.35,2.3,.08,1.5,0xb2b8c0,{noEdge:true});
   for(let i=-1;i<=1;i++)mb.add('box',i*.7,.45,1.72,.6,.4,.04,0x7fb6d6,{glass:true});
  }else if(K.frame==='ring'){
   mb.add('cyl24',0,.06,0,1.6,.14,1.6,conc2);
   mb.add('cyl24',0,.2,0,1.2,.03,1.2,0x8fbf7a,{noEdge:true});
   mb.add('cyl24',0,.2,0,2.0,.9,2.0,0xd8d0c0);
   mb.add('cyl24',0,1.1,0,1.6,.5,1.6,0xc9c2b4);
   mb.add('cyl24',0,1.6,0,1.25,.14,1.25,0xb9573b);
   for(let i=0;i<6;i++){const a=i/6*6.283;
    mb.add('cyl',Math.cos(a)*1.7,1.7,Math.sin(a)*1.7,.05,1.3,.05,steel,{noEdge:true});
    mb.add('box',Math.cos(a)*1.7,3.0,Math.sin(a)*1.7,.3,.14,.1,0xfff2c0,{glass:true})}
  }else if(K.frame==='pad'){
   mb.add('cyl24',0,.06,0,1.45,.1,1.45,conc);
   mb.add('cyl24',0,.16,0,1.3,.03,1.3,0x3c4046);
   mb.add('cyl24',0,.19,0,1.15,.006,1.15,white,{noEdge:true});
   mb.add('cyl24',0,.2,0,1.06,.006,1.06,0x3c4046,{noEdge:true});
   mb.add('box',-.26,.21,0,.16,.005,.84,white,{noEdge:true});
   mb.add('box',.26,.21,0,.16,.005,.84,white,{noEdge:true});
   mb.add('box',0,.21,0,.36,.005,.16,white,{noEdge:true});
   for(let i=0;i<8;i++){const a=i/8*6.283;mb.add('dome',Math.cos(a)*1.22,.19,Math.sin(a)*1.22,.055,.05,.055,0xffd45a,{noEdge:true})}
   mb.add('box',-1.05,.06,.95,.7,.5,.6,0xe7e3d7);mb.add('box',-1.05,.56,.95,.78,.07,.68,0xb7b1a2,{noEdge:true});
  }else if(K.frame==='steel'){
   mb.add('box',0,.18,0,2.2,2.6,2.2,K.wall);
   for(let f=0;f<3;f++)for(const s of[-1,1])mb.add('box',s*1.12,.4+f*.72,0,.03,.52,1.9,glass,{glass:true});
   mb.add('box',0,2.78,0,2.3,.14,2.3,0x6b7280,{noEdge:true});
   mb.add('box',0,.3,1.14,1.0,.6,.04,glass,{glass:true});
  }else if(K.frame==='stone'){
   mb.add('box',0,.18,0,2.2,1.9,2.2,K.wall);
   mb.add('box',0,2.08,0,2.34,.16,2.34,K.roof);
   for(const x of[-.6,.6]){mb.add('box',x,1.1,1.12,.45,.55,.04,glass,{glass:true});
    mb.add('box',x,.45,1.12,.45,.45,.04,glass,{glass:true})}
   mb.add('box',0,.18,1.14,1.0,.2,.1,0xcbbfa6,{noEdge:true});
  }else if(K.frame==='girder'){
   mb.add('box',0,.18,-.05,2.1,1.5,1.95,0x9aa3ac);
   for(let i=-1;i<=1;i++)mb.add('box',i*.6,1.5,-.05,.1,.12,1.9,steel,{noEdge:true});
   mb.add('box',0,1.66,-.05,2.2,.12,2.05,0x7f868d,{noEdge:true});
   mb.add('box',0,.3,1.0,1.6,.9,.05,0x5c646b);
  }else{
   mb.add('box',0,.18,0,2.1,1.5,2.0,K.wall);
   mb.add('box',0,1.68,0,2.2,.12,2.1,K.roof,{noEdge:true});
   for(const x of[-.55,.55]){mb.add('box',x,.9,1.02,.45,.5,.04,glass,{glass:true});
    mb.add('box',x,.42,1.02,.45,.36,.04,glass,{glass:true})}
   mb.add('box',0,.18,1.04,.4,.62,.06,0x5a3a2a);
  }
  cone(-1.15,1.15);worker(.9,-.9,true);
 }
 return SITEMB[key]=mb.freeze();
}
const buildingSites=[];

function beginBuild(c,kind){
 const dur=DUR[kind]||10;
 c.b.build={t:0,dur:dur,stage:0,style:siteStyle(kind)};
 c.b.pop0=c.b.pop||0;c.b.pop=0;
 buildingSites.push({cell:c,b:c.b,pop:c.b.pop0});
 markDirty(c.gx,c.gz);
 toast('Construction started — '+(LABEL[kind]||kind).toLowerCase());
}
function stepBuilds(dt){
 for(let i=buildingSites.length-1;i>=0;i--){
  const s=buildingSites[i],b=s.b;
  if(!b||s.cell.b!==b||!b.build){buildingSites.splice(i,1);continue}
  b.build.t+=dt;
  const st=Math.min(3,Math.floor(b.build.t/b.build.dur*4));
  if(st!==b.build.stage){
   b.build.stage=st;markDirty(s.cell.gx,s.cell.gz);
   if(st===1)toast('Foundation laid');
   else if(st===2)toast('Structure going up');
   else if(st===3)toast('Finishing touches');
  }
  if(b.build.t>=b.build.dur){
   b.build=null;b.pop=s.pop||b.pop;
   markDirty(s.cell.gx,s.cell.gz);popDirty=true;recalcPop();
   toast((LABEL[b.kind]||'Building')+' is ready');
   buildingSites.splice(i,1);
  }
 }
}
function startPop(c){
 const b=c.b;b.pending=true;const g=bGeo(b,c.gx,c.gz),tmp=new MB();appendMB(tmp,g,0,0,0,0);
 const m=tmp.build();m.position.set((c.gx+.5)*T,0,(c.gz+.5)*T);m.rotation.y=(b.kind==='park'||b.kind==='plaza')?0:b.rot;m.scale.y=.01;scene.add(m);pops.push({c,b,m,t:0});
}
function lineCells(x0,z0,x1,z1){const a=[];let x=x0,z=z0;const sx=Math.sign(x1-x0),sz=Math.sign(z1-z0);while(x!==x1&&a.length<60){x+=sx;a.push({gx:x,gz:z})}while(z!==z1&&a.length<60){z+=sz;a.push({gx:x,gz:z})}return a}
function applyOne(id,gx,gz){
 const c0=loadedCell(gx,gz);
 if(pendingPlace&&c0&&c0.t===0&&!c0.b){
  const pp=pendingPlace;pendingPlace=null;
  if(!spend(pp.cost))return false;
  c0.trees=[];c0.b=mkB(pp.kind, gx,gz, faceRotG(gx,gz), pp.name);
  beginBuild(c0,pp.kind);touch(c0);recalcPop();
  const ex=people.find(p=>p.name===pp.name&&p.waiting);
  if(ex){ex.waiting=false;ex.cell=[gx,gz];ex.role=pp.kind==='party'?'leader':'business';}
  else people.push({name:pp.name,role:pp.kind==='party'?'leader':'business',cell:[gx,gz]});
  toast(pp.name+"'s project built on this plot");renderOffice();return true;
 }
 const c=ensureCell(gx,gz);
 if(id==='clear'){
  if(c.b){if(c.b.kind==='signal')sigDirty=true;const grp=GRPKEY(c.b)!==null?grpCells(gx,gz):[];c.b=null;if(c.t===4||c.t===6)c.t=0;cash+=200;touch(c);recalcPop();for(const q of grp)markDirty(q.gx,q.gz);if(RW.delete(ekey(gx,gz))){c.rw=0;instDirty=true;markDirty(gx,gz)}return true}
  if(c.trees.length){c.trees=[];touch(c);return true}
  if(c.t===5){c.t=2;touch(c);return true}if(c.t===1){c.t=0;touch(c);return true}
  if(c.t===2||c.t===3||c.t===8){c.t=0;touch(c);return true}
  toast('Nothing to clear');return false;
 }
 if(id==='tree'){if(c.b||(c.t!==0&&c.t!==4)){toast('Cannot plant here');return false}if(!spend(30))return false;const th=THEMES[themeName(gx,gz)];for(let k=0;k<3;k++)addTreeC(c,Math.random,th);touch(c);return true}
 if(id==='road'){
  if(c.b){toast('Demolish it first');return false}
  if(c.t===1||c.t===5)return true;
  const br=c.t===2;
  if(!spend(br?400:50))return false;
  c.t=br?5:1;c.trees=[];touch(c);markDirty(gx,gz);instDirty=true;
  if(br)toast('Stone arch bridge built');
  return true;
 }
 if(id==='unroad'){
  let n=0;
  for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
   const q=loadedCell(gx+a,gz+b);
   if(!q||q.b)continue;
   if(q.t!==1)continue;
   q.t=0;q.trees=[];touch(q);markDirty(q.gx,q.gz);n++;
  }
  instDirty=true;
  toast(n?('Saaf kiya — '+n+' road tiles hataaye'):'Yahan koi road nahi hai');
  return true;
 }
 if(id==='path'){
  if(c.b){toast('Demolish it first');return false}if(c.t===8)return true;
  if(c.t!==0&&c.t!==4&&c.t!==6){toast('Footpaths go on grass, park or plaza');return false}
  if(!spend(25))return false;c.t=8;c.trees=[];touch(c);return true;
 }
 if(id==='road2'||id==='road3'||id==='nh'||id==='oneway'){
  if(c.b){toast('Demolish it first');return false}
  const lane=id==='road2'?2:id==='road3'?3:id==='nh'?4:1;
  if(c.t===1&&(c.lanes||1)===lane)return true;
  const price=id==='road2'?90:id==='road3'?130:id==='nh'?260:60;
  if(!spend(price))return false;
  c.t=1;c.lanes=lane;c.ow=(id==='oneway')?1:0;c.trees=[];
  if(lane>=2)RW.set(ekey(gx,gz),1);else RW.delete(ekey(gx,gz));
  RL.set(ekey(gx,gz),{l:lane,ow:c.ow});
  touch(c);instDirty=true;markDirty(gx,gz);
  toast((id==='oneway'?'One-way road laid':id==='nh'?'NH highway built':lane+' lane road laid'));
  return true;
 }
 if(id==='highway'){
  if(c.b){toast('Demolish it first');return false}
  if(c.t===1&&RW.has(ekey(gx,gz)))return true;
  if(c.t!==0&&c.t!==2&&c.t!==1&&c.t!==5){toast('Highways need open ground');return false}
  const br2=c.t===2;if(!spend(br2?700:140))return false;
  c.t=br2?5:1;c.rw=1;RW.set(ekey(gx,gz),1);c.trees=[];touch(c);instDirty=true;markDirty(gx,gz);
  if(br2)toast('Wide bridge built');return true;
 }
 if(id==='river'){
  if(c.b){toast('Demolish it first');return false}if(c.t===2||c.t===5)return true;if(c.t===1){toast('Remove the road first');return false}
  if(!spend(120))return false;c.t=2;c.trees=[];touch(c);return true;
 }
 if(id==='farm'){if(c.t!==0||c.b){toast('Farmland needs empty grass');return false}if(!spend(150))return false;c.t=3;c.crop=(Math.random()*8)|0;c.trees=[];touch(c);return true}
 if(id==='rail'){
  if(c.b){toast('Demolish it first');return false}
  if(c.t!==0&&c.t!==7&&c.t!==2){toast('Lay railway track on ground or across water');return false}
  if(!spend(90))return false;
  const overWater=c.t===2;
  c.b=mkB('railline',gx,gz,0,'');c.trees=[];touch(c);
  toast(overWater?'Railway bridge built across the water':'Railway track laid');
  return true;
 }
 if(id==='metroline'){
  const under=(c.b&&(c.b.kind==='wall'||c.b.kind==='gate'))?c.b.kind:null;
  if(c.b&&!under){toast('Demolish it first');return false}
  if(!spend(320))return false;
  c.b=mkB('metroline',gx,gz,0,under||'');c.trees=[];touch(c);
  toast(under?'Metro viaduct built over the boundary — the wall stays below'
   :(c.t===2?'Metro viaduct built across the water':'Metro viaduct built — it runs above the road'));
  return true;
 }
 if(id==='trafficpost'){
  if(c.t!==1){toast('Traffic posts go on a road tile');return false}
  if(c.b){toast('That road tile is busy');return false}
  if(!spend(400))return false;
  c.b=mkB('trafficpost',gx,gz,0,'');touch(c);sigDirty=true;toast('Traffic post built — an officer manages this junction');
  return true;
 }
 if(id==='railtunnel'||id==='metrotunnel'){
  if(c.t!==9){toast('Tunnels are bored through rocky hills');return false}
  if(c.b){toast('That hill already has a tunnel');return false}
  const cost=id==='railtunnel'?600:900;
  if(!spend(cost))return false;
  c.b=mkB(id,gx,gz,0,'');touch(c);toast(id==='railtunnel'?'Railway tunnel bored':'Metro tunnel bored');
  return true;
 }
 if(id==='cutter'){
  if(c.t!==9){toast('Nothing to cut here');return false}
  c.t=0;c.trees=[];touch(c);toast('Rock cut away — the land is buildable now');
  return true;
 }
 if(id==='signal'){
  if(c.t!==1){toast('Traffic signals go on a road tile');return false}
  if(c.b){toast('That road tile is busy');return false}
  if(!spend(180))return false;
  c.b=mkB('signal',gx,gz,0,'');touch(c);sigDirty=true;toast('Traffic signal placed');
  return true;
 }
 if(id==='rotate'){
  if(!c.b||c.b.kind==='wall'||c.b.kind==='signal'||c.b.kind==='hblock'){toast(c.b&&c.b.kind==='hblock'?'Block house apne aap shape leta hai':'Nothing to turn here');return false}
  c.b.rot=(c.b.rot+Math.PI/2)%(Math.PI*2);
  touch(c);
  toast((LABEL[c.b.kind]||c.b.kind)+' turned to face '+['north','east','south','west'][Math.round(c.b.rot/(Math.PI/2))%4]);
  return true;
 }
 if(id==='wall'){if(c.t!==0||c.b){toast('Needs empty grass');return false}if(!spend(40))return false;c.b=mkB('wall',gx,gz,0,'');c.trees=[];touch(c);return true}
 if(id==='gate'){
  if(c.t!==1||c.b){toast('Gates go on a plain road tile');return false}if(!spend(600))return false;
  const W=isRoadT(tPeek(gx-1,gz))||isRoadT(tPeek(gx+1,gz));c.b=mkB('gate',gx,gz,W?0:Math.PI/2,'');touch(c);return true;
 }
 if(id==='park'||id==='plaza'){if(c.t!==0||c.b){toast('Needs empty grass');return false}if(!spend(id==='park'?400:600))return false;
  c.t=id==='park'?4:6;c.trees=[];c.b=mkB(id,gx,gz,0,'');if(id==='park'){const th=THEMES[themeName(gx,gz)];for(let k=0;k<3;k++)addTreeC(c,Math.random,th)}startPop(c);touch(c);return true}
 if(id==='block'){
  if(c.t!==0||c.b){toast('Block sirf khali ghaas par lagta hai');return false}
  const tl=TOOLS.find(t=>t.id==='block');if(!tl||!spend(tl.cost))return false;
  const touched=[];
  for(const d of DIRS){
   if(GRPKEY(peekCell(gx+d[0],gz+d[1]).b)===null)continue;
   for(const q of grpCells(gx+d[0],gz+d[1]))if(!touched.some(u=>u.gx===q.gx&&u.gz===q.gz))touched.push(q);
  }
  const b=mkB('hblock',gx,gz,0,'');b.pop=2;c.b=b;c.trees=[];
  const gm=touched.length?grpMaster(touched):null;
  b.wall=gm?gm.c.b.wall:rp(rng32(b.seed),THEMES[themeName(gx,gz)].wall);
  if(gm){b.seed=gm.c.b.seed;b.stack=(gm.c.b.stack||[]).slice()}
  b.grp=gm?(gm.c.b.grp||0):ekey(gx,gz);
  for(const q of touched){if((q.c.b.grp||0)!==b.grp){q.c.b.grp=b.grp;touch(q.c)}}
  touch(c);popDirty=true;recalcPop();
  for(const q of touched)markDirty(q.gx,q.gz);
  const n=touched.length+1;
  toast(n>1?('Block jud gaya — ghar ab '+n+' blocks ka ek hi ghar hai'):'Pehla block rakha — ab bilkul paas mein dusra block lagao');
  return true;
 }
 if(id==='addhouse'){
  const HOME={house:1,villa:1,apartment:1,hblock:1};
  if(!c.b||!HOME[c.b.kind]){toast('Add Floor sirf kisi ghar ke upar hi chadhta hai');return false}
  const st=c.b.stack||[];
  if(st.length>=3){toast('Is ghar par 3 floor already chadh chuke hain');return false}
  if(!spend(2600))return false;
  const next=st.concat(['floor']);
  if(c.b.kind==='hblock'){
   for(const q of grpCells(gx,gz)){q.c.b.stack=next.slice();q.c.b.pop=(q.c.b.pop||0)+2;touch(q.c);markDirty(q.gx,q.gz)}
  }else{
   c.b.stack=next;c.b.mb=null;c.b.pop=(c.b.pop||0)+2;touch(c);
  }
  recalcPop();
  const lvl=(c.b.kind==='apartment'?4+((rng32(c.b.seed)()*3)|0):1)+next.length;
  toast('Upar naya floor chadh gaya — ghar ab '+lvl+' level ka hai');
  return true;
 }

 if(B[id]){
  if(c.t!==0||c.b){toast('Needs empty grass');return false}const tl=TOOLS.find(t=>t.id===id);if(!spend(tl.cost))return false;
  c.trees=[];c.b=mkB(id,gx,gz,id==='turbine'?0:(placeRot!==null?placeRot:faceRotG(gx,gz)),'');beginBuild(c,id);touch(c);recalcPop();if(!hasRoadNear(gx,gz))toast('No road within 2 tiles — it won\'t grow');return true;
 }
 return false;
}
function inspect(c){
 try{if(window.__inspectHook)window.__inspectHook(c)}catch(e){}
 const cty=cityOfTile(c.gx,c.gz);
 if(c.b)toast((LABEL[c.b.kind]||c.b.kind)+(c.b.pop?' · residents '+c.b.pop:'')+(cty?' · '+cty.name:''));
 else toast(['Meadow','Road','River','Farmland','Park','Bridge','Plaza'][c.t]+(c.trees.length?' · '+c.trees.length+' trees':'')+(cty?' · '+cty.name+' region':''));
}
function useTool(gx,gz){
 const c=ensureCell(gx,gz);flash(gx,gz,0x0f766e);
 if(pendingPlace){                     // the player is choosing the plot themselves
  if(c.t!==0||c.b){toast('Pick an empty grass plot for '+pendingPlace.name);return}
  applyOne('inspect',gx,gz);
  return;
 }
 if(cur==='inspect'){inspect(c);return}
 if(cur==='road'||cur==='river'||cur==='farm'||cur==='wall'||cur==='rail'||cur==='metroline'){
  if(chain&&!(chain.gx===gx&&chain.gz===gz)){for(const q of lineCells(chain.gx,chain.gz,gx,gz))if(!applyOne(cur,q.gx,q.gz))break;chain={gx,gz};markChain()}
  else if(chain){chain=null;markChain();toast('Line ended')}
  else if(applyOne(cur,gx,gz)){chain={gx,gz};markChain();toast('Tap another tile to extend the line · tap same tile to stop')}
 }else applyOne(cur,gx,gz);
}
const curMesh=new THREE.Mesh(new THREE.PlaneGeometry(T,T).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x0f766e,transparent:true,opacity:.4,depthWrite:false}));curMesh.position.y=.1;curMesh.visible=false;curMesh.renderOrder=4;scene.add(curMesh);
const chMesh=new THREE.Mesh(new THREE.PlaneGeometry(T,T).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xf2c14e,transparent:true,opacity:.55,depthWrite:false}));chMesh.position.y=.11;chMesh.visible=false;chMesh.renderOrder=4;scene.add(chMesh);
let flashT=0;
function flash(gx,gz,col){const p=cc(gx,gz);curMesh.position.x=p.x;curMesh.position.z=p.z;curMesh.material.color.setHex(col);curMesh.visible=true;clearTimeout(flashT);flashT=setTimeout(()=>curMesh.visible=false,500)}
function markChain(){if(chain){const p=cc(chain.gx,chain.gz);chMesh.position.x=p.x;chMesh.position.z=p.z;chMesh.visible=true}else chMesh.visible=false}

// ===== SAVE / LOAD =====
function saveNow(){try{
 localStorage.setItem('cityrt4_edits',JSON.stringify([...edits]));
 localStorage.setItem('cityrt4_meta',JSON.stringify({cash:Math.floor(cash),tx,tz,yaw,pitch,dist,civ:civ,crime:crimeIdx,veh:vehLimit,fleet:vehicles.filter(v=>v.fleet&&!v.temp).slice(0,6).map(v=>v.type)}));
}catch(e){}}
function scheduleSave(){clearTimeout(saveT);saveT=setTimeout(saveNow,1500)}
addEventListener('pagehide',saveNow);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow()});
setInterval(saveNow,30000);

// ===== UI =====
function toast(m){try{if(window.__sfxToast)window.__sfxToast(m)}catch(e){}const b=$('status-banner');b.textContent=m;b.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>b.classList.remove('show'),2600)}
function updateHud(){$('hud-cash').textContent='¤'+Math.floor(cash).toLocaleString('en-US');
 $('hud-pop').textContent=popLimit>0?pop+'/'+popLimit:pop.toLocaleString('en-US');updateCivicHud()}
function renderTabs(){
 $('category-tabs').innerHTML=CATS.map(c=>`<button class="cat-tab ${c[1]===catKey?'active':''}">${c[0]}</button>`).join('');
 $('category-tabs').querySelectorAll('.cat-tab').forEach((b,i)=>b.onclick=()=>{catKey=CATS[i][1];renderTabs();renderDock()});
}
function renderDock(){
 const dk=$('build-tools');dk.innerHTML=TOOLS.filter(t=>catKey===null||t.k===catKey||(catKey==='c'&&t.c)).map(t=>`<div class="tool-card ${t.id===cur?'active':''}" data-id="${t.id}">${icon(t.id)}<span class="tool-name">${t.n}</span><span class="tool-cost">${t.cost?'¤'+t.cost.toLocaleString('en-US'):'free'}</span></div>`).join('');
 dk.querySelectorAll('.tool-card').forEach(el=>el.onclick=()=>{cur=el.dataset.id;chain=null;markChain();renderDock();toast(TOOLS.find(t=>t.id===cur).n+' selected')});
}
window.__buildSearch=function(q){
 q=(q||'').trim().toLowerCase();
 if(!q){renderDock();return}
 const dk=$('build-tools'),list=TOOLS.filter(t=>t.n.toLowerCase().indexOf(q)>=0||t.id.indexOf(q)>=0);
 dk.innerHTML=list.length?list.map(t=>`<div class="tool-card ${t.id===cur?'active':''}" data-id="${t.id}">${icon(t.id)}<span class="tool-name">${t.n}</span><span class="tool-cost">${t.cost?'¤'+t.cost.toLocaleString('en-US'):'free'}</span></div>`).join(''):'<div class="dock-empty">No tool matches “'+q.replace(/[<>&]/g,'')+'”</div>';
 dk.querySelectorAll('.tool-card').forEach(el=>el.onclick=()=>{cur=el.dataset.id;chain=null;markChain();renderDock();toast(TOOLS.find(t=>t.id===cur).n+' selected')});
};
window.openModal=id=>$(id).classList.add('open');
window.closeModal=id=>$(id).classList.remove('open');
const THEME_NAME=t=>({temperate:'Terracotta',arid:'Sandstone',lush:'Tropical',cold:'Slate'})[t];
function nearestCity(){const f=focus(),ci=cityIdx(Math.floor(f.x/(T*REG)),Math.floor(f.z/(T*REG)));return ci}
function renderCities(){const cur2=nearestCity();$('city-grid').innerHTML=CITIES.map((c,i)=>`<button class="city-item ${i===cur2?'current':''}" onclick="flyTo(${i})"><div class="c-name">${c[0]}</div><div class="c-meta">${c[1]} · ${THEME_NAME(c[2])}</div></button>`).join('')}
window.flyTo=i=>{
 closeModal('modal-cities');if(walk.on)exitWalk();if(drive.v)exitDrive();const c=cityInfo(i);tx=(c.mx+.5)*T;tz=(c.mz+.5)*T;dist=80;chain=null;markChain();
 toast('Flying to '+c.name+', '+c.country);
 setTimeout(()=>{for(const v of vehicles.filter(v=>v.fleet)){v.x=tx;v.z=tz;v.mode='auto';snapToPassable(v)}},900);
};
function renderFleet(){
 const f=vehicles.filter(v=>v.fleet&&!v.temp);$('fleet-badge').textContent=f.length;
 $('fleet-list').innerHTML=f.length?f.map(v=>`<div class="fleet-row"><div><b>${v.label}</b><br><span style="color:#6B7280;">Driver: ${v.driver} · ${v.mode==='parked'?'Parked':v.mode==='manual'?'Driving':'Patrolling'}</span></div><div style="display:flex;gap:6px;"><button class="ui-btn" onclick="fleetAct(${v.id},'toggle')">${v.mode==='parked'?'Patrol':'Park'}</button><button class="ui-btn primary" onclick="fleetAct(${v.id},'drive')">Drive</button></div></div>`).join(''):'<div style="font-size:12px;color:#6B7280;">No fleet vehicles yet. Buy one above.</div>';
}
window.buyVehicle=type=>{
 const cost={bus:18000,ambulance:24000,firetruck:32000,police:22000,suv4x4:26000,monster:40000}[type];if(cash<cost){toast('Not enough cash');return}
 const v=addFleet(type);if(!v){toast('Need a road nearby');return}
 cash-=cost;updateHud();renderFleet();toast(v.label+' ready — driver '+v.driver);
};
window.fleetAct=(id,a)=>{
 const v=vehicles.find(x=>x.id===id);if(!v)return;
 if(a==='toggle'){if(v.mode==='parked'){v.mode='auto';snapToPassable(v)}else{v.mode='parked';v.speed=0}}
 else if(a==='drive'){closeModal('modal-fleet');startDrive(v)}
 renderFleet();
};
function pad(on){
 const l=$('pad-left'),r=$('pad-right');
 if(l)l.classList.toggle('visible',on);
 if(r)r.classList.toggle('visible',on);
 if(!on&&typeof stickReset==='function')stickReset();
}
function startDrive(v){exitWalk();if(drive.v)exitDrive();drive.v=v;v.mode='manual';v.speed=0;v.mesh.visible=true;dist=22;pitch=.6;pad(true);toast('Driving '+v.label+' — use the pad, ✕ to exit')}
function exitDrive(){const v=drive.v;if(!v)return;drive.v=null;v.mode='auto';snapToPassable(v);pad(false);renderFleet()}
function setSkip(b,val){if(!b)return;b.skip=val;const gx=Math.floor(b.x/T),gz=Math.floor(b.z/T);markDirty(gx,gz)}
function clearNear(){
 if(!walk.near)return;
 const it=walk.near.int;
 try{ setSkip(walk.near.b,false); }catch(e){}
 if(it){ scene.remove(it); disp(it); }
 if(walk.near.b)walk.near.b.int=null;   // so it is rebuilt cleanly next time
 walk.near=null;
}
function enterWalk(){if(drive.v)exitDrive();walk.on=true;walk.x=tx;walk.z=tz;walk.yaw=yaw+Math.PI;walk.pitch=0;$('walk-badge').textContent='ON';pad(true);curMesh.visible=false;toast('Walk mode — pad to move, drag to look, walk into buildings')}
function exitWalk(){
 clearNear();
 walk.on=false;$('walk-badge').textContent='OFF';if(!drive.v)pad(false);
}
// ---------- left thumb stick ----------
const stickBase=$('stick-base'),stickKnob=$('stick-knob');
let stickId=null;
function stickSet(dx,dy){
 const R=44;
 const len=Math.hypot(dx,dy)||1;
 const k=Math.min(1,len/R);
 const nx=dx/len*k,ny=dy/len*k;
 stickKnob.style.transform='translate('+(nx*R).toFixed(1)+'px,'+(ny*R).toFixed(1)+'px)';
 const dead=.28;
 input.left=nx<-dead;input.right=nx>dead;
 input.up=ny<-dead;input.down=ny>dead;
}
function stickReset(){
 stickId=null;
 stickKnob.style.transform='translate(0,0)';
 input.left=input.right=input.up=input.down=false;
}
if(stickBase){
 stickBase.addEventListener('pointerdown',e=>{
  stickId=e.pointerId;try{stickBase.setPointerCapture(e.pointerId)}catch(err){}
  const r=stickBase.getBoundingClientRect();
  stickSet(e.clientX-(r.left+r.width/2),e.clientY-(r.top+r.height/2));
  e.preventDefault();
 });
 stickBase.addEventListener('pointermove',e=>{
  if(stickId!==e.pointerId)return;
  const r=stickBase.getBoundingClientRect();
  stickSet(e.clientX-(r.left+r.width/2),e.clientY-(r.top+r.height/2));
  e.preventDefault();
 });
 ['pointerup','pointercancel','pointerleave'].forEach(t=>stickBase.addEventListener(t,e=>{
  if(stickId===e.pointerId)stickReset();
 }));
}
// ---------- right hand buttons ----------
function holdBtn(el,on,off){
 if(!el)return;
 el.addEventListener('pointerdown',e=>{el.classList.add('held');on();e.preventDefault()});
 ['pointerup','pointerleave','pointercancel'].forEach(t=>el.addEventListener(t,()=>{el.classList.remove('held');off()}));
}
holdBtn($('pad-up'),()=>{input.lookUp=true},()=>{input.lookUp=false});
holdBtn($('pad-down'),()=>{input.lookDown=true},()=>{input.lookDown=false});
const padExit=$('pad-exit');
if(padExit)padExit.addEventListener('click',()=>{if(walk.on)exitWalk();if(drive.v)exitDrive()});
const KM={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
addEventListener('keydown',e=>{if(KM[e.key])input[KM[e.key]]=true});addEventListener('keyup',e=>{if(KM[e.key])input[KM[e.key]]=false});
const menu=$('three-dots-menu'),mbtn=$('btn-three-dots');
mbtn.onclick=e=>{e.stopPropagation();menu.classList.toggle('open');mbtn.classList.toggle('active',menu.classList.contains('open'))};
const closeMenu=()=>{menu.classList.remove('open');mbtn.classList.remove('active')};
document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&e.target!==mbtn&&!mbtn.contains(e.target))closeMenu()});
const MODES=['DAY','DUSK','NIGHT','AUTO'];let mode=0,autoOn=false,todTarget=.5,tod=.5;
$('menu-daynight').onclick=()=>{mode=(mode+1)%4;autoOn=mode===3;if(!autoOn)todTarget=[.5,.73,0,0][mode];$('hud-time').textContent=MODES[mode]};
$('menu-walkmode').onclick=()=>{closeMenu();walk.on?exitWalk():enterWalk()};
$('menu-cities').onclick=()=>{closeMenu();renderCities();openModal('modal-cities')};
$('menu-fleet').onclick=()=>{closeMenu();renderFleet();openModal('modal-fleet')};
let topView=false,tx=0,tz=0,yaw=.6,pitch=.95,dist=75;
$('menu-cam-toggle').onclick=()=>{topView=!topView;pitch=topView?1.4:.95;$('cam-mode-badge').textContent=topView?'TOP VIEW':'3D VIEW'};
const vehIn=$('veh-limit'),vehBtn=$('veh-apply'),vehOut=$('veh-count');
const popIn=$('pop-limit'),popBtn=$('pop-apply'),popOut=$('pop-count'),rulesLbl=$('rules-city');
const cityRules={};let curCity=-2,rulesLoaded=false;
function cityName(ci){return ci>=0?cityInfo(ci).name:'Open country'}
function saveRules(){try{localStorage.setItem('cityrt4_rules',JSON.stringify(cityRules))}catch(e){}}
function updateVehCount(){
 if(vehOut)vehOut.textContent=civCount()+' / '+vehLimit+' vehicles';
 if(typeof updateTaxCount==='function')updateTaxCount();
 if(popOut)popOut.textContent=popLimit>0?(pop+' / '+popLimit+' residents'):(pop+' residents · no limit');
}
function loadCityRules(force){
 if(!rulesLoaded){
  rulesLoaded=true;
  try{const s=localStorage.getItem('cityrt4_rules');if(s)Object.assign(cityRules,JSON.parse(s))}catch(e){}
 }
 const ci=nearestCity();
 if(ci===curCity&&!force)return;
 curCity=ci;
 const r=cityRules[ci]||{veh:24,pop:0};
 vehLimit=clamp(Math.round(r.veh)||0,0,200);
 popLimit=clamp(Math.round(r.pop)||0,0,100000);
 if(vehIn)vehIn.value=vehLimit;
 if(popIn)popIn.value=popLimit;
 if(rulesLbl)rulesLbl.textContent='City rules · '+cityName(ci);
 popDirty=true;recalcPop();updateVehCount();
}
if(vehIn)vehIn.value=vehLimit;
if(vehBtn)vehBtn.onclick=()=>{
 const n=clamp(Math.round(Number(vehIn.value)||0),0,200);
 vehLimit=n;
 cityRules[curCity]=Object.assign({},cityRules[curCity],{veh:n});
 if(vehIn)vehIn.value=n;updateVehCount();saveRules();
 toast(cityName(curCity)+': at most '+n+' vehicles on the road');
};
const taxIn=$('tax-rate'),taxBtn=$('tax-apply'),taxOut=$('tax-count');
function updateTaxCount(){if(taxOut)taxOut.textContent='Tax collected ¤'+taxCollected.toLocaleString('en-US')+' · road tax $'+roadTaxCollected.toLocaleString('en-US')}
if(taxIn)taxIn.value=taxRate;
if(taxBtn)taxBtn.onclick=()=>{
 const n=clamp(Math.round(Number(taxIn.value)||0),0,40);
 taxRate=n;if(taxIn)taxIn.value=n;updateTaxCount();saveRules();
 toast('Income tax set to '+n+'% — every business and party must pay');
};
if(popBtn)popBtn.onclick=()=>{
 const n=clamp(Math.round(Number(popIn.value)||0),0,100000);
 popLimit=n;
 cityRules[curCity]=Object.assign({},cityRules[curCity],{pop:n});
 if(popIn)popIn.value=n;popDirty=true;recalcPop();updateVehCount();saveRules();
 toast(cityName(curCity)+': population limit '+(n>0?n:'none'));
};
$('menu-zoom-in').onclick=()=>{dist=clamp(dist*.8,14,130)};$('menu-zoom-out').onclick=()=>{dist=clamp(dist*1.25,14,130)};
$('menu-cam-reset').onclick=()=>{yaw=.6;pitch=.95;dist=75;topView=false;$('cam-mode-badge').textContent='3D VIEW'};
function setQuality(level,save){
 if(!QTIER[level])level='mid';
 QLEVEL=level;const q=QTIER[level];QL=q.ql;
 sun.castShadow=q.shadows;
 if(sun.shadow.mapSize.x!==q.shadow){
  sun.shadow.mapSize.set(q.shadow,q.shadow);
  if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 }
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,q.pr));
 renderer.setSize(innerWidth,innerHeight);
 $('q-badge').textContent=q.label;instDirty=true;
 if(save!==false){try{localStorage.setItem('owncity_quality',level)}catch(e){}}
}
$('menu-quality').onclick=()=>{
 const o=['high','mid','low'],next=o[(o.indexOf(QLEVEL)+1)%3];
 setQuality(next);
 toast(next==='high'?'High quality: full shadows, full resolution':
       next==='mid'?'Mid quality: full detail, lighter on the GPU':
       'Low quality: fastest, shadows off');
};
$('menu-reset').onclick=()=>{
 closeMenu();if(!confirm('Reset the whole world? Everything you built will be removed.'))return;
 edits.clear();try{localStorage.removeItem('cityrt4_edits')}catch(e){}
 for(const ch of [...chunks.values()])dropChunk(ch);cash=850000;updateHud();toast('World reset');
};

// ===== CAMERA + INPUT =====
function panPx(dx,dz){
 const k=dist*.0021,kf=k/Math.max(.5,Math.sin(pitch));
 tx+=-Math.cos(yaw)*dx*k+(-Math.sin(yaw))*dz*kf;tz+=Math.sin(yaw)*dx*k+(-Math.cos(yaw))*dz*kf;
}
function rotView(dx,dy){if(walk.on){walk.yaw-=dx*.005;walk.pitch=clamp(walk.pitch-dy*.004,-1.1,1.1)}else{yaw-=dx*.006;pitch=clamp(pitch+dy*.004,.5,1.4)}}
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),gpl=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();
function pickCell(x,y){ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(ndc,cam);if(!ray.ray.intersectPlane(gpl,hit))return null;return{gx:Math.floor(hit.x/T),gz:Math.floor(hit.z/T)}}
const ptrs=new Map();let multi=false,downT=0,moved=0,gest=null;
function gInfo(){const a=[...ptrs.values()];return{mx:(a[0].x+a[1].x)/2,my:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1}}
cv.addEventListener('pointerdown',e=>{
 cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===1){multi=false;moved=0;downT=performance.now()}else if(ptrs.size===2){multi=true;gest=gInfo()}
});
cv.addEventListener('pointermove',e=>{
 const p=ptrs.get(e.pointerId);
 if(!p){if(e.pointerType==='mouse'&&!walk.on&&!drive.v){const q=pickCell(e.clientX,e.clientY);if(q){const c=cc(q.gx,q.gz);curMesh.position.x=c.x;curMesh.position.z=c.z;curMesh.material.color.setHex(0x0f766e);curMesh.visible=true}}return}
 const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(ptrs.size===1&&!multi){moved+=Math.abs(dx)+Math.abs(dy);if(e.pointerType==='mouse'&&(e.buttons&6)&&!walk.on)panPx(dx,dy);else if(moved>5)rotView(dx,dy)}
 else if(ptrs.size===2&&gest&&!walk.on){const g=gInfo();panPx(g.mx-gest.mx,g.my-gest.my);dist=clamp(dist*gest.d/g.d,14,130);gest=g}
});
const endP=e=>{
 if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);
 if(ptrs.size===0){
  if(!multi&&moved<10&&performance.now()-downT<450&&(e.pointerType!=='mouse'||e.button===0)&&!walk.on&&!drive.v&&e.type==='pointerup'){const q=pickCell(e.clientX,e.clientY);if(q)useTool(q.gx,q.gz)}
  multi=false;gest=null;
 }else if(ptrs.size===1)gest=null;
};
cv.addEventListener('pointerup',endP);cv.addEventListener('pointercancel',endP);
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{
 e.preventDefault();if(walk.on)return;
 if(e.ctrlKey||(e.deltaMode===0&&e.deltaX===0&&Math.abs(e.deltaY)>=50&&Number.isInteger(e.deltaY)))dist=clamp(dist*Math.exp(e.deltaY*(e.ctrlKey?.01:.0012)),14,130);
 else panPx(-e.deltaX,-e.deltaY);
},{passive:false});
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,QTIER[QLEVEL].pr));renderer.setSize(innerWidth,innerHeight)});

// ===== DAY / NIGHT =====
const cDaySky=lin(0xaed6f0),cDuskSky=lin(0xf0a27a),cNightSky=lin(0x0c1428),cTmp=new THREE.Color();
const cSkyTopDay=lin(0x2a6db0),cSkyMidDay=lin(0x93c2e6),cSkyTopNight=lin(0x04070d),cSkyTopDusk=lin(0x3d3566);
const cSunDay=lin(0xfff0d8),cSunDusk=lin(0xff9a55),cLampDay=lin(0xcfc8a8),cLampNight=lin(0xffc860);
const sunOff=new THREE.Vector3();let dayFactor=1;
function applyTOD(){
 const a=(tod-.25)*Math.PI*2,s=Math.sin(a),c=Math.cos(a),dayF=sstep(-.08,.3,s),night=1-dayF,dusk=Math.max(0,1-Math.abs(s)*3.2)*.9;
 dayFactor=dayF;
 sunOff.set(c*170,30+Math.max(.05,s)*150,60);sun.color.copy(cSunDay).lerp(cSunDusk,dusk);sun.intensity=1.44*dayF*(1-.18*dusk);
 moon.intensity=.32*night;hemi.intensity=.15+.44*dayF;
 cTmp.copy(cNightSky).lerp(cDaySky,dayF).lerp(cDuskSky,dusk);scene.background.copy(cTmp);scene.fog.color.copy(cTmp);
 skyU.uBot.value.copy(cTmp);
 skyU.uMid.value.copy(cSkyMidDay).lerp(cNightSky,night*.92).lerp(cDuskSky,dusk*.55);
 skyU.uTop.value.copy(cSkyTopDay).lerp(cSkyTopNight,night*.96).lerp(cSkyTopDusk,dusk*.45);
 skyU.uSunDir.value.copy(sunOff).normalize();
 skyU.uSunCol.value.copy(sun.color).multiplyScalar(dayF*0.9+dusk*0.5);
 scene.fog.near=120+30*night;scene.fog.far=520-140*night;
 matGlass.emissiveIntensity=clamp(night*1.3+dusk*.35,0,1.4);
 matLamp.color.copy(cLampDay).lerp(cLampNight,clamp(night+dusk*.4,0,1)).multiplyScalar(1+night*1.6);
 matSmoke.color.setScalar(.3+.7*dayF);waterU.uDay.value=dayF;
 for(const m of texCache.values())m.emissiveIntensity=clamp(night*.9,0,1);
}

// ===== STREAMING =====
let last=performance.now(),incT=0,lastUpd=0,lastInst=0,lastTraf=0,lastHud=0,needMore=true;
function updateChunks(budget){
 const f=focus(),LOAD=150*QL,UNL=LOAD+60,S=CH*T,ccx=Math.floor(f.x/S),ccz=Math.floor(f.z/S),n=Math.ceil(LOAD/S)+1,need=[];
 for(let dz=-n;dz<=n;dz++)for(let dx=-n;dx<=n;dx++){
  const cx=ccx+dx,cz=ccz+dz;if(chunks.has(ckey(cx,cz)))continue;
  const d=Math.hypot((cx+.5)*S-f.x,(cz+.5)*S-f.z);if(d<LOAD+S*.5)need.push([d,cx,cz]);
 }
 need.sort((a,b)=>a[0]-b[0]);const t0=performance.now();let made=0;
 for(const q of need){makeChunk(q[1],q[2]);made++;if(performance.now()-t0>budget)break}
 needMore=need.length>made;
 for(const ch of [...chunks.values()]){if(Math.hypot((ch.cx+.5)*S-f.x,(ch.cz+.5)*S-f.z)>UNL+S*.5)dropChunk(ch)}
}
function rebuildDirty(budget){
 const f=focus(),t0=performance.now(),S=CH*T;
 const list=chunkArr.filter(c=>c.dirty).sort((a,b)=>Math.hypot((a.cx+.5)*S-f.x,(a.cz+.5)*S-f.z)-Math.hypot((b.cx+.5)*S-f.x,(b.cz+.5)*S-f.z));
 for(const ch of list){rebuildChunk(ch);if(performance.now()-t0>budget)break}
}
function hudCity(){
 const f=focus(),ci=cityIdx(Math.floor(f.x/(T*REG)),Math.floor(f.z/(T*REG)));
 if(ci<0)return 'Open Country';
 const c=cityInfo(ci),gx=Math.floor(f.x/T),gz=Math.floor(f.z/T),D=Math.max(Math.abs(gx-c.mx),Math.abs(gz-c.mz));
 return D<=c.R+1?c.name:c.name+' outskirts';
}

// ===== MAIN LOOP =====
const autoQ={t:0,n:0};let __resetReloads=0;
function frameBody(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;const ts=now/1000;
 // if the device keeps struggling, quietly drop shadows and resolution once
 autoQ.t+=dt;autoQ.n++;
 if(!__resetReloads&&now>60000){__resetReloads=1;try{sessionStorage.removeItem('owncity_reloads')}catch(e){}}
 if(autoQ.n>=150){
  const avg=autoQ.t/autoQ.n*1000;autoQ.t=0;autoQ.n=0;
  const o=['high','mid','low'],i=o.indexOf(QLEVEL);
  if(avg>42&&i>=0&&i<2){setQuality(o[i+1]);toast(o[i+1]==='low'?'Low quality on — keeps the city smooth':'Mid quality on — keeps the city smooth')}
 }
 if(autoOn)tod=(tod+dt/90)%1;else{const d=((todTarget-tod+1.5)%1)-.5;tod=(tod+d*Math.min(1,dt*1.5)+1)%1}
 applyTOD();

 // walking
 if(walk.on){
  walk.yaw+=((input.left?1:0)-(input.right?1:0))*1.8*dt;
  walk.pitch=clamp(walk.pitch+((input.lookUp?1:0)-(input.lookDown?1:0))*1.5*dt,-1.1,1.1);
  const fw=(input.up?1:0)-(input.down?1:0);
  if(fw){const nx=walk.x+Math.sin(walk.yaw)*fw*2.2*dt,nz=walk.z+Math.cos(walk.yaw)*fw*2.2*dt;if(tPeek(Math.floor(nx/T),Math.floor(nz/T))!==2){walk.x=nx;walk.z=nz}}
  const wgx=Math.floor(walk.x/T),wgz=Math.floor(walk.z/T);let nb=null;
  for(let a=-1;a<=1&&!nb;a++)for(let b=-1;b<=1;b++){
   const c=loadedCell(wgx+a,wgz+b);
   if(c&&c.b&&!['turbine','park','plaza','wall','gate','signal','railline','metroline','trafficpost','railtunnel','metrotunnel'].includes(c.b.kind)&&Math.hypot(c.b.x-walk.x,c.b.z-walk.z)<3.8){nb=c.b;break}
  }
  const curB=walk.near?walk.near.b:null;
  if(curB!==nb){
   clearNear();
   if(nb){
    if(!nb.int){nb.int=interiorFor(nb);scene.add(nb.int)}
    nb.int.visible=true;setSkip(nb,true);walk.near={b:nb,int:nb.int};
   }
  }
 }
 const f=focus();

 // streaming world
 if(needMore||now-lastUpd>300){updateChunks(needMore?6:3);lastUpd=now}
 rebuildDirty(6);
   if(instDirty&&now-lastInst>140){rebuildInst();lastInst=now}
 if(now-lastTraf>1000){syncTraffic();lastTraf=now}
 civicFrame(dt,now);
 if(now-lastHud>600){lastHud=now;$('hud-city').textContent=hudCity();if(popDirty||now-lastPop>2000)recalcPop();loadCityRules();updateVehCount()}

 // vehicles
 for(const v of vehicles){
  stepV(v,dt);
  if(v.fleet&&v.mode!=='manual'){
   const far=Math.hypot(v.x-f.x,v.z-f.z)>170*QL;
   if(far&&v.mesh.visible){v.mesh.visible=false;v.far=true}
   else if(!far&&v.far){v.mesh.visible=true;v.far=false}
  }
 }
 separateVehicles();
 // pedestrians (realistic walking humans)
 for(const p of peds)stepPed(p,dt);
 {let n=0,nb2=0,ns=0;const MS=.37;
  for(const p of peds){
   if(p.dead||n>=PC)continue;
   const y=groundY(p.x,p.z),sw=Math.sin(p.ph)*.55,bob=Math.abs(Math.cos(p.ph))*.025*MS,sc=MS*p.hs;
   _E.set(0,p.h,0);_Q.setFromEuler(_E);_P.set(p.x,y+bob,p.z);_S.set(sc,sc,sc);_B.compose(_P,_Q,_S);
   const fx=p.fem?.88:1;
   part(iPedT,n,0,.90,0,0,fx,1,p.fem?.92:1);setCol(iPedT,n,p.shirt);
   part(iPedHp,n,0,.90,0,0,fx,1,p.fem?.92:1);setCol(iPedHp,n,p.skirt?p.skirtCol:p.pants);
   part(iPedNk,n,0,1.52,0,0,1,1,1);setCol(iPedNk,n,p.skin);
   part(iPedH,n,0,1.63,0,0,1,1,1);setCol(iPedH,n,p.skin);
   part(iPedHr,n,0,1.64,0,0,1,p.fem?1.08:.95,1);setCol(iPedHr,n,p.hair);
   if(p.longHair){part(iPedHb,nb2,0,1.62,0,0,1,1,1);setCol(iPedHb,nb2,p.hair);nb2++}
   if(p.skirt){part(iPedSk,ns,0,.98,0,0,1,1,1);setCol(iPedSk,ns,p.skirtCol);ns++}
   for(let s=-1;s<=1;s+=2){
    const li=n*2+(s>0?1:0),ang=s*sw;
    part(iPedL,li,s*.1,.9,0,ang,1,1,1);setCol(iPedL,li,p.skirt?p.skin:p.pants);
    sub(iPedS,li,0,-.9,0);setCol(iPedS,li,SHOE);
    part(iPedA,li,s*(p.fem?.23:.26),1.47,0,-ang*.9,1,1,1);setCol(iPedA,li,p.sleeveSkin?p.skin:p.shirt);
    sub(iPedHd,li,0,-.58,0);setCol(iPedHd,li,p.skin);
   }
   n++;
  }
  iPedT.count=iPedHp.count=iPedNk.count=iPedH.count=iPedHr.count=n;iPedHb.count=nb2;iPedSk.count=ns;iPedL.count=iPedS.count=iPedA.count=iPedHd.count=n*2;
  for(const m of pedMeshes){m.instanceMatrix.needsUpdate=true;m.geometry.attributes.iCol.needsUpdate=true}}

 // building pop-up animation
 for(let i=pops.length-1;i>=0;i--){
  const p=pops[i];p.t=Math.min(1,p.t+dt*2.2);const u=p.t-1,s=1+2.7*u*u*u+1.7*u*u;p.m.scale.y=Math.max(.01,s);
  if(p.t>=1||p.c.b!==p.b){
   scene.remove(p.m);disp(p.m);
   if(p.c.b===p.b){p.b.pending=false;markDirty(p.c.gx,p.c.gz)}
   pops.splice(i,1);
  }
 }

 // factory smoke
 for(const e of ems){e.o.t-=dt;if(e.o.t<=0&&smoke.length<270){e.o.t=.5+Math.random()*.3;smoke.push({x:e.x,y:e.y,z:e.z,a:0,l:3.5+Math.random()*1.5})}}
 {let n=0;
  for(let i=smoke.length-1;i>=0;i--){const s=smoke[i];s.a+=dt;if(s.a>=s.l){smoke.splice(i,1);continue}s.y+=dt*.9;s.x+=dt*.45}
  for(const s of smoke){const sc=(.12+s.a*.2)*(1-sstep(.72,1,s.a/s.l));put(iSmoke,n++,s.x,s.y,s.z,sc,sc,sc,0)}
  iSmoke.count=n;iSmoke.instanceMatrix.needsUpdate=true;}

 // clouds, birds, turbines
 for(const g of clouds){
  g.position.x+=dt*2.2;
  if(g.position.x-f.x>230)g.position.x-=460;if(g.position.x-f.x<-230)g.position.x+=460;
  if(g.position.z-f.z>230)g.position.z-=460;if(g.position.z-f.z<-230)g.position.z+=460;
 }
 const showB=dayFactor>.35&&!walk.on;
 for(const b of birds){
  b.g.visible=showB;if(!showB)continue;
  b.a+=dt*b.sp;b.g.position.set(f.x+b.cx+Math.cos(b.a)*b.r,b.y,f.z+b.cz+Math.sin(b.a)*b.r);b.g.rotation.y=-b.a;
  const w=Math.sin(ts*10+b.ph)*.6;b.wl.rotation.z=w;b.wr.rotation.z=-w;
 }
 for(const ch of chunkArr)for(const r of ch.rotors)r.rotation.z+=dt*1.4;
 stepBuilds(dt);
 if(gateArms.length){
  for(const g of gateArms){
   let near=1e9;
   for(const v of vehicles){
    if(v.type!=='train'&&v.type!=='metro')continue;
    const dd=Math.hypot(v.x-g.arm.parent.position.x,v.z-g.arm.parent.position.z);
    if(dd<near)near=dd;
   }
   const st=gateState.get(ekey(g.gx,g.gz));
   const want=near<11?1:0;
   if(st){st.frac+=(want-st.frac)*Math.min(1,dt*3.2);if(Math.abs(want-st.frac)<.02)st.frac=want}
   g.arm.rotation.x=-(st?st.frac:0)*1.35;
  }
 }

 // camera
 if(walk.on){
  cam.position.set(walk.x,0.62,walk.z);const cp=Math.cos(walk.pitch);
  cam.lookAt(walk.x+Math.sin(walk.yaw)*cp,0.62+Math.sin(walk.pitch),walk.z+Math.cos(walk.yaw)*cp);
 }else{
  if(drive.v){const v=drive.v;tx=lerp(tx,v.x,Math.min(1,dt*5));tz=lerp(tz,v.z,Math.min(1,dt*5));const th=v.h+Math.PI;yaw+=Math.atan2(Math.sin(th-yaw),Math.cos(th-yaw))*Math.min(1,dt*3)}
  const cp=Math.cos(pitch),sp=Math.sin(pitch);cam.position.set(tx+Math.sin(yaw)*cp*dist,sp*dist,tz+Math.cos(yaw)*cp*dist);cam.lookAt(tx,0,tz);
 }

 // sun / shadows / grass / fog follow the player
 const sx=Math.round(f.x/2)*2,sz=Math.round(f.z/2)*2;
 sun.target.position.set(sx,0,sz);sun.position.copy(sunOff).add(sun.target.position);
 grass.position.set(Math.round(f.x/6)*6,0,Math.round(f.z/6)*6);
 scene.fog.near=walk.on?50:dist*.8+30;scene.fog.far=walk.on?200:dist*2.6+110;

 swayU.value=ts;waterU.uTime.value=ts;
 FLORA.updateGrass(false);skyDome.position.copy(cam.position);
 const ph=Math.floor(now/180)%2;matRed.emissiveIntensity=ph?2.6:.15;matBlue.emissiveIntensity=ph?.15:2.6;
 incT+=dt;if(incT>3){incT=0;cash+=pop*1.2*devBonus;updateHud()}
 lastFrameAt=now;
 if(window.OC&&OC.tick){try{OC.tick(dt,now)}catch(e){if(!OC._terr){OC._terr=1;console.warn('tick',e)}}}
 renderer.render(scene,cam);requestAnimationFrame(frame);
}

// ===== INIT =====
renderTabs();renderDock();updateHud();
// graphics tier: MID unless the player (or a GPU reset) picked another one
{let q='mid';try{q=localStorage.getItem('owncity_quality')||'mid'}catch(e){}setQuality(q,false)}
{
 let meta=null;
 try{
  const e=localStorage.getItem('cityrt4_edits');
  if(e)for(const kv of JSON.parse(e))edits.set(kv[0],kv[1]);
  meta=JSON.parse(localStorage.getItem('cityrt4_meta')||'null');
 }catch(err){}
 if(meta&&isFinite(meta.tx)&&isFinite(meta.tz)){
  cash=meta.cash||cash;tx=meta.tx;tz=meta.tz;yaw=meta.yaw||yaw;pitch=meta.pitch||pitch;dist=clamp(meta.dist||75,14,130);
  if(meta.civ)Object.assign(civ,meta.civ);if(isFinite(meta.crime))crimeIdx=meta.crime;
  if(isFinite(meta.veh))vehLimit=clamp(meta.veh,0,200);
  pendingFleet=(meta.fleet&&meta.fleet.length)?meta.fleet.filter(t=>FLEET_LABEL[t]).slice(0,6):['bus','ambulance','firetruck'];
 }else{
  const c=cityInfo(2);tx=(c.mx+.5)*T;tz=(c.mz+.5)*T;pendingFleet=['bus','ambulance','firetruck'];
 }
 loadCityRules(true);
 updateHud();toast('Welcome to Bhubaneswar — build your city! Two-finger drag to scroll, pinch to zoom');
}
let __ferr=0;
function frame(now){
 try{ frameBody(now); __ferr=0; }
 catch(e){
  if(__ferr<4){ try{ console.error('OwnCity frame error:',e); }catch(_){} }
  __ferr++; last=now;
  if(__ferr===8)softReload('frame errors');   // black screen: rebuild the view
  requestAnimationFrame(frame);   // never let one error freeze the whole game
 }
}
/* =====================================================================
   BUSINESS EMPIRE  —  added module
   Start any business in the city, then grow it: five levels, staff,
   reputation, revenue and a running ledger. Purely additive code:
   nothing above this block was changed.
   ===================================================================== */
try{
const BIZ_LEVELS=['Street Stall','Shop','Super Store','Business Complex','City Chain'];
const BIZ_LM=[1,1.8,3.0,4.8,7.2];      // revenue multiplier per level
const BIZ_NEED=[1,2,4,7,11];           // staff needed for full output
const BIZ_MAXS=[3,5,8,12,16];          // staff you may hire
const BIZ_UPCOST=[0.8,1.5,2.6,4.4];    // expansion cost as a share of the start cost
const BIZ_REPGATE=[0,8,22,45,70];      // reputation needed to reach the next level
const BIZ_CYCLE=20;                    // seconds in one trading cycle
const BIZ_SECT={retail:['Retail','#b45309'],food:['Food & Drink','#c2410c'],service:['Services','#0f766e'],digital:['Digital','#4338ca'],make:['Manufacturing','#57606a'],move:['Logistics','#0284c7'],care:['Health','#b91c1c']};
const BIZ_IC={
 retail:'<path d="M4 8h16l-1.4 11.2a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
 food:'<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M9 3.5c0 1.5 1 1.6 1 3M13 3.5c0 1.5 1 1.6 1 3"/>',
 service:'<path d="M14.5 5.5a4 4 0 0 1 4.9 4.9l-8.3 8.3-3.3-3.3 8.3-8.3"/><path d="M4 20l3.8-3.8"/>',
 digital:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
 make:'<path d="M3 21V11l5 3v-3l5 3v-3l5 3V8h3v13z"/><path d="M6 8V4M10 8V4"/>',
 move:'<path d="M2 16V7h10v9M12 10h4l4 4v2h-8"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
 care:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>'
};
const BIZ_TYPES=[
 {id:'tea',n:'Tea & Snacks Stall',s:'food',cost:2000,wall:0xf3e7d2,trim:0xa8523a,sign:0xc2410c,d:'Cutting chai, samosas and biscuits for the morning crowd.'},
 {id:'sweet',n:'Sweet Shop',s:'food',cost:4500,wall:0xf5e8d8,trim:0xb2543a,sign:0xb45309,d:'Rasgulla, laddoo and mithai boxes for every festival.'},
 {id:'textile',n:'Textile Shop',s:'retail',cost:5000,wall:0xe9e3d6,trim:0x8a5a46,sign:0xb45309,d:'Sarees, shirting and school uniforms by the metre.'},
 {id:'grocer',n:'Grocery Mart',s:'retail',cost:6000,wall:0xe9e3d6,trim:0x7a6a4a,sign:0x15803d,d:'Rice, dal, oil and daily needs for the whole street.'},
 {id:'cyber',n:'Cyber Cafe',s:'service',cost:5500,wall:0xe6ece9,trim:0x4a5a56,sign:0x0f766e,d:'Printouts, forms, Aadhaar updates and exam results.'},
 {id:'laundry',n:'Laundry & Dry Clean',s:'service',cost:6000,wall:0xeaf0f2,trim:0x3f5a66,sign:0x0284c7,d:'Wash, iron and same-day delivery for busy families.'},
 {id:'bakery',n:'Bakery & Cafe',s:'food',cost:7000,wall:0xf7ece0,trim:0xa8703f,sign:0xc2410c,d:'Fresh bread at dawn, cakes and coffee all day.'},
 {id:'mobile',n:'Mobile Shop',s:'retail',cost:7500,wall:0xe7e9ee,trim:0x3f4657,sign:0x4338ca,d:'Handsets, covers, repairs and recharge counters.'},
 {id:'hardware',n:'Hardware Store',s:'retail',cost:8000,wall:0xe6e2d8,trim:0x6b6250,sign:0x57606a,d:'Cement, pipes, paint and tools for every builder.'},
 {id:'salon',n:'Salon & Spa',s:'service',cost:8500,wall:0xefe9f2,trim:0x5c4a66,sign:0x7c3aed,d:'Haircuts, shaving, bridal packages and skin care.'},
 {id:'pharmacy',n:'Pharmacy',s:'care',cost:9000,wall:0xeef1f0,trim:0x3f6157,sign:0x15803d,d:'Medicines, first aid and a night window that never shuts.'},
 {id:'garage',n:'Auto Garage',s:'service',cost:12000,wall:0xe3e6e8,trim:0x4a5057,sign:0x57606a,d:'Servicing, denting, painting and spare parts for cars and bikes.'},
 {id:'restaurant',n:'Family Restaurant',s:'food',cost:16000,wall:0xf4e6d8,trim:0x9a5236,sign:0xc2410c,d:'Thali lunches, biryani nights and a full banquet hall upstairs.'},
 {id:'itstudio',n:'IT Services Studio',s:'digital',cost:22000,wall:0xe4e6f2,trim:0x3a3f5c,sign:0x4338ca,d:'Websites, billing software and support contracts for local firms.'},
 {id:'furniture',n:'Furniture Workshop',s:'make',cost:26000,wall:0xe7e0d4,trim:0x6d5335,sign:0x8a5a46,d:'Beds, sofas and modular kitchens built to order.'},
 {id:'callcentre',n:'Call Centre',s:'digital',cost:30000,wall:0xe6e8f4,trim:0x39406a,sign:0x4338ca,d:'Fifty seats on two shifts handling support for city clients.'},
 {id:'garment',n:'Garment Unit',s:'make',cost:35000,wall:0xe3e6e6,trim:0x4d565c,sign:0x57606a,d:'Stitching, packing and export orders from three sewing lines.'},
 {id:'courier',n:'Transport & Courier Hub',s:'move',cost:40000,wall:0xe4ebf2,trim:0x2f5d7c,sign:0x0284c7,d:'Dock, sorting floor and a fleet of mini trucks on the highway.'},
 {id:'diagnostics',n:'Diagnostics Lab',s:'care',cost:45000,wall:0xefeaea,trim:0x7a4a4a,sign:0xb91c1c,d:'Blood tests, scans and reports inside a clean three-storey block.'}
];
const BIZ={recs:[],log:[],pend:null,tab:'cat',sec:'all',timer:0,cycles:0,seq:0,tickT:0};

function bizType(id){for(const t of BIZ_TYPES)if(t.id===id)return t;return BIZ_TYPES[0]}
function bizOwner(){return rp(Math.random,NAMES)+' '+rp(Math.random,SURNAME)}
function bizUpCost(r){const t=bizType(r.type);return Math.round(t.cost*BIZ_UPCOST[clamp(r.lvl,1,4)-1])}
function bizHireFee(r){return 400+120*r.lvl}
function bizDemand(r){
 const c=loadedCell(r.gx,r.gz);
 let d=1+Math.min(.45,pop/600);
 if(c&&!hasRoadNear(r.gx,r.gz))d*=.55;
 if(cityOfTile(r.gx,r.gz))d*=1.08;
 return d;
}
function bizFigures(r){
 const t=bizType(r.type),L=clamp(r.lvl,1,5);
 const need=BIZ_NEED[L-1],ratio=Math.min(1.25,r.staff/Math.max(1,need));
 const base=t.cost*.03*BIZ_LM[L-1];
 const gross=Math.round(base*(.55+.45*Math.min(1,ratio))*(1+r.rep/220)*bizDemand(r));
 const wages=Math.round(gross*.28);
 const upkeep=Math.round(gross*.10);
 const tax=Math.round(gross*clamp(taxRate,0,40)/100);
 return {gross,wages,upkeep,tax,net:gross-wages-upkeep};
}
/* ---- geometry: the business visibly grows with every level ---- */
function bizGeo(rec){
 const t=bizType(rec.type),L=clamp(rec.lvl||1,1,5);
 const mb=new MB(),wall=t.wall,trim=t.trim,sign=t.sign;
 const W=[1.8,2.05,2.2,2.32,2.4][L-1],D=[1.45,1.7,1.85,1.92,1.98][L-1];
 mb.add('box',0,0,0,W+.34,.09,D+.3,0xcfc6b4,{noEdge:true});
 if(L===1){
  mb.add('box',0,.09,-.05,W*.72,.95,D*.66,wall);
  mb.add('box',0,.09,D*.42,W*.86,.44,.34,trim);
  mb.add('box',0,.52,D*.42,W*.88,.07,.4,0xf6f3ec,{noEdge:true});
  for(let i=0;i<5;i++)mb.add('box',(-2+i)*W*.19,1.22,D*.44,W*.19,.08,.95,i%2?0xf6f3ec:sign,{noEdge:true});
  for(const s of[-1,1])mb.add('cyl',s*W*.46,.09,D*.44,.045,1.2,.045,0x8a8f96,{noEdge:true});
  mb.add('box',0,1.3,-.02,W*.82,.26,.07,sign);
  mb.win(0,.5,D*.3,.85,.4,0);
  mb.add('box',.95,.09,.3,.35,.5,.35,0x9aa1a8,{noEdge:true});
 }else{
  const fl=L-1,fh=L>=4?1.12:1.3,H=.09+fl*fh;
  mb.add('box',0,.09,0,W,H-.09,D,wall);
  mb.add('box',0,.09,0,W+.09,.3,D+.09,trim);
  for(let f=0;f<fl;f++){
   const y=.09+f*fh;
   mb.add('box',0,y+fh-.06,0,W+.11,.1,D+.11,trim,{noEdge:true});
   const n=Math.max(2,Math.round(W/.55));
   for(let i=0;i<n;i++){
    const x=-W/2+(i+.5)*(W/n),ww=Math.min(.56,W/n*.6),hh=fh*.42;
    mb.win(x,y+fh*.56,D/2+.01,ww,hh,0);
    mb.win(x,y+fh*.56,-D/2-.01,ww,hh,1);
   }
   for(let i=0;i<2;i++){
    const z=-D/4+i*D/2;
    mb.win(W/2+.01,y+fh*.56,z,D/4.6,fh*.42,2);
    mb.win(-W/2-.01,y+fh*.56,z,D/4.6,fh*.42,3);
   }
  }
  mb.add('box',0,.12,D/2+.03,W*.62,.86,.06,0x2f3e46);
  mb.add('box',0,.55,D/2+.04,W*.63,.09,.05,0xf6f3ec,{noEdge:true});
  for(let i=0;i<4;i++)mb.add('box',(-1.5+i)*W*.22,1.06,D/2+.26,W*.22,.08,.5,i%2?0xf6f3ec:sign,{noEdge:true});
  mb.add('box',0,1.12,D/2+.04,W*.9,.32,.06,0x2f3e46);
  mb.add('box',0,H+.01,0,W*.5,.5,.09,sign);
  mb.add('box',0,H+.01,.06,W*.4,.3,.02,0xf6f3ec,{noEdge:true});
  if(L>=4){
   mb.add('box',0,H+.6,0,W*.62,.62,.1,sign);
   mb.add('box',0,H+.6,.07,W*.52,.4,.02,0xf6f3ec,{noEdge:true});
   for(const s of[-1,1])mb.add('box',s*W*.3,H+.3,-.1,.06,.5,.06,0x8a8f96,{noEdge:true});
   mb.add('box',W*.55,.09,D*.2,.3,.55,.6,0xb9b1a0,{noEdge:true});
   mb.add('box',-W*.55,.09,-D*.1,.3,.55,.5,0xb9b1a0,{noEdge:true});
  }
  if(L>=5){
   mb.add('cyl',0,H+1.2,-.2,.05,1.2,.05,0x8a8f96,{noEdge:true});
   mb.add('box',0,H+2.35,-.2,.5,.18,.05,0xd9534f,{noEdge:true});
   mb.add('box',0,H+.55,-.55,W*.4,.5,.06,0x2f3e46);
   mb.add('box',0,H+.55,-.51,W*.34,.34,.02,sign);
   for(let i=0;i<3;i++)mb.add('box',(-1+i)*W*.55,.09,D*.55,.4,.22,.4,0x7a8a6a,{noEdge:true});
  }
 }
 return mb.freeze();
}
/* ---- persistence ---- */
function bizSave(){
 try{localStorage.setItem('owncity_biz_v1',JSON.stringify({recs:BIZ.recs.map(r=>({id:r.id,gx:r.gx,gz:r.gz,type:r.type,lvl:r.lvl,staff:r.staff,rep:r.rep,cycles:r.cycles,gross:r.gross,net:r.net,life:r.life,owner:r.owner,opened:r.opened})),log:BIZ.log.slice(0,40),seq:BIZ.seq}))}catch(e){}
}
function bizLoad(){
 try{
  const raw=localStorage.getItem('owncity_biz_v1');if(!raw)return;
  const d=JSON.parse(raw);
  if(d&&Array.isArray(d.recs))BIZ.recs=d.recs.filter(r=>r&&typeof r.gx==='number'&&typeof r.gz==='number');
  if(d&&Array.isArray(d.log))BIZ.log=d.log;
  if(d&&d.seq)BIZ.seq=d.seq;
 }catch(e){}
}
function bizLog(k,name,amt,note){BIZ.log.unshift({t:Date.now(),k:k,name:name,amt:amt||0,note:note||''});if(BIZ.log.length>40)BIZ.log.length=40}
/* ---- economy ---- */
function bizCycle(){
 if(!BIZ.recs.length)return;
 let gross=0,wages=0,upkeep=0,tax=0;
 for(const r of BIZ.recs){
  const f=bizFigures(r);
  gross+=f.gross;wages+=f.wages;upkeep+=f.upkeep;tax+=f.tax;
  r.cycles++;r.gross+=f.gross;r.net+=f.net;r.life+=f.net;r.last=f;
  const need=BIZ_NEED[clamp(r.lvl,1,5)-1];
  let dr=r.staff>=need?2:-1;
  if(f.net<=0)dr-=1;
  r.rep=clamp(r.rep+dr,0,100);
 }
 const net=gross-wages-upkeep;
 cash+=net;taxCollected+=tax;BIZ.cycles++;
 updateHud();bizSave();
 if(BIZ.cycles%5===0){
  bizLog('cycle','Trading cycles '+(BIZ.cycles-4)+'–'+BIZ.cycles,net,'¤'+gross.toLocaleString('en-US')+' revenue');
  toast('Businesses earned $'+net.toLocaleString('en-US')+' net this cycle · '+BIZ.recs.length+' running');
 }
 if($('modal-biz')&&$('modal-biz').classList.contains('open'))bizRender();
}
/* ---- attach records to the buildings on the map ---- */
function bizAttach(){
 if(BIZ.pend){
  const nm=BIZ.pend.owner;
  let hit=null;
  for(const ch of chunkArr){for(const c of ch.cells){const b=c.b;if(b&&b.kind==='business'&&b.text===nm&&!b.biz){hit=c;break}}if(hit)break}
  if(hit){
   const t=bizType(BIZ.pend.type);
   const rec={id:++BIZ.seq,gx:hit.gx,gz:hit.gz,type:BIZ.pend.type,owner:nm,lvl:1,staff:1,rep:5,cycles:0,gross:0,net:0,life:0,opened:Date.now()};
   BIZ.recs.push(rec);hit.b.biz=rec;hit.b.mb=bizGeo(rec);
   markDirty(hit.gx,hit.gz);
   BIZ.pend=null;bizLog('start',nm+"'s "+t.n,-t.cost,'opened');
   bizSave();toast(nm+"'s "+t.n+' is open for business — tap it on the map to manage it');
   if($('modal-biz')&&$('modal-biz').classList.contains('open'))bizRender();
  }
 }
 for(let i=BIZ.recs.length-1;i>=0;i--){
  const r=BIZ.recs[i],c=loadedCell(r.gx,r.gz);
  if(!c){r._miss=0;continue}
  if(!c.b||c.b.kind!=='business'){
   r._miss=(r._miss||0)+1;
   if(r._miss>8){
    BIZ.recs.splice(i,1);bizLog('closed',r.owner+"'s "+bizType(r.type).n,0,'building removed');
    bizSave();if($('modal-biz')&&$('modal-biz').classList.contains('open'))bizRender();
   }
   continue;
  }
  r._miss=0;
  if(!c.b.biz){c.b.biz=r;c.b.mb=bizGeo(r);markDirty(r.gx,r.gz)}
 }
}
/* ---- panel ---- */
function bizMoney(n){return (n<0?'-$':'¤')+Math.abs(Math.round(n)).toLocaleString('en-US')}
function bizTime(ts){const d=new Date(ts);const h=d.getHours(),m=d.getMinutes();return (h<10?'0':'')+h+':'+(m<10?'0':'')+m}
function bizCard(t){
 const sec=BIZ_SECT[t.s],base=Math.round(t.cost*.033);
 return '<div class="bz-card">'+
  '<div class="bz-ic" style="color:#047857;background:rgba(16,185,129,.09)">'+'<svg viewBox="0 0 24 24">'+BIZ_IC[t.s]+'</svg>'+'</div>'+
  '<div class="bz-cn">'+t.n+'</div>'+
  '<div class="bz-cs">'+sec[0]+' · '+bizMoney(t.cost)+' to start</div>'+
  '<div class="bz-cd">'+t.d+'</div>'+
  '<div class="bz-cf">'+bizMoney(base)+'/cycle at Lv 1 · 1 staff</div>'+
  '<button class="ui-btn primary bz-btn" onclick="__bizStart(\''+t.id+'\')">Start business</button></div>';
}
function bizRow(r){
 const t=bizType(r.type),f=bizFigures(r),sec=BIZ_SECT[t.s];
 const max=BIZ_MAXS[clamp(r.lvl,1,5)-1],need=BIZ_NEED[clamp(r.lvl,1,5)-1];
 const gate=BIZ_REPGATE[clamp(r.lvl,1,5)];
 const canEx=r.lvl<5&&r.rep>=gate&&cash>=bizUpCost(r);
 let exLabel;
 if(r.lvl>=5)exLabel='City chain — max level';
 else if(r.rep<gate)exLabel='Needs reputation '+gate+'%';
 else exLabel='Expand to '+BIZ_LEVELS[r.lvl]+' · '+bizMoney(bizUpCost(r));
 const exDis=(r.lvl>=5||r.rep<gate)?' disabled':'';
 const hireDis=r.staff>=max?' disabled':'';
 const fireDis=r.staff<=0?' disabled':'';
 return '<div class="bz-row">'+
  '<div class="bz-rt"><div class="bz-ic sm" style="color:#047857;background:rgba(16,185,129,.09)">'+'<svg viewBox="0 0 24 24">'+BIZ_IC[t.s]+'</svg></div>'+
   '<div style="flex:1 1 auto;min-width:0"><div class="bz-rn">'+r.owner+"'s "+t.n+'</div>'+
   '<div class="bz-cs">Lv '+r.lvl+' '+BIZ_LEVELS[r.lvl-1]+' · '+r.staff+'/'+max+' staff · rep '+Math.round(r.rep)+'%</div></div>'+
   '<div class="bz-net'+(f.net<0?' neg':'')+'">'+(f.net>=0?'+':'')+bizMoney(f.net).replace('¤','¤')+'<span>/cycle</span></div></div>'+
  '<div class="bz-bar"><i style="width:'+clamp(r.rep,2,100)+'%"></i></div>'+
  '<div class="bz-fig">Revenue '+bizMoney(f.gross)+' · Wages '+bizMoney(f.wages)+' · Upkeep '+bizMoney(f.upkeep)+' · City tax '+bizMoney(f.tax)+' · needs '+need+' staff</div>'+
  '<div class="bz-act">'+
   '<button class="ui-btn'+(exDis?'':' primary')+'" onclick="__bizExpand('+r.id+')"'+exDis+'>'+exLabel+'</button>'+
   '<button class="ui-btn" onclick="__bizHire('+r.id+')"'+hireDis+'>Hire · '+bizMoney(bizHireFee(r))+'</button>'+
   '<button class="ui-btn" onclick="__bizFire('+r.id+')"'+fireDis+'>Let one go</button>'+
   '<button class="ui-btn" onclick="__bizLocate('+r.id+')">Find on map</button>'+
  '</div></div>';
}
function bizRender(){
 const pane=$('biz-pane');if(!pane)return;
 const badge=$('biz-badge');if(badge)badge.textContent=BIZ.recs.length;
 let gross=0,net=0,staff=0;
 for(const r of BIZ.recs){const f=bizFigures(r);gross+=f.gross;net+=f.net;staff+=r.staff}
 const sum=$('biz-sum');
 if(sum)sum.innerHTML=
  '<div class="bz-stat"><b>'+BIZ.recs.length+'</b><span>Businesses</span></div>'+
  '<div class="bz-stat"><b>'+staff+'</b><span>Employees</span></div>'+
  '<div class="bz-stat"><b>'+bizMoney(gross)+'</b><span>Revenue / cycle</span></div>'+
  '<div class="bz-stat"><b style="color:'+(net<0?'#b91c1c':'#15803d')+'">'+bizMoney(net)+'</b><span>Net / cycle</span></div>';
 const tabs=$('biz-tabs');
 if(tabs)tabs.innerHTML=
  ['cat|Start a business','mine|My businesses ('+BIZ.recs.length+')','log|Ledger'].map(s=>{
   const k=s.split('|')[0];return '<button class="bz-tab '+(BIZ.tab===k?'on':'')+'" onclick="__bizTab(\''+k+'\')">'+s.split('|')[1]+'</button>'
  }).join('');
 if(BIZ.tab==='cat'){
  let h='<div class="bz-note">Pick any business below. You pay the start-up cost, then tap an <b>empty grass plot inside a city</b> to open it. Every 20-second trading cycle pays revenue minus wages and upkeep; the city takes its income-tax cut. Once it is built, tap the shop on the map to open its books.</div>';
  if(BIZ.pend)h+='<div class="bz-note" style="border-color:#b45309;background:#fdf6ec">Waiting for a plot: <b>'+BIZ.pend.owner+"'s "+bizType(BIZ.pend.type).n+'</b> — tap empty grass on the map. <button class="ui-btn" onclick="__bizCancel()">Cancel &amp; refund</button></div>';
  h+='<div class="bz-secs">'+['all'].concat(Object.keys(BIZ_SECT)).map(k=>'<button class="bz-sec '+(BIZ.sec===k?'on':'')+'" onclick="__bizSec(\''+k+'\')">'+(k==='all'?'All sectors':BIZ_SECT[k][0])+'</button>').join('')+'</div>';
  h+='<div class="bz-grid">'+BIZ_TYPES.filter(t=>BIZ.sec==='all'||t.s===BIZ.sec).map(bizCard).join('')+'</div>';
  pane.innerHTML=h;
 }else if(BIZ.tab==='mine'){
  if(!BIZ.recs.length){
   pane.innerHTML='<div class="bz-empty">You do not run a business yet. Open the <b>Start a business</b> tab, choose any trade, and place it on a plot in the city. Then grow it level by level.</div>';
  }else{
   const list=BIZ.recs.slice().sort((a,b)=>bizFigures(b).net-bizFigures(a).net);
   pane.innerHTML='<div class="bz-note">Each business grows through five levels: '+BIZ_LEVELS.join(' → ')+'. Expansion needs cash and reputation; reputation rises two points every profitable cycle and falls when you are short of staff.</div>'+
    '<div class="svc-list">'+list.map(bizRow).join('')+'</div>';
  }
 }else{
  const rows=BIZ.log.map(l=>{
   const amt=l.amt;
   return '<div class="bz-log"><span class="bz-lt">'+bizTime(l.t)+'</span><span class="bz-lb">'+l.name+(l.note?' · '+l.note:'')+'</span><span class="bz-la'+(amt<0?' neg':'')+'">'+(amt?(amt>0?'+':'')+bizMoney(amt):'—')+'</span></div>';
  }).join('');
  pane.innerHTML=(rows?'<div class="svc-list">'+rows+'</div>':'<div class="bz-empty">No entries yet. Start a business and the ledger fills up as it trades.</div>')+
   '<div class="bz-note">The city also collects income tax from every business house and party office approved through the City Office — '+bizN+' business houses are registered right now.</div>';
 }
}
/* ---- actions ---- */
window.__bizStart=function(id){
 const t=bizType(id);
 if(BIZ.pend){toast('Place '+BIZ.pend.owner+"'s "+bizType(BIZ.pend.type).n+' on a plot first, or cancel it');return}
 if(BIZ.recs.length>=40){toast('You already run 40 businesses — grow those first');return}
 const fee=(window.__env&&window.__env.licence)||0;
 if(cash<t.cost+fee){toast('You need '+bizMoney(t.cost+fee)+' to start a '+t.n+' — you have '+bizMoney(cash));return}
 const owner=bizOwner();
 if(!spend(t.cost+fee))return;
 BIZ.pend={type:id,owner:owner,cost:t.cost};
 pendingPlace={kind:'business',name:owner,cost:0};
 closeModal('modal-biz');closeMenu();
 bizSave();
 toast('Tap an empty grass plot in a city to open '+owner+"'s "+t.n);
};
window.__bizCancel=function(){
 if(!BIZ.pend)return;
 cash+=BIZ.pend.cost||0;pendingPlace=null;
 toast('Order cancelled — '+bizMoney(BIZ.pend.cost||0)+' refunded');
 BIZ.pend=null;updateHud();bizSave();bizRender();
};
window.__bizExpand=function(id){
 const r=BIZ.recs.find(x=>x.id===id);if(!r)return;
 if(r.lvl>=5){toast('This is already a city chain — the top level');return}
 const gate=BIZ_REPGATE[r.lvl];
 if(r.rep<gate){toast('Reputation '+Math.round(r.rep)+'% — you need '+gate+'% to expand');return}
 const cost=bizUpCost(r);
 if(!spend(cost))return;
 r.lvl++;r.staff=Math.max(r.staff,BIZ_NEED[r.lvl-1]);
 const c=loadedCell(r.gx,r.gz);
 if(c&&c.b){c.b.mb=bizGeo(r);c.b.biz=r;markDirty(r.gx,r.gz);touch(c)}
 bizLog('expand',r.owner+"'s "+bizType(r.type).n,-cost,'now '+BIZ_LEVELS[r.lvl-1]);
 bizSave();toast(r.owner+"'s "+bizType(r.type).n+' expanded to '+BIZ_LEVELS[r.lvl-1]+' (Lv '+r.lvl+')');
 bizRender();
};
window.__bizHire=function(id){
 const r=BIZ.recs.find(x=>x.id===id);if(!r)return;
 const max=BIZ_MAXS[clamp(r.lvl,1,5)-1];
 if(r.staff>=max){toast('No more room — expand the business to hire more');return}
 const fee=bizHireFee(r);
 if(!spend(fee))return;
 r.staff++;
 bizLog('hire',r.owner+"'s "+bizType(r.type).n,-fee,'staff now '+r.staff);
 bizSave();toast('Staff now '+r.staff+' of '+max+' · more hands, more sales');
 bizRender();
};
window.__bizFire=function(id){
 const r=BIZ.recs.find(x=>x.id===id);if(!r)return;
 if(r.staff<=0){toast('Nobody left to let go');return}
 r.staff--;
 bizLog('fire',r.owner+"'s "+bizType(r.type).n,0,'staff now '+r.staff);
 bizSave();toast('One worker let go · staff now '+r.staff);
 bizRender();
};
window.__bizLocate=function(id){
 const r=BIZ.recs.find(x=>x.id===id);if(!r)return;
 tx=(r.gx+.5)*T;tz=(r.gz+.5)*T;dist=46;
 closeModal('modal-biz');
 toast('Flying to '+r.owner+"'s "+bizType(r.type).n);
};
window.__bizTab=function(k){BIZ.tab=k;bizRender()};
window.__bizSec=function(k){BIZ.sec=k;bizRender()};
/* ---- UI shell ---- */
(function bizBuildUi(){
 const modal=document.createElement('div');
 modal.className='modal-backdrop';modal.id='modal-biz';
 modal.innerHTML='<div class="modal-box"><div class="modal-head"><h3>Business Empire</h3><button class="ui-btn" onclick="closeModal(\'modal-biz\')">Close</button></div>'+
  '<div class="modal-body"><div class="bz-sum" id="biz-sum"></div><div class="bz-tabs" id="biz-tabs"></div><div id="biz-pane"></div></div></div>';
 document.body.appendChild(modal);
 const menuEl=$('three-dots-menu');
 if(menuEl){
  const btn=document.createElement('button');
  btn.className='dd-item';btn.id='menu-biz';btn.type='button';
  btn.innerHTML='<span class="dd-item-left"><svg viewBox="0 0 24 24" fill="none" stroke="#b45309" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h16v11H4z"/><path d="M4 9l2-5h12l2 5M9 20v-6h6v6"/></svg><span>Business Empire</span></span><span class="dd-tag" id="biz-badge">0</span>';
  const anchor=$('menu-office');
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(btn,anchor.nextSibling);else menuEl.appendChild(btn);
  btn.onclick=function(){closeMenu();bizRender();openModal('modal-biz')};
 }
})();
/* tap a business on the map to manage it */
let bizDown=null;
document.addEventListener('pointerdown',e=>{if(e.target===cv)bizDown={x:e.clientX,y:e.clientY,t:performance.now()};else bizDown=null},true);
document.addEventListener('pointerup',e=>{
 const d=bizDown;bizDown=null;
 if(!d||e.target!==cv)return;
 if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>10||performance.now()-d.t>450)return;
 if(cur!=='inspect'||walk.on||drive.v)return;
 const q=pickCell(e.clientX,e.clientY);if(!q)return;
 const c=loadedCell(q.gx,q.gz);
 if(!c||!c.b||!c.b.biz)return;
 BIZ.tab='mine';bizRender();openModal('modal-biz');
},true);
/* ---- boot ---- */
bizLoad();
setInterval(()=>{try{bizAttach()}catch(e){}},700);
setInterval(()=>{try{
 BIZ.timer+=1;
 if(BIZ.timer>=BIZ_CYCLE){BIZ.timer=0;bizCycle()}
 const bd=$('biz-badge');if(bd&&bd.textContent!==String(BIZ.recs.length))bd.textContent=BIZ.recs.length;
}catch(e){}},1000);
bizAttach();
}catch(e){try{console.warn('Business module:',e)}catch(_){}}

/* =====================================================================
   RESIDENT NEEDS SYSTEM  —  added module (Priority 1)
   Tracks housing, jobs, education, healthcare and entertainment for the
   residents of the built-up area, shows a happiness meter, and grows or
   shrinks the population based on how well those needs are met.
   Purely additive: nothing above this block was changed.
   ===================================================================== */
try{
const NEED_W={housing:.25,jobs:.30,education:.15,health:.20,fun:.10};
const NEED_LABEL={housing:'Housing',jobs:'Jobs',education:'Education',health:'Healthcare',fun:'Entertainment'};
const NEED_TIP={
 housing:'Build more houses, villas or apartments',
 jobs:'Build offices, factories, malls or business houses',
 education:'Build schools',
 health:'Build hospitals',
 fun:'Build parks, plazas, cinemas, malls or a stadium'
};
const NEEDS={
 scores:{housing:0,jobs:0,education:0,health:0,fun:0},
 have:{housing:0,jobs:0,education:0,health:0,fun:0},
 need:{housing:1,jobs:1,education:1,health:1,fun:1},
 happiness:50,label:'Settling in',trend:0,
 residents:0,capacity:0,homes:0,jobs:0,
 scanT:0,growT:0,store:{},lastGrowth:0,ready:false
};
function needCap(b){const base=POP[b.kind]||4;return Math.max(2,Math.round(base*2*(1+0.6*((b.lvl||1)-1))))}
function needKey(c){return c.gx+','+c.gz}
function needSave(){try{localStorage.setItem('owncity_needs_v1',JSON.stringify(NEEDS.store))}catch(e){}}
function needLoad(){try{const r=localStorage.getItem('owncity_needs_v1');if(r){const d=JSON.parse(r);if(d&&typeof d==='object')NEEDS.store=d}}catch(e){}}
function needLabel(h){
 if(h>=80)return 'Thriving';
 if(h>=65)return 'Content';
 if(h>=50)return 'Settling in';
 if(h>=35)return 'Struggling';
 return 'Critical';
}
function needsScan(){
 let cap=0,res=0,homes=0,schools=0,hosp=0,fun=0;
 for(const ch of chunkArr)for(const c of ch.cells){
  const b=c.b;if(!b)continue;const k=b.kind;
  if(k==='house'||k==='villa'||k==='apartment'){homes++;cap+=needCap(b);res+=b.pop||0}
  else if(k==='school')schools++;
  else if(k==='hospital')hosp++;
  else if(k==='park'||k==='plaza'||k==='cinema'||k==='mall'||k==='stadium'||k==='museum'||k==='library'||k==='playground')fun++;
 }
 const R=Math.max(1,res);
 NEEDS.homes=homes;NEEDS.capacity=cap;NEEDS.residents=res;NEEDS.jobs=jobsN;
 NEEDS.have={housing:cap,jobs:jobsN,education:schools,health:hosp,fun:fun};
 NEEDS.need={housing:R*1.02,jobs:R*0.45,education:R/80,health:R/120,fun:R/70};
 let h=0;
 for(const k in NEED_W){
  const r=clamp(NEEDS.have[k]/Math.max(0.01,NEEDS.need[k]),0,1);
  const s=Math.round(100*(k==='housing'?r:Math.sqrt(r)));
  NEEDS.scores[k]=s;h+=s*NEED_W[k];
 }
 const env=window.__env||{};
 if(env.healthMul)NEEDS.scores.health=Math.round(clamp(NEEDS.scores.health*env.healthMul,0,100));
 if(env.eduMul)NEEDS.scores.education=Math.round(clamp(NEEDS.scores.education*env.eduMul,0,100));
 const wk=env.weather||'clear';
 if(wk==='rain')NEEDS.scores.fun=Math.round(NEEDS.scores.fun*0.88);
 else if(wk==='storm')NEEDS.scores.fun=Math.round(NEEDS.scores.fun*0.7);
 else if(wk==='snow')NEEDS.scores.fun=Math.round(NEEDS.scores.fun*0.8);
 NEEDS.pollution=Math.round(clamp((env.pollution||0)*(env.pollMul||1),0,100));
 h=0;for(const k in NEED_W)h+=NEEDS.scores[k]*NEED_W[k];
 h-=NEEDS.pollution*0.12;
 const plim=(window.__env&&window.__env.pollLimit);
 if(plim&&NEEDS.pollution>plim)h-=8;
 NEEDS.happiness=Math.round(clamp(h,0,100));
 NEEDS.label=needLabel(NEEDS.happiness);
 window.__env.happiness=NEEDS.happiness;
 NEEDS.ready=true;
 const bd=$('need-badge');if(bd)bd.textContent=NEEDS.happiness+'%';
}
function needHomes(){
 const out=[];
 for(const ch of chunkArr)for(const c of ch.cells){const b=c.b;if(b&&(b.kind==='house'||b.kind==='villa'||b.kind==='apartment'))out.push(c)}
 return out;
}
function needsGrow(){
 if(!NEEDS.ready)needsScan();
 const H=NEEDS.happiness,homes=needHomes();
 if(!homes.length)return;
 const limitOn=popLimit>0,atLimit=limitOn&&pop>=popLimit;
 let delta=0;
 if(H>=55&&!atLimit){
  const want=H>=80?4:H>=68?3:2;
  const pool=homes.filter(c=>c.b.pop<needCap(c.b));
  for(let i=0;i<want&&i<pool.length;i++){
   const c=pool[(i*7+NEEDS.lastGrowth)%pool.length];
   if(!c||c.b.pop>=needCap(c.b))continue;
   c.b.pop=(c.b.pop||0)+1;NEEDS.store[needKey(c)]=c.b.pop;delta++;
  }
 }else if(H<40){
  const want=H<25?4:H<32?3:2;
  const pool=homes.filter(c=>c.b.pop>1);
  for(let i=0;i<want&&i<pool.length;i++){
   const c=pool[(i*5+NEEDS.lastGrowth)%pool.length];
   if(!c||c.b.pop<=1)continue;
   c.b.pop--;NEEDS.store[needKey(c)]=c.b.pop;delta--;
  }
 }
 NEEDS.lastGrowth++;
 if(delta){
  NEEDS.trend=delta;
  recalcPop();needSave();needsScan();
  if($('modal-needs')&&$('modal-needs').classList.contains('open'))needsRender();
  if(delta>0&&NEEDS.lastGrowth%3===0)toast('Residents are moving in — population '+pop.toLocaleString('en-US'));
  else if(delta<0&&NEEDS.lastGrowth%3===0)toast('Residents are leaving — unmet needs. Population '+pop.toLocaleString('en-US'));
 }
}
function needsApply(){
 for(const ch of chunkArr)for(const c of ch.cells){
  const b=c.b;if(!b)continue;
  if(b.kind!=='house'&&b.kind!=='villa'&&b.kind!=='apartment')continue;
  const v=NEEDS.store[needKey(c)];
  if(v!==undefined&&b.pop!==v){b.pop=v}
 }
}
/* ---------------- panel ---------------- */
function needsBar(k){
 const s=NEEDS.scores[k],have=NEEDS.have[k],need=NEEDS.need[k];
 const col=s>=70?'#15803d':s>=45?'#b45309':'#b91c1c';
 const short=need-have;
 const detail=k==='housing'
   ? Math.round(NEEDS.capacity)+' beds for '+Math.round(NEEDS.residents)+' residents'
   : k==='jobs' ? Math.round(have)+' jobs for '+Math.round(NEEDS.residents*0.45)+' workers'
   : Math.round(have)+' built · needs '+Math.ceil(need);
 const tip=(s<70&&short>0)?'<div class="nd-tip">'+NEED_TIP[k]+' · about '+Math.ceil(short)+' more</div>':'';
 return '<div class="nd-row"><div class="nd-top"><b>'+NEED_LABEL[k]+'</b><span style="color:'+col+'">'+s+'%</span></div>'+
  '<div class="nd-bar"><i style="width:'+clamp(s,2,100)+'%;background:'+col+'"></i></div>'+
  '<div class="nd-sub">'+detail+'</div>'+tip+'</div>';
}
function needsRender(){
 const pane=$('need-pane');if(!pane)return;
 if(!NEEDS.ready)needsScan();
 const h=NEEDS.happiness,col=h>=70?'#15803d':h>=45?'#b45309':'#b91c1c';
 const trend=NEEDS.trend>0?'<span style="color:#15803d">+'+NEEDS.trend+' moving in</span>':NEEDS.trend<0?'<span style="color:#b91c1c">'+NEEDS.trend+' leaving</span>':'<span style="color:#6B7280">stable</span>';
 const lim=popLimit>0&&pop>=popLimit?'<div class="nd-warn">Population limit reached ('+popLimit+') — raise it in the menu to let the city grow.</div>':'';
 pane.innerHTML=
  '<div class="nd-head"><div class="nd-big" style="color:'+col+'">'+h+'%</div>'+
   '<div><div class="nd-state">'+NEEDS.label+'</div><div class="nd-sub">Happiness of '+NEEDS.residents.toLocaleString('en-US')+' residents · '+trend+'</div></div></div>'+
  '<div class="nd-grid">'+
   '<div class="nd-kpi"><b>'+pop.toLocaleString('en-US')+'</b><span>Population</span></div>'+
   '<div class="nd-kpi"><b>'+NEEDS.capacity.toLocaleString('en-US')+'</b><span>Housing beds</span></div>'+
   '<div class="nd-kpi"><b>'+NEEDS.homes+'</b><span>Homes</span></div>'+
   '<div class="nd-kpi"><b>'+NEEDS.jobs.toLocaleString('en-US')+'</b><span>Jobs</span></div>'+
  '</div>'+lim+
  '<div class="nd-list">'+['housing','jobs','education','health','fun'].map(needsBar).join('')+
   '<div class="nd-row"><div class="nd-top"><b>Pollution</b><span style="color:'+(NEEDS.pollution>=60?'#b91c1c':NEEDS.pollution>=35?'#b45309':'#15803d')+'">'+(NEEDS.pollution||0)+'%</span></div>'+
   '<div class="nd-bar"><i style="width:'+clamp(NEEDS.pollution||2,2,100)+'%;background:'+(NEEDS.pollution>=60?'#b91c1c':NEEDS.pollution>=35?'#b45309':'#15803d')+'"></i></div>'+
   '<div class="nd-sub">Factories, traffic and power plants add it; parks and trees clear it</div>'+
   ((NEEDS.pollution||0)>=35?'<div class="nd-tip">Plant parks and trees, or move factories away from homes</div>':'')+'</div>'+
   '<div class="nd-row"><div class="nd-top"><b>Weather</b><span style="color:#047857">'+(window.__env?window.__env.season:'Summer')+'</span></div>'+
   '<div class="nd-sub">Summer all year · clear skies, no rainy days</div></div>'+
  '</div>'+
  '<div class="nd-note">Every 25 seconds the city checks these five needs. Above 55% happiness new residents move into homes with free beds; below 40% they start leaving. Homes hold up to twice their base residents, so a full house is a sign to build more.</div>';
}
/* ---------------- UI shell ---------------- */
(function needBuildUi(){
 const modal=document.createElement('div');
 modal.className='modal-backdrop';modal.id='modal-needs';
 modal.innerHTML='<div class="modal-box"><div class="modal-head"><h3>Resident Needs</h3><button class="ui-btn" onclick="closeModal(\'modal-needs\')">Close</button></div>'+
  '<div class="modal-body"><div id="need-pane"></div></div></div>';
 document.body.appendChild(modal);
 const menuEl=$('three-dots-menu');
 if(menuEl){
  const btn=document.createElement('button');
  btn.className='dd-item';btn.id='menu-needs';btn.type='button';
  btn.innerHTML='<span class="dd-item-left"><svg viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M6 20v-6l4 2v-4l4 2v-4l4 2V6"/><circle cx="6" cy="9" r="2"/></svg><span>Resident Needs</span></span><span class="dd-tag" id="need-badge">—</span>';
  const anchor=$('menu-biz')||$('menu-office');
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(btn,anchor.nextSibling);else menuEl.appendChild(btn);
  btn.onclick=function(){closeMenu();needsScan();needsRender();openModal('modal-needs')};
 }
})();
/* ---------------- boot ---------------- */
needLoad();
setInterval(()=>{try{
 needsScan();
 needsApply();
}catch(e){}},2000);
setInterval(()=>{try{
 needsGrow();
}catch(e){}},25000);
setTimeout(()=>{try{needsScan();needsApply();}catch(e){}},4000);
}catch(e){try{console.warn('Needs module:',e)}catch(_){}}

/* =====================================================================
   BUILDING UPGRADE + WEATHER & SEASONS + POLLUTION  —  added module
   (Priority 1 item 2, Priority 2 items 5 and 7)
   ===================================================================== */
try{
/* ---------------- building upgrade ---------------- */
const UPG={
 house:{cost:1200},villa:{cost:2200},apartment:{cost:6500},
 office:{cost:5200},factory:{cost:9000},mall:{cost:8000},
 school:{cost:4200},hospital:{cost:7000},park:{cost:600},plaza:{cost:700},
 cinema:{cost:5500},library:{cost:3200},museum:{cost:6000},
 bank:{cost:4000},post:{cost:2500},stadium:{cost:12000},temple:{cost:2600},
 mosque:{cost:3200},church:{cost:3200},playground:{cost:900},
 party:{cost:6000},business:{cost:5000},tower:{cost:8000},dome:{cost:7000},stadium:{cost:14000}
};
const UP={store:{},max:5};
function upKey(c){return c.gx+','+c.gz}
function upLvl(b){return b.lvl||1}
function upSave(){try{localStorage.setItem('owncity_upg_v1',JSON.stringify(UP.store))}catch(e){}}
function upLoad(){try{const r=localStorage.getItem('owncity_upg_v1');if(r){const d=JSON.parse(r);if(d&&typeof d==='object')UP.store=d}}catch(e){}}
function upCost(b){const base=(UPG[b.kind]||{cost:3000}).cost;return Math.round(base*Math.pow(1.8,upLvl(b)-1))}
function upCapMul(b){return 1+0.42*(upLvl(b)-1)}
function upScale(b){return 1+0.12*(upLvl(b)-1)}
function upPop(b){const base=POP[b.kind]||0;return base?Math.max(1,Math.round(base*upCapMul(b))):0}
function upApply(){
 for(const ch of chunkArr)for(const c of ch.cells){
  const b=c.b;if(!b)continue;
  const v=UP.store[upKey(c)];
  if(v&&(b.lvl||1)!==v){
   b.lvl=v;
   if(POP[b.kind])b.pop=Math.max(b.pop||0,upPop(b));
   markDirty(c.gx,c.gz);
  }
 }
}
function upDo(c){
 const b=c.b;if(!b)return;
 if(!UPG[b.kind]){toast('This building cannot be upgraded');return}
 const lvl=upLvl(b);
 const maxL=Math.min(UP.max,(window.__env&&window.__env.heightMax)||UP.max);
 if(lvl>=maxL){toast('Already at the highest level ('+maxL+')');return}
 const cost=upCost(b);
 if(!spend(cost))return;
 b.lvl=lvl+1;UP.store[upKey(c)]=b.lvl;
 if(POP[b.kind])b.pop=upPop(b);
 markDirty(c.gx,c.gz);touch(c);recalcPop();upSave();
 try{if(typeof beginBuild==='function')beginBuild(c,b.kind)}catch(e){}
 toast((LABEL[b.kind]||b.kind)+' upgraded to level '+b.lvl+(POP[b.kind]?' · holds '+b.pop+' residents':''));
 if($('modal-upg')&&$('modal-upg').classList.contains('open'))upRender(c);
}
let upCell=null;
function upRender(c){
 const b=c&&c.b;if(!b)return;
 upCell=c;
 const lvl=upLvl(b),maxed=lvl>=UP.max,cost=upCost(b);
 const cap=POP[b.kind]?('<div class="nd-kpi"><b>'+b.pop+'</b><span>Residents</span></div>'):'';
 $('upg-pane').innerHTML=
  '<div class="nd-head"><div class="nd-big" style="color:#047857">'+lvl+'<span style="font-size:14px;color:#6B7280"> / 3</span></div>'+
  '<div><div class="nd-state">'+(LABEL[b.kind]||b.kind)+'</div><div class="nd-sub">Level '+lvl+' of 3 · '+Math.round(upCapMul(b)*100)+'% of base capacity</div></div></div>'+
  '<div class="nd-grid">'+cap+
   '<div class="nd-kpi"><b>'+Math.round(upScale(b)*100)+'%</b><span>Size</span></div>'+
   '<div class="nd-kpi"><b>'+(maxed?'—':('$'+cost.toLocaleString('en-US')))+'</b><span>Upgrade cost</span></div>'+
  '</div>'+
  (maxed?'<div class="nd-note">This building is fully upgraded. It is 40% larger and holds 2.2× its original residents.</div>'
        :'<button class="ui-btn primary" style="width:100%" onclick="__upDo()">Upgrade to level '+(lvl+1)+' · $'+cost.toLocaleString('en-US')+'</button>'+
         '<div class="nd-note">Upgrading makes the building bigger on the map and raises what it provides — more residents in homes, more jobs in offices and factories, more places in schools, hospitals and parks.</div>');
}
window.__upDo=function(){if(upCell)upDo(upCell);upRender(upCell)};
(function upBuildUi(){
 const modal=document.createElement('div');
 modal.className='modal-backdrop';modal.id='modal-upg';
 modal.innerHTML='<div class="modal-box"><div class="modal-head"><h3>Building</h3><button class="ui-btn" onclick="closeModal(\'modal-upg\')">Close</button></div>'+
  '<div class="modal-body"><div id="upg-pane"></div></div></div>';
 document.body.appendChild(modal);
})();
/* tap any upgradeable building to open its card */
let upDown=null;
document.addEventListener('pointerdown',e=>{if(e.target===cv)upDown={x:e.clientX,y:e.clientY,t:performance.now()};else upDown=null},true);
document.addEventListener('pointerup',e=>{
 const d=upDown;upDown=null;
 if(!d||e.target!==cv)return;
 if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>10||performance.now()-d.t>450)return;
 if(cur!=='inspect'||walk.on||drive.v)return;
 const q=pickCell(e.clientX,e.clientY);if(!q)return;
 const c=loadedCell(q.gx,q.gz);
 if(!c||!c.b||c.b.biz||!UPG[c.b.kind])return;
 upRender(c);openModal('modal-upg');
},true);
/* ---------------- weather & seasons ---------------- */
const SEASONS=['Summer','Monsoon','Autumn','Winter'];
const WX={season:'Summer',kind:'clear',t:0,seasonT:0,pts:null,mat:null,vel:null,N:900,on:false,fogFar:320};
const RAINTEX=(()=>{const c=document.createElement('canvas');c.width=8;c.height=64;const g=c.getContext('2d');
 const gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.45,'rgba(255,255,255,.95)');gr.addColorStop(1,'rgba(255,255,255,0)');
 g.fillStyle=gr;g.fillRect(2.6,0,2.8,64);const t=new THREE.CanvasTexture(c);t.needsUpdate=true;return t})();
const SNOWGROUND=new THREE.Mesh(new THREE.PlaneGeometry(620,620).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.78,depthWrite:false}));
SNOWGROUND.position.y=.055;SNOWGROUND.renderOrder=2;SNOWGROUND.visible=false;scene.add(SNOWGROUND);
const SNOWTEX=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
 const gr=g.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.38,'rgba(255,255,255,.92)');
 gr.addColorStop(.72,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');
 g.fillStyle=gr;g.fillRect(0,0,64,64);
 const t=new THREE.CanvasTexture(c);t.needsUpdate=true;return t})();
WX.layers=null;
function wxLayer(n,size,op,color,map,speed){
 const pos=new Float32Array(n*3),vel=new Float32Array(n),sw=new Float32Array(n),ph=new Float32Array(n);
 for(let i=0;i<n;i++){
  pos[i*3]=(Math.random()-.5)*80;pos[i*3+1]=Math.random()*44;pos[i*3+2]=(Math.random()-.5)*80;
  vel[i]=speed*(.7+Math.random()*.6);sw[i]=map?1.4+Math.random()*2.2:.3;ph[i]=Math.random()*6.283;
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const m=new THREE.PointsMaterial({color:color,size:size,map:map||null,transparent:true,opacity:op,depthWrite:false,sizeAttenuation:true});
 if(map)m.alphaTest=0.02;
 const p=new THREE.Points(g,m);p.frustumCulled=false;scene.add(p);
 return {pts:p,vel:vel,sw:sw,ph:ph,n:n};
}
function wxClear(){if(WX.layers){for(const l of WX.layers){scene.remove(l.pts);l.pts.geometry.dispose()}WX.layers=null}if(WX.rain){scene.remove(WX.rain.pts);WX.rain.pts.geometry.dispose();WX.rain=null}WX.on=false}
function wxMakeRain(){
 const N=1100,pos=new Float32Array(N*6),vel=new Float32Array(N);
 for(let i=0;i<N;i++){
  const x=(Math.random()-.5)*80,y=Math.random()*46,z=(Math.random()-.5)*80,len=1.1+Math.random()*1.7;
  pos[i*6]=x;pos[i*6+1]=y;pos[i*6+2]=z;
  pos[i*6+3]=x;pos[i*6+4]=y-len;pos[i*6+5]=z;
  vel[i]=26+Math.random()*18;
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
 const m=new THREE.LineBasicMaterial({color:0xcfe4f4,transparent:true,opacity:.6,depthWrite:false});
 const p=new THREE.LineSegments(g,m);p.frustumCulled=false;scene.add(p);
 WX.rain={pts:p,vel:vel,n:N};
}
function wxMake(kind){
 wxClear();
 if(kind==='snow'){
  WX.layers=[wxLayer(1100,1.0,.95,0xffffff,SNOWTEX,2.2),wxLayer(480,2.3,.9,0xffffff,SNOWTEX,1.5)];
 }else{
  wxMakeRain();
 }
 WX.on=true;
}
function wxSet(kind){
 if(WX.kind===kind)return;
 WX.kind=kind;window.__env.weather=kind;
 if(kind==='rain'||kind==='storm'||kind==='snow')wxMake(kind==='snow'?'snow':'rain');else wxClear();
 SNOWGROUND.visible=(kind==='snow');
 scene.fog.far=(kind==='clear')?320:(kind==='cloudy')?260:(kind==='rain')?200:(kind==='storm')?150:190;
 if(kind==='snow'){scene.fog.near=60}else if(scene.fog.near!==100){scene.fog.near=100}
 const msg={clear:'Skies are clear',cloudy:'Clouds are gathering',rain:'Rain has started',storm:'Storm warning — heavy rain',snow:'Snow is falling'}[kind];
 toast(msg+' · '+WX.season);
}
function wxPick(){
 // Summer only: clear sky most of the day, a little cloud now and then.
 // No rain, no snow, no season cycling.
 return Math.random()<.78?'clear':'cloudy';
}
function wxStep(dt){
 if(SEASON.mode==='AUTO'){
  WX.seasonT+=dt;
  if(WX.seasonT>=180){WX.seasonT=0;setSeason(SEASONS[(SEASONS.indexOf(WX.season)+1)%4],true,true)}
 }
 WX.t-=dt;
 if(WX.t<=0){WX.t=45+Math.random()*45;wxSet(wxPick())}
 if(WX.rain){
  const g2=WX.rain.pts.geometry,a2=g2.attributes.position.array,v2=WX.rain.vel;
  const st2=WX.kind==='storm'?2.1:1;
  for(let i=0;i<WX.rain.n;i++){
   const d2=v2[i]*dt*st2;
   a2[i*6+1]-=d2;a2[i*6+4]-=d2;
   if(a2[i*6+1]<-2){
    const y2=46+Math.random()*6,x2=(Math.random()-0.5)*80,z2=(Math.random()-0.5)*80,ln=1.1+Math.random()*1.7;
    a2[i*6]=x2;a2[i*6+1]=y2;a2[i*6+2]=z2;a2[i*6+3]=x2;a2[i*6+4]=y2-ln;a2[i*6+5]=z2;
   }
  }
  g2.attributes.position.needsUpdate=true;
  WX.rain.pts.position.set(cam.position.x,0,cam.position.z);
 }
 if(!WX.layers)return;
 const now=performance.now()*.001;
 for(const L of WX.layers){
  const p=L.pts.geometry.attributes.position.array,isSnow=WX.kind==='snow';
  const st=WX.kind==='storm'?1.9:1;
  for(let i=0;i<L.n;i++){
   p[i*3+1]-=L.vel[i]*dt*st;
   if(isSnow){p[i*3]+=Math.sin(now*1.1+L.ph[i])*dt*L.sw[i];p[i*3+2]+=Math.cos(now*.9+L.ph[i])*dt*L.sw[i]*.6}
   if(p[i*3+1]<-2){
    p[i*3+1]=40+Math.random()*6;
    p[i*3]=cam.position.x+(Math.random()-.5)*80;
    p[i*3+2]=cam.position.z+(Math.random()-.5)*80;
   }
  }
  L.pts.geometry.attributes.position.needsUpdate=true;
  L.pts.position.set(cam.position.x,0,cam.position.z);
 }
 SNOWGROUND.visible=(WX.kind==='snow');
 if(SNOWGROUND.visible)SNOWGROUND.position.set(cam.position.x,.055,cam.position.z);
 {
 }
}
const SEASON={mode:'MANUAL'};
function seasonTag(){const b=$('season-badge');if(b)b.textContent=SEASON.mode==='AUTO'?(WX.season+' · AUTO'):WX.season.toUpperCase()}
function setSeason(s,auto,quiet){
 s='Summer';auto=false;   // the city lives in one long summer
 WX.season=s;window.__env.season=s;SEASON.mode='MANUAL';WX.seasonT=0;WX.t=0;
 seasonTag();
 if(!quiet)toast((auto?'Season follows the year — now ':'Season set to ')+s);
 wxSet(wxPick());
}
// season menu removed: the city stays in summer all year
window.__season=()=>setSeason('Summer',false,true);
window.__wx={set:wxSet,step:wxStep,state:()=>({season:WX.season,kind:WX.kind,mode:SEASON.mode}),pol:()=>polScan()};

setInterval(()=>{try{upApply();polScan()}catch(e){}},1800);
(function wxLoop(){
 let last=performance.now();
 function tick(now){const dt=Math.min(.1,(now-last)/1000);last=now;try{wxStep(dt)}catch(e){}requestAnimationFrame(tick)}
 requestAnimationFrame(tick);
})();
upLoad();
}catch(e){try{console.warn('Upgrade/weather module:',e)}catch(_){}}

/* =====================================================================
   CITY DASHBOARD — traffic, disasters, research, tourism, missions,
   citizen satisfaction. All local, no network, guarded against errors.
   ===================================================================== */
try{
window.__env=window.__env||{pollution:0,weather:'clear',season:'Summer'};
const DASH={
 tab:'traffic',
 traffic:{cong:0,jam:'Clear',roads:0,veh:0,posts:0,buses:0},
 tourism:{attractions:0,hotels:0,income:0,total:0},
 research:{points:0,unlocked:{}},
 disaster:{last:0,count:0,floods:0,quakes:0,fires:0},
 missions:{day:'',list:[],done:{}},
 approval:{value:70,complaints:[],votes:0,wins:0},
 timer:0
};
function dSave(){try{localStorage.setItem('owncity_dash_v1',JSON.stringify({
 traffic:DASH.traffic,tourism:DASH.tourism,research:DASH.research,
 disaster:DASH.disaster,missions:DASH.missions,approval:{votes:DASH.approval.votes,wins:DASH.approval.wins}
}))}catch(e){}}
function dLoad(){try{
 const r=localStorage.getItem('owncity_dash_v1');if(!r)return;
 const d=JSON.parse(r);if(!d||typeof d!=='object')return;
 if(d.traffic)Object.assign(DASH.traffic,d.traffic);
 if(d.tourism)Object.assign(DASH.tourism,d.tourism);
 if(d.research&&d.research.unlocked)DASH.research.unlocked=d.research.unlocked;
 if(d.disaster)Object.assign(DASH.disaster,d.disaster);
 if(d.missions&&d.missions.day)DASH.missions=d.missions;
 if(d.approval){DASH.approval.votes=d.approval.votes||0;DASH.approval.wins=d.approval.wins||0}
}catch(e){}}
/* ---------- shared scan ---------- */
function dScan(){
 let roads=0,homes=0,parks=0,fac=0,attractions=0,schools=0,libraries=0,malls=0,water=0;
 for(const ch of chunkArr)for(const c of ch.cells){
  if(isRoadT(c.t))roads++;
  if(isWaterT(c.t))water++;
  const b=c.b;if(!b)continue;const k=b.kind;
  if(k==='house'||k==='villa'||k==='apartment')homes++;
  else if(k==='park'||k==='plaza'||k==='playground')parks++;
  else if(k==='factory'||k==='silo')fac++;
  else if(k==='school')schools++;
  else if(k==='library'||k==='museum')libraries++;
  else if(k==='mall')malls++;
  if(k==='museum'||k==='stadium'||k==='park'||k==='plaza'||k==='cinema'||k==='temple'||k==='mosque'||k==='church'||k==='mall')attractions++;
 }
 const veh=(typeof vehicles!=='undefined'?vehicles.length:0);
 const posts=(typeof trafficPosts!=='undefined'?trafficPosts:0);
 DASH.traffic.roads=roads;DASH.traffic.veh=veh;DASH.traffic.posts=posts;
 let cong=roads>0?clamp(veh/Math.max(6,roads*0.22),0,1):0;
 cong*=((window.__env&&window.__env.speedMul)||1);
 if(DASH.research.unlocked.roads)cong*=0.75;
 if(posts>0)cong*=Math.max(0.55,1-posts*0.06);
 DASH.traffic.cong=Math.round(cong*100);
 DASH.traffic.jam=cong<.25?'Free flowing':cong<.5?'Busy':cong<.75?'Congested':'Jammed';
 DASH.tourism.attractions=attractions;
 DASH.tourism.hotels=malls;
 DASH.research.schools=schools+libraries;
 DASH.homes=homes;DASH.parks=parks;DASH.fac=fac;DASH.water=water;
 /* approval */
 const h=(window.__env&&window.__env.happiness)?window.__env.happiness:60;
 let app=h-DASH.traffic.cong*0.12;
 DASH.approval.value=Math.round(clamp(app,0,100));
 const comp=[];
 const N=window.__env||{};
 if((N.pollution||0)>40)comp.push('Air is dirty near the factories — build parks and plant trees');
 if(DASH.traffic.cong>55)comp.push('Roads are jammed — add traffic posts or a metro');
 if(DASH.parks<2)comp.push('There is nowhere green to sit — we need a park');
 if(homes<6)comp.push('Homes are hard to find — build more houses');
 if(comp.length===0)comp.push('No complaints today — the city is running smoothly');
 DASH.approval.complaints=comp.slice(0,3);
}
/* ---------- tourism + research income ---------- */
function dCycle(){
 try{
  dScan();
  const seasonMul=({Summer:1.15,Monsoon:0.75,Autumn:1,Winter:0.9})[window.__env.season||'Summer']||1;
  const clean=1-Math.min(0.5,(window.__env.pollution||0)/200);
  let inc=Math.round(DASH.tourism.attractions*95*seasonMul*clean*(DASH.research.unlocked.tourism?1.5:1));
  if(inc>0){cash+=inc;DASH.tourism.income=inc;DASH.tourism.total+=inc;updateHud()}
  const pts=(DASH.research.schools||0)*1+Math.floor(pop/400);
  DASH.research.points+=pts;
  dMissions();
  dSave();
  if($('modal-dash')&&$('modal-dash').classList.contains('open'))dRender();
 }catch(e){}
}
/* ---------- disasters ---------- */
function dDisaster(){
 try{
  const roll=Math.random();
  const guard=DASH.research.unlocked.safety?0.6:1;
  if(roll>0.30*guard)return;
  const kind=Math.random();
  if(kind<0.5&&typeof spawnIncident==='function'){spawnIncident('fire');DASH.disaster.fires++;DASH.disaster.count++}
  else if(kind<0.8){
   let best=null;
   for(const ch of chunkArr)for(const c of ch.cells){
    const b=c.b;if(!b||!POP[b.kind])continue;
    if(isWaterT(tPeek(c.gx+1,c.gz))||isWaterT(tPeek(c.gx-1,c.gz))||isWaterT(tPeek(c.gx,c.gz+1))||isWaterT(tPeek(c.gx,c.gz-1))){best=c;break}
   }
   if(best&&best.b.pop>1){
    best.b.pop=Math.max(1,Math.round(best.b.pop*0.7));
    markDirty(best.gx,best.gz);recalcPop();
    DASH.disaster.floods++;DASH.disaster.count++;
    toast('Flood by the river — residents moved out of one building');
   }
  }else{
   const hits=[];
   for(const ch of chunkArr)for(const c of ch.cells){if(c.b&&POP[c.b.kind]&&c.b.pop>1)hits.push(c)}
   if(hits.length){
    for(let i=0;i<Math.min(2,hits.length);i++){
     const c=hits[Math.floor(Math.random()*hits.length)];
     c.b.pop=Math.max(1,Math.round(c.b.pop*0.6));markDirty(c.gx,c.gz);
    }
    recalcPop();cash=Math.max(0,cash-800);updateHud();
    DASH.disaster.quakes++;DASH.disaster.count++;
    toast('Tremor shook the city — repairs cost $800');
   }
  }
  dSave();
 }catch(e){}
}
/* ---------- research ---------- */
const TECHS={
 roads:{n:'Better Roads',cost:40,d:'Traffic congestion falls by 25%'},
 green:{n:'Green Energy',cost:60,d:'Factories pollute 30% less'},
 health:{n:'Public Health',cost:50,d:'Healthcare need +20%'},
 edu:{n:'Smart Schools',cost:50,d:'Education need +20%'},
 tourism:{n:'Tourism Marketing',cost:70,d:'Tourism income +50%'},
 safety:{n:'Disaster Drill',cost:45,d:'Disasters strike 40% less often'}
};
window.__tech=function(k){
 const t=TECHS[k];if(!t)return;
 if(DASH.research.unlocked[k]){toast('Already researched');return}
 if(DASH.research.points<t.cost){toast('Need '+(t.cost-DASH.research.points)+' more research points');return}
 DASH.research.points-=t.cost;DASH.research.unlocked[k]=1;
 if(k==='green')window.__env.pollMul=0.7;
 if(k==='health')window.__env.healthMul=1.2;
 if(k==='edu')window.__env.eduMul=1.2;
 dSave();toast(t.n+' researched');
 if($('modal-dash')&&$('modal-dash').classList.contains('open'))dRender();
};
/* ---------- missions ---------- */
function dToday(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function dMakeMissions(){
 const day=dToday();
 if(DASH.missions.day===day&&DASH.missions.list.length)return;
 const basePop=pop,baseHomes=DASH.homes||0,baseParks=DASH.parks||0;
 DASH.missions={day,list:[
  {id:'pop',n:'Grow the city',d:'Reach '+(basePop+60).toLocaleString('en-US')+' residents',t:basePop+60,get:()=>pop},
  {id:'homes',n:'Home for everyone',d:'Build 3 new homes',t:3,get:()=>Math.max(0,(DASH.homes||0)-baseHomes)},
  {id:'parks',n:'A little green',d:'Add 2 parks or plazas',t:2,get:()=>Math.max(0,(DASH.parks||0)-baseParks)},
  {id:'clean',n:'Clear the air',d:'Keep pollution under 30%',t:1,get:()=>(window.__env.pollution||0)<30?1:0}
 ],done:{}};
 dSave();
}
function dMissions(){
 try{
  dMakeMissions();
  for(const m of DASH.missions.list){
   if(DASH.missions.done[m.id])continue;
   if(m.get()>=m.t){
    DASH.missions.done[m.id]=1;
    const reward=m.id==='pop'?4000:m.id==='clean'?2500:1800;
    cash+=reward;updateHud();
    toast('Mission complete: '+m.n+' — +$'+reward.toLocaleString('en-US'));
   }
  }
 }catch(e){}
}
/* ---------- panel ---------- */
function bar(pct,col){return '<div class="nd-bar"><i style="width:'+clamp(pct,2,100)+'%;background:'+col+'"></i></div>'}
function dRender(){
 const pane=$('dash-pane');if(!pane)return;
 const tabs=$('dash-tabs');
 if(tabs)tabs.innerHTML=[['traffic','Traffic'],['disaster','Disasters'],['research','Research'],['tourism','Tourism'],['missions','Missions'],['people','Citizens']]
  .map(t=>'<button class="bz-tab '+(DASH.tab===t[0]?'on':'')+'" onclick="__dashTab(\''+t[0]+'\')">'+t[1]+'</button>').join('');
 dScan();
 if(DASH.tab==='traffic'){
  const c=DASH.traffic.cong,col=c<25?'#15803d':c<50?'#b45309':'#b91c1c';
  pane.innerHTML='<div class="nd-head"><div class="nd-big" style="color:'+col+'">'+c+'%</div><div><div class="nd-state">'+DASH.traffic.jam+'</div><div class="nd-sub">'+DASH.traffic.veh+' vehicles on '+DASH.traffic.roads+' road tiles · '+DASH.traffic.posts+' traffic posts</div></div></div>'+
   bar(c,col)+
   '<div class="nd-note">Congestion rises with more vehicles on fewer roads. It slows nothing visually but it does lower resident happiness. Traffic posts, a metro line and fewer single-car trips keep it moving.</div>'+
   '<div class="nd-list"><div class="nd-row"><div class="nd-top"><b>Vehicles</b><span>'+DASH.traffic.veh+'</span></div><div class="nd-sub">Buses and metro reduce the load per trip</div></div>'+
   '<div class="nd-row"><div class="nd-top"><b>Traffic posts</b><span>'+DASH.traffic.posts+'</span></div><div class="nd-sub">Each manned post cuts congestion a little</div></div></div>';
 }else if(DASH.tab==='disaster'){
  pane.innerHTML='<div class="nd-grid"><div class="nd-kpi"><b>'+DASH.disaster.count+'</b><span>Total events</span></div><div class="nd-kpi"><b>'+DASH.disaster.fires+'</b><span>Fires</span></div><div class="nd-kpi"><b>'+DASH.disaster.floods+'</b><span>Floods</span></div><div class="nd-kpi"><b>'+DASH.disaster.quakes+'</b><span>Tremors</span></div></div>'+
   '<div class="nd-note">Fires use your fire trucks, floods hit homes beside the river in the monsoon, and tremors damage a couple of buildings. A fire station, hospital and the Disaster Drill research all soften the damage.</div>';
 }else if(DASH.tab==='research'){
  pane.innerHTML='<div class="nd-head"><div class="nd-big" style="color:#4338ca">'+DASH.research.points+'</div><div><div class="nd-state">Research points</div><div class="nd-sub">Schools and libraries earn points every cycle</div></div></div>'+
   '<div class="nd-list">'+Object.keys(TECHS).map(k=>{
    const t=TECHS[k],own=!!DASH.research.unlocked[k];
    return '<div class="nd-row"><div class="nd-top"><b>'+t.n+'</b><span style="color:'+(own?'#15803d':'#57606a')+'">'+(own?'Researched':t.cost+' pts')+'</span></div>'+
     '<div class="nd-sub">'+t.d+'</div>'+
     (own?'':'<button class="ui-btn primary" style="margin-top:6px" onclick="__tech(\''+k+'\')">Research · '+t.cost+' pts</button>')+'</div>';
   }).join('')+'</div>';
 }else if(DASH.tab==='tourism'){
  pane.innerHTML='<div class="nd-grid"><div class="nd-kpi"><b>'+DASH.tourism.attractions+'</b><span>Attractions</span></div><div class="nd-kpi"><b>$'+DASH.tourism.income.toLocaleString('en-US')+'</b><span>Per cycle</span></div><div class="nd-kpi"><b>$'+DASH.tourism.total.toLocaleString('en-US')+'</b><span>Total earned</span></div><div class="nd-kpi"><b>'+(window.__env.season||'Summer')+'</b><span>Season</span></div></div>'+
   '<div class="nd-note">Museums, stadiums, cinemas, temples, malls and parks pull visitors. Clean air and a good season raise the takings; monsoon lowers them.</div>';
 }else if(DASH.tab==='missions'){
  dMakeMissions();
  pane.innerHTML='<div class="nd-note">Four missions each day. Finish one and the reward is paid straight into the city treasury.</div><div class="nd-list">'+
   DASH.missions.list.map(m=>{
    const cur=Math.min(m.t,m.get()),pct=Math.round(cur/m.t*100),done=!!DASH.missions.done[m.id];
    return '<div class="nd-row"><div class="nd-top"><b>'+m.n+'</b><span style="color:'+(done?'#15803d':'#57606a')+'">'+(done?'Done':cur+' / '+m.t)+'</span></div>'+
     '<div class="nd-sub">'+m.d+'</div>'+bar(done?100:pct,done?'#15803d':'#0f766e')+'</div>';
   }).join('')+'</div>';
 }else{
  const a=DASH.approval.value,col=a>=60?'#15803d':a>=40?'#b45309':'#b91c1c';
  pane.innerHTML='<div class="nd-head"><div class="nd-big" style="color:'+col+'">'+a+'%</div><div><div class="nd-state">Mayor approval</div><div class="nd-sub">'+DASH.approval.wins+' elections won · '+DASH.approval.votes+' held</div></div></div>'+
   bar(a,col)+
   '<div class="nd-label" style="font-size:10px;letter-spacing:.6px;color:#94a3b8;font-weight:800;text-transform:uppercase">What residents are saying</div>'+
   '<div class="nd-list">'+DASH.approval.complaints.map(c=>'<div class="nd-row"><div class="nd-sub">“'+c+'”</div></div>').join('')+'</div>'+
   '<div class="nd-note">Approval follows happiness and traffic. Every five minutes the ward holds a vote: above 55% you win and the treasury gets a grant, below 35% you lose and pay for it.</div>';
 }
}
window.__dashTab=function(k){DASH.tab=k;dRender()};
(function dashUi(){
 const modal=document.createElement('div');
 modal.className='modal-backdrop';modal.id='modal-dash';
 modal.innerHTML='<div class="modal-box"><div class="modal-head"><h3>City Dashboard</h3><button class="ui-btn" onclick="closeModal(\'modal-dash\')">Close</button></div>'+
  '<div class="modal-body"><div class="bz-tabs" id="dash-tabs"></div><div id="dash-pane"></div></div></div>';
 document.body.appendChild(modal);
 const menuEl=$('three-dots-menu');
 if(menuEl){
  const btn=document.createElement('button');
  btn.className='dd-item';btn.id='menu-dash';btn.type='button';
  btn.innerHTML='<span class="dd-item-left"><svg viewBox="0 0 24 24" fill="none" stroke="#4338ca" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg><span>City Dashboard</span></span><span class="dd-tag" id="dash-badge">—</span>';
  const anchor=$('menu-needs')||$('menu-biz')||$('menu-office');
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(btn,anchor.nextSibling);else menuEl.appendChild(btn);
  btn.onclick=function(){closeMenu();dScan();dRender();openModal('modal-dash')};
 }
})();
/* ---------- loops ---------- */
dLoad();
setInterval(()=>{try{dScan();const bd=$('dash-badge');if(bd)bd.textContent=DASH.approval.value+'%'}catch(e){}},2000);
setInterval(()=>{try{dCycle()}catch(e){}},20000);
setInterval(()=>{try{dDisaster()}catch(e){}},75000);
setInterval(()=>{try{
 DASH.approval.votes++;
 const a=DASH.approval.value;
 if(a>=55){DASH.approval.wins++;const g=1500;cash+=g;updateHud();toast('Election won — the ward sends a $'+g+' grant')}
 else if(a<35){cash=Math.max(0,cash-900);updateHud();toast('Election lost — the city pays $900 in damages')}
 dSave();
}catch(e){}},300000);
}catch(e){try{console.warn('Dashboard module:',e)}catch(_){}}

/* =====================================================================
   WIDE ROADS + FOOTPATHS  (persistence)  and  CITY CODE (offline share)
   ===================================================================== */
try{
const RK='owncity_roads_v1';
function rSave(){
 try{const a=[];RW.forEach((v,k)=>a.push(k));localStorage.setItem(RK,JSON.stringify(a))}catch(e){}
}
function rLoad(){
 try{
  const raw=localStorage.getItem(RK);if(!raw)return;
  const a=JSON.parse(raw);
  if(Array.isArray(a))for(const k of a)RW.set(k,1);
 }catch(e){}
}
function rApply(){
 let changed=false;
 for(const ch of chunkArr)for(const c of ch.cells){
  if(c.t!==1)continue;
  const k=ekey(c.gx,c.gz);
  if(RW.has(k)&&!c.rw){c.rw=1;markDirty(c.gx,c.gz);changed=true}
 }
 if(changed)instDirty=true;
}
window.__roadWide=function(gx,gz){RW.set(ekey(gx,gz),1);rSave();const c=loadedCell(gx,gz);if(c){c.t=1;c.rw=1;markDirty(gx,gz);instDirty=true}};
/* ---------------- city code ---------------- */
const CODE_KEYS=['cityrt4_edits','cityrt4_meta','cityrt4_rules','owncity_biz_v1','owncity_needs_v1','owncity_upg_v1','owncity_dash_v1','owncity_roads_v1'];
function codeExport(){
 const pack={v:1,t:Date.now(),d:{}};
 for(const k of CODE_KEYS){const v=localStorage.getItem(k);if(v)pack.d[k]=v}
 let s='';
 try{s=btoa(unescape(encodeURIComponent(JSON.stringify(pack))))}catch(e){s=''}
 const ta=$('code-text');if(ta)ta.value=s;
 const info=$('code-info');
 if(info)info.textContent=s?('Code ready · '+s.length.toLocaleString('en-US')+' characters. Copy it and send it to your friend.'):'Could not build a code from this save.';
 return s;
}
function codeImport(){
 const ta=$('code-text');const raw=(ta&&ta.value||'').trim();
 if(!raw){toast('Paste a city code first');return}
 let pack=null;
 try{pack=JSON.parse(decodeURIComponent(escape(atob(raw))))}catch(e){}
 if(!pack||!pack.d||typeof pack.d!=='object'){toast('That does not look like a city code');return}
 let n=0;
 for(const k of Object.keys(pack.d)){
  if(CODE_KEYS.indexOf(k)<0)continue;
  const v=pack.d[k];if(typeof v!=='string')continue;
  if(v.length>4000000)continue;
  try{localStorage.setItem(k,v);n++}catch(e){}
 }
 if(!n){toast('Nothing usable in that code');return}
 toast('City loaded — reloading');
 setTimeout(()=>{try{location.reload()}catch(e){}},700);
}
window.__codeExport=codeExport;
window.__codeImport=codeImport;
window.__codeCopy=function(){
 const s=codeExport();
 if(!s)return;
 try{
  navigator.clipboard.writeText(s).then(()=>toast('City code copied'),()=>toast('Copy not allowed — select the text and copy'));
 }catch(e){toast('Select the text and copy it manually')}
};
(function codeUi(){
 const modal=document.createElement('div');
 modal.className='modal-backdrop';modal.id='modal-code';
 modal.innerHTML='<div class="modal-box"><div class="modal-head"><h3>City Code</h3><button class="ui-btn" onclick="closeModal(\'modal-code\')">Close</button></div>'+
  '<div class="modal-body">'+
   '<div class="nd-note">Share your whole city offline. Tap <b>Create code</b>, copy the text and send it to a friend on WhatsApp. They paste it here and tap <b>Load city</b> — no server, no account.</div>'+
   '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="ui-btn primary" onclick="__codeExport()">Create code</button>'+
   '<button class="ui-btn" onclick="__codeCopy()">Copy</button>'+
   '<button class="ui-btn" onclick="__codeImport()">Load city</button></div>'+
   '<textarea id="code-text" spellcheck="false" placeholder="Paste a city code here…" style="width:100%;height:120px;font-size:10.5px;font-family:ui-monospace,Menlo,monospace;border:1.5px solid rgba(30,36,43,.16);border-radius:10px;padding:8px;background:#fff;color:#1e242b"></textarea>'+
   '<div class="nd-sub" id="code-info">Loading a code replaces the city on this device.</div>'+
  '</div></div>';
 document.body.appendChild(modal);
 const menuEl=$('three-dots-menu');
 if(menuEl){
  const btn=document.createElement('button');
  btn.className='dd-item';btn.id='menu-code';btn.type='button';
  btn.innerHTML='<span class="dd-item-left"><svg viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h10M4 17h7"/><rect x="15" y="14" width="6" height="6" rx="1"/></svg><span>City Code — share</span></span><span class="dd-tag">OFFLINE</span>';
  const anchor=$('menu-dash')||$('menu-needs')||$('menu-biz');
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(btn,anchor.nextSibling);else menuEl.appendChild(btn);
  btn.onclick=function(){closeMenu();openModal('modal-code')};
 }
})();
rLoad();rApply();
setInterval(()=>{try{rApply()}catch(e){}},2500);
addEventListener('pagehide',()=>{try{rSave()}catch(e){}});
}catch(e){try{console.warn('Roads/code module:',e)}catch(_){}}

/* =====================================================================
   FIRST-RUN GUIDE — shows once on a new device, skippable, reopenable
   ===================================================================== */
try{
const TUTKEY='owncity_tut_v1';
const TUTV={
 map:'<svg viewBox="0 0 300 150"><rect width="300" height="150" rx="14" fill="#e9eee4"/><path d="M0 108c40-16 70 10 110-6s70-26 110-8 60 2 80-6v62H0z" fill="#cfe0ef"/><rect x="26" y="42" width="44" height="46" rx="5" fill="#f4efe4" stroke="#c9bfa8"/><rect x="34" y="52" width="10" height="10" fill="#9fc0d8"/><rect x="50" y="52" width="10" height="10" fill="#9fc0d8"/><rect x="96" y="26" width="34" height="62" rx="4" fill="#e6e2d6" stroke="#c9bfa8"/><rect x="102" y="34" width="8" height="8" fill="#9fc0d8"/><rect x="114" y="34" width="8" height="8" fill="#9fc0d8"/><rect x="102" y="48" width="8" height="8" fill="#9fc0d8"/><rect x="114" y="48" width="8" height="8" fill="#9fc0d8"/><path d="M10 122h280" stroke="#8d8f96" stroke-width="9"/><path d="M10 122h280" stroke="#f2f2ef" stroke-width="1.4" stroke-dasharray="8 10"/><circle cx="214" cy="118" r="5" fill="#d9534f"/></svg>',
 cam:'<svg viewBox="0 0 300 150"><rect width="300" height="150" rx="14" fill="#e9eee4"/><rect x="40" y="30" width="220" height="90" rx="10" fill="#f4efe4" stroke="#c9bfa8"/><path d="M150 75l-34-20M150 75l34-20M150 75l-34 20M150 75l34 20" stroke="#0f766e" stroke-width="3" stroke-linecap="round"/><circle cx="150" cy="75" r="9" fill="#0f766e"/><text x="150" y="132" font-size="12" fill="#57606a" text-anchor="middle">drag = move · pinch = zoom</text></svg>',
 build:'<svg viewBox="0 0 300 150"><rect width="300" height="150" rx="14" fill="#e9eee4"/><rect x="18" y="20" width="264" height="110" rx="12" fill="#faf8f3" stroke="#c9bfa8"/><rect x="30" y="32" width="90" height="16" rx="6" fill="#e4dfd2"/><rect x="30" y="58" width="72" height="52" rx="9" fill="#fff" stroke="#cfc7b6"/><rect x="112" y="58" width="72" height="52" rx="9" fill="#fff" stroke="#cfc7b6"/><rect x="194" y="58" width="72" height="52" rx="9" fill="#fff" stroke="#0f766e" stroke-width="2"/><text x="66" y="90" font-size="11" fill="#57606a" text-anchor="middle">Road</text><text x="148" y="90" font-size="11" fill="#57606a" text-anchor="middle">House</text><text x="230" y="90" font-size="11" fill="#0f766e" text-anchor="middle">Park</text><text x="66" y="104" font-size="10" fill="#94a3b8" text-anchor="middle">¤50</text><text x="148" y="104" font-size="10" fill="#94a3b8" text-anchor="middle">¤800</text><text x="230" y="104" font-size="10" fill="#94a3b8" text-anchor="middle">¤400</text></svg>',
 road:'<svg viewBox="0 0 300 150"><rect width="300" height="150" rx="14" fill="#e9eee4"/><rect x="16" y="26" width="268" height="44" rx="6" fill="#34373d"/><rect x="16" y="44" width="268" height="8" fill="#7f9a5a"/><path d="M24 36h34M70 36h34M116 36h34M162 36h34M208 36h34M254 36h22" stroke="#f2f2ef" stroke-width="2"/><path d="M24 60h34M70 60h34M116 60h34M162 60h34M208 60h34M254 60h22" stroke="#f2f2ef" stroke-width="2"/><text x="150" y="88" font-size="11" fill="#57606a" text-anchor="middle">Wide Road — double carriageway</text><rect x="16" y="96" width="268" height="34" rx="6" fill="#d6d0be" stroke="#bdb7a4"/><path d="M30 104h20M62 104h20M94 104h20M126 104h20M158 104h20M190 104h20M222 104h20M254 104h20" stroke="#b9b2a0" stroke-width="3"/><circle cx="80" cy="113" r="4" fill="#0f766e"/><circle cx="200" cy="113" r="4" fill="#0f766e"/><text x="150" y="145" font-size="11" fill="#57606a" text-anchor="middle">Footpath — people only, no cars</text></svg>',
 biz:'<svg viewBox="0 0 300 150"><rect width="300" height="150" rx="14" fill="#e9eee4"/><rect x="30" y="34" width="70" height="72" rx="6" fill="#e9e3d6" stroke="#c9bfa8"/><rect x="42" y="46" width="46" height="16" rx="3" fill="#b45309"/><rect x="42" y="70" width="20" height="14" fill="#9fc0d8"/><rect x="68" y="70" width="20" height="14" fill="#9fc0d8"/><rect x="112" y="20" width="70" height="86" rx="6" fill="#e7e9ee" stroke="#c9bfa8"/><rect x="124" y="30" width="46" height="14" rx="3" fill="#4338ca"/><rect x="124" y="52" width="20" height="12" fill="#9fc0d8"/><rect x="150" y="52" width="20" height="12" fill="#9fc0d8"/><rect x="124" y="72" width="20" height="12" fill="#9fc0d8"/><rect x="150" y="72" width="20" height="12" fill="#9fc0d8"/><rect x="196" y="8" width="74" height="98" rx="6" fill="#e4e6f2" stroke="#c9bfa8"/><rect x="208" y="20" width="50" height="12" rx="3" fill="#4338ca"/><rect x="208" y="40" width="20" height="10" fill="#9fc0d8"/><rect x="236" y="40" width="20" height="10" fill="#9fc0d8"/><rect x="208" y="56" width="20" height="10" fill="#9fc0d8"/><rect x="236" y="56" width="20" height="10" fill="#9fc0d8"/><rect x="208" y="72" width="20" height="10" fill="#9fc0d8"/><rect x="236" y="72" width="20" height="10" fill="#9fc0d8"/><text x="150" y="132" font-size="11" fill="#57606a" text-anchor="middle">Stall → Shop → Store → Complex → Chain</text></svg>',
 needs:'<svg viewBox="0 0 300 150"><rect width="300" height="150" rx="14" fill="#e9eee4"/><rect x="22" y="18" width="256" height="114" rx="12" fill="#faf8f3" stroke="#c9bfa8"/><text x="40" y="46" font-size="20" font-weight="700" fill="#15803d">78%</text><text x="96" y="46" font-size="11" fill="#57606a">Content</text><rect x="40" y="58" width="220" height="7" rx="4" fill="#e6e1d4"/><rect x="40" y="58" width="170" height="7" rx="4" fill="#15803d"/><rect x="40" y="76" width="220" height="7" rx="4" fill="#e6e1d4"/><rect x="40" y="76" width="120" height="7" rx="4" fill="#0f766e"/><rect x="40" y="94" width="220" height="7" rx="4" fill="#e6e1d4"/><rect x="40" y="94" width="86" height="7" rx="4" fill="#b45309"/><text x="40" y="118" font-size="10" fill="#94a3b8">Housing · Jobs · Education · Health · Fun</text></svg>',
 dash:'<svg viewBox="0 0 300 150"><rect width="300" height="150" rx="14" fill="#e9eee4"/><rect x="20" y="20" width="260" height="110" rx="12" fill="#faf8f3" stroke="#c9bfa8"/><rect x="32" y="34" width="60" height="18" rx="9" fill="#0f766e"/><rect x="98" y="34" width="60" height="18" rx="9" fill="#e6e1d4"/><rect x="164" y="34" width="60" height="18" rx="9" fill="#e6e1d4"/><rect x="230" y="34" width="38" height="18" rx="9" fill="#e6e1d4"/><rect x="32" y="66" width="74" height="46" rx="8" fill="#fff" stroke="#cfc7b6"/><rect x="114" y="66" width="74" height="46" rx="8" fill="#fff" stroke="#cfc7b6"/><rect x="196" y="66" width="74" height="46" rx="8" fill="#fff" stroke="#cfc7b6"/><text x="69" y="94" font-size="10" fill="#57606a" text-anchor="middle">Traffic</text><text x="151" y="94" font-size="10" fill="#57606a" text-anchor="middle">Research</text><text x="233" y="94" font-size="10" fill="#57606a" text-anchor="middle">Missions</text></svg>',
 code:'<svg viewBox="0 0 300 150"><rect width="300" height="150" rx="14" fill="#e9eee4"/><rect x="40" y="26" width="220" height="98" rx="12" fill="#faf8f3" stroke="#c9bfa8"/><rect x="58" y="44" width="120" height="10" rx="5" fill="#e6e1d4"/><rect x="58" y="62" width="184" height="10" rx="5" fill="#e6e1d4"/><rect x="58" y="80" width="150" height="10" rx="5" fill="#e6e1d4"/><rect x="58" y="98" width="72" height="14" rx="7" fill="#0f766e"/><circle cx="238" cy="44" r="9" fill="#15803d"/><text x="150" y="142" font-size="11" fill="#57606a" text-anchor="middle">Share your city as a text code</text></svg>'
};
const TUT=[
 {t:'OwnCity mein aapka swagat',b:'Ye ek endless city-builder hai — 35 shehar, highways, nadiyan, khet aur jungle. Aap sadak banaate hain, ghar, school, hospital, business — aur shehar khud badhta hai.',v:TUTV.map},
 {t:'Camera chalana',b:'Ek ungli se drag karke map ghumayein, do ungli se pinch karke zoom karein. Upar daayein ⋮ menu se shehar par fly kar sakte hain, din-raat badal sakte hain.',v:TUTV.cam},
 {t:'Kuchh bhi banana',b:'Neeche "Build" button dabayein → category chunein → tool tap karein → phir map par jagah tap karein. Har tool ka daam Seth (¤) mein dikhta hai.',v:TUTV.build},
 {t:'Road aur Footpath',b:'"Wide Road" double road hai — beech mein hara median. "Footpath" sirf logon ke liye hai, uspar gaadi nahi aati — park aur ghar ke beech mein use karein.',v:TUTV.road},
 {t:'Business Empire',b:'⋮ menu → Business Empire. Koi bhi business shuru karein (19 tarah ke), plot chunein, phir 5 level tak badhayein — staff, reputation aur profit ke saath.',v:TUTV.biz},
 {t:'Resident Needs',b:'⋮ menu → Resident Needs. Logon ko ghar, kaam, school, hospital aur manoranjan chahiye. Happiness 55% se upar ho to naye log aate hain, 40% se neeche jaate hain.',v:TUTV.needs},
 {t:'City Dashboard',b:'⋮ menu → City Dashboard: traffic, disaster, research, tourism, daily missions aur mayor approval — sab ek jagah. Research se city ko upgrade karein.',v:TUTV.dash},
 {t:'City Code se share karein',b:'⋮ menu → City Code. Apni city ka code banayein, copy karein, dost ko bhejein — wo paste karke wahi city khel sakta hai. Koi server nahi chahiye.',v:TUTV.code}
];
let tutStep=0,tutEl=null;
function tutBuild(){
 if(tutEl)return;
 const w=document.createElement('div');w.className='tut-wrap';w.id='tut-wrap';
 w.innerHTML='<div class="tut-card" role="dialog" aria-label="How to play">'+
  '<div class="tut-head"><span class="tut-tag">HOW TO PLAY</span><button class="tut-skip" onclick="__tutSkip()">Skip</button></div>'+
  '<div class="tut-vis" id="tut-vis"></div>'+
  '<div class="tut-body"><h3 id="tut-title"></h3><p id="tut-text"></p></div>'+
  '<div class="tut-foot"><div class="tut-dots" id="tut-dots"></div><div class="tut-nav">'+
   '<button class="ui-btn" id="tut-back" onclick="__tutBack()">Back</button>'+
   '<button class="ui-btn primary" id="tut-next" onclick="__tutNext()">Next</button></div></div>'+
 '</div>';
 document.body.appendChild(w);tutEl=w;
}
function tutRender(){
 if(!tutEl)return;
 const s=TUT[tutStep];
 $('tut-vis').innerHTML=s.v;
 $('tut-title').textContent=s.t;
 $('tut-text').textContent=s.b;
 $('tut-dots').innerHTML=TUT.map((_,i)=>'<i class="'+(i===tutStep?'on':'')+'"></i>').join('');
 $('tut-back').style.visibility=tutStep===0?'hidden':'visible';
 $('tut-next').textContent=tutStep===TUT.length-1?'Khelna shuru karein':'Next';
}
function tutShow(){tutBuild();tutStep=0;tutRender();tutEl.classList.add('open')}
function tutHide(mark){if(tutEl)tutEl.classList.remove('open');if(mark){try{localStorage.setItem(TUTKEY,'1')}catch(e){}}}
window.__tutNext=function(){if(tutStep>=TUT.length-1){tutHide(true);toast('Chaliye, shehar banate hain')}else{tutStep++;tutRender()}};
window.__tutBack=function(){if(tutStep>0){tutStep--;tutRender()}};
window.__tutSkip=function(){tutHide(true);toast('Guide band — ⋮ menu se "How to play" kabhi bhi khol sakte hain')};
window.__tutOpen=function(){tutShow()};
(function tutMenu(){
 const menuEl=$('three-dots-menu');if(!menuEl)return;
 const btn=document.createElement('button');btn.className='dd-item';btn.id='menu-help';btn.type='button';
 btn.innerHTML='<span class="dd-item-left"><svg viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7"/><path d="M12 17h.01"/></svg><span>How to play</span></span><span class="dd-tag">GUIDE</span>';
 const ref=$('menu-daynight');
 if(ref&&ref.parentNode)ref.parentNode.insertBefore(btn,ref.nextSibling);else menuEl.appendChild(btn);
 btn.onclick=function(){closeMenu();tutShow()};
})();
let tutSeen=false;
try{tutSeen=localStorage.getItem(TUTKEY)==='1'}catch(e){}
if(!tutSeen)setTimeout(()=>{try{tutShow()}catch(e){}},1600);
}catch(e){try{console.warn('Guide module:',e)}catch(_){}}

/* =====================================================================
   GOVERNMENT RULES — the city charter the player controls
   ===================================================================== */
try{
const GKEY='owncity_gov_v1';
const GOV={tax:10,roadTax:2,speed:50,pollLimit:45,licence:0,heightMax:5};
window.__env=window.__env||{};
function govSave(){try{localStorage.setItem(GKEY,JSON.stringify(GOV))}catch(e){}}
function govLoad(){try{const r=localStorage.getItem(GKEY);if(r){const d=JSON.parse(r);if(d&&typeof d==='object')for(const k in GOV)if(typeof d[k]==='number')GOV[k]=d[k]}}catch(e){}}
function govApply(){
 try{
  if(typeof taxRate!=='undefined'&&typeof GOV.tax==='number'){taxRate=clamp(GOV.tax,0,40)}
  window.__env.speedMul=clamp(1-(GOV.speed-40)/220,0.55,1.25);
  window.__env.pollLimit=GOV.pollLimit;
  window.__env.licence=GOV.licence;
  window.__env.heightMax=GOV.heightMax;
  const t=document.getElementById('tax-rate');if(t&&t.value!==String(GOV.tax))t.value=GOV.tax;
  const bd=$('gov-badge');if(bd)bd.textContent=GOV.tax+'% tax';
 }catch(e){}
}
function govRender(){
 const p=$('gov-pane');if(!p)return;
 const row=(k,label,min,max,step,suffix,tip)=>
  '<div class="nd-row"><div class="nd-top"><b>'+label+'</b><span id="gv-'+k+'">'+GOV[k]+(suffix||'')+'</span></div>'+
  '<input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+GOV[k]+'" oninput="__govSet(\''+k+'\',this.value)" style="width:100%;margin:6px 0 2px">'+
  '<div class="nd-sub">'+tip+'</div></div>';
 p.innerHTML=
  '<div class="nd-note">Ye city charter hai — jo rule aap set karenge, wahi shehar par lagu hoga.</div>'+
  '<div class="nd-list">'+
  row('tax','Income tax','0','40','1','%','Har business aur party isi dar par tax deti hai. Zyada tax = zyada kamai, par happiness gir sakti hai.')+
  row('speed','Speed limit','30','90','5',' km/h','Kam speed = kam jam, par lambi lines. Zyada speed = tez traffic, zyada accidents.')+
  row('pollLimit','Pollution limit','10','100','5','%','Is limit se zyada pollution hone par residents naraz hote hain.')+
  row('licence','Business licence fee','0','5000','250','¤','Naya business kholne par ek baar lagne wala government charge.')+
  row('heightMax','Building height limit','2','5','1',' floors','Kitne level tak building upgrade ho sakti hai.')+
  '</div>'+
  '<button class="ui-btn primary" style="width:100%" onclick="__govReset()">Default rules par wapas</button>';
}
window.__govSet=function(k,v){
 v=Number(v);if(!isFinite(v))return;
 GOV[k]=v;govApply();govSave();
 const el=$('gv-'+k);if(el)el.textContent=v+({tax:'%',speed:' km/h',pollLimit:'%',licence:'¤',heightMax:' floors'}[k]||'');
 if($('modal-gov')&&$('modal-gov').classList.contains('open'))govRender();
};
window.__govReset=function(){
 Object.assign(GOV,{tax:10,roadTax:2,speed:50,pollLimit:45,licence:0,heightMax:5});
 govApply();govSave();govRender();toast('Government rules reset');
};
(function govUi(){
 const modal=document.createElement('div');
 modal.className='modal-backdrop';modal.id='modal-gov';
 modal.innerHTML='<div class="modal-box"><div class="modal-head"><h3>Government Rules</h3><button class="ui-btn" onclick="closeModal(\'modal-gov\')">Close</button></div>'+
  '<div class="modal-body"><div id="gov-pane"></div></div></div>';
 document.body.appendChild(modal);
 const menuEl=$('three-dots-menu');
 if(menuEl){
  const btn=document.createElement('button');btn.className='dd-item';btn.id='menu-gov';btn.type='button';
  btn.innerHTML='<span class="dd-item-left"><svg viewBox="0 0 24 24" fill="none" stroke="#7c2d12" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M4 21V10l8-5 8 5v11"/><path d="M9 21v-6h6v6M12 2v3"/></svg><span>Government Rules</span></span><span class="dd-tag" id="gov-badge">10% tax</span>';
  const ref=$('menu-dash')||$('menu-needs');
  if(ref&&ref.parentNode)ref.parentNode.insertBefore(btn,ref.nextSibling);else menuEl.appendChild(btn);
  btn.onclick=function(){closeMenu();govRender();openModal('modal-gov')};
 }
})();
govLoad();govApply();
}catch(e){try{console.warn('Government module:',e)}catch(_){}}

/* =====================================================================
   ENVIRONMENT LAYER — seasonal ground, snow caps, tractor market,
   and a small performance guard.
   ===================================================================== */
try{
window.__snowCaps=0;
const SOIL=new THREE.Mesh(new THREE.PlaneGeometry(620,620).rotateX(-Math.PI/2),
 new THREE.MeshBasicMaterial({color:0xd9c9a0,transparent:true,opacity:0,depthWrite:false}));
SOIL.position.y=.048;SOIL.renderOrder=1;scene.add(SOIL);
const SEASON_SOIL={
 Summer:{c:0xd9c39a,o:.16},Monsoon:{c:0x6f6a4e,o:.14},Autumn:{c:0xb98b52,o:.15},Winter:{c:0xcfd8dd,o:.05}
};
let lastWx=null,lastSeason=null;
function envTick(){
 const wx=(window.__env&&window.__env.weather)||'clear';
 const season=(window.__env&&window.__env.season)||'Summer';
 if(wx!==lastWx){
  lastWx=wx;
  const caps=(wx==='snow')?1:0;
  if(caps!==window.__snowCaps){
   window.__snowCaps=caps;
   for(const ch of chunkArr)ch.dirty=true;
  }
 }
 if(season!==lastSeason){
  lastSeason=season;
  const s=SEASON_SOIL[season]||SEASON_SOIL.Summer;
  SOIL.material.color.setHex(s.c);SOIL.material.opacity=s.o;
 }
 if(wx==='rain'||wx==='storm'){SOIL.material.color.setHex(0x6f6a4e);SOIL.material.opacity=.18}
 SOIL.visible=SOIL.material.opacity>0.01;
 if(SOIL.visible)SOIL.position.set(cam.position.x,.048,cam.position.z);
}
setInterval(()=>{try{envTick()}catch(e){}},1200);
/* ---------------- tractor market ---------------- */
const TRACTOR_PRICE=15000;
window.__buyTractor=function(){
 if(cash<TRACTOR_PRICE){toast('Tractor costs ¤'+TRACTOR_PRICE.toLocaleString('en-US')+' — not enough');return}
 const v=(typeof addFleet==='function')?addFleet('tractor'):null;
 if(!v){toast('Need a road nearby to park the tractor');return}
 cash-=TRACTOR_PRICE;updateHud();
 toast('Tractor bought — open the fleet menu to drive it');
 if($('modal-tractor')&&$('modal-tractor').classList.contains('open'))tractorRender();
};
function tractorRender(){
 const p=$('tractor-pane');if(!p)return;
 const own=(typeof vehicles!=='undefined')?vehicles.filter(v=>v.fleet&&v.type==='tractor').length:0;
 p.innerHTML='<div class="nd-head"><div class="nd-big" style="color:#047857">¤'+TRACTOR_PRICE.toLocaleString('en-US')+'</div>'+
  '<div><div class="nd-state">Farm Tractor</div><div class="nd-sub">'+own+' in your fleet · drives on roads and fields</div></div></div>'+
  '<button class="ui-btn primary" style="width:100%" onclick="__buyTractor()">Buy a tractor</button>'+
  '<div class="nd-note">Tractor kharidne ke baad ⋮ → Vehicles &amp; Driver Fleet mein jaakar "Drive" dabayein. Tractor dheere chalta hai par khet aur sadak dono par chal sakta hai.</div>';
}
(function tractorUi(){
 const modal=document.createElement('div');
 modal.className='modal-backdrop';modal.id='modal-tractor';
 modal.innerHTML='<div class="modal-box"><div class="modal-head"><h3>Tractor Showroom</h3><button class="ui-btn" onclick="closeModal(\'modal-tractor\')">Close</button></div>'+
  '<div class="modal-body"><div id="tractor-pane"></div></div></div>';
 document.body.appendChild(modal);
 const menuEl=$('three-dots-menu');
 if(menuEl){
  const btn=document.createElement('button');btn.className='dd-item';btn.id='menu-tractor';btn.type='button';
  btn.innerHTML='<span class="dd-item-left"><svg viewBox="0 0 24 24" fill="none" stroke="#2f8f4a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="17" r="3.4"/><circle cx="18" cy="18" r="2.4"/><path d="M10.4 17h5M4 12h7l1.6 5M12 8h4l1 4"/></svg><span>Tractor Showroom</span></span><span class="dd-tag">¤15,000</span>';
  const ref=$('menu-fleet')||$('menu-cities');
  if(ref&&ref.parentNode)ref.parentNode.insertBefore(btn,ref.nextSibling);else menuEl.appendChild(btn);
  btn.onclick=function(){closeMenu();tractorRender();openModal('modal-tractor')};
 }
})();
/* ---------------- performance guard ---------------- */
let ft=0,fn=0,slow=0;
function perfTick(){
 try{
  const now=performance.now();
  if(perfTick.last){const d=now-perfTick.last;ft+=d;fn++}
  perfTick.last=now;
  if(fn>=90){
   const avg=ft/fn;ft=0;fn=0;
   if(avg>42){slow++;if(slow>=2&&typeof WX!=='undefined'&&WX.layers){for(const L of WX.layers){if(L.n>420)L.pts.geometry.setDrawRange(0,Math.floor(L.n*0.5))}}}
   else slow=Math.max(0,slow-1);
  }
 }catch(e){}
}
setInterval(perfTick,1000);
}catch(e){try{console.warn('Environment module:',e)}catch(_){}}

/* =====================================================================
   METRO DEPOT + COUNTRY ECONOMY + LANE PERSISTENCE
   ===================================================================== */
try{
const LKEY='owncity_lanes_v1',MKEY='owncity_metro_v1',EKEY='owncity_econ_v1';
function laneSave(){try{const a=[];RL.forEach((v,k)=>a.push([k,v.l,v.ow]));localStorage.setItem(LKEY,JSON.stringify(a))}catch(e){}}
function laneLoad(){try{const r=localStorage.getItem(LKEY);if(!r)return;const a=JSON.parse(r);if(Array.isArray(a))for(const q of a)RL.set(q[0],{l:q[1],ow:q[2]})}catch(e){}}
function laneApply(){
 let ch2=false;
 for(const ch of chunkArr)for(const c of ch.cells){
  if(c.t!==1)continue;
  const v=RL.get(ekey(c.gx,c.gz));
  if(v&&(c.lanes!==v.l||(c.ow||0)!==v.ow)){c.lanes=v.l;c.ow=v.ow;if(v.l>=2)c.rw=1;markDirty(c.gx,c.gz);ch2=true}
 }
 if(ch2)instDirty=true;
}
window.__metroOwned=(()=>{try{const v=Number(localStorage.getItem(MKEY));return v>0?v:1}catch(e){return 1}})();
window.__buyMetro=function(){
 const price=12000;
 if(cash<price){toast('Metro costs ¤'+price.toLocaleString('en-US')+' — not enough');return}
 cash-=price;updateHud();
 window.__metroOwned=(window.__metroOwned||1)+1;
 try{localStorage.setItem(MKEY,String(window.__metroOwned))}catch(e){}
 toast('Metro bought — it will run on the line from the next sweep');
 if($('modal-metro')&&$('modal-metro').classList.contains('open'))metroRender();
};
/* ---- country economy: slow, bounded cycle ---- */
const ECON={idx:100,phase:0,country:''};
function econLoad(){try{const r=localStorage.getItem(EKEY);if(r){const d=JSON.parse(r);if(d&&typeof d.idx==='number'){ECON.idx=d.idx;ECON.phase=d.phase||0}}}catch(e){}}
function econSave(){try{localStorage.setItem(EKEY,JSON.stringify({idx:ECON.idx,phase:ECON.phase}))}catch(e){}}
function econTick(){
 ECON.phase+=0.06;
 const wave=Math.sin(ECON.phase)*6+Math.sin(ECON.phase*0.37)*3;
 let target=100+wave;
 target=clamp(target,88,112);
 ECON.idx+=(target-ECON.idx)*0.05;
 window.__env.economy=ECON.idx/100;
 const bd=$('econ-badge');
 if(bd)bd.textContent=(ECON.idx>=104?'Boom':ECON.idx<=96?'Slow':'Stable')+' '+(ECON.idx-100>=0?'+':'')+(ECON.idx-100).toFixed(1)+'%';
 econSave();
}
function metroRender(){
 const p=$('metro-pane');if(!p)return;
 let stn=0,lines=0;
 for(const ch of chunkArr)for(const c of ch.cells){const b=c.b;if(!b)continue;if(b.kind==='metro')stn++;else if(b.kind==='metroline')lines++}
 const owned=window.__metroOwned||1;
 const need=Math.max(0,stn-owned);
 p.innerHTML=
  '<div class="nd-grid"><div class="nd-kpi"><b>'+stn+'</b><span>Metro stations</span></div>'+
  '<div class="nd-kpi"><b>'+owned+'</b><span>Metros owned</span></div>'+
  '<div class="nd-kpi"><b>'+lines+'</b><span>Line tiles</span></div>'+
  '<div class="nd-kpi"><b>'+Math.max(0,owned-stn)+'</b><span>Spare</span></div></div>'+
  (need>0?'<div class="nd-warn">'+need+' station par metro nahi hai — har station ke liye alag metro kharidna padega.</div>':'<div class="nd-note">Har station par apni metro hai — line par trains chalti hain.</div>')+
  '<button class="ui-btn primary" style="width:100%" onclick="__buyMetro()">Buy a metro · ¤12,000</button>'+
  '<div class="nd-head" style="margin-top:6px"><div class="nd-big" style="color:#047857">'+ECON.idx.toFixed(1)+'</div>'+
   '<div><div class="nd-state">Country economy</div><div class="nd-sub">'+(ECON.idx>=104?'Boom — business aur tourism tez':ECON.idx<=96?'Slowdown — kamai kam':'Stable — dheere-dheere badal raha hai')+'</div></div></div>'+
  '<div class="nd-note">Economy 88 se 112 ke beech hi rehti hai — kabhi badhti, kabhi girti, par bahut zyada nahi. Iska asar tourism aur business ki kamai par padta hai.</div>';
}
(function metroUi(){
 const modal=document.createElement('div');
 modal.className='modal-backdrop';modal.id='modal-metro';
 modal.innerHTML='<div class="modal-box"><div class="modal-head"><h3>Metro Depot &amp; Economy</h3><button class="ui-btn" onclick="closeModal(\'modal-metro\')">Close</button></div>'+
  '<div class="modal-body"><div id="metro-pane"></div></div></div>';
 document.body.appendChild(modal);
 const menuEl=$('three-dots-menu');
 if(menuEl){
  const btn=document.createElement('button');btn.className='dd-item';btn.id='menu-metro';btn.type='button';
  btn.innerHTML='<span class="dd-item-left"><svg viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 9h14M9 16l-2 5M15 16l2 5"/></svg><span>Metro Depot</span></span><span class="dd-tag" id="econ-badge">Stable</span>';
  const ref=$('menu-tractor')||$('menu-fleet');
  if(ref&&ref.parentNode)ref.parentNode.insertBefore(btn,ref.nextSibling);else menuEl.appendChild(btn);
  btn.onclick=function(){closeMenu();metroRender();openModal('modal-metro')};
 }
})();
laneLoad();laneApply();econLoad();econTick();
setInterval(()=>{try{laneApply();econTick()}catch(e){}},2000);
setInterval(()=>{try{laneSave()}catch(e){}},6000);
}catch(e){try{console.warn('Metro module:',e)}catch(_){}}



requestAnimationFrame(frame);

window.OC={THREE,scene,renderer,cam,MB,prim,lin,T,THEMES,B,rp,facade,striped,bench,lamp,FLORA,input,
  mats:{matBody,matGlass,matLine,matRed,matBlue},sun,hemi,
  view:(d,p,y)=>{dist=d;pitch=p;yaw=y},where:()=>({tx,tz}),
  cell:(gx,gz)=>peekCell(gx,gz),apply:(id,gx,gz)=>applyOne(id,gx,gz),focus:(x,z,d)=>{tx=x;tz=z;dist=d||24;},
  chunks,rebuildChunk,dropChunk:ch=>dropChunk(ch),cityOf:cityOfTile,
  getCash:()=>cash,spend:n=>{if(cash<n)return false;cash-=n;updateHud();return true},toast:m=>{try{toast(m)}catch(e){}},
  quality:()=>QLEVEL,tier:()=>QTIER[QLEVEL],setQuality:(l,s)=>setQuality(l,s)};
})();
