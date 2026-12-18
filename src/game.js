import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const $=s=>document.querySelector(s);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9fc8db);scene.fog=new THREE.Fog(0xc3c2a5,95,330);
const camera=new THREE.PerspectiveCamera(74,innerWidth/innerHeight,.1,600);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;$('#game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe4f1ff,0x776044,1.8));
const sun=new THREE.DirectionalLight(0xffe1b5,2.7);sun.position.set(-65,105,55);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-150,right:150,top:150,bottom:-150});scene.add(sun);
const mat=(c,r=.92,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const M={soil:mat(0xb39a6f),dust:mat(0xc1ad8b),road:mat(0xb8a789),stone:mat(0x827967),stone2:mat(0x9d927d),plaster:mat(0xc9b99b),cream:mat(0xe0d4bd),tile:mat(0x98533a),tile2:mat(0xb56d4c),wood:mat(0x68462e),wood2:mat(0x98704b),dark:mat(0x353b35),glass:mat(0x9ebfc0,.25),leaf:mat(0x486344),leaf2:mat(0x61784a),grass:mat(0x7d8958),water:mat(0x4c8790,.22,.12),metal:mat(0x6e7774,.35,.65),carpet:mat(0x873f36),gold:mat(0xc39a52,.3,.65),white:mat(0xe9e3d4)};
const boxGeo=new THREE.BoxGeometry(1,1,1),sphereGeo=new THREE.SphereGeometry(1,12,8),solids=[],buildings=[],places=[];
function mesh(parent,geo,material,x=0,y=0,z=0,sx=1,sy=1,sz=1){const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function cube(p,x,y,z,w,h,d,material){return mesh(p,boxGeo,material,x,y,z,w,h,d)}
function cyl(p,x,y,z,r,h,material,n=12){return mesh(p,new THREE.CylinderGeometry(r*.9,r,h,n),material,x,y,z)}
function group(parent=scene,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
function collision(x,z,hx,hz){solids.push({x,z,hx,hz})}
function road(points,width){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[0],.015,p[1]))),pts=curve.getPoints(120),v=[],idx=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],d=new THREE.Vector3().subVectors(b,a).normalize(),s=new THREE.Vector3(-d.z,0,d.x).multiplyScalar(width/2);v.push(a.x+s.x,.015,a.z+s.z,a.x-s.x,.015,a.z-s.z,b.x+s.x,.015,b.z+s.z,b.x-s.x,.015,b.z-s.z);let n=i*4;idx.push(n,n+1,n+2,n+1,n+3,n+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();mesh(scene,g,M.road,0,0,0)}
function tree(x,z,s=1){const g=group(scene,x,0,z);cyl(g,0,.8*s,0,.2*s,1.6*s,M.wood,8);for(let i=0;i<4;i++){const crown=mesh(g,new THREE.IcosahedronGeometry(.85*s,1),i%2?M.leaf:M.leaf2,(i%2)*.55*s,1.8*s+Math.floor(i/2)*.25*s,Math.floor(i/2)*.42*s,1,1,1);crown.rotation.set(Math.random(),Math.random(),Math.random())}}
function bush(x,z,s=1){mesh(scene,new THREE.IcosahedronGeometry(.55*s,1),M.leaf,x,.45*s,z,s,1,s)}
function roof(g,w,d,h=4.2,material=M.tile){const run=d/2+.5,rise=1.25,len=Math.sqrt(run*run+rise*rise);for(const side of [-1,1]){const p=cube(g,0,h+rise/2,side*d/4,w+.7,len,d/2+.65,material);p.rotation.x=side*Math.atan2(rise,run)}cube(g,0,h+rise,d/2,w+.9,.16,.18,M.tile2)}
function door(g,x,z,width=1.05){cube(g,x,.95,z,width,1.9,.16,M.wood);cube(g,x+width*.34,.95,z+.1,.07,.07,.05,M.gold);cube(g,x,1.94,z,.1,.12,.19,M.wood2)}
function window(g,x,z){cube(g,x,2.05,z,.95,.9,.13,M.glass);cube(g,x,2.05,z-.09,1.1,.09,.08,M.wood);cube(g,x,2.05,z+.09,1.1,.09,.08,M.wood);cube(g,x-.51,2.05,z,.09,.95,.08,M.wood);cube(g,x+.51,2.05,z,.09,.95,.08,M.wood);cube(g,x,2.05,z+.02,.05,.86,.06,M.wood)}
function house(name,x,z,w=8,d=7,rot=0,kind='home'){
 const g=group(scene,x,0,z);g.rotation.y=rot;
 const front=d/2;
 // stone plinth and walls, with an actual doorway gap at the front
 cube(g,0,.2,0,w+.3,.4,d+.3,M.stone);
 cube(g,-w/2+.12,1.85,0,.24,3.3,d,M.stone2);cube(g,w/2-.12,1.85,0,.24,3.3,d,M.stone2);
 cube(g,0,1.85,-d/2+.12,w,3.3,.24,M.plaster);
 cube(g,-w*.31,1.85,front-.12,w*.38,3.3,.24,M.plaster);cube(g,w*.31,1.85,front-.12,w*.38,3.3,.24,M.plaster);
 cube(g,0,2.95,front-.12,w*.25,1.1,.24,M.plaster);
 door(g,0,front+.04,kind==='home'?1.1:1.25);
 window(g,-w*.28,front+.02);window(g,w*.28,front+.02);
 roof(g,w,d);
 // visible stone corner blocks and timber details
 for(const xx of [-w/2,w/2])for(const zz of [-d/2,d/2])for(let yy=.55;yy<3.2;yy+=.75)cube(g,xx,yy,zz,.28,.25,.28,M.stone);
 const b={name,x,z,w,d,rot,kind,group:g,doorX:x,doorZ:z+Math.cos(rot)*front};
 buildings.push(b);collision(x,z,w*.53,d*.53);
 places.push({x,z,r:8,name});
 return b;
}
function civic(name,x,z,w,d,kind){
 const b=house(name,x,z,w,d,0,kind);return b;
}
function sign(text,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=128;const q=c.getContext('2d');q.fillStyle='#28382c';q.fillRect(0,0,512,128);q.strokeStyle='#d5b36f';q.lineWidth=7;q.strokeRect(5,5,502,118);q.fillStyle='#f6ead1';q.font='bold 43px Arial';q.textAlign='center';q.textBaseline='middle';q.fillText(text,256,66);const t=new THREE.CanvasTexture(c);const o=mesh(scene,new THREE.PlaneGeometry(5,1.25),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}),x,y,z);return o}
function furniture(g,x,y,z,w,h,d,material){return cube(g,x,y,z,w,h,d,material)}
// Terrain, distant hills, paths, stream and village approach.
const terrain=mesh(scene,new THREE.PlaneGeometry(600,600),M.soil,0,-.12,0);terrain.rotation.x=-Math.PI/2;
for(let i=0;i<34;i++){const h=mesh(scene,new THREE.SphereGeometry(1,16,10),i%3?M.soil:M.grass,(Math.random()-.5)*310,-3,(Math.random()-.5)*260-90,25+Math.random()*32,8+Math.random()*9,22+Math.random()*35);h.receiveShadow=true}
road([[-105,65],[-72,47],[-43,30],[-25,12],[-12,0],[0,-5],[18,-9],[34,-25],[55,-48],[90,-80]],7);
road([[-18,110],[-10,70],[-6,40],[-2,18],[0,0],[5,-28],[15,-70]],5);
road([[-65,-42],[-38,-29],[-15,-17],[0,-8],[25,0],[55,20]],4);
const stream=mesh(scene,new THREE.PlaneGeometry(11,160),M.water,-82,.025,5);stream.rotation.x=-Math.PI/2;stream.rotation.z=-.2;
for(let i=0;i<48;i++)tree(-88+Math.random()*13,-75+Math.random()*155,.7+Math.random()*.7);
// Main village buildings.
house('Maison de pierre',-8,-8,8,7,.2,'home');house('Maison du vieux quartier',16,-12,8,7,-.3,'home');house('Maison familiale',-22,-20,9,7,.4,'home');house('Maison du jardin',28,6,8,7,-.5,'home');house('Maison du muhtar',-34,10,8,7,.2,'home');house('Maison anatolienne',-10,22,9,7,-.2,'home');house('Maison aux volets',15,26,8,7,.4,'home');house('Maison du coteau',35,28,8,7,-.3,'home');house('Maison du chemin',-45,-2,8,7,.5,'home');house('Maison des oliviers',-47,-27,9,7,-.2,'home');house('Maison du verger',-30,-42,8,7,.3,'home');house('Maison du sud',-12,-47,8,7,-.4,'home');house('Maison de la place',12,-42,8,7,.2,'home');house('Maison du ruisseau',34,-35,9,7,-.4,'home');house('Maison haute',52,-12,8,7,.5,'home');house('Maison des collines',55,20,9,7,-.2,'home');
for(let i=0;i<28;i++){const x=(Math.random()-.5)*140,z=48+Math.random()*80;if(Math.abs(x)<20&&z<62)continue;house('Ferme anatolienne',x,z,6+Math.random()*3,5+Math.random()*2,(Math.random()-.5)*.8,'home')}
const muhtar=civic('Muhtarlık',-2,-30,10,8,'office');const shop=civic('Bakkal',25,-3,9,7,'shop');const pharmacy=civic('Eczane',36,-4,7,6,'pharmacy');const mosque=civic('Mosquée',3,-23,10,8,'mosque');const tea=civic('Çay ocağı',42,-18,8,6,'tea');
sign('MUHTARLIK',-2,5,-30);sign('BAKKAL',25,5,-3);sign('ECZANE',36,5,-4);sign('CAMI / MESCIT',3,5,-23);sign('CAY OCAĞI',42,5,-18);
// Mosque dome and minaret details.
const dome=mesh(scene,new THREE.SphereGeometry(3,24,16,0,Math.PI*2,0,Math.PI/2),M.tile2,3,5.25,-23);cyl(scene,9,5.5,-23,.42,11,M.white,12);cyl(scene,9,11.1,-23,.7,.35,M.tile2,12);mesh(scene,new THREE.ConeGeometry(.3,.9,8),M.gold,9,12,-23);
for(let i=0;i<4;i++){const a=mesh(scene,new THREE.BoxGeometry(.8,.16,.16),M.gold,9,7+i*1.1,-23);}
// Market square, benches, fountain and stalls.
cube(scene,4,.02,-8,38,.06,26,M.road);cube(scene,12,.14,-5,18,.18,10,M.grass);
for(let i=0;i<4;i++){cube(scene,-8+i*4,.8,2,3,1.6,2,M.wood);cube(scene,-8+i*4,1.7,2,3.5,.25,2,M.tile2)}
cyl(scene,19,.55,-13,1.1,1.1,M.stone,12);cyl(scene,19,1.15,-13,.8,.15,M.water,16);
for(let i=0;i<3;i++){cube(scene,-12+i*4,.55,-17,2.4,.15,.55,M.wood);for(let x of [-.9,.9])cube(scene,-12+i*4+x,.28,-17,.12,.6,.12,M.dark)}
// Dense orchards, roadside plants and low dry-stone boundaries.
for(let i=0;i<170;i++){const x=(Math.random()-.5)*210,z=(Math.random()-.5)*190;if(Math.abs(x)<62&&Math.abs(z)<52)continue;tree(x,z,.55+Math.random()*.9)}
for(let i=0;i<90;i++){const x=(Math.random()-.5)*125,z=(Math.random()-.5)*115;if(Math.abs(x)<50&&Math.abs(z)<45)continue;bush(x,z,.5+Math.random()*.6)}
// Small vehicles on the lanes.
function car(x,z,color){const g=group(scene,x,0,z);cube(g,0,.58,0,3.7,1.05,1.7,mat(color));cube(g,0,1.28,-.05,1.9,.65,1.45,M.glass);for(const xx of [-1.15,1.15])for(const zz of [-.9,.9]){const w=cyl(g,xx,.35,zz,.35,.22,M.dark,12);w.rotation.z=Math.PI/2}}
car(-15,3,0xe5dfd0);car(18,-2,0x68776e);car(0,-38,0xc3b9a2);car(40,-8,0x914f3e);
// Interiors are separate rooms; entering swaps the outdoor scene for a furnished, walkable room.
let activeInterior=null,inside=false,currentBuilding=null;
function roomShell(g,w=10,d=9){cube(g,0,-.12,0,w,.25,d,M.stone);cube(g,0,3.3,-d/2,w,6.6,.22,M.plaster);cube(g,-w/2,3.3,0,.22,6.6,d,M.plaster);cube(g,w/2,3.3,0,.22,6.6,d,M.plaster);cube(g,0,6.65,0,w,.2,d,M.wood2);for(let x=-w/2+.3;x<w/2;x+=.6)cube(g,x,.03,d/2-.05,.45,.06,.08,M.wood2)}
function buildHomeInterior(b){const g=group(scene,b.x,0,b.z);g.visible=false;roomShell(g,10,9);
 // Traditional low seating and patterned central rug
 cube(g,0,.025,0,5.5,.035,3.2,M.carpet);for(let x=-2.4;x<=2.4;x+=.3)cube(g,x,.05,-1.5,.025,.02,2.8,M.gold);
 for(let x of [-3.6,0,3.6]){cube(g,x,.55,-3.3,2.2,.9,.8,M.wood);cube(g,x,.85,-3.3,2.25,.25,.85,M.wood2);cube(g,x,.95,-3.3,2,.22,.72,M.carpet)}
 // cushions
 for(let x=-4;x<=4;x+=1.3)cube(g,x,.82,-3.75,.8,.5,.38,M.tile2);
 // table, cupboard, stove, wall shelves and lamp
 cyl(g,0,.45,.4,.85,.16,M.wood2,16);cyl(g,0,.22,.4,.12,.5,M.wood,10);
 cube(g,-3.8,1.4,1.8,1.2,2.7,.55,M.wood);for(let y=.6;y<2.6;y+=.65)cube(g,-3.8,y,1.48,1.05,.07,.12,M.gold);
 cube(g,3.6,.55,-.4,1.5,1.1,.8,M.dark);cube(g,3.6,1.15,-.4,1.4,.15,.8,M.wood2);
 cyl(g,0,5.7,0,.08,.8,M.gold,10);mesh(g,new THREE.SphereGeometry(.22,12,8),M.gold,0,5.3,0);
 // inner doorway frame
 cube(g,0,1,-4.43,1.35,2.1,.18,M.wood2);
 return g}
