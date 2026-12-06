"use strict";
const PAL = {k:'#2a1440', w:'#ffffff', s:'#ffd7b8', S:'#f0b48e', h:'#6b3f22', H:'#a8683a', b:'#3fb6ff', B:'#1f78d1', y:'#ffd23f', r:'#ff4f6d', e:'#2a1440', p:'#ff8fb0', g:'#7cf29a', G:'#ffffffb0', D:'#3fbf6a', o:'#ff9a3c', v:'#b57bff', c:'#bff3ff', n:'#8a8fa8', W:'#fbf8ff', V:'#d9cff5', P:'#ff6fd8', L:'#ffffffc0', R:'#c22a4a', V2:'#ffd6f4'};
function mirror(half){ return half.map(r => r + r.split('').reverse().join('')); }
const SPR = {
  explorer: mirror(["......kkkk","....kkhhhh","...khhhhhh","..khhHHhhh",".khhHhhhhh",".khhhhhhhh","khhhhhsshh","khhsssssss","khssssssss","khsseessss","khssewssss","khsseessss","ksppsssssk",".kSsssssss","..kkkkkkkk","....kbbbbb","...kbbbbby","..ksbbbbbb","..kkbBbbbb","....kBBBBB","....kbbk..","....kbbk..","...kwwwk..","...kkkkk.."]),
  explorerG: mirror(["......kkkk","....kkhhhh","...khhhhhh","..khhHHhhh",".khhHhhhhh",".khhhhhhhh","khhhhhsshh","khhsssssss","khssssssss","khsseessss","khssewssss","khsseessss","khppsssssk","khhSssssss","khhhkkkkkk",".khhkbbbbb",".krrkbbbbb","..kksbbbbb","...kbbbbbb","..kbbbbbbb",".kbbbbbbbb",".kkkkkkkkk","....ksk...","...kwwk..."]),
  dragon: mirror(["..k.....",".kyk....","..kk.kkk","....kvvv","kk.kvvvv","kVkvvvvv","kVkvveev","kVVkvewv","kVVkpvvk",".kVkvvvv","..kkvccc","...kvccc","...kvvcc","...kvvkk","...kkk.."]),
  bunny: mirror(["..kk....",".kWWk...",".kWpk...",".kWpk...",".kWWk...",".kWWkkkk","kWWWWWWW","kWLWWWWW","kWWeeWWW","kWWewWWW","kWppWWWk","kWWWWWWW",".kVWWWWW",".kVVkVVV","..kkkkkk"]),
  blob: mirror(["....kkkk","..kkgggg",".kgLLggg","kggLgggg","kggggggg","kggeeggg","kggewggg","kgppgggk","kggggggg","kDgggggg",".kDDDDDD","..kkkkkk"]),
  crown: mirror(["k..k..","ky.kyk","kyykyy","kyrkyy","kkkkkk"]),
  bag: mirror(["...kkk","..k...","kkkkkk","kyyyyy","kyyyyy","kyyyyy","kyyyyy","kkkkkk"]),
  book: mirror(["kkkkkk","kPPPPP","kPwwww","kPPPPP","kPwwww","kPPPPP","kkkkkk"]),
  pencil: ["..........kk",".........kpk","........kyyk",".......kyyk.","......kyyk..",".....kyyk...","....kyyk....","...kyyk.....","..kssk......","..kkk.......",".kk.........","k..........."],
  star: ["....kk....","...kyyk...","...kyyk...","kkkkyykkkk","kyyyyyyyyk",".kyyyyyyk.","..kyyyyk..",".kyykkyyk.",".kyk..kyk.",".kk....kk."],
  coin: ["..kkkkkk..",".kyyyyyyk.","kyyooooyyk","kywoyyyoyk","kywoyyyook","kyyoyyyook","kyyooooook",".kyyyyoook.","..kkkkkk.."].map(r => r.slice(0, 10)),
  lock: ["..kkkk..",".kwwwwk.",".kw..wk.",".kw..wk.","kkkkkkkk","kyyyyyyk","kyykkyyk","kyykkyyk","kyyyyyyk","kkkkkkkk"],
};
function sprite(name, px, pal){ const rows = SPR[name]; const P = Object.assign({}, PAL, pal||{}); const h = rows.length, w = rows[0].length;
  let s = `<svg class="spr" width="${w*px}" height="${h*px}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">`;
  rows.forEach((r,y)=>{ for(let x=0;x<r.length;x++){ const c=r[x]; if(c!=='.') s+=`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${P[c]}"/>`; } });
  return s+'</svg>'; }
