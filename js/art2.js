"use strict";
/* Explorer avatars, pets, planets, ground and other pixel pieces */

const SKINS = [['#ffd7b8','#f0b48e'],['#f2c29a','#d99a6c'],['#d39a6a','#b07448'],['#a86c44','#86502e'],['#7a4a2c','#5c351c']];
const HAIRCOLS = [['#3a2418','#6b3f22'],['#6b3f22','#a8683a'],['#d9661c','#ff9a3c'],['#e0b040','#ffe07a'],['#2a1440','#5a3a8a'],['#ff6fb0','#ffb0d6'],['#3f7bff','#8ab8ff']];
const CLOTHCOLS = ['#ff5c7a','#3fb6ff','#7cf29a','#ffd23f','#b57bff','#ff9a3c','#ff8fd0','#20d6b0','#f4f0ff'];
const HAIRS = ['short','long','pigtails','buns'];
const HAIR_NAMES = {short:'Short',long:'Long',pigtails:'Pigtails',buns:'Buns'};
const CLOTHES = {
  suit:    {name:'Space suit', price:0,  rows:["....kbbbbb","...kbbbbby","..ksbbbbbb","..kkbBbbbb","....kBBBBB","....kbbk..","....kbbk..","...kwwwk..","...kkkkk.."]},
  dress:   {name:'Dress',      price:0,  rows:["....kbbbbb","...kbbbbbb","..ksbbbbbb","...kbbbbbb","..kbbbbbbb",".kbBbBbBbB",".kkkkkkkkk","....ksk...","...kwwk..."]},
  hoodie:  {name:'Hoodie',     price:40, rows:["....kbbbbb","...kbbbbwb","..ksbbbbwb","..kkbBBBBB","....kbbbbb","....kjjk..","....kjjk..","...kwwwk..","...kkkkk.."]},
  overalls:{name:'Overalls',   price:40, rows:["....kttbtt","...ktttbbb","..kstbbbbb","..kkkbbbyb","....kbbbbb","....kbbk..","....kbbk..","...kwwwk..","...kkkkk.."]},
  skirt:   {name:'Skirt',      price:40, rows:["....kttttt","...ktttttt","..kstttttt","...kbbbbbb","..kbbbbbbb",".kbBbBbBbB",".kkkkkkkkk","....ksk...","...kwwk..."]},
  gown:    {name:'Ball gown', price:100, rows:["....kbbbbb","...kbbwbbb","..ksbbbbbb","...kyyyyyy","..kbbbwbbb",".kbbbbbbbw","kbBbbbbbbb","kbBBbBbbBb","kkkkkkkkkk"]},
  tutu:    {name:'Tutu',       price:60, rows:["....kbbbbb","...kbbbbbb","..ksbbbbbb",".kqqqqqqqq","kqwqqqqwqq",".kkkkkkkkk","....ksk...","....ksk...","...kwwk..."]},
  pjs:     {name:'Star pyjamas', price:50, rows:["....kbbbbb","...kbybbbb","..ksbbbbyb","..kkbbybbb","....kbbbbb","....kbybk.","....kbbk..","...kwwwk..","...kkkkk.."]},
  rainbow: {name:'Rainbow', price:90, rows:["....krrrrr","...krrrrrr","..ksoooooo","...kyyyyyy","..kgggggggg".slice(0,10),".kuuuuuuuu",".kkkkkkkkk","....ksk...","...kwwk..."]},
  cape:    {name:'Hero cape',  price:80, rows:["...kbqqqqq","..kbqqqqqy","..kbsqqqqq",".kbbkqQqqq",".kbbkQQQQQ",".kBBkqqk..",".kkkkqqk..","...kwwwk..","...kkkkk.."]},
};
const HATS = {
  none:   {name:'None',     price:0},
  cap:    {name:'Cap',      price:30},
  bow:    {name:'Bow',      price:30},
  goggles:{name:'Goggles',  price:50},
  helmet: {name:'Star hat', price:60},
  crown:  {name:'Crown',    price:100},
  tiara:  {name:'Tiara',    price:80},
  flowers:{name:'Flower crown', price:50},
  princess:{name:'Princess hat', price:90},
  catears: {name:'Cat ears',  price:40},
  bunnyears:{name:'Bunny ears', price:40},
  headphones:{name:'Headphones', price:60},
  wizard:  {name:'Wizard hat', price:80},
  party:   {name:'Party hat', price:30},
};
const EXTRAS = {
  none:    {name:'None',          price:0},
  wand:    {name:'Magic wand',    price:40},
  pearls:  {name:'Pearl necklace', price:40},
  wings:   {name:'Fairy wings',   price:80},
  balloon: {name:'Balloon',       price:30},
};
const PETBASE = {
  kitty: mirror([".k......","kWk.....","kWWk....","kWWWkkkk","kWWWWWWW","kWWWWWWW","kWWeeWWW","kWWewWWW","kWppWWWP","kWWWWWkW",".kWWWWWW","..kWWWWW",".kWWkWWW",".kkkkkkk"]),
  puppy: mirror(["...kkkkk","..kWWWWW",".kWWWWWW","kddkWWWW","kdddkWWW","kdddkeWW","kdddkwWW",".kdkpWWk","..kWWWWW","..kWWWWr","..kWWWWW","..kWWkWW","..kkkkkk"]),
  chick: mirror(["......kk",".....kWk","...kkWWW","..kWWWWW",".kWWWWWW",".kWWWeWW",".kWWWwWW",".kWpWWoo",".kWWWWWo","kWYWWWWW","kWYYWWWW",".kWWWWWW","..kkkkkk","...kok.."]),
  panda: mirror([".kkk....","kKKKk...","kKKkkkkk",".kWWWWWW","kWWWWWWW","kWKKKWWW","kWKwKWWW","kWKKWWWW","kWppWWWk","kWWWWWkW",".kWWWWWW",".kKKWWWW",".kKKWWWW","..kkkkkk"]),
  dragon: mirror(["..o.....","..ko....","...kkkkk","..kWWWWW",".kWWWWWW","VkWWeeWW","VkWWewWW","VVkWpWWW","VVkWWWWW",".VkWWYYY","..kWWYYY","..kWWYYY","..kWkWWW","..kkkkkk"]),
  unicorn: mirror([".......y","......ky",".k...kky","kVk.kWWk","kWWkWWWW","kWWWWWWW","RkWWeeWW","RkWWewWW","RvkWpWWW","vbkWWWWW",".bkWWWWW","..kWWWWW","..kWkWWW","..kkkkkk"]),
  bear: mirror([".kk.....","kWWk....","kWpkkkkk",".kWWWWWW","kWWWWWWW","kWWWWWWW","kWWWeWWW","kWWWwWWW","kWpWWLLL","kWWWWLLk","kWWWWWLL",".kWWWWWW",".kWWkWWW","..kkkkkk"]),
};
const PETS = {
  moonbunny:  {name:'Moon Bunny',  base:'bunny', pal:{},                                   price:0},
  jelly:      {name:'Jelly Blob',  base:'blob',  pal:{},                                   price:0},
  cometfox:   {name:'Comet Fox',   base:'bunny', pal:{W:'#ff9a3c',V:'#c96a1c',p:'#fff',L:'#ffd0a0'}, price:60},
  sunblob:    {name:'Sun Blob',    base:'blob',  pal:{g:'#ffd23f',D:'#d9a400'},           price:60},
  berrybunny: {name:'Berry Bunny', base:'bunny', pal:{W:'#ffb3d6',V:'#ff6fa8',p:'#ff3f8a'}, price:90},
  nebulablob: {name:'Nebula Blob', base:'blob',  pal:{g:'#b57bff',D:'#7a3fd1',L:'#e6d4ff'}, price:90},
  kitty:      {name:'Ginger Kitty', base:'kitty', pal:{W:'#ffb85c',P:'#ff6f9a'},          price:70},
  snowkitty:  {name:'Snow Kitty',  base:'kitty', pal:{W:'#ffffff',P:'#ff8fb0'},           price:70},
  puppy:      {name:'Cookie Puppy', base:'puppy', pal:{W:'#fff1dc',d:'#a8683a',r:'#ff6f8a'}, price:80},
  chick:      {name:'Sunny Chick', base:'chick', pal:{W:'#ffe14d',Y:'#ffb800',o:'#ff9a3c'}, price:50},
  panda:      {name:'Bamboo Panda', base:'panda', pal:{W:'#ffffff',K:'#3a3050'},          price:100},
  stardragon: {name:'Star Dragon', base:'dragon', pal:{W:'#7cf29a',Y:'#fff3a8',V:'#b57bff',o:'#ffd23f',p:'#ff8fb0'}, price:0, rare:true},
  unicorn:    {name:'Rainbow Unicorn', base:'unicorn', pal:{W:'#ffffff',V:'#ffb3d6',y:'#ffd23f',R:'#ff6f9a',v:'#b57bff',b:'#3fb6ff',p:'#ff8fb0'}, price:0, rare:true},
  bear:       {name:'Honey Bear',  base:'bear',  pal:{W:'#c98a52',L:'#f5d6ae',p:'#ff8fb0'}, price:90},
};
function petSvg(id, px){ const p = PETS[id] || PETS.moonbunny; if (PETBASE[p.base]) return gridSvg(PETBASE[p.base], px, Object.assign({}, PAL, {W:'#fff', e:'#2a1440', w:'#ffffff', p:'#ff8fb0', P:'#ff6f9a', k:'#2a1440'}, p.pal)); return sprite(p.base, px, p.pal); }