function buildMosqueInterior(b){const g=group(scene,b.x,0,b.z);g.visible=false;roomShell(g,12,11);
 // prayer carpets in aligned rows
 for(let row=0;row<5;row++){cube(g,0,.025,-3.7+row*1.55,10,.04,1.35,M.carpet);for(let col=-4;col<=4;col++){cube(g,col,.052,-3.7+row*1.55,.035,.02,1.2,M.gold)}}
 // mihrab niche and minbar
 const niche=mesh(g,new THREE.CylinderGeometry(1.15,1.15,2.7,24,1,true,0,Math.PI),M.gold,0,1.55,-5.35);niche.rotation.z=Math.PI/2;
 cube(g,0,1.3,-5.25,2.3,2.6,.2,M.white);mesh(g,new THREE.SphereGeometry(1.05,20,14,0,Math.PI*2,0,Math.PI/2),M.gold,0,2.6,-5.28);
 for(let x of [-4.7,4.7])for(let z of [-3,0,3]){cyl(g,x,1.65,z,.24,3.3,M.white,16);cyl(g,x,3.35,z,.36,.18,M.gold,16)}
 // minbar steps
 for(let i=0;i<4;i++)cube(g,3.7+i*.42,.25+i*.42,-4.2,1.1,.5+i*.84,1.05,M.wood2);
 // hanging chandelier and lanterns
 cyl(g,0,5.6,0,.08,1.2,M.gold,10);for(let i=0;i<8;i++){const a=i*Math.PI/4;const x=Math.cos(a)*2.1,z=Math.sin(a)*2.1;cyl(g,x,4.95,z,.12,.45,M.gold,10);mesh(g,new THREE.SphereGeometry(.18,10,8),M.gold,x,4.65,z)}
 return g}