const RED={b:'#ff5c7a',B:'#c22a4a',h:'#2a1440',H:'#5a3a8a'};

const IP={k:'#2a1440',w:'#ffffff',r:'#ff4f6d',R:'#c22a4a',g:'#6fdc5a',G:'#2f9a4a',y:'#ffe14d',Y:'#e0a800',o:'#ff9a3c',O:'#d9661c',t:'#f0c27e',T:'#b8763e',d:'#6b3f22',p:'#ffb3d6',P:'#ff4f9a',v:'#b57bff',V:'#7a3fd1',u:'#7fdcff',U:'#2f8fe0',z:'#eeeaf7',n:'#a7a1bf',q:'#fff1c9',x:'#3a2a5a'};
const IT={
sun:["......y......",".y....y....y.","..y.kkkkk.y..","...kyyyyyk...","..kyyyyyyYk..","..kyyyyyyYk..","yykyyyyyyYkyy","..kyyyyyYYk..","..kyyyyYYYk..","...kYYYYYk...","..y.kkkkk.y..",".y....y....y.","......y......"],
note:["....kkkk","...kwwwk","...kwkkk","...kwk..","...kwk..","...kwk..",".kkkwk..","kwwwwk..","kwwwwk..",".kkkk..."],
watch:["....kkk....","....kyk....","..kkkkkkk..",".kwwwwwwwk.","kwwwwkwwwwk","kwwwwkwwwwk","kwwwwkkkwwk","kwwwwwwwwwk","kwwwwwwwwwk",".kwwwwwwwk.","..kkkkkkk.."],
heart:[".kkk.kkk.","kPPPkPpPk","kPPPPPpwk","kPPPPPPPk",".kPPPPPk.","..kPPPk..","...kPk...","....k...."],
bucket:["...kkkk...","..k....k..",".kkkkkkkk.",".kuuuuuuk.",".kuwuuuUk.",".kuwuuuUk.","..kuuuUk..","..kuuuUk..","..kkkkkk..","........u.","........uu"],
rubber:["....kkkkk","...kPPPPk","..kPpPPkk",".kPPPPkzk","kkkkkkzzk","kzzzzkzk.","kzzzzkk..","kkkkkk..."],
apple:["......kk.kk","....kkGkkgk","...krrkGkkk","..krwrrkrrk.",".krwwrrrrrrk",".krwrrrrrrRk","krrrrrrrrrrRk","krrrrrrrrrrRk","krrrrrrrrrRRk",".krrrrrrrrRk",".kRrrrrrrRRk","..kRRRRRRRk","...kkkkkkk"],
banana:["..........kk",".........kdk",".........kyk","........kyyk","........kyYk",".......kyyYk",".......kyyYk","......kyyYk",".....kyyyYk","...kkyyyYk","kkkyyyyYYk","kYyyyYYkk",".kkYYYkk","...kkk"],
carrot:["......kk.kk",".....kGgkgGk","......kGgGk",".....kkkGkk","....koookk","....kooOk","...kowooOk","...kooOOk","..koooOk","..kowoOk",".kooOk",".koOk","kOk","kk"],
grapes:["......kk","....kkGkk","...kgGkGgk","..kvvkkkvvk",".kvwvkvvvVk",".kvvVkvwvVk","..kkvvvVkk","..kvwvkvvVk","..kvvVkvvVk","...kkvvVkk","....kvvVk","....kVVk",".....kk"],
strawberry:["...k.kk.k","..kGkGGkGk",".kkgGGGgkk",".krrrGrrrk","krwrrrrrrRk","krrryrryrRk","krryrrrrRRk",".krrrryrRk",".krryrrRRk","..krrrRRk","..kRrRRk","...kRRk","....kk"],
milk:["...kkkkk","..kwwwwwk","..kuuuuuk",".kwwwwwwwk","kwwwwwwwnk","kwuuuuuunk","kwuwwwwunk","kwuwkkwunk","kwuwwwwunk","kwuuuuuunk","kwwwwwwwnk","kwwwwwwwnk","knnnnnnnnk",".kkkkkkkk"],
juice:["......kk",".....kzk","..kkkkzkkk","..kggggggk","..kgwgggGk","..kggggggk","..kyyyyyyk","..kyokkyYk","..kyookyYk","..kyyyyyYk","..kggggggk","..kgggggGk","..kGGGGGGk","..kkkkkkkk"],
bread:["...kkkkkk","..ktttttTk",".ktqtttttTk","ktqqttttttTk","kttttttttTTk","kTtttttttTTk",".kqqqqqqqqk",".kqqqqqqqtk",".kqqqqqqqtk",".kqqqqqqqtk",".kqqqqqqqtk",".kTTTTTTTTk","..kkkkkkkk"],
cheese:[".........kk",".......kkyyk",".....kkyyyyk","...kkyyyyyyk",".kkyyyyyyyyk","kkkkkkkkkkyk","kyyyyYyyyykk","kyYyyyyyYyyk","kyyyyyyyyyyk","kyyyYyyyyYyk","kyyyyyyyyyyk","kYYYYYYYYYYk","kkkkkkkkkkkk"],
egg:["...kkkk","..kqqqqk",".kqwqqqqk",".kqwqqqqk","kqwqqqqqtk","kqqqqqqqtk","kqqqqqqqtk","kqqqqqqttk",".kqqqqqttk",".kqqqqttk","..kttttk","...kkkk"],
cookie:["...kkkkk","..kttttTk",".ktdtttdTk","ktttttttTTk","ktdttdttdTk","kttttttttTk","kttdttttdTk","ktttttdttTk","kTdttttttTk",".kTTtdtTTk","..kTTTTTk","...kkkkk"],
icecream:["...kkkk","..kppppk",".kpwppPPk","kppppppPk","kpPpppPPk","kkpppPPkk",".kkkkkkk",".ktTtTtTk",".kTtTtTk","..ktTtTk","..kTtTk","...ktTk","...kTk","....k"],
donut:["...kkkkkk","..kPPPPPPk",".kPwPPyPPPk","kPPyPkkPuPPk","kPPPk..kPPPk","kPuPk..kPyPk","kPPPPkkPPPPk","ktPPyPPPuPtk",".kttPPPPPttk","..kttttttk","...kkkkkk"],
bone:[".kk.......kk.","kwwk.....kwwk","kwwwkkkkkwwwk",".kwwwwwwwwwk.","kwwwkkkkkwwnk","kwwk.....knnk",".kk.......kk."],
cupcake:["......kk",".....kRk","....kpppk","...kpwpppk","..kppppppPk",".kppPppPppPk",".kpppppppPPk",".kkkkkkkkkk","..kuUuUuUk","..kUuUuUuk","..kuUuUuUk","...kUuUuk","...kkkkk"],
basket:["....kkkkkkkk","...kk......kk","..kk........kk","kkkkkkkkkkkkkkkk","kPPPPPPPPPPPPPPk","kPwwPPwwPPwwPPPk",".kPPPPPPPPPPPPk",".kPwwPPwwPPwwPk",".kPPPPPPPPPPPPk","..kPPPPPPPPPPk","..kkkkkkkkkkkk"],
gift:[".kk..kk",".kyk.kyk","..kykyk","kkkkykkkkk","kPPPkyPPPk","kkkkkykkkk","kPPPkyPPPk","kPwPkyPPPk","kPPPkyPPPk","kPPPkyPPPk","kkkkkkkkkk"],
giftB:[".kk..kk",".krk.krk","..krkrk","kkkkrkkkkk","kuuukruuuk","kkkkkrkkkk","kuuukruuuk","kuwukruuuk","kuuukruuuk","kuuukruuuk","kkkkkkkkkk"],
bow:["kk......kk","kPkk..kkPk","kPPPkkPPPk","kPwPkkPPPk","kPPkPPkPPk",".kkkPPkkk.","...kPPk","..kPkkPk","..kPk.kPk","...k...k"],
rocket:["....kk","...kwwk","..kwrrwk","..kwwwwk",".kwwuuwwk",".kwuUuuwk",".kwwuuwwk",".kwwwwwwk","kkrwwwwrkk","krrkwwkrrk","kk.kook.kk","...koyok","....kyk","....kk"],
moon:["...kkkk","..kyyyyk",".kyyykk","kyyyk","kyyk","kyyk","kyyk","kyyyk","kYyyykk",".kYYyyyk","..kYYYYk","...kkkk"],
cat:["k......k","kk....kk","kyk..kyk","kyykkyyk","kyyyyyyyk","kykkyykkyk","kyykyykyyk","kyyyypyyyk","kyyykkyyyk",".kyyyyyyk","..kkkkkk"],
dino:[".....kkkk","....kggggk","....kgkggk","....kggggk","....kgggkk","kk..kggk","kgk.kgggk","kgkkgggggk",".kggggggk",".kgwwgggk","..kgggggk","...kgkkgk","...kkkkkk"],
ball:["...kkkk","..krrwwk",".krrrwwuk","krrrwwwuuk","krrwwwwuuk","kyywwwwggk","kyyywwwggk",".kyywwggk","..kyywgk","...kkkk"],
rainbow:["....kkkkkk","..kkrrrrrrkk",".krrooooooorrk","kroyyyyyyyyork","kroygggggyork","kroyguuuugyork","kroygu..ugyork","kroygu..ugyork","kkkkkk..kkkkkk"],
star:["....kk","...kyyk","...kyyk","kkkkyykkkk","kyyyyyyyyk",".kyyyyyyk","..kyyyyk",".kyykkyyk",".kyk..kyk",".kk....kk"],
bulb:["..kkkk",".kyyyyk","kyywyyyk","kywyyyyk","kyyyyyyk",".kyyyyk","..kyyk","..knnk","..kzzk","...kk"],
};
const MOOD={
happy:{f:'#ffe14d',rows:["...kkkkkk","..kffffffk",".kffffffffk","kffkffffkffk","kffkffffkffk","kffffffffffk","kfkffffffkfk","kffkkkkkkffk",".kffkrrkffk","..kffffffk","...kkkkkk"]},
ok:{f:'#9cf09a',rows:["...kkkkkk","..kffffffk",".kffffffffk","kffkffffkffk","kffkffffkffk","kffffffffffk","kffffffffffk","kffkkkkkkffk",".kffffffffk","..kffffffk","...kkkkkk"]},
meh:{f:'#bfe8ff',rows:["...kkkkkk","..kffffffk",".kffffffffk","kffffffffffk","kfkkffffkkfk","kffffffffffk","kffffffffffk","kfffkkkkfffk",".kffffffffk","..kffffffk","...kkkkkk"]},
sad:{f:'#8fc8ff',rows:["...kkkkkk","..kffffffk",".kffffffffk","kfkffffffkfk","kffkffffkffk","kffkffffkffk","kfuffffffffk","kffffkkffffk",".kffkffkffk","..kffffffk","...kkkkkk"]},
angry:{f:'#ff7a8a',rows:["...kkkkkk","..kffffffk",".kfkffffkfk","kfffkffkfffk","kffkffffkffk","kffkffffkffk","kffffffffffk","kfffkkkkfffk",".kfkffffkfk","..kffffffk","...kkkkkk"]},
};
function isprite(name,px){const rows=IT[name];return gridSvg(rows,px,IP);}
function msprite(name,px){const m=MOOD[name];return gridSvg(m.rows,px,Object.assign({},IP,{f:m.f}));}
function gridSvg(rows,px,P){const w=Math.max(...rows.map(r=>r.length)),h=rows.length;let s=`<svg class="spr" width="${w*px}" height="${h*px}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">`;rows.forEach((r,y)=>{for(let x=0;x<r.length;x++){const c=r[x];if(c!=='.'&&P[c])s+=`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${P[c]}"/>`;}});return s+'</svg>';}

