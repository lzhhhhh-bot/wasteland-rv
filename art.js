'use strict';
const $=id=>document.getElementById(id),T=THREE,PI=Math.PI,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
let seed=7741;
function rand(a=0,b=1){seed=seed*16807%2147483647;return a+(b-a)*seed/2147483647}
const glass=0x234651,metal=0x333c40,ink=0x20252b,rust=0xb44423,orange=0xf37131,cream=0xffe5bb,teal=0x349b99,steel=0x829693,red=0xc24431,light=0xffde79;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,210),renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false});
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
$('stage').appendChild(renderer.domElement);
const skyLight=new T.HemisphereLight(0xfff2db,0x99869a,1.14),sun=new T.DirectionalLight(0xffe0ae,2.05);
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00028;sun.shadow.normalBias=.026;
scene.add(sun,skyLight,sun.target,cam);
function lighting(size,base,ambient,fog,near,far){
 Object.assign(sun.shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:.5,far:125});sun.shadow.camera.updateProjectionMatrix();
 sun.color.set(base);skyLight.intensity=ambient;scene.fog=new T.Fog(fog,near,far);scene.background=new T.Color(fog)
}
let world;
function group(parent,x=0,y=0,z=0){const o=new T.Group();o.position.set(x,y,z);if(parent)parent.add(o);return o}
function newWorld(){
 if(world){
  scene.remove(world);world.traverse(o=>{if(o.geometry&&!o.geometry.userData.keep)o.geometry.dispose();if(o.material?.userData.temp){o.material.map?.dispose();o.material.dispose()}})
 }
 world=group(scene);cam.zoom=1;cam.updateProjectionMatrix()
}
const material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true}),box=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(1,0),geo={};
function cyl(n=10,top=1){let key=n+'|'+top;return geo[key]??=new T.CylinderGeometry(top,1,1,n)}
// Batch primitives into a single mesh per rigid part.
// Real fillets. Distribute vertices only on curved edges, keeping flat panels planar.
function fillet(w,h,d,r,n){
 r=Math.min(r,w*.49,h*.49,d*.49);
 const key=['rim',w,h,d,r,n].join('|');
 if(geo[key])return geo[key];
 const shape=new T.BoxGeometry(1,1,1,2*n+1,2*n+1,2*n+1),p=shape.attributes.position;
 const corner=V(),normal=V();
 for(let i=0;i<p.count;i++){
  const a=normal.fromBufferAttribute(p,i);
  corner.set(Math.sign(a.x)*(w*.5-r),Math.sign(a.y)*(h*.5-r),Math.sign(a.z)*(d*.5-r));
  const u=t=>Math.sign(t)*Math.max(0,Math.abs(t)*(2*n+1)-.5);
  normal.set(u(a.x),u(a.y),u(a.z)).setLength(r).add(corner);p.setXYZ(i,normal.x,normal.y,normal.z)
 }
 return geo[key]=shape
}
class Batch{
 constructor(){this.p=[];this.cols=[];this.indices=[]}
 add(g,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const a=g.attributes.position,offset=this.p.length/3,mat=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).scale(V(w,h,d)),v=V(),col=new T.Color(color);
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(mat);this.p.push(v.x+x,v.y+y,v.z+z);this.cols.push(col.r,col.g,col.b)}
  const n=g.index?.count??a.count;
  for(let j=0;j<n;j++)this.indices.push(offset+(g.index?g.index.getX(j):j))
 }
 b(...a){this.add(box,...a)}
 c(col,x,y,z,r,h,n=10,top=1,rx=0,rz=0){this.add(cyl(n,top),col,x,y,z,r,h,r,rx,0,rz)}
 bevel(col,x,y,z,w,h,d,r,n=1,rx=0,ry=0,rz=0){
  this.add(fillet(w,h,d,r,n),col,x,y,z,1,1,1,rx,ry,rz)
 }
 oval(col,x,y,z,w,h,d,n=12,rx=0){
  this.add(geo['oval'+n]??=new T.SphereGeometry(1,n,Math.floor(n*.67)),col,x,y,z,w,h,d,rx)
 }
 ring(col,x,y,z,r,t,ry=0,n=20){
  this.add(geo[['ring',r,t,n].join('|')]??=new T.TorusGeometry(r,t,6,n),col,x,y,z,1,1,1,0,ry)
 }
 r(...a){this.add(rock,...a)}
 finish(parent,cast=true,receive=true){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3));geo.setAttribute('color',new T.Float32BufferAttribute(this.cols,3));geo.setIndex(this.indices);geo.computeVertexNormals();
  const o=new T.Mesh(geo,material);o.castShadow=cast;o.receiveShadow=receive;parent?.add(o);return o
 }
}
function plane(parent,w,h,x,y,z,mat,rx=0,ry=0){
 const o=new T.Mesh(new T.PlaneGeometry(w,h),mat);o.position.set(x,y,z);o.rotation.set(rx,ry,0);parent.add(o);return o
}
function bitmap(w,h,paint){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;paint(cv.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;return tex
}
function sign(parent,text,x,y,z,w,h,bg='#963427',color='#ffedba',ry=0){
 const map=bitmap(512,128,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.lineWidth=4;c.strokeStyle=color;c.strokeRect(6,6,w-12,h-12);c.fillStyle=color;c.font='1000 88px Microsoft YaHei, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,69,476)});
 const mat=new T.MeshBasicMaterial({map});mat.userData.temp=true;return plane(parent,w,h,x,y,z,mat,0,ry)
}
const shadeMat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:bitmap(64,64,c=>{let g=c.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'#160f22b0');g.addColorStop(.6,'#130f213e');g.addColorStop(1,'#13152200');c.fillStyle=g;c.fillRect(0,0,64,64)})});
function shade(parent,w,d,x=0,z=0){return plane(parent,w,d,x,.036,z,shadeMat,-PI/2)}
const glowMat=new T.SpriteMaterial({map:bitmap(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fffed9');g.addColorStop(.22,'#ffe477a2');g.addColorStop(.52,'#ff972e31');g.addColorStop(1,'#ff741000');c.fillStyle=g;c.fillRect(0,0,128,128)}),blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false});
function glow(parent,x,y,z,s){let o=new T.Sprite(glowMat);o.scale.set(s,s,1);o.position.set(x,y,z);parent.add(o)}
function makeVan(parent,mods={}){
 const root=group(parent),body=group(root),b=new Batch(),wheels=[];
 const t=mods.armor?0x3a7972:teal;
 b.b(ink,0,.5,0,2.12,.38,4.76);
 b.bevel(t,0,.99,0,2.23,.84,4.86,.144,3);
 b.bevel(cream,0,1.79,-.24,2.21,1.47,4.4,.148,3);
 b.bevel(cream,0,1.32,2.04,2.2,.5,.76,.105,3);
 b.bevel(cream,0,2.55,-.24,2.31,.15,4.53,.073,3);
 b.bevel(orange,0,2.48,-.24,2.32,.072,4.56,.03,2);
 // Slanted windshield, gasket, split pane and two wiper arms.
 b.b(ink,0,1.987,2.135,2.06,1.004,.135,-.392);
 for(let side of [-1,1]){
  b.b(glass,.505*side,1.99,2.195,.942,.886,.04,-.392);
  b.b(0x60818a,.505*side,2.28,2.086,.934,.204,.045,-.392);
  b.b(ink,.52*side,1.718,2.34,.72,.033,.04,-.39,0,-.14);
  b.b(metal,.64*side,1.656,2.36,.048,.192,.047,-.39,0,.62);
  b.b(ink,side*1.146,1.78,1.81,.29,.05,.052);
  b.bevel(metal,side*1.31,1.872,1.83,.177,.365,.193,.043,2);
  b.bevel(cream,1.031*side,1.978,2.12,.131,1.093,.166,.047,2,-.399);
  b.bevel(ink,.789*side,2.688,1.868,.352,.152,.255,.063,2);
  b.bevel(orange,.789*side,2.697,1.96,.27,.098,.119,.045,2);
  b.c(steel,.471*side,.624,2.646,.105,.108,18,1,PI/2);
  b.ring(ink,.471*side,.624,2.69,.067,.014);
  for(let i=0;i<4;i++)b.b(0x2c484a,side*1.119,.798+i*.077,-.421,.022,.039,.504);
  b.bevel(steel,1.197*side,.484,.156,.28,.091,1.621,.045);
  for(let i=0;i<11;i++)b.b(ink,1.202*side,.531,-.55+i*.14,.225,.013,.036);
  b.b(steel,side*1.31,1.88,1.728,.131,.29,.03);
  const x=side*1.12;
  for(let [z,l] of [[1.39,.99],[.025,1.19],[-1.425,1.37]]){
   b.b(ink,x,2.018,z,.05,.81,l);b.b(glass,x*1.026,2.022,z,.022,.683,l-.114);
   b.b(0x557983,x*1.037,2.258,z,.021,.18,l-.14);
   b.b(metal,x*1.049,2.018,z-l*.19,.018,.7,.049);
   if(z<1)for(let k=0;k<3;k++)b.b(0xd09a60,x*1.042,2.02,z+l*.39-k*.069,.03,.68,.05);
  }
  for(let z of [.74,-.822])b.b(0x594942,x*1.009,1.47,z,.04,1.815,.021);
  b.b(0xe46828,x*1.016,1.328,-.02,.035,.188,4.74);b.b(0xf5b444,x*1.02,1.16,-.02,.048,.059,4.74);
  b.b(metal,x*1.04,.66,0,.099,.093,4.38);
  for(let z of [.91,-.59])b.b(metal,x*1.047,1.495,z,.054,.052,.245);
  for(let z of [-1.562,1.53]){
   for(let k=-6;k<=6;k++){
    const a=k*.218;
    b.b(k%2?0x414247:metal,x*1.044,.476+.566*Math.cos(a),z+.566*Math.sin(a),.28,.079,.134,a)
   }
   const hub=group(root,x,.484,z),wh=new Batch();
   wh.c(0x232328,0,0,0,.465,.37,32,1,0,PI/2);
   for(let j=0;j<28;j++){
    const a=j*PI/14;
    wh.b(0x303032,0,.461*Math.cos(a),.461*Math.sin(a),.368,.065,.068,a,0,j%2?.064:-.064)
   }
   wh.ring(0x28272a,side*.153,0,0,.395,.071,PI/2,28);
   wh.ring(steel,side*.216,0,0,.295,.028,PI/2,24);
   wh.c(0x695c4c,side*.191,0,0,.327,.034,24,1,0,PI/2);wh.c(cream,side*.216,0,0,.242,.047,24,1,0,PI/2);
   wh.c(0x474645,side*.25,0,0,.129,.044,8,1,0,PI/2);
   for(let j=0;j<6;j++)wh.c(ink,side*.244,.189*Math.cos(j*PI/3),.189*Math.sin(j*PI/3),.032,.028,6,1,0,PI/2);
   wh.finish(hub);wheels.push(hub)
  }
  for(let i=0;i<28;i++)b.b(i%3?0x9a6038:0xdb985b,x*1.013,rand(.68,1.08),rand(-2.27,2.33),.015,rand(.014,.092),rand(.018,.18));
  b.bevel(ink,side*.824,1.175,2.435,.497,.433,.119,.057,2);
  b.bevel(0xffd696,side*.824,1.18,2.51,.377,.297,.078,.037,2);
  for(let j=-2;j<3;j++)b.b(0xfff2bc,side*.824+j*.061,1.18,2.551,.012,.242,.009);
  glow(body,side*.824,1.197,2.565,.92);
  b.b(orange,side*.977,.904,2.466,.2,.115,.104);
  b.b(red,x*.87,1.11,-2.471,.29,.443,.12);
  b.b(steel,side*.883,2.788,-.38,.06,.065,3.43);
  for(let z of [-1.98,-.37,1.24])b.b(metal,side*.884,2.706,z,.065,.24,.069);
  if(mods.armor){
   b.b(0x4b5958,x*1.066,1.08,0,.104,.697,1.68);
   for(let z of [-.65,0,.65])b.b(0x96a89c,x*1.124,1.08,z,.074,.58,.06,0.15);
   for(let j=0;j<3;j++)b.b(metal,x*1.08,1.83+j*.195,-.78,.059,.052,2.97)
  }
 }
 b.b(ink,0,1.124,2.461,1.108,.45,.092);
 for(let j=0;j<4;j++)b.b(steel,0,.973+j*.094,2.53,1.025,.037,.055);
 b.bevel(metal,0,.66,2.49,2.47,.24,.26,.079,2);b.b(0x96765b,0,.764,2.5,2.4,.039,.25);
 for(let x of [-.66,.66])b.b(ink,x,.699,2.6,.16,.35,.16);
 sign(body,'RV  07',0,.681,2.632,.583,.167,'#dea540','#322522');
 b.b(metal,0,.651,-2.525,2.46,.22,.266);
 b.c(ink,-.44,1.52,-2.61,.51,.267,12,1,PI/2);b.c(steel,-.44,1.52,-2.76,.23,.074,10,1,PI/2);
 for(let x of [.45,.91])b.b(steel,x,1.786,-2.568,.065,2.189,.06);
 for(let j=0;j<7;j++)b.b(steel,.68,.86+j*.308,-2.57,.48,.045,.054);
 for(let z of [-1.98,-1.25,-.55,.19,1.24])b.b(metal,0,2.696,z,1.934,.077,.052);
 b.bevel(0x9c622c,-.254,2.93,-1.51,1.08,.43,.771,.058,2);
 for(let i=0;i<6;i++)b.b(0xdd9b56,-.71+i*.179,3.146,-1.506,.158,.018,.689);
 for(let i=0;i<7;i++)b.b(0xcab79e,-.78+i*.26,2.639,-.26,.087,.032,3.72);
 for(let d of [-1,1])b.c(ink,d*.921,2.862,-.366,.04,3.354,12,1,PI/2);
 for(let x of [-.588,.096])b.b(metal,x,2.94,-1.513,.068,.461,.79);
 for(let z of [-1.63,-1.209]){b.bevel(rust,.59,3.006,z,.412,.629,.36,.056,2);b.c(ink,.691,3.329,z,.058,.077,10);b.b(red,.59,3.313,z,.297,.122,.178);b.b(ink,.59,3.1,z,.428,.075,.37)}
 if(!mods.turret){b.c(0x6e845a,0,2.989,.664,.29,1.57,20,1,0,PI/2);for(let x of [-.53,.53])b.c(metal,x,2.989,.664,.297,.077,20,1,0,PI/2)}
 b.b(ink,-.99,3.063,-1.93,.031,1.16,.031,0,0,.082);
 b.b(red,-1.015,3.49,-2.21,.038,.25,.548);
 if(mods.armor){
  b.b(metal,0,.57,2.93,2.663,.829,.099,.31);for(let j=-4;j<=4;j++)b.b(j%2?ink:orange,j*.291,.59,2.99,.146,.795,.033,.31,0,-.22)
 }
 if(mods.power){b.b(0x234969,0,2.94,-.403,1.568,.082,.921);for(let i=-3;i<=3;i++)b.b(steel,i*.245,2.986,-.403,.017,.03,.91)}
 if(mods.farm)for(let i=-2;i<=2;i++){b.b(0x886043,i*.202,3.21,-1.53,.22,.195,.56);b.r(0x629b3b,i*.19,3.412,-1.55,.21,.24,.25)}
 if(mods.motor)for(let j of [-1,1])b.c(metal,j*1.15,2,-2.13,.087,2.4,9);
 if(mods.cargo)b.b(0xb28959,-1.233,1.34,-1.345,.31,.58,1.22);
 b.finish(body);
 const gun=group(body,0,2.76,.65);
 if(mods.turret){let q=new Batch();q.c(ink,0,.03,0,.4,.186);q.b(steel,0,.277,0,.52,.39,.69);q.c(ink,0,.33,.697,.081,1.063,8,1,PI/2);q.b(ink,0,.315,1.159,.238,.232,.237);q.b(0x788333,.36,.26,0,.26,.364,.464);q.finish(gun)}
 shade(root,3.97,6.82);
 return {root,body,wheels,gun}
}
function cactus(b,x,z,s){
 b.c(0x46775b,x,s,z,.23*s,2*s,6,.87);
 for(let d of [-1,1]){let y=s*(d>0?.51:1.12);
 b.b(0x527e53,x+d*s*.35,y,z,.7*s,.236*s,.27*s);
 b.c(0x5f8c5d,x+d*.62*s,y+s*.319,z,.155*s,.88*s,6,.8)}
}
function pine(b,x,z,h){
 b.c(0x533e37,x,h*.28,z,h*.053,h*.59,6);
 for(let i=0;i<3;i++)b.c([0x344e48,0x486a50,0x648259][i],x,h*(.51+.168*i),z,h*(.296-.049*i),h*.493,7,.01)
}
function grass(b,x,z,h){for(let j=-2;j<=2;j++)b.b(j%2?0xb5994f:0xe7b873,x+h*j*.18,h*.35,z+rand(-.18,.18)*h,.114*h,h*rand(.5,1.1),.086*h,rand(-.43,.43),0,-j*.29)}
function barrel(b,x,z,c=red){
 b.c(c,x,.52,z,.377,1.04,12);
 for(let h of [.095,.52,.955])b.c(metal,x,h,z,.389,.06,12)
}
function pole(b,x,z,h=6){
 b.c(0x473938,x,h*.499,z,.113,h,7,.84);b.b(0x493538,x,h-.726,z,2.37,.138,.143);
 for(let k of [-1,0,1])b.c(steel,x+k,h-.543,z,.086,.34,6)
}
function road(b,x,z,len,wide,across=false){
 const p=(col,y,a,d,w,l)=>b.b(col,x+(across?d:a),y,z+(across?a:d),across?l:w,.02,across?w:l);
 p(0x50494a,.001,0,0,wide,len);
 for(let s of [-1,1]){
  p(0xddc09a,.016,s*(wide*.5-.34),0,.105,len);
  p(0xefaa48,.016,s*.113,0,.083,len)
 }
 for(let i=0;i<len*.85;i++)p(pick([0x474249,0x5a5050]),.015,rand(-wide*.46,wide*.46),rand(-len*.5,len*.5),rand(.07,.66),rand(.125,1.235));
}
function station(b,x,z){
 b.b(cream,x,1.75,z,10,3.5,5);
 b.b(red,x,.389,z,10.1,.766,5.15);
 b.b(red,x,3.48,z,10.45,.534,5.26);
 for(let d of [-1,1]){
  b.b(glass,x+d*2.951,1.929,z+2.566,3.15,1.79,.11);
  b.b(steel,x+d*2.951,1.929,z+2.657,.09,1.83,.112);
 }
 b.b(metal,x,1.352,z+2.592,1.835,2.7,.1);
 b.b(0x51686a,x,1.666,z+2.675,1.521,1.685,.09);
 b.b(red,x,3.847,z+4.829,10.562,.525,6.778);b.b(cream,x,3.76,z+4.829,10.607,.15,6.81);
 sign(world,'G A S',x,4.416,z+8.237,4,1.095,'#9b231d','#ffda8b');
 for(let d of [-1,1]){
  const a=x+3.552*d;
  b.c(red,a,1.85,z+6.554,.147,3.67);
  b.b(snow,a,.656,z+7.312,.752,1.32,.577);b.b(red,a,1.325,z+7.312,.897,.833,.637);b.b(ink,a,1.38,z+7.64,.619,.352,.061)
 }
}
const snow=0xffefd1;
function car(b,x,z,c){
 b.bevel(c,x,.69,z,2,.78,3.946,.164,2);b.bevel(glass,x,1.345,z-.15,1.759,.654,2.047,.16);b.bevel(c,x,1.663,z-.15,1.82,.141,2.107,.064);
 for(let d of [-1,1]){
  b.b(ink,x+d*.977,1.221,z+.739,.285,.12,.176);
  b.b(red,x+d*.71,.83,z-1.963,.373,.147,.064);
  for(let i=0;i<4;i++)b.b(metal,x+d*.236,.72+i*.058,z+1.977,.464,.027,.041)
 }
 b.b(metal,x,.452,z+2,2.13,.239,.182);
 for(let d of [-1,1]){
  b.b(light,x+d*.703,.784,z+2,.422,.205,.093);
  b.b(c,x+d*.88,1.34,z-.33,.044,.62,.112);
  for(let a of [-1,1])b.c(ink,x+d*.955,.38,z+a*1.27,.389,.273,10,1,0,PI/2)
 }
}
function human(parent,kind='ranger',col=0xe38630){
 const root=group(parent),body=group(root),b=new Batch(),dead=['rot','fast','tank'].includes(kind),skin=dead?0xa7b685:0xe1a773;
 if(kind==='tank')root.scale.setScalar(1.48);if(kind==='fast')root.scale.setScalar(.88);
 b.bevel(col,0,.888,0,.62,.65,.43,.117);
 b.b(ink,0,.666,0,.655,.102,.459);
 b.oval(skin,0,1.485,.028,.513,.485,.461,dead?10:14);
 if(dead){
  b.oval(0x514038,0,1.758,-.017,.476,.249,.448,10);
  for(let j=0;j<5;j++)b.b(0xf0dab0,-.113+j*.057,1.353,.438,.044,j%2?.068:.041,.019);
  if(kind==='tank'){
   b.bevel(0x666059,0,.95,.171,.73,.556,.282,.07);
   for(let d of [-1,1])b.bevel(metal,.392*d,1.162,.168,.34,.22,.45,.08)
  }
  for(let d of [-1,1]){
   b.c(col,d*.388,1.055,.183,.155,.42,8,.88,PI/2);
   b.oval(skin,d*.388,1.026,.826,.12,.127,.173,8);
   b.b(0x413637,d*.18,1.68,.415,.221,.072,.047,0,0,.29*d)
  }b.b(0x582729,.053,1.34,.394,.31,.134,.066);
  b.b(0x9b3421,-.172,1.02,.218,.185,.23,.062);
  for(let d of [-1,1]){b.b(skin,d*.388,1.06,.409,.199,.208,.81);b.b(ink,d*.17,1.566,.388,.19,.168,.093);b.b(0xfd5024,d*.17,1.57,.445,.101,.093,.05)}
  body.rotation.x=.176
 }else{
  b.oval(ink,0,1.491,.071,.521,.453,.474,14);
  const coat=kind==='ranger'?0x586e59:col;
  b.oval(coat,0,1.761,-.023,.529,.296,.492,16);
  b.bevel(0x353e39,0,1.861,.434,.281,.174,.135,.044);
  b.c(light,0,1.879,.515,.059,.043,12,1,PI/2);
  for(let s of [-1,1]){
   b.bevel(metal,s*.497,1.545,-.051,.171,.38,.308,.066);
   b.c(steel,s*.585,1.574,-.052,.087,.028,10,1,0,PI/2);
   b.bevel(0x644834,s*.26,.76,.252,.175,.219,.151,.037);
   b.oval(coat,.337*s,1.1,.021,.18,.18,.221,9);
   b.oval(0x463936,s*.257,1.029,.397,.117,.128,.168,8);
   b.b(0xa98951,s*.229,.923,-.541,.045,.646,.055);
   b.ring(0xc3975c,s*.204,1.493,.559,.158,.017,0,14)
  }
  if(kind==='raider'){
   b.b(0xfd7331,-.47,1.79,-.452,.56,.118,.076,.17,.48,-.28);
   for(let s of [-1,1])b.c(ink,.147+s*.067,.99,1.134,.056,.364,10,1,PI/2)
  }else if(kind==='guard'){
   b.c(ink,.147,1.067,1.436,.047,.677,10,1,PI/2);b.c(steel,.147,1.073,1.749,.067,.229,10,1,PI/2);
   b.c(ink,.146,1.224,.875,.099,.422,10,1,PI/2);
   b.c(red,.146,1.224,1.095,.067,.027,10,1,PI/2)
  }
  if(kind!=='rescue'){
   b.b(metal,.153,.852,.81,.121,.291,.172,-.282);
   b.c(ink,.15,1.085,1.336,.089,.13,12,1,PI/2);
   for(let j=0;j<4;j++)b.b(steel,.148,1.149,.766+j*.057,.188,.024,.034)
  }
  b.c(kind==='ranger'?0x5a6b56:col,0,1.737,0,.547,.29,18,.83);
  b.c(0x384944,0,1.633,.042,.582,.078,20);
  b.b(orange,0,1.744,.502,.236,.102,.068);
  b.bevel(0x73392f,0,.91,-.357,.597,.732,.336,.093);
  b.b(0xa97845,0,.868,-.559,.514,.426,.177);
  for(let d of [-1,1]){
   b.c(0x876b43,d*.204,1.495,.444,.197,.114,10,1,PI/2);
   b.c(kind==='raider'?0xff4835:teal,d*.204,1.495,.509,.144,.044,10,1,PI/2);
   b.b(cream,d*.204-.039,1.54,.543,.079,.032,.019);
   b.b(0xb4a15d,d*.198,1.014,.233,.082,.369,.067);
   b.b(col,d*.337,1.045,.14,.231,.251,.534);
  }
  b.c(ink,0,1.265,.508,.156,.155,9,1,PI/2);
  b.c(steel,0,1.265,.592,.114,.037,9,1,PI/2);
  if(kind!=='rescue'){
   b.b(0x473632,.147,.99,.676,.198,.18,.767);b.b(ink,.147,1.088,.679,.19,.115,.694);b.c(metal,.147,1.062,1.139,.065,.436,7,1,PI/2);
   b.b(ink,.147,.819,.702,.115,.275,.197)
  }
 }
 b.finish(body);const legs=[];
 for(let d of [-1,1]){
  let a=group(body,d*.157,.589,0),k=new Batch();
  k.b(dead?0x544c51:0x35484b,0,-.254,0,.239,.531,.279);k.bevel(ink,0,-.471,.044,.269,.205,.389,.043);k.b(0x4c4038,0,-.534,.053,.27,.071,.382);k.finish(a);legs.push(a)
 }
 shade(root,1.75,1.32);
 return {root,body,legs}
}
function walk(m,t,s){
 const n=Math.sin(t*10)*s;m.legs[0].rotation.x=n*.698;m.legs[1].rotation.x=-n*.698;
 m.body.position.y=.042*Math.abs(n);m.body.rotation.z=n*.055
}
function backdrop(){
 newWorld();seed=761;
 lighting(22,0xffd597,1.09,0xeaa46f,10,65);
 sun.position.set(10,11,-8);sun.target.position.set(0,0,0);
 const b=new Batch(),floor=new Batch();
 floor.b(0xc88250,0,-.19,0,196,.34,196);road(floor,0,0,145,9.8);
 // Patched asphalt, road markings, gravel and tyre tracks.
 for(let i=0;i<1400;i++){
  let x=rand(-14,12),z=rand(-22,16);
  if(Math.abs(x)<4.78)floor.b(i%2?0x665652:0x403e42,x,.025,z,rand(.01,.088),.006,rand(.024,.165),0,rand(-1.8,1.8));
  else if(i%5===0)floor.r(0x9e6140,x,.012,z,.136,.089,.167);
  else if(i%6===0)grass(b,x,z,rand(.25,.859))
 }
 for(let i=0;i<37;i++)for(let d of [-1,1])floor.b(0x3b373c,1.41*d,.023,-i*.32,.234,.008,.164);
 for(let i=0;i<33;i++){
  const x=rand(-58,52),z=rand(-68,-33),h=rand(2.24,7.31);
  b.c(i%2?0x93503c:0x814338,x,h*.481,z,rand(5,12),h,7,.66)
 }
 for(let j=0;j<30;j++){let x=rand(-56,-26),z=rand(-39,34);b.r(0xb76442,x,-2,z,rand(2,11),rand(2,6),rand(3,9))}
 station(b,-4.86,-20);
 for(let d of [-1,1])for(let i=0;i<5;i++){
  const z=6-i*11;if(i||d<0)pole(b,d*6.52,z);
  if(i&&(d<0||i>1))for(let j of [-1,1])for(let k=0;k<10;k++){
   let y=a=>5.57-.548*Math.sin(PI*a/10);
   b.b(ink,d*6.52+j,(y(k)+y(k+1))/2,z+.55+1.1*k,.026,.026,1.13,-Math.atan((y(k+1)-y(k))/1.1))
  }
 }
 for(let i=0;i<31;i++){
  const x=(i%2?1:-1)*rand(6.4,22),z=rand(-25,12);
  cactus(b,x,z,rand(.62,1.61))
 }
 for(let i=0;i<80;i++)b.r(i%3?0x975231:0x9d6442,-rand(5.5,16),0,rand(-19,10),rand(.32,1.91),rand(.31,1.22),rand(.42,1.52));
 car(b,-3.22,-6.3,0xb04a25);barrel(b,-4,2.6);barrel(b,-4.82,2.3,teal);
 for(let i=0;i<6;i++){
  let a=human(world,'rot',i%2?0x684130:0x48524c);a.root.position.set(-rand(2,7),0,rand(-5,3));a.root.rotation.y=rand(0,2)
 }
 floor.finish(world,false);b.finish(world);
 const van=makeVan(world);
 const backdrop=new T.Mesh(new T.SphereGeometry(140,32,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 d;void main(){vec3 a=normalize(d);vec3 col=mix(vec3(1.,.76,.45),vec3(.9,.34,.23),smoothstep(.0,.29,a.y));gl_FragColor=vec4(col,1.);}'
 }));world.add(backdrop);
 const solar=new T.Sprite(new T.SpriteMaterial({map:bitmap(256,256,c=>{c.fillStyle='#fff5b6';c.beginPath();c.arc(128,128,126,0,2*PI);c.fill()}),transparent:true,fog:false,depthWrite:false}));
 solar.position.set(-57,11.8,-85);solar.scale.set(11,11,1);world.add(solar);
 return van
}
function coverCamera(t){
 const ratio=innerWidth/innerHeight,portrait=ratio<.8;
 cam.aspect=ratio;cam.fov=portrait?Math.max(41,2*Math.atan(.35/ratio)*180/PI):Math.max(30,2*Math.atan(.435/ratio)*180/PI);
 cam.position.set(7.94+.185*Math.sin(t*.25),3.07,8.55);
 const shift=portrait?0:2.06;
 cam.lookAt(-shift*.72,portrait?1.64:1.93,shift*.69);cam.updateProjectionMatrix()
}
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6,Math.sqrt(2600000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false)
}
resize();window.addEventListener('resize',resize)

const sites={
 fuel:['加油站',0xc44928,'#bc462e'],med:['诊所',0x408880,'#357974'],food:['杂货铺',0xdc932e,'#aa5a19'],parts:['修理厂',0x3e6679,'#384d62'],ammo:['警署',0x37465c,'#37465c'],chip:['通讯站',0x9e6050,'#744132']
};
function blockTown(b,x,z,type,parent){
 const [label,accent,bg]=sites[type],h=rand(3.1,4.5),wall=pick([0xe7c497,0xc6bca4,0xb98464,0xd4a679]);
 b.b(wall,x,h/2,z-3.64,8,h,.32);
 for(let side of [-1,1]){
  b.b(wall,x+side*3.84,h/2,z,.32,h,7.6);
  b.b(wall,x+side*2.66,h/2,z+3.64,2.68,h,.32);
  b.b(accent,x+side*2.66,.49,z+3.79,2.68,.99,.106);
  b.b(accent,x+side*3.99,.49,z,.103,.99,7.61);
  b.b(metal,x+side*1.328,1.413,z+3.85,.149,2.837,.201);
  b.b(light,x+side*1.328,2.514,z+3.977,.122,.343,.134)
 }
 b.b(wall,x,(h+2.6)/2,z+3.64,2.64,h-2.6,.32);
 b.b(steel,x,2.647,z+3.85,2.85,.21,.21);
 b.b(0x433b3d,x,h,z,8.26,.25,7.87);
 b.b(accent,x,h+.19,z,8.31,.24,7.928);
 for(let d of [-1,1]){
  b.b(0x615d53,x+4.06*d,h+.42,z,.114,.45,7.735);
  b.b(0x6b665e,x,h+.43,z+3.82*d,8.21,.445,.152);
  for(let k=-1;k<=1;k++){
   b.b(glass,x+d*4.034,1.927,z+k*2.25,.09,1.538,1.526);
   b.b(steel,x+d*4.1,1.927,z+k*2.25,.11,.048,1.526);
   b.b(0xe3bc79,x+d*4.095,1.66,z+k*2.25,.134,.168,1.747,.35)
  }
 }

 for(let d of [-1,1]){
  b.b(glass,x+d*2.52,1.838,z+3.836,2.11,1.676,.099);
  b.b(steel,x+d*2.52,1.838,z+3.918,.062,1.76,.067);
  b.b(0xad7543,x+d*2.52,1.71,z+3.99,2.34,.23,.069,0,0,d*.18);
 }
 b.b(accent,x,2.952,z+4.12,7.9,.136,.978,.12);
 for(let k=-3;k<=3;k++)b.b(cream,x+k,3.024,z+4.155,.493,.04,.965,.12);
 for(let i=0;i<12;i++){
  b.b(0x483f37,x-3.85+i*.7,h+.328,z,.026,.021,7.526);
 }
 for(let d of [-1,1]){
  b.b(metal,x+d*1.79,h+.821,z+3.76,.084,1.12,.093);
  b.b(cream,x+d*1.79,h+1.464,z+4.02,.329,.089,.523)
 }
 b.bevel(metal,x-2.26,h+.713,z-1.879,1.614,.858,1.19,.078);
 for(let j=0;j<6;j++)b.b(steel,x-2.26,h+.471+j*.1,z-1.272,1.252,.033,.055);
 b.c(steel,x-2.26,h+1.187,z-1.89,.507,.091,16);
 for(let i=0;i<5;i++)b.b(ink,x-2.26,h+1.245,z-2.21+i*.16,.685,.047,.037);

 sign(parent,label,x,h+.84,z+3.927,4.53,1.159,bg);
 if(type==='med'){
  for(let d of [1,-1])b.b(0xf2f0dd,x,h+.38,z,d>0?1.072:3.234,.127,d>0?3.234:1.072)
 }else if(type==='chip'){
  b.c(steel,x,h+2.097,z,.088,4.18,8);for(let j=0;j<4;j++)b.b(cream,x,h+2.18+j*.5,z,2.27-j*.441,.094,.093);
  b.r(red,x,h+4.314,z,.15,.15,.15)
 }else if(type==='fuel'){
  for(let i=0;i<2;i++){
   const zz=z-.89+i*2;
   b.c(i?cream:red,x+1.5,h+1.234,zz,.81,1.868,18);
   for(let y of [.415,1.194,2.068])b.c(steel,x+1.5,h+y,zz,.837,.093,18);
   b.c(metal,x+1.349,h+2.19,zz,.188,.093)
  }
  for(let d of [-1,1])barrel(b,x+d*3.25,z+4.53)
 }else if(type==='ammo'){
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)b.bevel(0x635642,x+2.731-j*1.185,h+.556,z+2.484-i*.495,1.216,.43,.53,.136);
  for(let i=0;i<2;i++)b.b(i?0xbc3b23:0x4d76b3,x+.51-i,h+1.558,z+3.77,.843,.233,.42)
 }else if(type==='food'){
  b.bevel(0x945436,x+.74,h+.94,z,2.69,1.297,2.819,.126);
  for(let i=0;i<6;i++)b.b(i%2?cream:accent,x-.39+i*.455,h+1.633,z,.454,.138,2.935);
  for(let i=0;i<3;i++)b.b(metal,x+.74,h+.559+i*.35,z+1.439,2.68,.064,.055)
 }else if(type==='parts'){
  for(let j=0;j<3;j++){
   b.ring(ink,x+1.8,h+1.197,z-.69+j*.597,.618,.239);
   b.ring(steel,x+1.8,h+1.197,z-.69+j*.597,.415,.064)
  }
  for(let j=0;j<3;j++)b.b(metal,x,2.63+j*.12,z+4.041,3.041,.089,.113)
 }
}
function crate(pos,type){
 const b=new Batch(),c=sites[type][1],o=group(world,pos.x,0,pos.z);
 b.b(c,0,.46,0,1.571,.87,1.077);b.b(0xd2b37d,0,.916,0,1.624,.115,1.134);
 for(let d of [-1,1])b.b(metal,d*.557,.496,0,.102,.972,1.159);
 b.b(cream,0,.486,.552,.386,.269,.081);
 b.finish(o);shade(o,2.59,1.94);return o
}
const fadedWall=new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.18,depthWrite:false});
function furnishedRoom(m,blocks){
 const {x,z,type}=m,[label,accent,bg]=sites[type],base=new Batch(),inside=new Batch(),shell=new Batch();
 const outside=group(world);m.outside=outside;
 blockTown(shell,x,z,type,outside);m.skin=shell.finish(outside);
 // Waist-high cutaway matches the footprint of the full-height shell.
 const wall=(xx,zz,w,d)=>{
  base.b(0x614d40,x+xx,.356,z+zz,w,.703,d);
  base.b(0xdbc499,x+xx,.717,z+zz,w+.02,.079,d+.02);
  blocks.push({x:x+xx,z:z+zz,a:w*.5,b:d*.5})
 };
 wall(0,-3.64,8,.32);
 for(let s of [-1,1]){wall(s*3.84,0,.32,7.6);wall(s*2.66,3.64,2.68,.32)}
 base.b(0x998263,x,.025,z,7.69,.063,7.44);
 const wood=type==='food'||type==='fuel',cold=type==='med'||type==='chip';
 for(let i=-4;i<=4;i++){
  base.b(wood?(i%2?0x9a6845:0xaf7c54):cold?(i%2?0x9db6ad:0xaac1b6):(i%2?0x848481:0x898c88),x,.06,z+i*.8,7.44,.036,.79)
 }
 for(let j=-3;j<=3;j++)base.b(0x555040,x+j*.965,.08,z,.016,.007,7.1);
 base.b(0x534b3b,x,.088,z+2.97,2.14,.027,1.093);
 for(let j=-2;j<=2;j++)base.b(0xaa9266,x,.104,z+2.97+j*.17,1.99,.01,.04);
 // Open threshold and hazard-stripe guide to the street.
 for(let d of [-1,1]){
  base.b(steel,x+d*1.28,.416,z+3.85,.137,.826,.167);
  base.b(0xffc358,x+d*1.28,.84,z+3.85,.14,.064,.17)
 }
 for(let j=0;j<2;j++)for(let d of [-1,1])base.b(0xffd472,x+d*.329,.054,z+4.49+j*.43,.742,.037,.139,0,-d*.43);
 // Back rack, counter and workstation leave a clear central aisle.
 const side=m.side,b=inside;
 function fixture(dx,dz,w,h,l,c){
  b.bevel(c,x+dx,h*.5+.084,z+dz,w,h,l,.047);
  blocks.push({x:x+dx,z:z+dz,a:w*.5,b:l*.5})
 }
 fixture(0,-3.06,6.62,.25,.771,metal);
 for(let j=-1;j<=1;j++){
  b.b(metal,x+j*3.21,1.294,z-3.1,.083,2.425,.706);
  b.b(0x946b43,x,.578+j*.717+.623,z-3.072,6.524,.056,.824);
  for(let k=-5;k<=5;k++){
   const col=pick([accent,cream,0x624536,0x907351,0xe2b654,0x3d6867]);
   const h=rand(.176,.496);
   b.b(col,x+k*.551,.621+j*.717+.623+h/2,z-3.082,.425,h,.549);
   b.b(cream,x+k*.551,.731+j*.717+.623,z-2.794,.254,.087,.023)
  }
 }
 fixture(side*2.12,1.115,2.42,.99,.99,accent);
 b.bevel(cold?0xf1eacd:0xb18c58,x+side*2.12,1.117,z+1.115,2.53,.113,1.061,.041);
 b.b(metal,x+side*1.44,1.35,z+1.152,.615,.36,.417);
 b.b(0x77d5ad,x+side*1.44,1.404,z+1.367,.439,.133,.028);
 fixture(-side*2.899,.09,1.237,.739,2.54,cold?0xd5dfd6:0x654737);
 const xx=x-side*2.899;
 if(type==='med'){
  b.bevel(0xe4e9cf,xx,.929,z,1.17,.216,2.341,.096);
  b.bevel(0x7aaaa5,xx,1.088,z-.764,1,.221,.592,.095);
  b.b(0x4e9186,xx,1.056,z+.673,1.189,.063,.789);
  for(let j of [-1,1])b.b(red,xx,1.095,z+.647,j>0?.456:.137,.019,j>0?.136:.446)
 }else if(type==='parts'){
  for(let j=0;j<3;j++)b.ring(ink,xx,1.315,z-.73+j*.495,.438,.142);
  b.b(orange,xx,.858,z+.923,.819,.076,.218)
 }else if(type==='ammo'){
  for(let j=-1;j<=1;j++){
   const a=xx+j*.367;b.b(ink,a,.914,z,.158,.172,1.153);b.b(0x94522d,a,.904,z+.723,.261,.211,.62);b.c(metal,a,.948,z-.689,.051,.91,8,1,PI/2)
  }
 }else if(type==='chip'){
  for(let j of [-1,1]){
   b.b(ink,xx,.991,z+j*.591,.85,.129,.719);
   b.b(ink,xx,1.316,z+j*.591-.349,.85,.583,.115,-.24);
   b.b(0x70cdd2,xx,1.323,z+j*.591-.283,.717,.469,.016,-.24)
  }
 }else for(let j=-1;j<=1;j++){
  if(type==='fuel'){
   b.bevel(red,xx,1.248,z+j*.753,.779,.814,.514,.085);
   b.c(metal,xx+.213,1.69,z+j*.753,.117,.12)
  }else for(let k=-1;k<=1;k++){
   b.b(0x966445,xx,.953,z+j*.754,1,.22,.692);
   b.oval(j>0?0x85a749:j<0?0xdb8d37:0xc43c27,xx+k*.296,1.101,z+j*.754,.15,.159,.155,8)
  }
 }
 for(let i=0;i<6;i++)b.b(i%2?0xe6cc98:0xbcb299,x+rand(-1.5,1.5),.094+i*.002,z+rand(-2,1.73),.234,.013,.316,0,rand(-.83,.83));
 base.finish(world,false);m.furniture=inside.finish(world);m.furniture.visible=false;

}
// Connected curved roads shared by the 3D terrain and minimap.
function street(batch,points,width,paved){
 const path=new T.CatmullRomCurve3(points.map(([x,z])=>V(x,0,z))).getPoints(points.length*6);
 L.roads.push({path,width,paved});
 function strip(a,b,color,y,skip=0){
  let old;
  for(let j=0;j<path.length;j++){
   const p=path[j],v=path[Math.min(path.length-1,j+1)].clone().sub(path[Math.max(0,j-1)]).normalize();
   const i=batch.p.length/3,c=new T.Color(color);
   for(let h of [a,b]){
    batch.p.push(p.x+v.z*h,y,p.z-v.x*h);batch.cols.push(c.r,c.g,c.b)
   }
   if(j&&(!skip||j%skip))batch.indices.push(old,i,old+1,i,i+1,old+1);
   old=i
  }
 }
 const r=width/2;
 strip(-r-.29,r+.29,paved?0x806651:0x916c4c,paved?-.002:-.011);
 strip(-r,r,paved?0x534e4a:0xad8a67,paved?.008:-.005);
 for(const s of [-1,1]){
  const t=(r-.265)*s;
  if(paved){
   strip(t-.051,t+.051,0xddc6a5,.019,9);
   strip(s*.116-.052,s*.116+.052,0xffb446,.021,6)
  }else strip(s*.834-.147,s*.834+.147,0x987859,-.003,5)
 }
 for(let i=0;i<path.length*(paved?3:.45);i++){
  let p=path[Math.floor(rand(0,path.length))];batch.b(paved?pick([0x464043,0x615a50]):0x987557,p.x+rand(-r,r),paved?.014:-.003,p.z+rand(-.468,.468),rand(.09,.358),.006,rand(.125,.831),0,rand(-.52,.54))
 }
}
function townBase(env,blocks,fields){
 const b=new Batch(),d=new Batch(),green=env===1,snowy=env===2;
 d.b([0xb78357,0x78845d,0xb0babb][env],0,-.21,0,188,.387,187);
 const bend=R.seed%2?1:-1;
 L.roads=[];
 street(d,[[0,64],[0,33],[bend*2,21],[bend*3.4,14],[-bend*2,4],[-bend*3,-6],[bend*1.3,-17],[bend*3.5,-23],[0,-35],[0,-57]],8.8,true);
 for(let side of [-1,1]){
  const row=fields.filter(o=>Math.sign(o.x)===side);
  for(let m of row){
   const {x,z}=m;
   const from=row.filter(o=>Math.abs(o.x)<Math.abs(x)-6).sort((a,b)=>Math.abs(z-a.z)-Math.abs(z-b.z))[0];
   const ox=from?.x||0,oz=from?from.z+5.43:z+rand(3,7);
   street(d,[[ox,oz],[(x+ox)*.5,z+5.84],[x,z+5.28]],rand(2.8,3.7),false)
  }
 }
 const free=(x,z,s)=>!fields.some(o=>Math.abs(o.x-x)<5.24+s&&Math.abs(o.z-z)<5.84+s)&&!L.camps.some(o=>Math.abs(o.x-x)<5.12+s&&Math.abs(o.z-z)<3.97+s);
 for(let m of fields){
  const {x,z,type}=m;
  d.bevel(snowy?0xc7c6bc:0x94816b,x,-.083,z,9.39,.232,9.346,.099);
  furnishedRoom(m,blocks);
  for(let side of [-1,1]){
   let a=x+side*4.63,c=z-2.13;
   if(rand()<.7){barrel(b,a,c,type==='fuel'?red:teal);barrel(b,a,c+.899)}
   else{b.b(0x8c6440,a,.51,c,1.059,1.019,1.24);b.b(0xab8462,a,.565,c,.17,1.116,1.31)}
   for(let i=0;i<4;i++)grass(b,x+side*rand(3.26,4.84),z+rand(3.96,4.73),rand(.31,.63))
  }
 }
 let cars=0;
 for(let i=0;i<180&&cars<9;i++){
  const x=rand(-31,31),z=rand(-33,27);
  if(Math.abs(x)<5||!free(x,z,1.2)||fields.some(m=>Math.abs(m.x-x)<3.7&&Math.abs(m.z+5.75-z)<4.53)||!clear(x,z,2.29)||L.caches.some(o=>dist({x,z},o)<3.28))continue;
  car(b,x,z,pick([teal,red,cream,0xcd9b32]));blocks.push({x,z,a:1.029,b:2});cars++
 }
 const spine=L.roads[0].path;
 for(let j=9;j<51;j+=4){
  const {x,z}=spine[j],xx=x+(j%8===1?1:-1)*5.49;
  if(free(xx,z,0))pole(b,xx,z,4.46)
 }
 for(let j=0;j<180;j++){
  const x=rand(-39,39),z=rand(-41,42);
  if(Math.abs(x)<7||!free(x,z,.3))continue;
  const h=rand(.4,1.26);
  if(rand()<.35){if(green||snowy)pine(b,x,z,h*2.97);else cactus(b,x,z,h)}
  else for(let k=0;k<4;k++)grass(b,x+rand(-1,1),z+rand(-.8,.8),rand(.25,.64))
 }
 for(let i=0;i<320;i++){
  let x=rand(-58,58),z=rand(-61,61);if(Math.abs(x)<7||(Math.abs(x)<34&&Math.abs(z)<40))continue;
  let h=rand(.94,2.45);if(green||snowy)pine(b,x,z,h*2.83);else if(i%3)cactus(b,x,z,h);else b.r(0x995135,x,0,z,h*1.6,h*1.9,h*1.9)
 }
 for(let i=0;i<530;i++){
  const x=rand(-38,38),z=rand(-42,42);if(Math.abs(x)<6.2||!free(x,z,0))continue;
  if(i%3===0)grass(b,x,z,rand(.25,.68));else d.r(snowy?0x879595:green?0x67593e:0x8e654c,x,.018,z,.146,.094,.179)
 }
 for(let s of [-1,1]){
  b.b(ink,4.54*s,1.425,-37,.29,2.85,.297);b.b(0x71eac1,4.54*s,2.824,-37,.432,.384,.452);
  glow(world,4.54*s,2.96,-37,1.85);
  for(let j=0;j<9;j++)b.b(0x69e7b2,4.27*s,.059,-38+j*.6,.246,.073,.382);
  for(let j=0;j<3;j++)b.b(0x69e7b2,.737*s,.057,-37+j*1.25,1.982,.065,.453,0,-s*.485)
 }
 d.finish(world,false);b.finish(world)
}
function outpost(b,c,side){
 const x=c.x,z=c.z;
 for(const d of [-1,1]){
  b.b(0x7d5a39,x+d*2.7,.628,z,3.11,1.24,.567);
  for(let i=0;i<5;i++)b.b(i%2?ink:0xde9727,x+d*2.73+i*.524-1.08,.891,z+.316,.29,.55,.031,0,0,-.38);
  b.b(metal,x+d*4.37,1.77,z,.114,3.56,.111);
  b.b(side>0?red:teal,x+d*4.37+.582,3.166,z,1.213,.803,.046);
  b.b(cream,x+d*4.37+.582,3.166,z+.034,.495,.091,.032,0,0,.8);
  b.b(cream,x+d*4.37+.582,3.166,z+.037,.495,.091,.031,0,0,-.8);
  barrel(b,x+d*4,z-1,side>0?red:teal)
 }
 // Fortified checkpoint with tarpaulin canopy and ammo stacks
 const roof=side>0?0x84372b:0x426354;
 for(let d of [-1,1]){
  b.b(roof,x+d*1.37,2.64,z-3.64,2.94,.114,1.1,0,0,-d*.25);
  for(let k of [-1,1])b.b(ink,x+d*2.68,1.17,z-3.64+k*.45,.117,2.35,.117);
  for(let j=0;j<3;j++){
   const cx=x+d*(3.5+(j===1?.66:0)),cy=.283+(j===2?.553:0);
   b.b(0x586144,cx,cy,z-2.56,.65,.55,1.3);
   b.b(0xc29956,cx,cy,z-1.9,.17,.53,.03)
  }
 }
 sign(world,side>0?'流亡者':'铁墙聚集地',x-2.69,1.67,z+.325,2.1,.729,side>0?'#971a1a':'#235851')
}