function buildShopInterior(b){const g=group(scene,b.x,0,b.z);g.visible=false;roomShell(g,10,9);cube(g,0,.65,-2.8,8,1.3,.8,M.wood);cube(g,0,1.35,-2.8,8,.12,.9,M.wood2);for(let x of [-3.7,-1.8,0,1.8,3.7]){cube(g,x,2.3,-4.1,.9,2.2,.5,M.wood);for(let y=1.65;y<3.3;y+=.65)cube(g,x,y,-3.8,.82,.08,.55,M.gold);for(let j=0;j<3;j++)mesh(g,new THREE.SphereGeometry(.18,10,8),[M.tile2,M.leaf2,M.gold][j],x-.25+j*.25,2.05,-3.45)}
 cube(g,0,.6,2.2,5,1.2,.8,M.wood);cube(g,0,1.25,2.2,5,.12,.9,M.wood2);return g}
function buildOfficeInterior(b){const g=group(scene,b.x,0,b.z);g.visible=false;roomShell(g,10,9);cube(g,0,.75,-2.5,4,1.5,1.2,M.wood);cube(g,0,1.55,-2.5,4,.14,1.3,M.wood2);cube(g,-2,.45,1.5,1.3,.9,.7,M.wood);cube(g,2,.45,1.5,1.3,.9,.7,M.wood);cube(g,0,2.4,-4.25,3,1.4,.12,M.white);return g}
for(const b of buildings){b.interior=b.kind==='mosque'?buildMosqueInterior(b):b.kind==='shop'||b.kind==='pharmacy'||b.kind==='tea'?buildShopInterior(b):b.kind==='office'?buildOfficeInterior(b):buildHomeInterior(b)}