/* Build the explorer as a 24 x 27 pixel grid (2 px padding each side, 3 rows on top for hats/buns). */
function avatarGrid(look){
  const W = 24, H = 27, g = Array.from({length:H}, () => Array(W).fill('.'));
  const put = (rows, ox, oy, under) => rows.forEach((r, y) => { for (let x = 0; x < r.length; x++){ const c = r[x]; if (c === '.') continue; const Y = oy + y, X = ox + x; if (Y < 0 || Y >= H || X < 0 || X >= W) continue; if (under && g[Y][X] !== '.') continue; g[Y][X] = c; } });
  const longHead = look.hair === 'long';
  const head = (longHead ? SPR.explorerG : SPR.explorer).slice(0, 15);
  put(head, 2, 3);
  const body = mirror((CLOTHES[look.clothes] || CLOTHES.suit).rows);
  put(body, 2, 18);
  if (longHead){ // hair hangs over the shoulders
    put(["kh", "kr", ".k"].map(r => r), 3, 18);
    put(["hk", "rk", "k."], 19, 18);
  }
  if (look.hair === 'pigtails'){
    const pt = ["..kk", ".khk", "khhk", "khHk", "khhk", ".kk.", "..rk", ".krk", "khhk", ".kk."];
    put(pt, 0, 10, true); put(pt.map(r => r.split('').reverse().join('')), 20, 10, true);
  }
  if (look.hair === 'buns'){
    const bn = [".kkk.", "khhhk", "khHhk", "khhhk", ".kkk."];
    put(bn, 4, 1, true); put(bn, 15, 1, true);
  }
  const hats = {
    cap: [ "......kkkkkkkkk.........", ".....kbbbbbbbbbk........", "....kbbbwbbbbbbbk.......", "....kbbbbbbbbbbbkkkkk...", "....kkkkkkkkkkkkBBBBBk..", "................kkkkk..." ],
    crown: [ "......k..k..k..k..k.....", "......kyk.kyk.kyk.kyk...", "......kyykyyykyyykyyk...", "......kyyyyryyyyryyyk...", "......kkkkkkkkkkkkkkk..." ],
    helmet: [ "..........kk............", ".........kyyk...........", "........kyyyyk..........", "......kkkyyyykkk........", "......kyyyyyyyyk........", ".......kyyyyyyk.........", "........kykkyk.........." ],
    bow: [ "kk......kk", "kPkk..kkPk", "kPPPkkPPPk", "kPwPkkPPPk", "kPPkPPkPPk", ".kkkPPkkk." ],
  };
  if (look.hat === 'cap') put(hats.cap.map(r => r.replace(/b/g, 'c').replace(/B/g, 'C')), 0, 1);
  if (look.hat === 'crown') put(hats.crown, 0, 0);
  if (look.hat === 'helmet') put(hats.helmet, 2, 0);
  if (look.hat === 'bow') put(hats.bow, 13, 1);
  if (look.hat === 'tiara') put(["...........kk...........", "......k...kyyk...k......", "......kk.kywwyk.kk......", "......kykyyrryyykyk.....", "......kyyyyyyyyyyyk.....", "......kkkkkkkkkkkkk....."].map(r => r.slice(0, 24)), 0, 0);
  if (look.hat === 'flowers'){ const cols = ['P', 'y', 'w', 'P', 'y']; [5, 8, 11, 14, 17].forEach((fx, i) => put([".k.", "k" + cols[i] + "k", ".k."], fx, 3 + (i === 0 || i === 4 ? 1 : 0))); put(["g", "g"], 7, 4); put(["g"], 10, 3); put(["g"], 13, 3); put(["g", "g"], 16, 4); }
  if (look.hat === 'catears'){ const e = ["k...", "kk..", "kPk.", "kPPk"]; put(e, 5, 1); put(e.map(r => r.split('').reverse().join('')), 15, 1); }
  if (look.hat === 'bunnyears'){ const e = [".kk.", "kwwk", "kwPk", "kwPk", "kwPk", "kwwk"]; put(e, 7, -2); put(e, 13, -2); }
  if (look.hat === 'headphones'){ put(["......kkkkkkkkkkkk......", ".....kcccccccccccck.....", "....kck..........kck...."], 0, 2); put(["kk", "kcc", "kccc", "kccc", "kcc", "kk"].map(r => r.padEnd(4, '.')), 0, 8); put(["..kk", ".cck", "ccck", "ccck", ".cck", "..kk"], 20, 8); }
  if (look.hat === 'wizard'){ put(["...........k", "..........kvk", ".........kvvk", "........kvyvvk", ".......kvvvvvk", "......kvvvvyvvk", "....kkkkkkkkkkkkkk"], 1, -1); put(["kvvvvvvvvvvvvvvvvk"], 3, 6); }
  if (look.hat === 'party'){ put(["...ky", "..kyk", "..kPk", ".kPyk", ".kyPk", "kPyPyk", "kkkkkk"], 9, -1); }
  if (look.hat === 'princess'){
    put([".........kk", "........kPPk", "........kPwk", ".......kPPPPk", ".......kPPwPk", "......kPPPPPPk", ".....kkyyyyyykk"], 2, -1);
    put(["kXk", "kXXk", ".kXXk", ".kXXk", "..kXk", "..kXk", "..kk"], 17, 3);
  }
  if (look.hat === 'goggles'){
    put(["kkkkkkkkkkkkkkkkkkkkkk"], 1, 7);
    put(["kkkk......kkkk"], 5, 6); put(["kcwck....kcwck"], 5, 7); put(["kcck......kcck"], 5, 8); put(["kkkk......kkkk"], 5, 9);
    for (let x = 0; x < W; x++){ if (g[8][x] === 'k' && (x < 4 || x > 19)) g[8][x] = '.'; }
  }
  if (look.extra === 'pearls') put(["w.w.w..w.w.w", ".....kk.....", "....kPPk....", ".....kk....."], 6, 18);
  let out = g.map(r => r.join(''));
  if (look.extra === 'wings' || look.extra === 'wand' || look.extra === 'balloon'){
    const G = out.map(r => ('...' + r + '...').split(''));
    const put2 = (rows, ox, oy, under) => rows.forEach((r, y) => { for (let x = 0; x < r.length; x++){ const c = r[x]; if (c === '.') continue; const Y = oy + y, X = ox + x; if (Y < 0 || Y >= G.length || X < 0 || X >= 30) continue; if (under && G[Y][X] !== '.') continue; G[Y][X] = c; } });
    if (look.extra === 'wings'){ const wg = ["..kk...", ".kZZk..", "kZwZZk.", "kZZZZZk", ".kZZZZk", "..kZZk.", ".kZZk..", "kZZk...", ".kk...."]; put2(wg, 0, 15, true); put2(wg.map(r => r.split('').reverse().join('')), 23, 15, true); }
    if (look.extra === 'balloon'){ put2(["..kkk..", ".kPPPk.", "kPwPPPk", "kPwPPPk", "kPPPPPk", ".kPPPk.", "..kPk..", "...k...", "...k...", "..k....", "..k....", ".k.....", ".k.....", "k......", "k......"], 22, 3); }
    if (look.extra === 'wand'){ put2(["...k...", "..kyk..", "kkyyykk", ".kywyk.", "..kyk..", ".k.k.k."], 21, 9); put2(["kw", "k", "k", "k"].map(r => r), 24, 15); put2(["k", "k"], 23, 18); }
    out = G.map(r => r.join(''));
  }
  return out;
}
function avatarPal(look){
  const sk = SKINS[look.skin] || SKINS[0], hc = HAIRCOLS[look.hairCol] || HAIRCOLS[0];
  const cc = look.col || '#ff5c7a';
  const isRain = look.clothes === 'rainbow';
  const second = look.clothes === 'cape' ? '#4f5fd1' : look.clothes === 'tutu' ? shade(cc, .45) : (look.clothes === 'overalls' || look.clothes === 'skirt') ? '#fff3c4' : null;
  return Object.assign({}, PAL, IP, {
    s: sk[0], S: sk[1], h: hc[0], H: hc[1], b: cc, B: shade(cc, -.3),
    q: second || cc, Q: shade(second || cc, -.25), t: second || '#fff3c4', j: '#3f5fa8',
    r: '#ff4f6d', e: '#2a1440', p: '#ff8fb0', w: '#ffffff', y: '#ffd23f',
    c: look.hat === 'goggles' ? '#7fdcff' : (look.hatCol || '#3fb6ff'), C: shade(look.hatCol || '#3fb6ff', -.3),
    P: '#ff4f9a', k: '#2a1440', v: look.hat === 'wizard' ? '#6a4bd1' : '#b57bff', o: isRain ? '#ff9a3c' : '#ff9a3c', u: '#3fb6ff', Z: '#c8f0ff', X: '#ffe6f6', g: '#6fdc5a'
  });
}
function avatarSvg(look, px){ return gridSvg(avatarGrid(look), px, avatarPal(look)); }
/* Small round portrait (head only) */
function headSvg(look, size){
  const rows = avatarGrid(Object.assign({}, look, {extra: 'none'})).slice(0, 18);
  const px = size / 20;
  return `<div class="head" style="width:${size}px;height:${size}px">${gridSvg(rows, px, avatarPal(look)).replace('<svg ', `<svg style="margin-left:${-2*px}px;margin-top:${-1*px}px" `)}</div>`;
}

