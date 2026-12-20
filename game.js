
(() => {
'use strict';
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87c8ef);
scene.fog = new THREE.Fog(0x9bc9df, 18, 34);
const camera = new THREE.PerspectiveCamera(75, innerWidth/innerHeight, .1, 100);
const renderer = new THREE.WebGLRenderer({antialias:false, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.15));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = false;
document.querySelector('#game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe4f5ff, 0x536044, 2.0));
const sun = new THREE.DirectionalLight(0xfff1cf, 2.1);
sun.position.set(-28, 48, 22); sun.castShadow = false; scene.add(sun);

const B = .5; // بلوک‌های نیم‌متری

function pixelTexture(base, accents, seed=1){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=48;
 const ctx=canvas.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,48,48);
 let n=seed>>>0;const rand=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296;};
 for(let i=0;i<520;i++){ctx.fillStyle=accents[Math.floor(rand()*accents.length)];const x=Math.floor(rand()*48),y=Math.floor(rand()*48),size=rand()<.78?1:2;ctx.fillRect(x,y,size,1+Math.floor(rand()*2));}
 // Distinctive pixel-art structure for common Minecraft block families.
 if(seed===4){ // stone: scattered angular mineral flecks
  for(let i=0;i<34;i++){const x=Math.floor(rand()*44),y=Math.floor(rand()*44);ctx.fillStyle=accents[i%accents.length];ctx.fillRect(x,y,3,1);ctx.fillRect(x+1,y+1,2,1);}
 }else if(seed===5){ // bark: long vertical grain
  for(let x=3;x<48;x+=7){ctx.fillStyle=accents[x%accents.length];ctx.fillRect(x,0,1,48);ctx.fillRect(x+1,rand()*48,1,7);}
 }else if(seed===9){ // planks: horizontal boards and seams
  for(let y=0;y<48;y+=12){ctx.fillStyle='#704729';ctx.fillRect(0,y,48,1);ctx.fillStyle='#d2a16b';ctx.fillRect(0,y+1,48,1);}
  for(let y=0;y<48;y+=12){const x=(y*7+9)%35;ctx.fillStyle='#68452c';ctx.fillRect(x,y+2,1,2);ctx.fillRect((x+1)%48,y+2,1,1);}
 }else if(seed===10){ // cobblestone: separated irregular stone tiles
  for(let y=3;y<48;y+=12)for(let x=2;x<48;x+=15){const ox=(y%24===3)?0:7;ctx.fillStyle='#454b50';ctx.fillRect((x+ox)%48,y,11,1);ctx.fillRect((x+ox)%48,y+1,1,7);}
 }else if(seed===11){ // brick: mortar lines and staggered joints
  for(let y=0;y<48;y+=12){ctx.fillStyle='#d2b09a';ctx.fillRect(0,y,48,1);const off=(y/12%2)*12;for(let x=off;x<48;x+=24)ctx.fillRect(x,y,1,12);}
 }else if(seed===7){ // sand: finer, sparse grains
  for(let i=0;i<160;i++){ctx.fillStyle=accents[Math.floor(rand()*accents.length)];ctx.fillRect(Math.floor(rand()*48),Math.floor(rand()*48),1,1);}
 }else if(seed===6){ // leaves: brighter clustered foliage pixels
  for(let i=0;i<75;i++){ctx.fillStyle=accents[Math.floor(rand()*accents.length)];const x=Math.floor(rand()*46),y=Math.floor(rand()*46);ctx.fillRect(x,y,2,2);}
 }
 const tex=new THREE.CanvasTexture(canvas);tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestMipmapNearestFilter;tex.colorSpace=THREE.SRGBColorSpace;return tex;
}
// Minecraft-style grass: a fully green, varied top; green turf over brown soil on the sides.
function grassTexture(kind){
 const c=document.createElement('canvas');c.width=c.height=48;
 const g=c.getContext('2d');let seed=kind==='top'?9182:2718;
 const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 if(kind==='top'){
  g.fillStyle='#659b3d';g.fillRect(0,0,48,48);
  const colors=['#78ad49','#548b34','#8ab957','#477c30','#a0c866','#5e9638'];
  for(let i=0;i<330;i++){g.fillStyle=colors[Math.floor(rand()*colors.length)];const x=Math.floor(rand()*48),y=Math.floor(rand()*48);g.fillRect(x,y,1+(rand()<.22?1:0),1+(rand()<.18?1:0));}
 }else if(kind==='side'){
  g.fillStyle='#795235';g.fillRect(0,0,48,48);
  const dirt=['#8b603b','#68452e','#a27449','#70492f','#96633b'];
  for(let i=0;i<300;i++){g.fillStyle=dirt[Math.floor(rand()*dirt.length)];const x=Math.floor(rand()*48),y=8+Math.floor(rand()*40);g.fillRect(x,y,1+(rand()<.2?1:0),1+(rand()<.15?1:0));}
  // Irregular turf edge rather than a perfectly straight stripe.
  for(let x=0;x<48;x++){
   const edge=6+Math.floor(rand()*4);
   g.fillStyle=rand()<.5?'#659b3d':'#72a947';g.fillRect(x,0,1,edge+1);
   g.fillStyle=rand()<.5?'#548b34':'#82b451';g.fillRect(x,edge,1,1);
  }
  for(let i=0;i<55;i++){const x=Math.floor(rand()*48),y=Math.floor(rand()*9);g.fillStyle=rand()<.5?'#477c30':'#8ab957';g.fillRect(x,y,1,1);}
 }else{
  g.fillStyle='#795235';g.fillRect(0,0,48,48);
  const dirt=['#8b603b','#68452e','#a27449'];
  for(let i=0;i<170;i++){g.fillStyle=dirt[Math.floor(rand()*dirt.length)];g.fillRect(Math.floor(rand()*48),Math.floor(rand()*48),1,1);}
 }
 const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestMipmapNearestFilter;t.colorSpace=THREE.SRGBColorSpace;return t;
}
const grassTopMap=grassTexture('top'),grassSideMap=grassTexture('side'),grassBottomMap=grassTexture('bottom');
const grassMaterials=[
 new THREE.MeshLambertMaterial({map:grassSideMap}),new THREE.MeshLambertMaterial({map:grassSideMap}),
 new THREE.MeshLambertMaterial({map:grassTopMap}),new THREE.MeshLambertMaterial({map:grassBottomMap}),
 new THREE.MeshLambertMaterial({map:grassSideMap}),new THREE.MeshLambertMaterial({map:grassSideMap})
];
const blockMaps={
 grass:pixelTexture('#57963b',['#76b94a','#427b30','#8acb53'],2),dirt:pixelTexture('#795033',['#8d603b','#68432e','#a27449'],3),
 stone:pixelTexture('#777d80',['#92999c','#62686b','#a5aaab'],4),wood:pixelTexture('#80502d',['#a87342','#59391f','#c08a50'],5),
 leaves:pixelTexture('#347b35',['#4d9b3d','#28642d','#70ad42'],6),sand:pixelTexture('#d5bd79',['#ead79a','#bca363','#f0dfa9'],7),
 water:pixelTexture('#358bc9',['#58b1e9','#2676b7','#80c8ed'],8),planks:pixelTexture('#a87543',['#c18d54','#80552f','#d3a36a'],9),
 cobble:pixelTexture('#666b70',['#858b8e','#4c5257','#a1a5a6'],10),brick:pixelTexture('#9c4e3e',['#bd6b52','#713c35','#d18a69'],11),
 glass:pixelTexture('#8bcbd9',['#d8f6f7','#6caebe','#ffffff'],12),coal:pixelTexture('#55585b',['#25282b','#777d80','#34383b'],13),
 iron:pixelTexture('#888d90',['#d0d4d5','#686f73','#b4b9bb'],14),gold:pixelTexture('#b78b2d',['#f2d45c','#8c641b','#ffea86'],15),
 diamond:pixelTexture('#36a9a8',['#8ff5e7','#23827f','#d0fff4'],16),
 granite:pixelTexture('#987b70',['#b99b8d','#70594f','#d0b1a1'],17),diorite:pixelTexture('#c4c2bd',['#eeeae1','#999b9b','#ffffff'],18),andesite:pixelTexture('#85898a',['#aeb1b0','#62696a','#d0d0cc'],19),mossy:pixelTexture('#666f55',['#87936a','#48543f','#9da77a'],20),obsidian:pixelTexture('#28243e',['#484064','#171626','#5d4c75'],21),netherrack:pixelTexture('#813e3e',['#a9574d','#5f2e38','#c16c5d'],22),magma:pixelTexture('#9c3e19',['#ff9b24','#5a2014','#e45a16'],23),glowstone:pixelTexture('#c49a43',['#ffe59a','#99702b','#fff1bb'],24),redstone:pixelTexture('#6f3838',['#d53e35','#9d2424','#ed6c50'],25),lapis:pixelTexture('#244d91',['#477bc5','#18366b','#7aa8e8'],26),emerald:pixelTexture('#159b62',['#54e6a0','#087047','#a0ffd1'],27),copper:pixelTexture('#a65d3e',['#d58a60','#75402f','#e9ad78'],28),quartz:pixelTexture('#e5dfd4',['#fffaf0','#c9c1b6','#ffffff'],29),bookshelf:pixelTexture('#79502e',['#a16a3b','#bd8a52','#5b3825'],30),furnace:pixelTexture('#55585b',['#85898a','#303438','#b1b2ad'],31),chest:pixelTexture('#98602c',['#c18a42','#65401f','#e1b45e'],32),anvil:pixelTexture('#41464d',['#858b91','#252a30','#aeb3b7'],33),torch:pixelTexture('#b7772c',['#ffe16a','#e94e20','#fff3a1'],34),fence:pixelTexture('#9b6b3e',['#c18d54','#684426','#dfb276'],35),door:pixelTexture('#98602f',['#c18a50','#694323','#e0b77a'],36),farmland:pixelTexture('#65472e',['#8a603a','#4b3526','#a57b4d'],37),wheat:pixelTexture('#bda13e',['#f0d56a','#8e762b','#d9be4e'],38),cactus:pixelTexture('#39834a',['#67b65e','#28653b','#94d477'],39),sponge:pixelTexture('#c2b54c',['#e8dc79','#928a38','#f5e99a'],40),prismarine:pixelTexture('#4d9b8e',['#79c6ae','#34766e','#a2d9bd'],41),coral:pixelTexture('#c65e75',['#f29a9b','#8f3c68','#ffc0a8'],42),tnt:pixelTexture('#b52e28',['#ed5142','#8e211d','#f2d2b0'],43)
};