const K='#2a1440';
function shade(hex,f){const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;if(f<0){r*=1+f;g*=1+f;b*=1+f}else{r+=(255-r)*f;g+=(255-g)*f;b+=(255-b)*f}return '#'+[r,g,b].map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')}
const GS={'1':[".#.","##.",".#.",".#.","###"],'2':["##.","..#",".#.","#..","###"],'3':["##.","..#",".#.","..#","##."],'6':["###","#..","###","#.#","###"],'9':["###","#.#","###","..#","###"]};
const GL={'0':[".###.","#...#","#..##","#.#.#","##..#","#...#",".###."],'4':["...#.","..##.",".#.#.","#..#.","#####","...#.","...#."],'5':["#####","#....","####.","....#","....#","#...#",".###."],'6':[".###.","#....","####.","#...#","#...#","#...#",".###."],'7':["#####","....#","...#.","..#..",".#...",".#...",".#..."],'8':[".###.","#...#","#...#",".###.","#...#","#...#",".###."],'9':[".###.","#...#","#...#",".####","....#","...#.",".##.."],'1':["..#..",".##..","..#..","..#..","..#..","..#..",".###."],'2':[".###.","#...#","....#","...#.","..#..",".#...","#####"],'3':["####.","....#","....#",".###.","....#","....#","####."],'A':[".###.","#...#","#...#","#####","#...#","#...#","#...#"],'B':["####.","#...#","#...#","####.","#...#","#...#","####."],'C':[".####","#....","#....","#....","#....","#....",".####"],'?':[".###.","#...#","....#","...#.","..#..",".....","..#.."],'$':["..#..",".####","#.#..",".###.","..#.#","####.","..#.."],'中':["...#...","#######","#..#..#","#..#..#","#######","...#...","...#..."]};
class PB{constructor(w,h){this.w=w;this.h=h;this.g=Array(w*h).fill(null)}
 set(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<this.w&&y<this.h)this.g[y*this.w+x]=c}
 rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c)}
 box(x,y,w,h,c){this.rect(x,y,w,h,K);this.rect(x+1,y+1,w-2,h-2,c);this.rect(x+1,y+1,w-2,1,shade(c,.45));this.rect(x+w-2,y+2,1,h-3,shade(c,-.22));this.rect(x+1,y+h-2,w-2,1,shade(c,-.22))}
 circ(cx,cy,r,c){for(let y=Math.floor(cy-r-1);y<=cy+r+1;y++)for(let x=Math.floor(cx-r-1);x<=cx+r+1;x++){if((x+.5-cx)**2+(y+.5-cy)**2<=r*r)this.set(x,y,c)}}
 ball(cx,cy,r,c){this.circ(cx,cy,r+1,K);this.circ(cx,cy,r,c);this.circ(cx-r*.35,cy-r*.35,r*.3,shade(c,.5))}
 glyph(ch,x,y,c){(GL[ch]||[]).forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='#')this.set(x+i,y+j,c)})}
 text(s,x,y,c){let cx=x;for(const ch of s){this.glyph(ch,cx,y,c);cx+=(GL[ch]?GL[ch][0].length:5)+1}}
 door(x,y,c){this.rect(x,y,8,11,K);this.rect(x+1,y+1,6,10,c);this.set(x,y,null);this.set(x+7,y,null);this.set(x+1,y+1,K);this.set(x+6,y+1,K);this.set(x+5,y+6,'#ffe14d')}
 small(ch,x,y,c){(GS[ch]||[]).forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='#')this.set(x+i,y+j,c)})}
 line(x0,y0,x1,y1,t,c){const n=Math.ceil(Math.hypot(x1-x0,y1-y0)*2);for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,y=y0+(y1-y0)*k/n;this.circ(x,y,t/2,c)}}
 outline(){const o=[];for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){if(this.g[y*this.w+x])continue;const n=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const X=x+dx,Y=y+dy;return X>=0&&Y>=0&&X<this.w&&Y<this.h&&this.g[Y*this.w+X]&&this.g[Y*this.w+X]!==K});if(n)o.push([x,y])}o.forEach(([x,y])=>this.set(x,y,K))}
 canvas(scale){const c=document.createElement('canvas');c.width=Math.floor(this.w*scale);c.height=Math.floor(this.h*scale);c.style.cssText=`width:${this.w*scale}px;height:${this.h*scale}px;image-rendering:pixelated;display:block`;const x=c.getContext('2d');for(let j=0;j<this.h;j++)for(let i=0;i<this.w;i++){const v=this.g[j*this.w+i];if(v){x.fillStyle=v;const x0=Math.floor(i*scale),y0=Math.floor(j*scale);x.fillRect(x0,y0,Math.floor((i+1)*scale)-x0,Math.floor((j+1)*scale)-y0)}}return c}}