/* Pixel planet drawn on a small canvas then scaled up */
function planetCanvas(d, cols, scale, opts = {}){
  const pad = opts.ring ? Math.round(d * .45) : 2;
  const w = d + pad * 2, h = d + 4;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const cx = w / 2, cy = h / 2, r = d / 2;
  const ring = (front) => { if (!opts.ring) return; x.fillStyle = opts.ring;
    for (let a = 0; a < 720; a++){ const t = a / 720 * Math.PI * 2; const px = cx + Math.cos(t) * (r + pad - 2), py = cy + Math.sin(t) * (r * .28) - Math.cos(t) * r * .12;
      const isFront = Math.sin(t) > 0; if (isFront !== front) continue; x.fillRect(Math.floor(px), Math.floor(py), 2, 1); } };
  ring(false);
  for (let y = 0; y < h; y++) for (let X = 0; X < w; X++){
    const dx = X + .5 - cx, dy = y + .5 - cy, dist = Math.hypot(dx, dy);
    if (dist > r) continue;
    if (dist > r - 1){ x.fillStyle = K; x.fillRect(X, y, 1, 1); continue; }
    const lx = (dx + r * .4) / r, ly = (dy + r * .4) / r; const l = Math.hypot(lx, ly);
    let col = l < .45 ? cols[0] : l < 1.05 ? cols[1] : cols[2];
    if (Math.abs(Math.sin((dy / r) * 5 + 1)) < .14 && l > .3) col = shade(col, -.12);
    x.fillStyle = col; x.fillRect(X, y, 1, 1);
  }
  x.fillStyle = '#ffffffcc'; x.fillRect(Math.floor(cx - r * .45), Math.floor(cy - r * .5), 2, 1); x.fillRect(Math.floor(cx - r * .55), Math.floor(cy - r * .4), 1, 2);
  ring(true);
  const big = document.createElement('canvas'); big.width = w * scale; big.height = h * scale;
  big.style.cssText = `width:${w*scale}px;height:${h*scale}px;image-rendering:pixelated;display:block`;
  const X2 = big.getContext('2d'); X2.imageSmoothingEnabled = false; X2.drawImage(c, 0, 0, w * scale, h * scale);
  return big;
}