const mats = {
 grass:grassMaterials,
 dirt:new THREE.MeshLambertMaterial({color:0xffffff,map:blockMaps.dirt}),
 stone:new THREE.MeshLambertMaterial({color:0xffffff,map:blockMaps.stone}),
 wood:new THREE.MeshLambertMaterial({color:0xffffff,map:blockMaps.wood}),
 leaves:new THREE.MeshLambertMaterial({color:0xffffff,map:blockMaps.leaves}),
 sand:new THREE.MeshLambertMaterial({color:0xffffff,map:blockMaps.sand}),
 water:new THREE.MeshLambertMaterial({color:0xffffff,map:blockMaps.water,transparent:true,opacity:.78}),
 planks:new THREE.MeshLambertMaterial({color:0xffffff,map:blockMaps.planks}),cobble:new THREE.MeshLambertMaterial({color:0xffffff,map:blockMaps.cobble}),brick:new THREE.MeshLambertMaterial({color:0xffffff,map:blockMaps.brick}),glass:new THREE.MeshLambertMaterial({color:0xffffff,map:blockMaps.glass,transparent:true,opacity:.48}),coal:new THREE.MeshLambertMaterial({color:0xffffff,map:blockMaps.coal}),iron:new THREE.MeshLambertMaterial({color:0xffffff,map:blockMaps.iron}),gold:new THREE.MeshLambertMaterial({color:0xffffff,map:blockMaps.gold}),diamond:new THREE.MeshLambertMaterial({color:0xffffff,map:blockMaps.diamond}),
};
const extraBlockIds=['granite','diorite','andesite','mossy','obsidian','netherrack','magma','glowstone','redstone','lapis','emerald','copper','quartz','bookshelf','furnace','chest','anvil','torch','fence','door','farmland','wheat','cactus','sponge','prismarine','coral','tnt'];
for(const id of extraBlockIds)mats[id]=new THREE.MeshLambertMaterial({color:0xffffff,map:blockMaps[id]});
// External texture pack: drop PNG/JPG/WEBP files into ./textures/ beside the game files.
// Missing files keep the built-in procedural textures as a safe fallback.
const textureLoader = new THREE.TextureLoader();
function loadExternalTexture(path, onReady){
 textureLoader.load(path, tex=>{
  tex.magFilter=THREE.NearestFilter;
  tex.minFilter=THREE.NearestMipmapNearestFilter;
  tex.colorSpace=THREE.SRGBColorSpace;
  onReady(tex);
 }, undefined, ()=>{});
}
const blockTextureFiles={grass:'grass',dirt:'dirt',stone:'stone',wood:'wood',leaves:'leaves',sand:'sand',water:'water',planks:'planks',cobble:'cobble',brick:'brick',glass:'glass',coal:'coal',iron:'iron',gold:'gold',diamond:'diamond',granite:'granite',diorite:'diorite',andesite:'andesite',mossy:'mossy',obsidian:'obsidian',netherrack:'netherrack',magma:'magma',glowstone:'glowstone',redstone:'redstone',lapis:'lapis',emerald:'emerald',copper:'copper',quartz:'quartz',bookshelf:'bookshelf',furnace:'furnace',chest:'chest',anvil:'anvil',torch:'torch',fence:'fence',door:'door',farmland:'farmland',wheat:'wheat',cactus:'cactus',sponge:'sponge',prismarine:'prismarine',coral:'coral'};
Object.entries(blockTextureFiles).forEach(([id,file])=>loadExternalTexture(`textures/blocks/${file}.png`,tex=>{
 blockMaps[id]=tex; if(id==='grass'){grassMaterials[2].map=tex;grassMaterials[2].needsUpdate=true;} else if(mats[id] && !Array.isArray(mats[id])){mats[id].map=tex;mats[id].needsUpdate=true;}
}));
const mobTextureMats={};
function makeMobTextureMaterial(path, fallbackColor){
 const material=new THREE.MeshLambertMaterial({color:fallbackColor});
 loadExternalTexture(path,tex=>{material.map=tex;material.color.set(0xffffff);material.needsUpdate=true;});
 return material;
}
// One image per complete creature: the same texture is used on its head, torso, arms and legs.
const skeletonSkin=makeMobTextureMaterial('textures/skeleton.png',0xd9d7c8);
const zombieSkin=makeMobTextureMaterial('textures/zombie.png',0x4e9b55);
const skeletonTextureMats={head:skeletonSkin,body:skeletonSkin,arms:skeletonSkin,legs:skeletonSkin};
const zombieTextureMats={head:zombieSkin,body:zombieSkin,arms:zombieSkin,legs:zombieSkin};