const BLD={
 tower(){const p=new PB(40,56);p.rect(20,2,1,9,K);p.rect(21,2,7,4,'#ff4f6d');p.outline();
  p.box(12,10,17,13,'#22d3b0');p.text('3',18,13,'#ffffff');
  p.box(8,22,25,14,'#ff6fd8');p.text('2',18,26,'#ffffff');
  p.box(3,35,35,20,'#ffd23f');p.text('1',8,41,K);p.door(23,44,'#3fb6ff');return p},
 mushroom(){const p=new PB(40,56);p.box(12,28,17,27,'#fff1c9');p.door(16,44,'#ff9a3c');p.ball(20,35,3,'#7fdcff');
  for(let y=4;y<=30;y++)for(let x=0;x<40;x++){const dx=(x+.5-20)/19.5,dy=(y+.5-30)/25;if(dx*dx+dy*dy<=1&&y<30)p.set(x,y,'#ff4f6d')}
  p.rect(1,29,38,2,'#c22a4a');p.outline();p.circ(7,24,2.5,'#fff');p.circ(33,24,2.5,'#fff');p.circ(12,9,2,'#fff');p.circ(28,9,2,'#fff');p.circ(20,6,1.5,'#fff');
  p.rect(8,14,25,9,K);p.rect(9,15,23,7,'#ffffff');p.text('ABC',12,15,'#ff4f6d');return p},
 clock(){const p=new PB(40,56);p.ball(7,9,5,'#ffd23f');p.ball(32,9,5,'#ffd23f');p.rect(17,4,6,3,K);p.rect(19,6,2,3,K);
  p.rect(8,49,4,6,K);p.rect(28,49,4,6,K);p.rect(9,50,2,4,'#7a3fd1');p.rect(29,50,2,4,'#7a3fd1');
  p.circ(20,31,19.5,K);p.circ(20,31,18.5,'#b57bff');p.circ(12,21,3.5,'#d9b8ff');p.circ(20,31,15.5,K);p.circ(20,31,14.5,'#ffffff');
  p.small('1',16,18,K);p.small('2',20,18,K);p.small('3',30,29,K);p.small('6',19,40,K);p.small('9',7,29,K);
  [[27,22],[13,22],[27,40],[13,40]].forEach(([x,y])=>p.rect(x,y,2,2,'#b57bff'));
  p.line(20,31,20,22,2.4,'#ff4f9a');p.line(20,31,27,31,2.6,'#2f8fe0');p.circ(20,31,2,K);return p},
 bigclock(){const p=new PB(84,84);const c=42;p.circ(c,c,41.5,K);p.circ(c,c,40.5,'#ffd23f');p.circ(c,c,36.5,K);p.circ(c,c,35.5,'#ffffff');
  for(let h=1;h<=12;h++){const a=h*Math.PI/6;const r=h>=10?28:27;const x=c+(h==11?r+1:r)*Math.sin(a),y=c-r*Math.cos(a);const t=String(h);const w=t.length*6-1+(h==11?-2:0);p.text(t,Math.round(x-w/2),Math.round(y-3.5),K)}
  for(let m=0;m<60;m++){if(m%5)continue;const a=m*Math.PI/30;p.rect(Math.round(c+33*Math.sin(a))-1,Math.round(c-33*Math.cos(a))-1,2,2,'#b57bff')}
  p.line(c,c,c,c+20,3.4,"#ff4f9a");p.circ(c,c+20,3.4,"#ff4f9a");const ha=3.5*Math.PI/6;p.line(c,c,c+17*Math.sin(ha),c-17*Math.cos(ha),4.2,'#2f8fe0');p.circ(c,c,3.5,K);return p},
 mart(){const p=new PB(40,56);p.box(2,20,36,35,'#7cf29a');
  for(let i=0;i<9;i++)p.rect(2+i*4,14,4,7,i%2?'#ffffff':'#ff4f9a');p.rect(2,14,36,1,K);p.rect(2,21,36,1,K);for(let i=0;i<9;i++){p.set(3+i*4,21,i%2?'#ffffff':'#ff4f9a');p.set(4+i*4,21,i%2?'#ffffff':'#ff4f9a')}
  p.box(5,25,15,13,'#bff3ff');p.rect(7,33,11,1,'#c98a5a');p.circ(10,31,2,'#ff4f6d');p.rect(14,29,2,4,'#ff9a3c');p.door(25,44,'#ff4f9a');
  p.ball(20,7,6,'#ffd23f');p.glyph('$',18,4,'#c27a00');p.outline();return p},
 pagoda(){const p=new PB(40,56);const G='#ffd23f',Rd='#ff4f6d';
  const roof=(y,ws)=>{ws.forEach((w,k)=>{p.rect(20-w/2,y+k,w,1,G)});const w=ws[ws.length-1];p.rect(20-w/2,y+ws.length,w,1,K);p.rect(20-w/2-1,y+ws.length-2,1,2,G);p.rect(20+w/2,y+ws.length-2,1,2,G);p.rect(20-w/2-2,y+ws.length-3,1,1,G);p.rect(20+w/2+1,y+ws.length-3,1,1,G)};
  p.rect(19,0,2,4,G);
  roof(4,[8,12,16,20]);p.rect(12,9,16,9,Rd);p.rect(14,10,12,7,'#fff1c9');p.glyph('中',16,10,'#c22a4a');p.rect(13,10,1,8,shade(Rd,-.25));p.rect(26,10,1,8,shade(Rd,-.25));
  roof(18,[18,22,26,30]);p.rect(8,23,24,9,Rd);p.rect(11,25,4,5,'#fff1c9');p.rect(25,25,4,5,'#fff1c9');p.rect(18,25,4,5,'#fff1c9');
  roof(32,[26,30,34,38]);p.rect(5,37,30,18,Rd);p.rect(5,37,30,1,shade(Rd,.35));p.door(16,44,'#7a1030');p.rect(8,41,5,6,'#fff1c9');p.rect(27,41,5,6,'#fff1c9');
  p.outline();[[1,34],[38,34],[3,20],[36,20]].forEach(([x,y])=>{p.rect(x,y+1,1,2,K);p.circ(x+.5,y+5,2.2,K);p.circ(x+.5,y+5,1.5,'#ff2f4f')});return p},
 dome(){const p=new PB(40,56);p.rect(19,0,2,6,K);p.ball(20,2,2,'#ffd23f');
  const V='#b57bff';p.rect(3,14,31,41,V);p.circ(18.5,14,6,V);p.circ(34,33,6,V);p.rect(4,15,12,1,shade(V,.45));p.rect(32,16,1,38,shade(V,-.22));
  p.outline();p.ball(18,29,8,'#fff1c9');p.glyph('?',16,26,'#ff4f9a');p.glyph('?',17,26,'#ff4f9a');p.door(14,44,'#ffd23f');return p},
};
function drawBuildings(root){(root||document).querySelectorAll('.pb').forEach(el=>{const p=BLD[el.dataset.b]();const c=p.canvas(+el.dataset.s||3.6);c.style.cssText+=';'+(el.getAttribute('style')||'');el.replaceWith(c)})}