/* The floating island the Star Port sits on */
function groundCanvas(){
  const w = 236, h = 50, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const cx = 118, top = 13, rx = 108, ry = 11;
  const inTop = (X, Y, rr, ryy) => ((X + .5 - cx) / rr) ** 2 + ((Y + .5 - top) / ryy) ** 2 <= 1;
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++){
    // underside: a rock that narrows downwards
    const depth = Y - top; const half = rx * Math.max(0, 1 - Math.pow(Math.max(depth, 0) / 34, 1.6));
    const under = depth >= 0 && Math.abs(X + .5 - cx) < half;
    if (inTop(X, Y, rx + 1, ry + 1) || under){ x.fillStyle = K; x.fillRect(X, Y, 1, 1); }
  }
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++){
    const depth = Y - top; const half = rx * Math.max(0, 1 - Math.pow(Math.max(depth, 0) / 34, 1.6)) - 1;
    if (depth >= 0 && Math.abs(X + .5 - cx) < half){ const band = Math.floor((depth + (X % 7 === 0 ? 1 : 0)) / 6) % 2; x.fillStyle = band ? '#5a2fb0' : '#6a3fc8'; if ((X * 7 + Y * 3) % 23 === 0) x.fillStyle = '#8a5ae0'; x.fillRect(X, Y, 1, 1); }
    if (inTop(X, Y, rx, ry)){ x.fillStyle = inTop(X, Y + 2, rx - 4, ry - 2) ? '#a8ffbf' : '#5fd88a'; x.fillRect(X, Y, 1, 1); }
  }
  const lights = ['#ff6fd8', '#ffd23f', '#3fb6ff'];
  for (let i = 0; i < 26; i++){ const a = Math.PI * (i / 25); const X = Math.round(cx - (rx - 2) * Math.cos(a)), Y = Math.round(top + (ry + 1) * Math.sin(a)); x.fillStyle = lights[i % 3]; x.fillRect(X - 1, Y, 2, 2); }
  const big = document.createElement('canvas'); big.width = w * 4; big.height = h * 4; big.style.cssText = `width:${w*4}px;height:${h*4}px;image-rendering:pixelated;display:block`;
  const X2 = big.getContext('2d'); X2.imageSmoothingEnabled = false; X2.drawImage(c, 0, 0, w * 4, h * 4); return big;
}