const types=['grass','dirt','stone','wood','leaves','sand','planks','cobble','brick','glass','coal','iron','gold','diamond','granite','diorite','andesite','mossy','obsidian','netherrack','magma','glowstone','redstone','lapis','emerald','copper','quartz','bookshelf','furnace','chest','anvil','torch','fence','door','farmland','wheat','cactus','sponge','prismarine','coral','tnt'];
const icons=['🟩','🟫','⬜','🪵','🌿','🟨','🪵','🧱','🧱','🪟','⚫','⛓️','🟨','💎','🪨','⬜','🪨','🌿','⬛','🟥','🌋','✨','🔴','🔵','🟢','🟠','⬜','📚','🔥','🧰','⚒️','🔥','🪵','🚪','🟫','🌾','🌵','🟨','🌊','🪸','🧨'];
const labels=['چمن','خاک','سنگ','چوب','برگ','شن','تخته','سنگ‌فرش','آجر','شیشه','زغال','آهن','طلا','الماس','گرانیت','دیوریت','آندزیت','سنگ خزه‌ای','ابسیدین','نترک','ماگما','سنگ نورانی','ردستون','لاجورد','زمرد','مس','کوارتز','قفسه کتاب','کوره','صندوق','سندان','مشعل','نرده','در','خاک کشاورزی','گندم','کاکتوس','اسفنج','پریسمارین','مرجان','TNT'];
const geo=new THREE.BoxGeometry(B,B,B);
const blocks=new Map(), meshes=[];
const worldEdits=new Map();
const key=(x,y,z)=>`${x},${y},${z}`;
function add(x,y,z,t){
 const k=key(x,y,z);
 if(worldEdits.has(k)){const edit=worldEdits.get(k);if(edit==='__removed__')return;t=edit;}
 if(blocks.has(k)) return;
 const m=new THREE.Mesh(geo,mats[t]||mats.grass);
 m.position.set(x*B,y*B,z*B); m.castShadow=false; m.receiveShadow=false;
 m.userData={x,y,z,t}; scene.add(m); blocks.set(k,m); meshes.push(m);
}
function remove(m){const d=m.userData;blocks.delete(key(d.x,d.y,d.z));scene.remove(m);const i=meshes.indexOf(m);if(i>=0)meshes.splice(i,1);}
// Deterministic smooth noise keeps the enormous world consistent when chunks reload.
function hash2(x,z){let n=(Math.imul(x|0,374761393)+Math.imul(z|0,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function smooth(t){return t*t*(3-2*t);}
function noise2(x,z){const ix=Math.floor(x),iz=Math.floor(z),fx=smooth(x-ix),fz=smooth(z-iz);const a=hash2(ix,iz),b=hash2(ix+1,iz),c=hash2(ix,iz+1),d=hash2(ix+1,iz+1);return (a+(b-a)*fx)*(1-fz)+(c+(d-c)*fx)*fz;}
function noise3(x,y,z){const a=noise2(x+y*31.7,z-y*17.3),b=noise2(x+19.1+y*31.7,z+7.7-y*17.3);return a*.65+b*.35;}
function biomeAt(x,z){const v=noise2(x*.0017+800,z*.0017-400);return v<.23?'desert':v>.78?'snow':noise2(x*.004-200,z*.004+500)>.57?'forest':'plains';}
function height(x,z){
 const broad=noise2(x*.006,z*.006),detail=noise2(x*.025+90,z*.025-70),ridge=1-Math.abs(noise2(x*.0035-300,z*.0035+120)*2-1);
 const mountainMask=Math.max(0,(noise2(x*.00135+400,z*.00135+600)-.49)/.51);
 const sharpRidge=Math.pow(1-Math.abs(noise2(x*.004-300,z*.004+120)*2-1),1.7);
 const mountain=mountainMask*(34+sharpRidge*92);
 const rolling= Math.sin(x*.018+noise2(x*.02,z*.02)*3)*1.1 + Math.cos(z*.016)*1.2;
 return Math.floor(3+broad*8+detail*2+rolling+ridge*mountain+(biomeAt(x,z)==='snow'?2:0));
}
function riverCenter(x){return Math.sin(x*.013)*34+Math.sin(x*.0045)*24;}
function inRiver(x,z){return Math.abs(z-riverCenter(x))<2.8;}
// 10,000,000 x 10,000,000 blocks. Chunks are generated near the player only.
const WORLD_LIMIT=5000000, CHUNK_SIZE=24, CHUNK_RADIUS=1, SEA_LEVEL=7, BEDROCK_Y=-12;
const loadedChunks=new Map();
function isCave(x,y,z,h){if(y>h-2||y<=BEDROCK_Y+1)return false;const n=noise3(x*.075,y*.09,z*.075);const tunnel=Math.sin(x*.105+Math.sin(z*.045)*2.1+y*.035)*Math.cos(z*.092-y*.045);return n>.69&&tunnel>.05;}
function* generateChunkSteps(cx,cz){
 const ck=`${cx},${cz}`;if(loadedChunks.has(ck))return;
 const keys=[];const x0=cx*CHUNK_SIZE,z0=cz*CHUNK_SIZE;
 for(let x=x0;x<x0+CHUNK_SIZE;x++)for(let z=z0;z<z0+CHUNK_SIZE;z++){
  if(Math.abs(x)>WORLD_LIMIT||Math.abs(z)>WORLD_LIMIT){yield;continue;}
  const h=height(x,z),biome=biomeAt(x,z),river=inRiver(x,z),ocean=h<SEA_LEVEL-2;
  const top=river||ocean?'sand':biome==='desert'?'sand':(biome==='snow'||h>34)?'diorite':'grass';
  const bottom=Math.max(BEDROCK_Y,h-6);
  for(let y=bottom;y<=h;y++){
   if(isCave(x,y,z,h))continue;
   let type='stone';
   if(y===BEDROCK_Y)type='obsidian';
   else if(y===h)type=top;
   else if(y>=h-3)type=top==='sand'?'sand':'dirt';
   else {const ore=hash2(x*13+y*7,z*17-y*11);if(y<h-3&&ore>.986)type='diamond';else if(y<h-2&&ore>.968)type='gold';else if(y<h-2&&ore>.935)type='iron';else if(y<h-2&&ore>.90)type='coal';else if(ore>.885)type='copper';}
   add(x,y,z,type);keys.push(key(x,y,z));
  }
  if((river||ocean)&&h<SEA_LEVEL){for(let y=h+1;y<=SEA_LEVEL;y++){add(x,y,z,'water');keys.push(key(x,y,z));}}
  const treeHash=hash2(x,z);
  if(!river&&!ocean&&biome==='forest'&&treeHash>.982&&h>0){
   const trunk=4+Math.floor(hash2(x+8,z-3)*3);
   for(let y=1;y<=trunk;y++){add(x,h+y,z,'wood');keys.push(key(x,h+y,z));}
   for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++)for(let dy=trunk-2;dy<=trunk+2;dy++)if(Math.abs(dx)+Math.abs(dz)+(dy===trunk+2?1:0)<6){add(x+dx,h+dy,z+dz,'leaves');keys.push(key(x+dx,h+dy,z+dz));}
  }
  if(!river&&!ocean&&biome==='desert'&&treeHash>.997&&h>0){for(let y=1;y<=3;y++){add(x,h+y,z,'cactus');keys.push(key(x,h+y,z));}}
  yield;
 }
 loadedChunks.set(ck,keys);
}
const chunkQueue=[],pendingChunks=new Set();
function generateChunk(cx,cz){const ck=`${cx},${cz}`;if(loadedChunks.has(ck))return;const g=generateChunkSteps(cx,cz);while(!g.next().done){};pendingChunks.delete(ck);}
function queueChunk(cx,cz){const ck=`${cx},${cz}`;if(loadedChunks.has(ck)||pendingChunks.has(ck))return;pendingChunks.add(ck);chunkQueue.push({ck,cx,cz,g:generateChunkSteps(cx,cz)});}
function processChunkQueue(){
 // Build a small batch of terrain columns per frame instead of freezing the whole game.
 let budget=22;
 while(budget>0&&chunkQueue.length){const task=chunkQueue[0];let done=false;while(budget-->0){const r=task.g.next();if(r.done){done=true;break;}}if(done){pendingChunks.delete(task.ck);chunkQueue.shift();}else break;}
}
let activeChunkX=NaN,activeChunkZ=NaN;
function updateChunks(wx,wz){
 const cx=Math.floor(wx/(B*CHUNK_SIZE)),cz=Math.floor(wz/(B*CHUNK_SIZE));
 if(cx===activeChunkX && cz===activeChunkZ)return;
 activeChunkX=cx;activeChunkZ=cz;
 // Keep the player's current chunk ready; surrounding chunks are generated gradually.
 if(!loadedChunks.has(`${cx},${cz}`))generateChunk(cx,cz);
 const wanted=[];
 for(let dx=-CHUNK_RADIUS;dx<=CHUNK_RADIUS;dx++)for(let dz=-CHUNK_RADIUS;dz<=CHUNK_RADIUS;dz++)if(dx||dz)wanted.push({x:cx+dx,z:cz+dz,d:dx*dx+dz*dz});
 wanted.sort((a,b)=>a.d-b.d);
 for(const q of wanted)queueChunk(q.x,q.z);
 for(const [ck,ks] of [...loadedChunks]){const [x,z]=ck.split(',').map(Number);if(Math.abs(x-cx)>CHUNK_RADIUS||Math.abs(z-cz)>CHUNK_RADIUS){for(const k of ks){const m=blocks.get(k);if(m)remove(m);}loadedChunks.delete(ck);}}
}
updateChunks(0,3.5);
// سطح چمن با بافت بالایی سبز و کناره‌های خاکی ساخته می‌شود.
// Voxel player skin, visible in third-person.
const avatar=new THREE.Group(); scene.add(avatar); avatar.visible=false;
const skin=new THREE.MeshLambertMaterial({color:0xc88d65});
const shirt=new THREE.MeshLambertMaterial({color:0x2877b9});
const pants=new THREE.MeshLambertMaterial({color:0x343b68});
const hair=new THREE.MeshLambertMaterial({color:0x39271d});
const white=new THREE.MeshLambertMaterial({color:0xf1eee2});
function part(w,h,d,mat,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=false;avatar.add(m);return m;}
part(.42,.42,.42,shirt,0,.78,0); // torso
part(.34,.34,.34,skin,0,1.18,0);part(.36,.12,.36,hair,0,1.40,0);
part(.13,.12,.04,white,-.09,1.20,-.18);part(.13,.12,.04,white,.09,1.20,-.18);
const arms=[part(.14,.43,.14,shirt,-.29,.78,0),part(.14,.43,.14,shirt,.29,.78,0)];
const legs=[part(.17,.43,.18,pants,-.12,.25,0),part(.17,.43,.18,pants,.12,.25,0)];

const mobs=[];let playerHealth=100,mobClock=0,damageCooldown=0,gameMode='survival',paused=false,mobileActive=false;
function mobPart(group,w,h,d,mat,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=false;group.add(m);return m;}
const zombieMats={skin:new THREE.MeshLambertMaterial({color:0x4e9b55}),shirt:new THREE.MeshLambertMaterial({color:0x397d91}),pants:new THREE.MeshLambertMaterial({color:0x394b83})};
const boneMat=new THREE.MeshLambertMaterial({color:0xd9d7c8}), darkMat=new THREE.MeshLambertMaterial({color:0x292a2b});
function spawnMob(kind,x=player.x+Math.random()*8-4,z=player.z-Math.random()*8-4){
 const group=new THREE.Group(),isZ=kind==='zombie',isC=kind==='creeper';
 const look=isC?{body:new THREE.MeshLambertMaterial({color:0x398b39}),head:new THREE.MeshLambertMaterial({color:0x4cae45}),arms:new THREE.MeshLambertMaterial({color:0x398b39}),legs:new THREE.MeshLambertMaterial({color:0x286b30})}:(isZ?zombieTextureMats:skeletonTextureMats);
 mobPart(group,.42,.55,.24,look.body,0,.72,0);mobPart(group,.34,.34,.34,look.head,0,1.18,0);
 // Face and body appearance come from the single creature image.
 const arms=[mobPart(group,.13,.42,.13,look.arms,-.29,.78,0),mobPart(group,.13,.42,.13,look.arms,.29,.78,0)];
 const legs=[mobPart(group,.16,.42,.16,look.legs,-.12,.25,0),mobPart(group,.16,.42,.16,look.legs,.12,.25,0)];
 if(!isZ&&!isC){const bow=mobPart(group,.06,.36,.06,darkMat,.34,.83,-.03);bow.rotation.z=.25;}
 if(isC){mobPart(group,.09,.08,.025,darkMat,-.09,1.22,-.176);mobPart(group,.09,.08,.025,darkMat,.09,1.22,-.176);mobPart(group,.12,.08,.025,darkMat,0,1.08,-.18);}
 group.position.set(x,Math.max(0,floorHeight(x,z)),z);scene.add(group);
 const mob={kind,group,arms,legs,phase:Math.random()*6,health:isC?25:(isZ?30:20)};mobs.push(mob);return mob;
}
function updateHealth(){const el=document.querySelector('#healthFill');if(el)el.style.width=Math.max(0,playerHealth)+'%';const t=document.querySelector('#healthValue');if(t)t.textContent=Math.max(0,Math.ceil(playerHealth))+'%';}
function hurtPlayer(amount){if(gameMode==='creative'||damageCooldown>0)return;playerHealth=Math.max(0,playerHealth-amount);damageCooldown=1.1;updateHealth();if(playerHealth===0){playerHealth=100;player.x=0;player.z=3.5;player.y=(height(0,7)+1.02)*B;toast('دوباره در نقطه شروع ظاهر شدی');updateHealth();}}
function explodeAt(x,y,z,radius=2.35){
 const doomed=[];for(const [k,m] of blocks){const d=m.userData,dist=Math.hypot(d.x*B-x,d.y*B-y,d.z*B-z);if(dist<radius)doomed.push(m);}
 // Cap removals to keep the effect responsive on phones and weaker devices.
 doomed.sort((a,b)=>Math.hypot(a.position.x-x,a.position.y-y,a.position.z-z)-Math.hypot(b.position.x-x,b.position.y-y,b.position.z-z));
 for(const m of doomed.slice(0,85)){const d=m.userData;worldEdits.set(key(d.x,d.y,d.z),'__removed__');remove(m);broadcastLocalBlock('remove',d.x,d.y,d.z);}
 const flash=new THREE.Mesh(new THREE.SphereGeometry(.65,8,6),new THREE.MeshBasicMaterial({color:0xffa43a,transparent:true,opacity:.8}));flash.position.set(x,y,z);scene.add(flash);setTimeout(()=>{scene.remove(flash);flash.geometry.dispose();flash.material.dispose();},220);
 if(Math.hypot(player.x-x,player.z-z)<radius+1 && Math.abs(player.y-y)<radius+1)hurtPlayer(45);
 toast('💥 انفجار! بلوک‌های اطراف خراب شدند');
}
function updateMobs(dt){
 damageCooldown=Math.max(0,damageCooldown-dt);
 for(const mob of mobs){
  const g=mob.group,dx=player.x-g.position.x,dz=player.z-g.position.z,dist=Math.hypot(dx,dz);
  mob.attackCooldown=Math.max(0,(mob.attackCooldown||0)-dt);
  // Both enemies actively pursue the player; skeletons also attack from a short distance.
  const notice=mob.kind==='skeleton'?18:22;
  if(dist<notice && dist>(mob.kind==='creeper'?1.9:.82)){
   const speed=mob.kind==='creeper'?1.5:(mob.kind==='zombie'?1.65:1.35),step=Math.min(speed*dt,dist-.72);
   const nx=g.position.x+dx/dist*step,nz=g.position.z+dz/dist*step;
   const floor=floorHeight(nx,nz);
   // Do not climb walls, but do allow walking over holes and falling into them.
   if(floor<0 || floor<=g.position.y+.58){g.position.x=nx;g.position.z=nz;}
   if(floor>=0 && floor<g.position.y-.08)g.position.y=Math.max(floor,g.position.y-3*dt);
   else if(floor>=0 && floor<=g.position.y+.58)g.position.y=floor;
   g.rotation.y=Math.atan2(dx,dz);mob.phase+=dt*8;
   mob.legs[0].rotation.x=Math.sin(mob.phase)*.5;mob.legs[1].rotation.x=-Math.sin(mob.phase)*.5;
  }
  if(mob.kind==='creeper' && dist<1.9 && mob.attackCooldown<=0){explodeAt(g.position.x,g.position.y+.55,g.position.z,2.5);mob.attackCooldown=999;scene.remove(g);const ci=mobs.indexOf(mob);if(ci>=0)mobs.splice(ci,1);}
  else if(mob.kind==='skeleton' && dist<6.5 && mob.attackCooldown<=0){hurtPlayer(7);mob.attackCooldown=1.8;}
  else if(mob.kind==='zombie' && dist<1.25 && mob.attackCooldown<=0){hurtPlayer(10);mob.attackCooldown=1.0;}
 }
}
function damageMob(mob,amount=10){mob.health-=amount;if(mob.health<=0){scene.remove(mob.group);const i=mobs.indexOf(mob);if(i>=0)mobs.splice(i,1);toast('موجود شکست خورد');}}
function attackMob(){
 if(selectedWeapon==='bow'&&arrowCount<=0){toast('تیر نداری؛ از بخش وسایل تیر بردار');return;}
 const range=selectedWeapon==='bow'?18:4;ray.setFromCamera(new THREE.Vector2(0,0),camera);ray.far=range;const hits=ray.intersectObjects(mobs.map(m=>m.group),true);ray.far=Infinity;if(!hits.length){toast('موجودی در مسیر حمله نیست');return;}let node=hits[0].object,target=null;while(node&&!target){target=mobs.find(m=>m.group===node);node=node.parent;}if(!target)return;const damage=selectedWeapon==='bow'?16:24;if(selectedWeapon==='bow'){arrowCount--;toast('تیر شلیک شد؛ تیر باقی‌مانده: '+arrowCount);}if(multiplayerRole==='client'){sendToHost({type:'action',action:'mobHit',x:target.group.position.x,z:target.group.position.z,damage});return;}damageMob(target,damage);if(multiplayerRole==='host')sendToPeers({type:'mobDamage',x:target.group.position.x,z:target.group.position.z,damage});
}

function trySpawnEgg(){
 if(!selectedEgg)return false;const h=hit();let x=player.x+Math.sin(yaw)*2,z=player.z-Math.cos(yaw)*2;
 if(h){x=h.object.position.x;z=h.object.position.z;}
 const kind=selectedEgg;if(multiplayerRole==='client'){sendToHost({type:'mobSpawn',kind,x,z});}else{spawnMob(kind,x,z);if(multiplayerRole==='host')sendToPeers({type:'mobSpawn',kind,x,z});}
 selectedEgg=null;toast('موجود ظاهر شد!');return true;
}

const ray=new THREE.Raycaster(), player={x:0,y:0,z:3.5}, keys={};
let yaw=0,pitch=0,vy=0,grounded=true,locked=false,selected=0,thirdPerson=false,walkClock=0,hunger=100,hungerClock=0,currentSaveId=null,flying=false,lastJumpTap=0;
function handleJumpTap(){
 const now=performance.now();
 if(gameMode==='creative' && now-lastJumpTap<360){
  flying=!flying;vy=0;toast(flying?'حالت پرواز روشن شد ✈️':'حالت پرواز خاموش شد');
 }else if(!flying && grounded){vy=5.8;grounded=false;}
 lastJumpTap=now;
}
let selectedEgg=null;
const items=[
 {cat:'بلوک‌ها',name:'چمن',icon:'🟩',type:'block',id:'grass'},
 {cat:'بلوک‌ها',name:'خاک',icon:'🟫',type:'block',id:'dirt'},
 {cat:'بلوک‌ها',name:'سنگ',icon:'⬜',type:'block',id:'stone'},
 {cat:'بلوک‌ها',name:'چوب',icon:'🪵',type:'block',id:'wood'},
 {cat:'بلوک‌ها',name:'برگ',icon:'🌿',type:'block',id:'leaves'},
 {cat:'بلوک‌ها',name:'شن',icon:'🟨',type:'block',id:'sand'},
 {cat:'بلوک‌ها',name:'تخته چوب',icon:'🪵',type:'block',id:'planks'},
 {cat:'بلوک‌ها',name:'سنگ‌فرش',icon:'🧱',type:'block',id:'cobble'},
 {cat:'بلوک‌ها',name:'آجر',icon:'🧱',type:'block',id:'brick'},
 {cat:'بلوک‌ها',name:'شیشه',icon:'🪟',type:'block',id:'glass'},
 {cat:'بلوک‌ها',name:'سنگ‌زغال',icon:'⚫',type:'block',id:'coal'},
 {cat:'بلوک‌ها',name:'سنگ‌آهن',icon:'⛓️',type:'block',id:'iron'},
 {cat:'بلوک‌ها',name:'سنگ‌طلا',icon:'🟨',type:'block',id:'gold'},
 {cat:'بلوک‌ها',name:'سنگ‌الماس',icon:'💎',type:'block',id:'diamond'},
 {cat:'غذاها',name:'سیب',icon:'🍎',type:'food',food:18},
 {cat:'غذاها',name:'نان',icon:'🍞',type:'food',food:28},
 {cat:'غذاها',name:'هویج',icon:'🥕',type:'food',food:14},
 {cat:'غذاها',name:'گوشت پخته',icon:'🍖',type:'food',food:40},
 {cat:'غذاها',name:'سیب‌زمینی پخته',icon:'🥔',type:'food',food:25},
 {cat:'غذاها',name:'ماهی پخته',icon:'🐟',type:'food',food:30},
 {cat:'بلوک‌ها',name:'گرانیت',icon:'🪨',type:'block',id:'granite'},
 {cat:'بلوک‌ها',name:'دیوریت',icon:'⬜',type:'block',id:'diorite'},
 {cat:'بلوک‌ها',name:'آندزیت',icon:'🪨',type:'block',id:'andesite'},
 {cat:'بلوک‌ها',name:'ابسیدین',icon:'⬛',type:'block',id:'obsidian'},
 {cat:'بلوک‌ها',name:'نترک',icon:'🟥',type:'block',id:'netherrack'},
 {cat:'بلوک‌ها',name:'ماگما',icon:'🌋',type:'block',id:'magma'},
 {cat:'بلوک‌ها',name:'سنگ نورانی',icon:'✨',type:'block',id:'glowstone'},
 {cat:'بلوک‌ها',name:'ردستون',icon:'🔴',type:'block',id:'redstone'},
 {cat:'بلوک‌ها',name:'لاجورد',icon:'🔵',type:'block',id:'lapis'},
 {cat:'بلوک‌ها',name:'زمرد',icon:'🟢',type:'block',id:'emerald'},
 {cat:'بلوک‌ها',name:'مس',icon:'🟠',type:'block',id:'copper'},
 {cat:'بلوک‌ها',name:'کوارتز',icon:'⬜',type:'block',id:'quartz'},
 {cat:'بلوک‌ها',name:'قفسه کتاب',icon:'📚',type:'block',id:'bookshelf'},
 {cat:'بلوک‌ها',name:'کوره',icon:'🔥',type:'block',id:'furnace'},
 {cat:'بلوک‌ها',name:'صندوق',icon:'🧰',type:'block',id:'chest'},
 {cat:'بلوک‌ها',name:'سندان',icon:'⚒️',type:'block',id:'anvil'},
 {cat:'بلوک‌ها',name:'مشعل',icon:'🔥',type:'block',id:'torch'},
 {cat:'بلوک‌ها',name:'نرده',icon:'🪵',type:'block',id:'fence'},
 {cat:'بلوک‌ها',name:'در',icon:'🚪',type:'block',id:'door'},
 {cat:'بلوک‌ها',name:'خاک کشاورزی',icon:'🟫',type:'block',id:'farmland'},
 {cat:'بلوک‌ها',name:'گندم',icon:'🌾',type:'block',id:'wheat'},
 {cat:'بلوک‌ها',name:'کاکتوس',icon:'🌵',type:'block',id:'cactus'},
 {cat:'بلوک‌ها',name:'اسفنج',icon:'🟨',type:'block',id:'sponge'},
 {cat:'بلوک‌ها',name:'پریسمارین',icon:'🌊',type:'block',id:'prismarine'},
 {cat:'بلوک‌ها',name:'مرجان',icon:'🪸',type:'block',id:'coral'},
 {cat:'ابزارها',name:'کلنگ',icon:'⛏️',type:'tool'},
 {cat:'ابزارها',name:'تبر',icon:'🪓',type:'tool'},
 {cat:'ابزارها',name:'بیل',icon:'🪏',type:'tool'},
 {cat:'ابزارها',name:'شمشیر',icon:'⚔️',type:'weapon',weapon:'sword'},
 {cat:'ابزارها',name:'تیرکمان',icon:'🏹',type:'weapon',weapon:'bow'},
 {cat:'وسایل',name:'تیر',icon:'➶',type:'ammo'},
 {cat:'وسایل',name:'مشعل',icon:'🔦',type:'item'},
 {cat:'وسایل',name:'صندوق',icon:'🧰',type:'item'},
 {cat:'وسایل',name:'تخت',icon:'🛏️',type:'item'},
 {cat:'تخم‌ها',name:'تخم زامبی',icon:'🟢',type:'egg',mob:'zombie'},
 {cat:'تخم‌ها',name:'تخم اسکلتون',icon:'⚪',type:'egg',mob:'skeleton'},
 {cat:'تخم‌ها',name:'تخم کریپر',icon:'🟩',type:'egg',mob:'creeper'},
 {cat:'بلوک‌ها',name:'TNT',icon:'🧨',type:'block',id:'tnt'},
 {cat:'وسایل',name:'فندک',icon:'🔥',type:'lighter'},
 {cat:'غذاها',name:'کیک',icon:'🍰',type:'food',food:45},
 {cat:'غذاها',name:'کلوچه',icon:'🍪',type:'food',food:12},
 {cat:'غذاها',name:'هندوانه',icon:'🍉',type:'food',food:16},
 {cat:'غذاها',name:'مرغ پخته',icon:'🍗',type:'food',food:35},
 {cat:'غذاها',name:'چغندر',icon:'🥬',type:'food',food:10},
 {cat:'غذاها',name:'سیب طلایی',icon:'🍎✨',type:'food',food:45,heal:35},
];
const hotbar=document.querySelector('#hotbar');
const hotbarSlots=['grass','dirt','stone','wood','leaves','sand','planks'];
let selectedLighter=false, selectedFood=null, selectedWeapon=null, arrowCount=24;
function renderHotbar(){hotbar.innerHTML='';hotbarSlots.forEach((id,i)=>{const n=types.indexOf(id),e=document.createElement('button');e.type='button';e.className='slot'+(i===selected?' active':'');const special={sword:['⚔️','شمشیر'],bow:['🏹','کمان']};const display=special[id]||[icons[n]||'⬜',labels[n]||id];e.innerHTML=`${display[0]}<small>${display[1]}</small><b>${i+1}</b>`;e.addEventListener('click',()=>choose(i));hotbar.append(e);});}
function choose(n){selected=Math.max(0,Math.min(6,n));selectedEgg=null;selectedLighter=false;selectedFood=null;selectedWeapon=['sword','bow'].includes(hotbarSlots[selected])?hotbarSlots[selected]:null;renderHotbar();}
renderHotbar();choose(0);
const panel=document.querySelector('#inventoryPanel'), tabs=document.querySelector('#inventoryTabs'), itemArea=document.querySelector('#inventoryItems');
let activeTab='بلوک‌ها';
function feed(amount=25){hunger=Math.min(100,hunger+amount);updateHunger();toast('غذا خوردی؛ نوار غذا پرتر شد');}
function updateHunger(){const bar=document.querySelector('#hungerFill');if(bar)bar.style.width=hunger+'%';const value=document.querySelector('#hungerValue');if(value)value.textContent=Math.round(hunger)+'%';}
function renderInventory(){
 tabs.innerHTML=''; ['بلوک‌ها','غذاها','تخم‌ها','ابزارها','وسایل'].forEach(cat=>{const b=document.createElement('button');b.textContent=cat;b.className=cat===activeTab?'tab activeTab':'tab';b.onclick=()=>{activeTab=cat;renderInventory()};tabs.append(b);});
 itemArea.innerHTML='';
 items.filter(i=>i.cat===activeTab).forEach(i=>{const b=document.createElement('button');b.className='inventoryItem';b.innerHTML=`<span>${i.icon}</span><small>${i.name}</small>`;b.onclick=()=>{if(i.type==='block'||i.type==='weapon'){hotbarSlots[selected]=i.type==='block'?i.id:i.weapon;selectedEgg=null;selectedLighter=false;selectedWeapon=i.weapon||null;renderHotbar();toast(i.name+' در خانه '+(selected+1)+' قرار گرفت');}else if(i.type==='food'){feed(i.food||20);if(i.heal){playerHealth=Math.min(100,playerHealth+i.heal);updateHealth();toast('🍎 سیب طلایی: سلامتی و غذا بیشتر شد');}}else if(i.type==='ammo'){arrowCount+=12;toast('۱۲ تیر اضافه شد؛ مجموع تیرها: '+arrowCount);}else if(i.type==='egg'){selectedEgg=i.mob;selectedLighter=false;toast(i.name+' را روی زمین استفاده کن');}else if(i.type==='lighter'){selectedLighter=true;selectedEgg=null;toast('فندک آماده است؛ روی TNT بزن');}else toast(i.name+' انتخاب شد');panel.classList.add('hidden');};itemArea.append(b);});
}
renderInventory();
document.querySelector('#inventoryToggle').onclick=()=>{panel.classList.toggle('hidden');if(locked)document.exitPointerLock();};
document.querySelector('#inventoryClose').onclick=()=>panel.classList.add('hidden');
function hit(){ray.setFromCamera(new THREE.Vector2(0,0),camera);return ray.intersectObjects(meshes)[0];}
function toast(s){const e=document.querySelector('#toast');e.textContent=s;e.style.opacity=1;clearTimeout(window.tt);window.tt=setTimeout(()=>e.style.opacity=0,1100);}

function breakTarget(h){
 if(!h)return false;const d=h.object.userData;
 if(multiplayerRole==='client')sendToHost({type:'action',action:'remove',x:d.x,y:d.y,z:d.z});
 else{worldEdits.set(key(d.x,d.y,d.z),'__removed__');remove(h.object);broadcastLocalBlock('remove',d.x,d.y,d.z);saveCurrent(false);}
 toast('بلوک شکسته شد');return true;
}
function placeTarget(h){
 if(!h)return false;const p=h.object.position.clone().add(h.face.normal.clone().multiplyScalar(B));
 const x=Math.round(p.x/B),y=Math.round(p.y/B),z=Math.round(p.z/B);
 if(Math.hypot(x*B-player.x,y*B-player.y,z*B-player.z)<=1.0)return false;
 if(multiplayerRole==='client')sendToHost({type:'action',action:'place',x,y,z,block:hotbarSlots[selected]});
 else{worldEdits.set(key(x,y,z),hotbarSlots[selected]);add(x,y,z,hotbarSlots[selected]);broadcastLocalBlock('place',x,y,z,hotbarSlots[selected]);saveCurrent(false);}
 toast('بلوک گذاشته شد');return true;
}
function touchRayHit(clientX,clientY){
 const r=renderer.domElement.getBoundingClientRect();const nx=((clientX-r.left)/r.width)*2-1,ny=-((clientY-r.top)/r.height)*2+1;
 ray.setFromCamera(new THREE.Vector2(nx,ny),camera);ray.far=7;const h=ray.intersectObjects(meshes)[0]||null;ray.far=Infinity;return h;
}
function centerRayHit(){ray.setFromCamera(new THREE.Vector2(0,0),camera);ray.far=7;const h=ray.intersectObjects(meshes)[0]||null;ray.far=Infinity;return h;}

// Multiplayer: host is authoritative; peers exchange world edits and player positions.
let peer=null, multiplayerRole='offline', hostConn=null, peerConns={}, remoteAvatars={}, networkClock=0;
function netStatus(s){const el=document.querySelector('#netStatus');if(el)el.textContent=s;toast(s);}
function peerOptions(){return {host:'0.peerjs.com',port:443,path:'/',secure:true,debug:1};}
function clearRemotePlayers(){Object.values(remoteAvatars).forEach(o=>scene.remove(o));remoteAvatars={};}
function remoteAvatar(id){
 if(remoteAvatars[id])return remoteAvatars[id];
 const group=new THREE.Group();
 const body=new THREE.Mesh(new THREE.BoxGeometry(.42,.62,.24),new THREE.MeshLambertMaterial({color:0x36a5d6}));
 body.position.y=.78;group.add(body);
 const head=new THREE.Mesh(new THREE.BoxGeometry(.34,.34,.34),new THREE.MeshLambertMaterial({color:0xc88d65}));
 head.position.y=1.28;group.add(head);scene.add(group);remoteAvatars[id]=group;return group;
}
function updateRemote(id,p){const a=remoteAvatar(id);a.position.set(p.x,p.y-.05,p.z);a.rotation.y=p.yaw||0;}
function sendToHost(data){if(hostConn&&hostConn.open)hostConn.send(data);}
function sendToPeers(data){Object.values(peerConns).forEach(c=>{if(c.open)c.send(data);});}
function applyNetSnapshot(data){
 if(!data||!Array.isArray(data.blocks))return;
 if(typeof loadedChunks!=='undefined')loadedChunks.clear();chunkQueue.length=0;pendingChunks.clear();activeChunkX=NaN;activeChunkZ=NaN;worldEdits.clear();
 for(const [k,v] of (data.edits||[]))worldEdits.set(k,v);
 for(const m of meshes.slice())scene.remove(m);
 blocks.clear();meshes.length=0;
 (data.blocks||[]).forEach(v=>add(v[0],v[1],v[2],v[3]));
 mobs.slice().forEach(m=>scene.remove(m.group));mobs.length=0;(data.mobs||[]).forEach(m=>spawnMob(m.kind,m.x,m.z));
 if(data.player){player.x=data.player.x;player.y=data.player.y;player.z=data.player.z;hunger=typeof data.player.hunger==='number'?data.player.hunger:100;updateHunger();updateChunks(player.x,player.z);}
}
function receiveFromHost(data){
 if(!data)return;
 if(data.type==='snapshot'){applyNetSnapshot(data.world);document.querySelector('#overlay').style.display='none';mobileActive=(('ontouchstart' in window)||navigator.maxTouchPoints>0);if(!mobileActive)renderer.domElement.requestPointerLock();netStatus('به دنیای میزبان وصل شدی ✓');}
 if(data.type==='mobSpawn'){spawnMob(data.kind,data.x,data.z);}
 if(data.type==='mobDamage'){const target=mobs.reduce((best,m)=>Math.hypot(m.group.position.x-data.x,m.group.position.z-data.z)<(best?Math.hypot(best.group.position.x-data.x,best.group.position.z-data.z):Infinity)?m:best,null);if(target&&Math.hypot(target.group.position.x-data.x,target.group.position.z-data.z)<2)damageMob(target,data.damage||10);}
 if(data.type==='block'){const k=key(data.x,data.y,data.z);if(data.action==='remove'){worldEdits.set(k,'__removed__');const m=blocks.get(k);if(m)remove(m);}else{worldEdits.set(k,data.block);add(data.x,data.y,data.z,data.block);}}
 if(data.type==='players'){Object.entries(data.players||{}).forEach(([id,p])=>{if(id!==peer.id)updateRemote(id,p);});(data.mobs||[]).forEach((p,i)=>{if(mobs[i])mobs[i].group.position.set(p.x,p.y,p.z);});}
 if(data.type==='playerLeft'&&remoteAvatars[data.id]){scene.remove(remoteAvatars[data.id]);delete remoteAvatars[data.id];}
}
function hostReceive(conn,data){
 if(!data)return;
 if(data.type==='hello'){conn.send({type:'snapshot',world:networkWorldSnapshot()});return;}
 if(data.type==='mobSpawn'){spawnMob(data.kind,data.x,data.z);sendToPeers(data);return;}
 if(data.type==='action'&&data.action==='mobHit'){const target=mobs.reduce((best,m)=>Math.hypot(m.group.position.x-data.x,m.group.position.z-data.z)<(best?Math.hypot(best.group.position.x-data.x,best.group.position.z-data.z):Infinity)?m:best,null);if(target&&Math.hypot(target.group.position.x-data.x,target.group.position.z-data.z)<2){damageMob(target,data.damage||10);sendToPeers({type:'mobDamage',x:data.x,z:data.z,damage:data.damage||10});}return;}
 if(data.type==='player'){
  const p=data.player;updateRemote(conn.peer,p);
  const players={[peer.id]:{x:player.x,y:player.y,z:player.z,yaw}};
  Object.entries(remoteAvatars).forEach(([id,a])=>players[id]={x:a.position.x,y:a.position.y+.05,z:a.position.z,yaw:a.rotation.y});
  sendToPeers({type:'players',players,mobs:mobs.map(m=>({x:m.group.position.x,y:m.group.position.y,z:m.group.position.z}))});return;
 }
 if(data.type==='action'){
  if(data.action==='remove'){worldEdits.set(key(data.x,data.y,data.z),'__removed__');const m=blocks.get(key(data.x,data.y,data.z));if(m)remove(m);sendToPeers({type:'block',action:'remove',x:data.x,y:data.y,z:data.z});}
  if(data.action==='place'&&!blocks.has(key(data.x,data.y,data.z))){worldEdits.set(key(data.x,data.y,data.z),data.block);add(data.x,data.y,data.z,data.block);sendToPeers({type:'block',action:'place',x:data.x,y:data.y,z:data.z,block:data.block});}
  saveCurrent(false);
 }
}
function attachHostConnection(conn){
 peerConns[conn.peer]=conn;
 conn.on('data',d=>hostReceive(conn,d));
 conn.on('close',()=>{delete peerConns[conn.peer];if(remoteAvatars[conn.peer]){scene.remove(remoteAvatars[conn.peer]);delete remoteAvatars[conn.peer];}sendToPeers({type:'playerLeft',id:conn.peer});});
}
function startHosting(){
 if(!window.Peer){netStatus('کتابخانه اتصال بارگذاری نشد؛ اینترنت را بررسی کن.');return;}
 if(!currentSaveId){newWorld();if(peer&&peer.destroyed===false)return;}
 if(peer)peer.destroy();
 multiplayerRole='host';peer=new Peer(undefined,peerOptions());
 netStatus('در حال روشن کردن نقطه اتصال…');
 peer.on('open',id=>{document.querySelector('#hostCode').value=id;document.querySelector('#hostCodeWrap').classList.remove('hidden');document.querySelector('#overlay').style.display='none';mobileActive=(('ontouchstart' in window)||navigator.maxTouchPoints>0);if(!mobileActive)renderer.domElement.requestPointerLock();netStatus('اتصال روشن شد؛ کد را به دوستانت بده.');});
 peer.on('connection',conn=>{conn.on('open',()=>attachHostConnection(conn));});
 peer.on('error',e=>netStatus('خطای اتصال: '+e.type));
}
function joinHosting(){
 const id=document.querySelector('#joinCode').value.trim();
 if(!id){netStatus('اول کد میزبان را وارد کن.');return;}
 if(!window.Peer){netStatus('کتابخانه اتصال بارگذاری نشد؛ اینترنت را بررسی کن.');return;}
 if(peer)peer.destroy();clearRemotePlayers();multiplayerRole='client';
 peer=new Peer(undefined,peerOptions());netStatus('در حال اتصال به میزبان…');
 peer.on('open',()=>{hostConn=peer.connect(id,{reliable:true});hostConn.on('open',()=>{hostConn.send({type:'hello'});netStatus('درخواست ورود فرستاده شد…');});hostConn.on('data',receiveFromHost);hostConn.on('close',()=>netStatus('ارتباط با میزبان قطع شد.'));});
 peer.on('error',e=>netStatus('اتصال برقرار نشد: '+e.type));
}
function broadcastLocalBlock(action,x,y,z,block){
 const msg={type:'block',action,x,y,z,block};
 if(multiplayerRole==='host')sendToPeers(msg);
 else if(multiplayerRole==='client')sendToHost({type:'action',action,x,y,z,block});
}
function closeMultiplayer(){
 if(peer)peer.destroy();peer=null;hostConn=null;peerConns={};multiplayerRole='offline';clearRemotePlayers();netStatus('بازی تک‌نفره');
}

const SAVE_KEY='blockland_saves_v1';
function readSaves(){try{return JSON.parse(localStorage.getItem(SAVE_KEY)||'[]')}catch(e){return []}}
function writeSaves(list){try{localStorage.setItem(SAVE_KEY,JSON.stringify(list))}catch(e){toast('فضای ذخیره‌سازی مرورگر کافی نیست')}}
function worldSnapshot(){return {version:3,edits:[...worldEdits.entries()],chunkKeys:[...loadedChunks.keys()],mobs:mobs.map(m=>({kind:m.kind,x:m.group.position.x,z:m.group.position.z})),blocks:[...blocks.values()].map(m=>[m.userData.x,m.userData.y,m.userData.z,m.userData.t]),player:{x:player.x,y:player.y,z:player.z,yaw,pitch,hunger}}}
function networkWorldSnapshot(){return {version:3,edits:[...worldEdits.entries()],blocks:[...blocks.values()].map(m=>[m.userData.x,m.userData.y,m.userData.z,m.userData.t]),mobs:mobs.map(m=>({kind:m.kind,x:m.group.position.x,z:m.group.position.z})),player:{x:player.x,y:player.y,z:player.z,yaw,pitch,hunger}}}
function saveCurrent(showMessage=false){
 if(multiplayerRole==='client')return;
 if(!currentSaveId)return;
 const list=readSaves(),idx=list.findIndex(s=>s.id===currentSaveId);
 if(idx<0)return;
 list[idx].data=worldSnapshot();list[idx].updated=Date.now();writeSaves(list);
 if(showMessage)toast('دنیات ذخیره شد ✓');
}
function restoreSnapshot(data){
 if(!data)return;
 loadedChunks.clear();worldEdits.clear();
 for(const [k,v] of (data.edits||[]))worldEdits.set(k,v);
 for(const m of meshes.slice())scene.remove(m);
 blocks.clear();meshes.length=0;
 const chunkBuckets=new Map();
 (data.blocks||[]).forEach(v=>{add(v[0],v[1],v[2],v[3]);const ck=`${Math.floor(v[0]/CHUNK_SIZE)},${Math.floor(v[2]/CHUNK_SIZE)}`;if(!chunkBuckets.has(ck))chunkBuckets.set(ck,[]);chunkBuckets.get(ck).push(key(v[0],v[1],v[2]));});
 (data.chunkKeys||[]).forEach(ck=>{if(!chunkBuckets.has(ck))chunkBuckets.set(ck,[]);});
 for(const [ck,ks] of chunkBuckets)loadedChunks.set(ck,ks);
 mobs.slice().forEach(m=>scene.remove(m.group));mobs.length=0;(data.mobs||[]).forEach(m=>spawnMob(m.kind,m.x,m.z));
 if(data.player){player.x=data.player.x;player.y=data.player.y;player.z=data.player.z;yaw=data.player.yaw||0;pitch=data.player.pitch||0;hunger=typeof data.player.hunger==='number'?data.player.hunger:100;vy=0;grounded=false;flying=false;updateHunger();}
}
function renderSaves(){
 const host=document.querySelector('#saveList');if(!host)return;host.innerHTML='';
 const list=readSaves();
 if(!list.length){host.innerHTML='<p class="emptySaves">هنوز دنیایی ذخیره نکردی. برای شروع، «دنیای جدید» را بزن.</p>';return;}
 list.forEach((s)=>{
  const row=document.createElement('div');row.className='saveRow';
  const info=document.createElement('div');info.className='saveInfo';
  const name=document.createElement('b');name.textContent=s.name||'دنیای من';
  const date=document.createElement('small');date.textContent='آخرین ذخیره: '+new Date(s.updated||s.created||Date.now()).toLocaleString('fa-IR');
  info.append(name,date);
  const actions=document.createElement('div');actions.className='saveActions';
  const open=document.createElement('button');open.textContent='ورود';open.onclick=()=>{currentSaveId=s.id;restoreSnapshot(s.data);document.querySelector('#overlay').style.display='none';mobileActive=(('ontouchstart' in window)||navigator.maxTouchPoints>0);if(!mobileActive)renderer.domElement.requestPointerLock();};
  const del=document.createElement('button');del.textContent='حذف';del.className='deleteSave';del.onclick=()=>{if(confirm('این دنیای ذخیره‌شده پاک شود؟')){writeSaves(readSaves().filter(x=>x.id!==s.id));if(currentSaveId===s.id)currentSaveId=null;renderSaves();}};
  actions.append(open,del);row.append(info,actions);host.append(row);
 });
}
function newWorld(){
 const list=readSaves(),id='world_'+Date.now();
 const save={id,name:'دنیای '+(list.length+1),created:Date.now(),updated:Date.now(),data:worldSnapshot()};
 list.push(save);writeSaves(list);currentSaveId=id;document.querySelector('#overlay').style.display='none';mobileActive=(('ontouchstart' in window)||navigator.maxTouchPoints>0);if(!mobileActive)renderer.domElement.requestPointerLock();
}
function showSaveMenu(){
 if(locked)document.exitPointerLock();
 saveCurrent(false);renderSaves();document.querySelector('#overlay').style.display='grid';
}

function floorHeight(wx,wz){const gx=Math.round(wx/B),gz=Math.round(wz/B);for(let y=180;y>=-24;y--){const m=blocks.get(key(gx,y,gz));if(m && m.userData.t!=='water')return (y+1)*B;}return -1;}
function blocked(wx,feetY,wz){
 const half=.19, bottom=feetY+.08, top=feetY+1.68;
 const minX=Math.floor((wx-half)/B+.5),maxX=Math.floor((wx+half)/B+.5);
 const minZ=Math.floor((wz-half)/B+.5),maxZ=Math.floor((wz+half)/B+.5);
 const minY=Math.floor((bottom-B*.5)/B)+1,maxY=Math.floor((top+B*.5)/B);
 for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++)for(let y=minY;y<=maxY;y++){
  const block=blocks.get(key(x,y,z));
  if(block && block.userData.t!=='water')return true;
 }
 return false;
}
renderer.domElement.addEventListener('click',e=>{if(!touchMode&&!locked&&!panel.contains(document.activeElement))renderer.domElement.requestPointerLock();});
document.querySelector('#newWorld').onclick=newWorld;
document.querySelector('#saveMenuButton').onclick=showSaveMenu;
document.querySelector('#saveNow').onclick=()=>saveCurrent(true);
// Autosave the active world periodically; saved worlds remain in localStorage.
setInterval(()=>saveCurrent(false),10000);
window.addEventListener('pagehide',()=>saveCurrent(false));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveCurrent(false);});
document.querySelector('#hostButton').onclick=startHosting;
document.querySelector('#joinButton').onclick=joinHosting;
document.querySelector('#leaveNetButton').onclick=closeMultiplayer;
document.querySelector('#copyHostCode').onclick=()=>{const v=document.querySelector('#hostCode').value;if(v&&navigator.clipboard)navigator.clipboard.writeText(v).then(()=>toast('کد اتصال کپی شد'));};