function rng(seed){let s=seed;return()=>{s=(s*16807)%2147483647;return s/2147483647;}}
function sky(scr,seed){const w=240,h=150;const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const R=rng(seed*7919+13);
 const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#1a0848');g.addColorStop(.55,'#0d0a3a');g.addColorStop(1,'#071a52');x.fillStyle=g;x.fillRect(0,0,w,h);
 const neb=['#ff3fc8','#3fd8ff','#8a4bff','#ff7a3c','#22e0b0'];
 for(let i=0;i<5;i++){const cx=R()*w,cy=R()*h,r=30+R()*55;const col=neb[Math.floor(R()*neb.length)];const rg=x.createRadialGradient(cx,cy,0,cx,cy,r);rg.addColorStop(0,col+'5a');rg.addColorStop(.5,col+'22');rg.addColorStop(1,col+'00');x.fillStyle=rg;x.fillRect(0,0,w,h);}
 const d=x.getImageData(0,0,w,h),a=d.data;for(let i=0;i<a.length;i+=4){for(let k=0;k<3;k++)a[i+k]=Math.round(a[i+k]/24)*24;}x.putImageData(d,0,0);
 const sc=['#ffffff','#fff3a0','#a8f0ff','#ffc8f0'];
 for(let i=0;i<420;i++){x.fillStyle=sc[Math.floor(R()*4)];x.globalAlpha=.35+R()*.65;x.fillRect(Math.floor(R()*w),Math.floor(R()*h),1,1);}x.globalAlpha=1;
 for(let i=0;i<22;i++){const px=Math.floor(R()*w),py=Math.floor(R()*h),col=sc[Math.floor(R()*4)];x.fillStyle=col;x.fillRect(px,py,1,1);x.globalAlpha=.7;x.fillRect(px-1,py,1,1);x.fillRect(px+1,py,1,1);x.fillRect(px,py-1,1,1);x.fillRect(px,py+1,1,1);if(R()<.4){x.globalAlpha=.4;x.fillRect(px-2,py,1,1);x.fillRect(px+2,py,1,1);x.fillRect(px,py-2,1,1);x.fillRect(px,py+2,1,1);}x.globalAlpha=1;}
 // tiny distant planets
 for(let i=0;i<0;i++){const px=10+R()*(w-20),py=10+R()*(h-40),r=2+Math.floor(R()*3),col=neb[Math.floor(R()*5)];x.fillStyle=col;x.beginPath();x.arc(px,py,r,0,7);x.fill();x.fillStyle='#ffffff66';x.fillRect(Math.round(px-r/2),Math.round(py-r/2),1,1);}
 const big=document.createElement('canvas');big.width=960;big.height=600;big.style.cssText='position:absolute;left:0;top:0;width:960px;height:600px;image-rendering:pixelated';const X=big.getContext('2d');X.imageSmoothingEnabled=false;X.drawImage(c,0,0,960,600);
 big.className='sky';scr.insertBefore(big,scr.firstChild);}