/* Simple shapes for Lift-off (pixel grids) */
function shapeGrid(kind, n = 11){
  const g = [];
  if (kind === 'rectangle'){ const w = 16, h = 8; for (let y = 0; y < h; y++){ let r = ''; for (let x = 0; x < w; x++) r += (x === 0 || y === 0 || x === w - 1 || y === h - 1) ? 'k' : 'f'; g.push(r); } return g; }
  for (let y = 0; y < n; y++){ let r = ''; for (let x = 0; x < n; x++){
    const cx = x + .5 - n / 2, cy = y + .5 - n / 2; let inside = false, edge = false;
    if (kind === 'circle'){ const d = Math.hypot(cx, cy); inside = d <= n / 2; edge = d > n / 2 - 1.1; }
    if (kind === 'square'){ inside = true; edge = x === 0 || y === 0 || x === n - 1 || y === n - 1; }
    if (kind === 'triangle'){ const half = (y + 1) / n * n / 2; inside = Math.abs(cx) <= half; edge = inside && (Math.abs(cx) > half - 1.1 || y === n - 1); }
    if (kind === 'heart'){ const X = cx / (n / 2) * 1.2, Y = -cy / (n / 2) * 1.2 + .2; inside = (X * X + Y * Y - 1) ** 3 - X * X * Y ** 3 <= 0; edge = false; }
    r += inside ? (edge ? 'k' : 'f') : '.'; } g.push(r); }
  if (kind === 'heart'){ // add outline
    const o = g.map(r => r.split('')); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){ if (o[y][x] !== 'f') continue; if ([[1,0],[-1,0],[0,1],[0,-1]].some(([a, b]) => (g[y + b] || '')[x + a] !== 'f' && (g[y + b] || '')[x + a] !== 'k')) o[y][x] = 'k'; } return o.map(r => r.join(''));
  }
  return g;
}
function shapeSvg(kind, col, px){ const rows = kind === 'star' ? IT.star : shapeGrid(kind); const pal = kind === 'star' ? IP : {k: K, f: col}; return gridSvg(rows, px, Object.assign({}, IP, pal, kind === 'star' ? {y: col} : {})); }

/* The boss: a grumpy space blob with a crown */
const BOSS = mirror([
  "......k.k.k.","......kykyky","......kyyyyy","......kkkkkk",
  "....kkkvvvvv","..kkvvvvvvvv",".kvvwvvvvvvv",".kvwvvvvvvvv","kvvvvkkvvvvv","kvvvkkwkvvvv","kvvvkkkkvvvv",
  "kvvvvvvvvvvv","kvvvvvvvkkkk","kvvvvvvkwkwk","kVvvvvvvkkkk",".kVvvvvvvvvv","..kVVvvvvvvv","...kkVVVVVVV","....kkkkkkkk"]);
function bossSvg(px, pal){ return gridSvg(BOSS, px, Object.assign({}, IP, {v: '#ff5c9a', V: '#c22a6a', y: '#ffd23f'}, pal || {})); }