// Touch controls: left-side movement pad and right-side actions.
const touchMode=('ontouchstart' in window)||navigator.maxTouchPoints>0;
const mobileControls=document.querySelector('#mobileControls');
if(touchMode)mobileControls.classList.remove('hidden');
function holdButton(id,code){const el=document.getElementById(id);const down=e=>{e.preventDefault();mobileActive=true;keys[code]=true;try{el.setPointerCapture(e.pointerId)}catch(_){}};const up=e=>{e.preventDefault();keys[code]=false;};el.addEventListener('pointerdown',down);['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,up));}
holdButton('moveForward','KeyW');holdButton('moveBack','KeyS');holdButton('moveLeft','KeyA');holdButton('moveRight','KeyD');holdButton('moveCrouch','ShiftLeft');
const jumpButton=document.querySelector('#moveJump');
jumpButton.addEventListener('pointerdown',e=>{e.preventDefault();mobileActive=true;handleJumpTap();keys.Space=true;try{jumpButton.setPointerCapture(e.pointerId)}catch(_){}});
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>jumpButton.addEventListener(ev,()=>{keys.Space=false;}));

document.querySelector('#mobileBreak').addEventListener('pointerdown',e=>{e.preventDefault();mobileActive=true;breakTarget(centerRayHit());});
document.querySelector('#mobilePlace').addEventListener('pointerdown',e=>{e.preventDefault();mobileActive=true;placeTarget(centerRayHit());});
document.querySelector('#mobileAttack').addEventListener('pointerdown',e=>{e.preventDefault();mobileActive=true;attackMob();});
hotbar.addEventListener('pointerdown',()=>{mobileActive=true;});
let tapStart=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){tapStart={id:e.pointerId,x:e.clientX,y:e.clientY};}});
renderer.domElement.addEventListener('pointerup',e=>{
 if(e.pointerType==='touch'&&tapStart&&tapStart.id===e.pointerId){
  const moved=Math.hypot(e.clientX-tapStart.x,e.clientY-tapStart.y);
  if(moved<12){mobileActive=true;const h=touchRayHit(e.clientX,e.clientY);if(h)breakTarget(h);}
  tapStart=null;
 }
});
renderer.domElement.addEventListener('pointercancel',()=>tapStart=null);
let lookId=null,lookX=0,lookY=0;renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){mobileActive=true;lookId=e.pointerId;lookX=e.clientX;lookY=e.clientY;}});
renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&lookId===e.pointerId){yaw-=(e.clientX-lookX)*.006;pitch=Math.max(-1.35,Math.min(1.35,pitch-(e.clientY-lookY)*.006));lookX=e.clientX;lookY=e.clientY;}});
['pointerup','pointercancel'].forEach(ev=>renderer.domElement.addEventListener(ev,e=>{if(lookId===e.pointerId)lookId=null;}));
// Pause and settings controls.
document.querySelector('#pauseButton').onclick=()=>{paused=!paused;document.querySelector('#pausePanel').classList.toggle('hidden',!paused);document.querySelector('#pauseButton').textContent=paused?'▶ ادامه':'Ⅱ توقف';};
document.querySelector('#settingsButton').onclick=()=>document.querySelector('#settingsPanel').classList.toggle('hidden');
document.querySelector('#modeSelect').onchange=e=>{gameMode=e.target.value;if(gameMode!=='creative'){flying=false;keys.Space=false;}playerHealth=100;updateHealth();toast(gameMode==='creative'?'حالت خلاقانه؛ پرواز با دوبار پرش':'حالت بقا؛ پرواز غیرفعال است');};
document.querySelector('#settingsClose').onclick=()=>document.querySelector('#settingsPanel').classList.add('hidden');
document.querySelector('#cameraToggle').onclick=()=>{thirdPerson=!thirdPerson;avatar.visible=thirdPerson;document.querySelector('#cameraToggle').textContent=thirdPerson?'🎥 دوربین سوم‌شخص (پشت کاراکتر)':'🎥 دوربین اول‌شخص';toast(thirdPerson?'نمای پشت کاراکتر روشن شد':'نمای اول‌شخص روشن شد');};
document.querySelector('#resumeButton').onclick=()=>{paused=false;document.querySelector('#pausePanel').classList.add('hidden');document.querySelector('#pauseButton').textContent='Ⅱ توقف';};