// Living village: stylized low-poly residents, cats, dogs and chickens.
const residents=[],animals=[];
const skinTones=[0xc68f68,0xe0b28b,0x986748,0xe9c5a0];
const coats=[0x4c5b52,0x8c5140,0x334a60,0xb79a70,0x6d6c61,0xeee4d1];
function villager(x,z,index){
 const g=group(scene,x,0,z),skin=mat(skinTones[index%skinTones.length]),coat=mat(coats[index%coats.length]),trousers=mat(index%2?0x343b3c:0x555044),scarf=mat(index%3?0x8e4737:0x536d58);
 // torso, head, legs, arms and traditional cap
 cube(g,0,1.05,0,.58,.82,.34,coat);
 mesh(g,sphereGeo,skin,0,1.72,0,.23,.27,.23);
 mesh(g,sphereGeo,scarf,0,1.98,0,.25,.12,.25);
 const legs=[];
 for(const side of [-1,1]){const leg=cube(g,side*.16,.48,0,.19,.68,.22,trousers);legs.push(leg);cube(g,side*.16,.12,.08,.23,.16,.38,M.wood)}
 const arms=[];
 for(const side of [-1,1])arms.push(cube(g,side*.39,1.12,0,.16,.64,.18,coat));
 g.userData={legs,arms,phase:Math.random()*6.28};
 const route=[[x,z],[x+5,z+3],[x+10,z-2],[x+4,z-7],[x,z]];
 residents.push({g,route,index:0,speed:.55+Math.random()*.25,phase:Math.random()*6.28});
 return g;
}
[[-10,-2],[9,-4],[20,-22],[-25,3],[35,-24],[4,12],[-40,-15],[47,7],[-5,-34],[24,18]].forEach((p,i)=>villager(p[0],p[1],i));
function animal(type,x,z){
 const g=group(scene,x,0,z),fur=mat(type==='cat'?0x77716a:type==='dog'?0x9b7955:0xe6d9b8),dark=mat(0x302a25);
 if(type==='chicken'){mesh(g,sphereGeo,fur,0,.35,0,.25,.32,.38);mesh(g,sphereGeo,mat(0xb34a32),0,.55,-.25,.13,.13,.14);for(let s of [-1,1])cube(g,s*.1,.08,0,.045,.18,.045,M.gold)}
 else{cube(g,0,.4,0,.65,.38,.32,fur);mesh(g,sphereGeo,fur,0,.66,-.28,.22,.2,.22);for(let s of [-1,1])cube(g,s*.13,.18,.02,.1,.35,.12,fur);cube(g,0,.58,-.52,.1,.1,.12,dark);if(type==='cat'){for(let s of [-1,1])mesh(g,new THREE.ConeGeometry(.1,.24,5),fur,s*.13,.88,-.3)}else{const tail=cube(g,0,.7,.38,.1,.45,.1,fur);tail.rotation.x=-.8}}
 animals.push({g,type,origin:new THREE.Vector3(x,0,z),phase:Math.random()*6.28,speed:type==='chicken'?.35:.5});
}
animal('dog',-4,-12);animal('cat',17,-6);animal('chicken',-14,-26);animal('chicken',-12,-28);animal('dog',32,12);animal('cat',-29,-8);
function updateLife(dt,time){
 for(const n of residents){const target=n.route[n.index],dx=target[0]-n.g.position.x,dz=target[1]-n.g.position.z,dist=Math.hypot(dx,dz);if(dist<.65)n.index=(n.index+1)%n.route.length;else{n.g.position.x+=dx/dist*n.speed*dt;n.g.position.z+=dz/dist*n.speed*dt;n.g.rotation.y=Math.atan2(dx,dz);const swing=Math.sin(time*7+n.phase)*.42;n.g.userData.legs[0].rotation.x=swing;n.g.userData.legs[1].rotation.x=-swing;n.g.userData.arms[0].rotation.x=-swing*.6;n.g.userData.arms[1].rotation.x=swing*.6}n.g.position.y=.025+Math.abs(Math.sin(time*7+n.phase))*.025}
 for(const a of animals){const t=time*a.speed+a.phase;a.g.position.x=a.origin.x+Math.sin(t)*1.8;a.g.position.z=a.origin.z+Math.cos(t*.7)*1.4;a.g.rotation.y=Math.atan2(Math.cos(t)*1.8,-Math.sin(t*.7)*.98);if(a.type==='chicken')a.g.position.y=.02+Math.abs(Math.sin(time*8+a.phase))*.035}
 // Smooth daylight progression: warm dawn, bright midday, blue dusk and night.
 const cycle=(time*.008)%(Math.PI*2),sunHeight=Math.sin(cycle);
 sun.position.set(Math.cos(cycle)*90,Math.max(-8,sunHeight*115),35);
 const daylight=THREE.MathUtils.clamp((sunHeight+.16)/.65,0,1);
 sun.intensity=.12+daylight*2.7;
 scene.background.setRGB(.035+daylight*.57,.055+daylight*.68,.12+daylight*.68);
 scene.fog.color.copy(scene.background);
 scene.fog.near=daylight>0.15?95:35;scene.fog.far=daylight>0.15?330:190;
}
\n// First-person controller, collision and door interactions.
const player={x:0,z:16},keys={};let yaw=0,pitch=0,vy=0,onGround=true,locked=false,paused=false;
camera.position.set(0,1.72,16);
function toast(t){const el=$('#toast');el.textContent=t;el.style.opacity=1;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.style.opacity=0,2500)}
function nearBuilding(){let best=null,dist=1e9;for(const b of buildings){const d=Math.hypot(player.x-b.x,player.z-b.z);if(d<dist){dist=d;best=b}}return dist<7?best:null}
function collides(x,z){if(inside)return Math.abs(x)>4.55||Math.abs(z)>4.05;return solids.some(s=>Math.abs(x-s.x)<s.hx+.38&&Math.abs(z-s.z)<s.hz+.38)}
function enter(b){inside=true;currentBuilding=b;activeInterior=b.interior;b.group.visible=false;activeInterior.visible=true;solids.length=0;player.x=b.x;player.z=b.z;camera.position.set(b.x,1.72,b.z+2.7);yaw=0;pitch=0;$('#place').textContent=b.name.toUpperCase();$('#hint').textContent='E : SORTIR DU BÂTIMENT';toast('Vous entrez dans : '+b.name)}
function leave(){activeInterior.visible=false;currentBuilding.group.visible=true;inside=false;solids.length=0;for(const b of buildings)collision(b.x,b.z,b.w*.53,b.d*.53);player.x=currentBuilding.x;player.z=currentBuilding.z+currentBuilding.d/2+3.5;camera.position.set(player.x,1.72,player.z);yaw=Math.PI;$('#hint').textContent='CLIQUEZ POUR PRENDRE LE CONTRÔLE';toast('Vous êtes de retour dans le village.')}
function interact(){if(inside){leave();return}const b=nearBuilding();if(b)enter(b);else toast('Approchez-vous d’une porte pour entrer.')}
function observe(){if(inside){toast(currentBuilding.kind==='mosque'?'Salle de prière : tapis, mihrab et minbar.':'Prenez le temps de visiter cette pièce.');return}const npc=residents.find(n=>Math.hypot(n.g.position.x-player.x,n.g.position.z-player.z)<3.2);const pet=animals.find(a=>Math.hypot(a.g.position.x-player.x,a.g.position.z-player.z)<3.2);toast(npc?'Habitant : « Merhaba ! Hoş geldiniz. »':pet?(pet.type==='cat'?'Un chat se promène près de vous.':pet.type==='dog'?'Un chien garde tranquillement la ruelle.':'Des poules picorent dans la poussière.'):'Le village vit au rythme de ses habitants. Explorez la place et les ruelles.')}
renderer.domElement.addEventListener('click',()=>{if(!locked&&!paused)renderer.domElement.requestPointerLock?.()});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement; if(!locked&&!paused){paused=true;$('#pause').classList.remove('hidden')}});
document.addEventListener('mousemove',e=>{if(locked){yaw-=e.movementX*.0021;pitch=Math.max(-1.35,Math.min(1.35,pitch-e.movementY*.0018))}});
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE'&&!e.repeat)interact();if(e.code==='KeyF')observe();if(e.code==='Space'&&onGround){vy=7;onGround=false}});
document.addEventListener('keyup',e=>keys[e.code]=false);
function update(dt){const f=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),r=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw)),v=new THREE.Vector3();if(keys.KeyW||keys.ArrowUp)v.add(f);if(keys.KeyS||keys.ArrowDown)v.sub(f);if(keys.KeyD||keys.ArrowRight)v.add(r);if(keys.KeyA||keys.ArrowLeft)v.sub(r);if(v.lengthSq())v.normalize().multiplyScalar((keys.ShiftLeft||keys.ShiftRight?9:4.5)*dt);const nx=player.x+v.x,nz=player.z+v.z;if(!collides(nx,player.z))player.x=nx;if(!collides(player.x,nz))player.z=nz;vy-=18*dt;camera.position.y+=vy*dt;if(camera.position.y<1.72){camera.position.y=1.72;vy=0;onGround=true}camera.position.x=player.x;camera.position.z=player.z;camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch;
 if(inside){const ex=Math.abs(player.x-currentBuilding.x),ez=Math.abs(player.z-currentBuilding.z);$('#hint').textContent=ez>3.1?'E : SORTIR DU BÂTIMENT':'EXPLOREZ L’INTÉRIEUR';}
 else{const b=nearBuilding();$('#hint').textContent=b?'E : ENTRER — '+b.name.toUpperCase():'CLIQUEZ POUR PRENDRE LE CONTRÔLE';$('#place').textContent=b?b.name.toUpperCase():(Math.hypot(player.x,player.z)<28?'MEYDAN':'CAMPAGNE')}
}
$('#resume').onclick=()=>{paused=false;$('#pause').classList.add('hidden');renderer.domElement.requestPointerLock?.()};
const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);const elapsed=clock.elapsedTime;updateLife(dt,elapsed);if(locked&&!paused)update(dt);renderer.render(scene,camera)}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
$('#loading').classList.add('hidden');$('#hud').classList.remove('hidden');setTimeout(()=>toast('Bienvenue au village. Approchez une porte et appuyez sur E.'),900);animate();