renderSaves();updateHunger();updateHealth();
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;});
document.addEventListener('mousemove',e=>{if(locked){yaw-=e.movementX*.002;pitch=Math.max(-1.35,Math.min(1.35,pitch-e.movementY*.002));}});
document.addEventListener('keydown',e=>{
 if(e.code==='Space'){
  e.preventDefault();
  if(!e.repeat)handleJumpTap();
 }
 keys[e.code]=true;
 if(/^Digit[1-7]$/.test(e.code))choose(+e.code.slice(5)-1);
 if(e.code==='KeyV'){thirdPerson=!thirdPerson;avatar.visible=thirdPerson;}
});
document.addEventListener('keyup',e=>keys[e.code]=false);document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('mousedown',e=>{
 if(!locked)return;
 if(e.button===0&&selectedWeapon){attackMob();return;}
 if(e.button===0){const mobHits=ray.intersectObjects(mobs.map(m=>m.group),true);if(mobHits.length){let node=mobHits[0].object,target=null;while(node&&!target){target=mobs.find(m=>m.group===node);node=node.parent;}if(target){damageMob(target,10);return;}}}
 if(e.button===2&&trySpawnEgg())return;
 const h=hit();if(!h)return;
 if(e.button===2&&selectedLighter&&h.object.userData.t==='tnt'){const d=h.object.userData;explodeAt(d.x*B,d.y*B,d.z*B,2.8);return;}
 if(e.button===0){
  const d=h.object.userData;
  if(multiplayerRole==='client')sendToHost({type:'action',action:'remove',x:d.x,y:d.y,z:d.z});
  else{worldEdits.set(key(d.x,d.y,d.z),'__removed__');remove(h.object);broadcastLocalBlock('remove',d.x,d.y,d.z);saveCurrent(false);}
  toast('بلوک شکسته شد');
 }
 if(e.button===2){
  const p=h.object.position.clone().add(h.face.normal.multiplyScalar(B));
  const x=Math.round(p.x/B),y=Math.round(p.y/B),z=Math.round(p.z/B);
  if(Math.hypot(x*B-player.x,y*B-player.y,z*B-player.z)>1.0){
   if(multiplayerRole==='client')sendToHost({type:'action',action:'place',x,y,z,block:hotbarSlots[selected]});
   else{worldEdits.set(key(x,y,z),hotbarSlots[selected]);add(x,y,z,hotbarSlots[selected]);broadcastLocalBlock('place',x,y,z,hotbarSlots[selected]);saveCurrent(false);}
   toast('بلوک گذاشته شد');
  }
 }
});
let last=performance.now();
function loop(now){
 requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.04);last=now;processChunkQueue();
 if((locked||mobileActive)&&!paused){
  updateChunks(player.x,player.z);
  if(multiplayerRole!=='client'){mobClock+=dt;if(mobClock>35&&mobs.length<7){mobClock=0;const a=Math.random()*Math.PI*2,kind=Math.random()<.28?'creeper':(Math.random()<.58?'zombie':'skeleton'),x=player.x+Math.cos(a)*9,z=player.z+Math.sin(a)*9;spawnMob(kind,x,z);if(multiplayerRole==='host')sendToPeers({type:'mobSpawn',kind,x,z});}}
  updateMobs(dt);
  networkClock+=dt;if(networkClock>.12){networkClock=0;const pos={x:player.x,y:player.y,z:player.z,yaw};if(multiplayerRole==='client')sendToHost({type:'player',player:pos});else if(multiplayerRole==='host'){const players={[peer.id]:pos};Object.entries(remoteAvatars).forEach(([id,a])=>players[id]={x:a.position.x,y:a.position.y+.05,z:a.position.z,yaw:a.rotation.y});sendToPeers({type:'players',players,mobs:mobs.map(m=>({x:m.group.position.x,y:m.group.position.y,z:m.group.position.z}))});}}
  hungerClock+=dt;if(hungerClock>=18){hungerClock=0;hunger=Math.max(0,hunger-1);updateHunger();if(hunger===0)toast('غذات تموم شده؛ از کوله‌پشتی غذا بردار!');}
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);let dx=0,dz=0;
  if(keys.KeyW){dx+=fx;dz+=fz;}if(keys.KeyS){dx-=fx;dz-=fz;}if(keys.KeyD){dx+=rx;dz+=rz;}if(keys.KeyA){dx-=rx;dz-=rz;}
  const len=Math.hypot(dx,dz)||1,s=2.7*((touchMode&&keys.ShiftLeft)?.42:(keys.ShiftLeft?1.45:1))*(hunger===0?.72:1)*dt,nx=player.x+dx/len*s,nz=player.z+dz/len*s;
  if(flying){
   const flySpeed=5.2*dt;
   if(!blocked(nx,player.y,player.z))player.x=nx;
   if(!blocked(player.x,player.y,nz))player.z=nz;
   if(keys.Space)player.y+=flySpeed;
   if(keys.ShiftLeft||keys.ShiftRight)player.y-=flySpeed;
   vy=0;grounded=false;
  }else{
   // Check each horizontal axis separately, allowing small steps while preventing wall clipping.
   const tryX=floorHeight(nx,player.z)+.03;
   if(Math.abs(nx/B)<=WORLD_LIMIT && (tryX<0 || tryX<=player.y+.56) && !blocked(nx,player.y,player.z)){
    player.x=nx;
    if(grounded && tryX>0 && tryX>player.y) player.y=tryX;
   }
   const tryZ=floorHeight(player.x,nz)+.03;
   if(Math.abs(nz/B)<=WORLD_LIMIT && (tryZ<0 || tryZ<=player.y+.56) && !blocked(player.x,player.y,nz)){
    player.z=nz;
    if(grounded && tryZ>0 && tryZ>player.y) player.y=tryZ;
   }
   vy-=18*dt;const ny=player.y+vy*dt;
   const ground=floorHeight(player.x,player.z)+.03;
   if(ground>0 && ny<=ground){player.y=ground;vy=0;grounded=true;}else{player.y=ny;grounded=false;}
  }
  if(player.y < -18){player.x=0;player.z=3.5;player.y=(height(0,7)+1.02)*B;vy=0;flying=false;toast('به نقطه شروع برگشتی');}
  if(dx||dz){walkClock+=dt*10;legs[0].rotation.x=Math.sin(walkClock)*.55;legs[1].rotation.x=-Math.sin(walkClock)*.55;arms[0].rotation.x=-Math.sin(walkClock)*.45;arms[1].rotation.x=Math.sin(walkClock)*.45;}else{legs.forEach(m=>m.rotation.x=0);arms.forEach(m=>m.rotation.x=0);}
  avatar.position.set(player.x,player.y-.05,player.z);avatar.rotation.y=yaw+Math.PI;
  if(thirdPerson){const back=3.1;camera.position.set(player.x+Math.sin(yaw)*back,player.y+2.0,player.z+Math.cos(yaw)*back);camera.lookAt(player.x,player.y+0.9,player.z);}
  else{camera.position.set(player.x,player.y+((touchMode&&keys.ShiftLeft)?1.05:1.35),player.z);camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0);}
  document.querySelector('#coords').textContent=`X: ${Math.round(player.x/B)} · Y: ${Math.round(player.y/B)} · Z: ${Math.round(player.z/B)}`;
 }
 renderer.render(scene,camera);
}
player.x=0;player.z=3.5;player.y=floorHeight(player.x,player.z)+.03;if(player.y<0)player.y=(height(0,7)+1.02)*B;grounded=true;vy=0;requestAnimationFrame(loop);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
})();
