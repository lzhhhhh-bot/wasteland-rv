'use strict';
const icons={
 arrow:'M3 12h17m-7-7 7 7-7 7',book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',road:'M3 21 8 3m8 0 5 18M12 4v3m0 4v3m0 4v3',
 sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',pause:'M7 5h2v14H7zm8 0h2v14h-2z',fuel:'M5 6h14v15H5zM8 6V3h7v3M9 10l6 7m0-7-6 7',parts:'M5 19l10-10a5 5 0 0 1 5-6l-3 4 2 2 3-3a5 5 0 0 1-6 6L7 21z',ammo:'M4 19V8l2-4 2 4v11zm8 0V8l2-4 2 4v11zM3 16h6m2 0h6',med:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',food:'M4 5q8-4 16 0v14q-8 4-16 0ZM4 5q8 4 16 0M5 17h14M9 12h6',chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',bag:'M4 20V9a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v11ZM9 5V2h6v3M8 20v-7h8v7M10 9h4',gun:'M3 7h18v4h-9v4H8l-2 5H3l2-9H3zm5 8 1-4',wheel:'M12 2a10 10 0 1 0 .1 0M2 11h20M12 21V11'};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
const goods={smg:"冲锋枪",bolt:"栓动步枪",bow:"手弩",fuel:'燃油',parts:'零件',med:'医疗包',food:'口粮',ammo:'弹药',chip:'电路板',gun:'霰弹枪',rifle:'突击步枪'};
const sizes={smg:1,bolt:1,bow:1,fuel:14,ammo:36,med:2,food:5,parts:12,chip:4,gun:1,rifle:1};
// Name, magazine, damage, delay, reach, projectiles.
const guns={pistol:['手枪',12,26,.29,16,1],gun:['霰弹枪',6,19,.72,11,6],rifle:['突击步枪',24,20,.124,21,1],
 smg:['冲锋枪',32,14,.085,12,1],bolt:['栓动步枪',5,114,1.07,27,1],bow:['手弩',1,71,.4,16,1]};
const gear={
 can:['消音器','枪声传播半径缩至 7 米，射程减少 2 米。',7,1],
 mag:['扩容弹匣','弹匣容量增加一半，换弹耗时增加两成。',6,1],
 choke:['集束枪口','霰弹散布减半，单发武器射程增加 4 米。',5,1],
 grip:['快拔握把','移动射击散布和后坐力降低，换弹耗时减少三成。',6,0]
};
function weapon(){
 const cfg=guns[R.weapon].slice();
 if(R.gear==='mag'&&R.weapon!=='bow')cfg[1]=Math.floor(cfg[1]*1.5);
 if(R.gear==='choke'&&cfg[5]===1)cfg[4]+=4;
 if(R.gear==='can')cfg[4]-=2;
 return cfg
}
function gunInfo(){
 const c=weapon();
 return c[0]+'　伤害 '+c[2]+(c[5]>1?' × '+c[5]:'')+'　射程 '+c[4]+' m　弹匣 '+c[1]+(R.gear?'　'+gear[R.gear][0]:'')+(R.weapon==='bow'?'　弩箭无声，消耗通用弹药':R.weapon==='bolt'?'　贯穿两个目标':'')
}
function bench(){
 fn={};const have=R.kit||[];
 modal('bench','移动工坊  /  枪械','武器改装',items(R.stock)+'<p>'+gunInfo()+'</p><p>仅安装一个配件。拆换免费，手弩固定单发，无法装扩容弹匣或消音器。</p><div class="grid">'+Object.entries(gear).map(([k,[name,info,parts,chip]])=>{
  const made=have.includes(k),active=R.gear===k;
  return '<article class="tile"><h3>'+name+'</h3><p>'+info+'</p>'+button(active?'卸下':made?'安装':'制作 · '+parts+' 零件'+(chip?' + 1 板':''),()=>{
   if(!made){R.stock.parts-=parts;R.stock.chip-=chip;have.push(k);R.kit=have}
   R.gear=active?'':k;write();bench()
  },active?'active':'blue',(!made&&(getStock('parts')<parts||getStock('chip')<chip))||R.weapon==='bow'&&['can','mag'].includes(k))+'</article>'
 }).join('')+'</div><div class="actions">'+button('返回工坊',camp,'primary')+'</div>')
}
const mods={
 armor:['防撞装甲','耐久上限 +45，碾压损耗降低。',9,0],
 turret:['机枪塔','自动保卫房车，发电机可提升射速。',13,2],
 power:['发电机','每次驻营产出 12 发弹药，炮塔射速提升。',7,1],
 farm:['车顶种植室','每次驻营收获 3 份口粮。',8,1],
 motor:['节油引擎','公路和镇内耗油量降低 20%。',8,1],
 cargo:['载具挂架','随身背包扩充 2 格，增设上车踏板。',6,0]
};
const crewPool=[['麦穗','乐观','每次驻营全队恢复 14 点生命'],['老许','细心','撤离后修复 20 点车体'],['十三','好战','枪械伤害提高 25%'],['林鸦','机警','徒步速度提高 15%'],['扳手','节俭','每站搜到的第一箱额外获得 4 零件'],['铁头','勇猛','撞击盗匪和尸群时车损减半']];
const weather={sun:'晴朗',fog:'浓雾',rain:'暴雨',sand:'沙暴',snow:'暴雪'};
const towns=[['黄沙驿','旧油镇'],['断桥村','千灯岗'],['石松谷','松林旧站'],['高地水坝','鹿角镇'],['北风垭口','白松岭'],['冰河码头','雪线哨所'],['东岸灯塔','海角营地']];
let state='home',saveKey='dead-mile-run-1',R=null,L=null,hero=null,camper=null,cover=null,clock=0,lastFrame=0,keys={},mouse={x:0,y:0,down:false,valid:false},stick={x:0,z:0,id:null},fn={},noticeTimer,ctx,sound=true,autoAim=matchMedia('(pointer:coarse)').matches;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),dir=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),getStock=k=>R.stock[k]||0;
const owned=i=>R.crew.includes(i),tier=k=>R.mods[k]||0,maxHP=()=>100+45*tier('armor'),cap=()=>6+tier('cargo')*2;
function stored(){try{return JSON.parse(localStorage.getItem(saveKey))}catch{return null}}
function write(g=R){try{if(!g)localStorage.removeItem(saveKey);else localStorage.setItem(saveKey,JSON.stringify(g))}catch{notice('浏览器未允许保存，下次无法继续')}}
function wipe(){keys={};mouse.down=mouse.valid=mouse.ads=false;if(L)L.holdAim=false;stick={x:0,z:0,id:null};$('joy').style.display='none'}
function notice(text){clearTimeout(noticeTimer);$('notice').textContent=text;$('notice').style.opacity=1;noticeTimer=setTimeout(()=>$('notice').style.opacity=0,2050)}
function beep(a=440,b=660,t=.13,vol=.05,type='triangle'){
 if(!sound||!ctx)return;
 const o=ctx.createOscillator(),v=ctx.createGain(),now=ctx.currentTime;o.type=type;o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(b,now+t);v.gain.setValueAtTime(vol,now);v.gain.exponentialRampToValueAtTime(.0001,now+t);o.connect(v);v.connect(ctx.destination);o.start(now);o.stop(now+t)
}
let noiseBuffer;
function fieldSound(e,kind){
 if(!ctx||!sound||ctx.state!=='running')return;
 const p=heroPos(),d=dist(p,e),gun=kind==='shot',step=kind==='step',far=gun?24:step?10:16;
 if(d>=far)return;
 const now=ctx.currentTime,dur=gun?.22:step?.133:.52;
 const path=ctx.createGain(),lp=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();
 const amp=(gun?.42:step?.19:.084)*(1-d/far)**1.5;
 const muffled=!inSight(p,e);
 lp.type='lowpass';lp.frequency.value=(gun?2900:step?1330:589)*(muffled?.37:1);
 path.gain.setValueAtTime(.0001,now);
 path.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),now+(step?.012:gun?.004:.095));
 path.gain.exponentialRampToValueAtTime(.0001,now+dur);
 lp.connect(path);
 if(pan){pan.pan.value=clamp((e.x-p.x)/Math.max(1,d),-.97,.97);path.connect(pan);pan.connect(ctx.destination)}
 else path.connect(ctx.destination);
 if(!noiseBuffer){
  const n=ctx.sampleRate;noiseBuffer=ctx.createBuffer(1,n,n);
  let a=noiseBuffer.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1
 }
 const src=ctx.createBufferSource();src.buffer=noiseBuffer;src.connect(lp);src.start(now,Math.random()*.38,dur);
 const bass=ctx.createOscillator();bass.type=step?'sine':gun?'triangle':'sawtooth';
 bass.frequency.setValueAtTime(gun?180:step?116:e.kind==='tank'?66:98,now);
 bass.frequency.exponentialRampToValueAtTime(gun?44:step?57:51,now+dur);
 bass.connect(lp);bass.start(now);bass.stop(now+dur)
}
function audible(e,moving){
 if((e.stepAt||0)<L.time&&moving&&dist(e,heroPos())<10){
  e.stepAt=L.time+(e.kind==='fast'?.257:e.faction==='dead'?.6:.39)+Math.random()*.093;
  fieldSound(e,'step')
 }
 if(e.faction==='dead'&&(e.growlAt||0)<L.time&&dist(e,heroPos())<15){
  e.growlAt=L.time+2.6+Math.random()*4;if(e.started)fieldSound(e,'growl');e.started=true
 }
}
function soundIcon(){$('sound').innerHTML=icon(sound?'sound':'mute')}
function startAudio(){if(sound&&window.AudioContext){ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()}}
addEventListener('pointerdown',startAudio,{once:true});
$('sound').onclick=()=>{sound=!sound;startAudio();soundIcon();beep()};
$('fullscreen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>notice('浏览器不支持全屏'));else notice('请使用浏览器全屏功能')};
function button(label,act,cls='',off=false){
 const id='b'+Object.keys(fn).length;fn[id]=act;
 return '<button data-do="'+id+'" class="'+cls+'" '+(off?'disabled':'')+'>'+label+'</button>'
}
$('sheet').onclick=e=>{const o=e.target.closest('[data-do]');if(o&&!o.disabled){beep(280,510,.065);fn[o.dataset.do]?.()}};
function modal(which,kicker,title,html,wide=false){
 wipe();state=which;$('overlay').hidden=false;$('tools').hidden=true;
 $('sheet').className=wide?'wide':'';
 $('sheet').innerHTML='<div class="strip"><i></i>'+kicker+'</div><h2>'+title+'</h2>'+html;
 $('sheet').scrollTop=0
}
function resume(){
 if(state==='box'&&L.search){
  const a=L.search.a;a.items=a.items.filter(q=>q?.n);
  if(!a.items.length){
   a.model.traverse(o=>{if(o.geometry)o.geometry.dispose()});world.remove(a.model);
   L.caches.splice(L.caches.indexOf(a),1)
  }
  L.search=null
 }
 wipe();state='play';$('home').hidden=$('overlay').hidden=true;
 $('game').hidden=$('tools').hidden=$('pause').hidden=false;$('sheet').innerHTML='';refresh()
}
function home(){
 wipe();state='home';R=L=null;$('home').hidden=$('tools').hidden=false;$('pause').hidden=$('game').hidden=$('overlay').hidden=true;
 const s=stored();$('continue').hidden=!s;$('new').className=s?'secondary':'primary';
 if(s)$('continue').innerHTML='继续 · 第 '+(s.day+1)+' 站 '+icon('arrow');
 cover=backdrop();coverCamera(clock)
}
function guide(from){
 fn={};modal('guide','驾驶员须知  /  FIELD NOTES','生存手册',
 '<div class="grid">'+[
 ['01  驾驶与撤离','方向键或 WASD 移动，触屏在空白处拖动。F 或金色按钮上下车。每站至少存入一件物资或救出一人，再开到北边绿色箭头，停留 5 秒撤离，离开会重置倒计时。车速够快就能撞飞敌人。'],
 ['02  搜刮与存放','从地面双箭头走进房间，靠近柜子按 E 或 F，逐格搜索，贵重物品更慢。点已搜物品转移，拖动交换。B 打开背包，上车自动卸货。撤离才会保存本次战利品，失败可重试本站。'],
 ['03  枪战与尸潮','左键开火，右键精瞄，连射会偏移，移动鼠标反向压枪，R 换弹，Shift 奔跑，空格翻滚，Q 急救。触屏自动开火，按住瞄准提高精度。红线预警盗匪散射，橙线预警哨兵重击，建筑、车辆能挡子弹。枪声会吸引丧尸。'],
 ['04  人类据点','紫色是武装盗匪，橙色是铁墙聚集地哨兵。他们会相互开火，也会攻击丧尸。消灭他们可以搜战利品。蓝色标志是受困幸存者。尸潮来后敌人会持续增援。'],
 ['05  移动基地','改装车体，管理口粮和燃油。每站都有额外委托，带货撤出领取报酬。穿越七站抵达东海岸。'],
 ['06  物资与路线','房车升级需要对应专材，军用核心可替代缺少的专材。枪和材料占背包，撤离后在营地换装。加油站有燃油，诊所有医疗包，修理厂产零件。天气会影响视野、速度或油耗。']
 ].map(x=>'<article class="tile"><h3>'+x[0]+'</h3><p>'+x[1]+'</p></article>').join('')+'</div><div class="actions">'+button('返回',from,'primary')+'</div>',true)
}
$('guide').onclick=()=>guide(home);
$('new').onclick=()=>{
 if(state==='garage')return backToCamp();
 if(!stored())return newTrip();
 fn={};modal('confirm','重启旅途','开始新旅途？','<p>会替换上一次驻营或进镇时的存档。</p><div class="actions">'+button('保留存档',home)+button('重新出发',newTrip,'primary')+'</div>')
};
$('continue').onclick=()=>{R=stored();if(!R)return home();if(R.saved==='camp')camp();else loadTown()};
$('pause').onclick=()=>pause();
function pause(){
 if(state!=='play')return;
 fn={};modal('pause','暂停  /  '+R.name,'暂时停靠','<p>上次保存于进入本站时。回到主菜单会丢失尚未撤出的战利品。</p><div class="actions">'+button('继续游戏',resume,'primary')+button('生存手册',()=>guide(pauseMenu))+button('返回主菜单',home)+'</div>')
}
function pauseMenu(){state='play';pause()}
function newTrip(){
 R={day:0,name:towns[0][0],km:0,seed:Math.ceil(Math.random()*1e7),weather:'sun',hp:100,hull:100,stock:{fuel:36,parts:3,med:2,ammo:58,food:4,chip:0},crew:[],mods:{},weapon:'pistol',armory:['pistol'],kills:0,saved:'town'};write();loadTown()
}
function createUnit(x,z,kind,col){
 let model=L.models[kind];
 if(!model)model=L.models[kind]=human(null,kind,col);
 const root=model.root.clone();world.add(root);root.position.set(x,0,z);
 const body=root.children[0];
 return {x,z,kind,root,body,legs:[body.children[1],body.children[2]],cool:rand(.3,1.7),hp:kind==='tank'?158:kind==='raider'?75:kind==='guard'?96:kind==='fast'?33:46,phase:rand(0,12),alert:0,burst:0,aim:0}
}
function item(k,n=1){return {k,n}}
function cache(x,z,type,items,label){
 const pos={x,z},a={...pos,type,items,label:label||sites[type][0],open:false,model:crate(pos,type)};L.caches.push(a);return a
}
function loot(type){
 const qty={ammo:26,parts:8,food:4,med:2,fuel:13,chip:2};
 const other=pick(['parts','ammo','med','food','chip','fuel'].filter(k=>k!==type));
 const list=[item(type,qty[type]),item(other,Math.max(1,Math.floor(qty[other]*.55)))];
 if(type==='ammo'||Math.random()<.14)list.push(item(Math.random()<.57?'rifle':'gun'));else if(Math.random()<.48)list.push(item('parts',3));
 return list
}
function spawner(x,z,kind){
 if(!clear(x,z,.49)||roomAt({x,z}))return;
 const e=createUnit(x,z,kind,{rot:0x667548,fast:0x974b34,tank:0x483842,raider:0xa43c28,guard:0x4967a0}[kind]);e.faction=['guard','raider'].includes(kind)?kind:'dead';e.home={x,z};e.max=e.hp;L.enemies.push(e)
}
function loadTown(){
 newWorld();seed=R.seed;const zone=R.day<2?0:R.day<4?1:R.day<6?2:1;
 const dusty=R.weather==='sand',wet=R.weather==='rain',mist=R.weather==='fog'||R.weather==='snow',range=mist?40:dusty?43:72;
 lighting(48,wet||mist?0xd4dfe5:0xffe2bb,wet?.78:1.15,dusty?0xd59658:mist?0xb7c8c6:0xb8d8da,mist?19:22,range);
 sun.position.set(-22,39,14);sun.target.position.set(0,0,0);
 L={stamina:100,ads:0,drift:0,lift:0,bloom:0,chain:0,since:1,facing:PI,aimed:false,spread:0,van:{x:0,z:32,angle:PI,speed:0},man:{x:0,z:32,angle:PI},driving:true,caches:[],enemies:[],models:{},friends:[],blocks:[],bag:[],noise:null,stow:{},time:0,limit:100-R.day*4-(R.delay||0),spawn:0,mag:weapon()[1],reload:0,roll:0,rollCd:0,inv:0,cool:0,hit:0,shake:0,shot:[],fx:[],kills:0,search:null,first:true,hint:'',target:null,cam:{x:0,z:32},lastHud:'',task:R.day%3===0?'parts':R.day%3===1?'ammo':'food',escape:0,visiting:0};
 L.need={parts:8,ammo:20,food:4}[L.task];
 const buildings=L.buildings=[],flip=R.day&&R.seed%3===1?-1:1;
 const lots=[[-11.2,24],[12.1,20.6],[-14,8.8],[12,-12.3],[-11.1,-5],[-14.6,-30.4],[16.7,-28.6],[-26,17.7],[26.6,28.4],[25.5,8.21],[-26.6,1],[27,-20.2],[-27.4,-20.7]];
 const typePool=['ammo','chip','food','med','parts','fuel','food','ammo','chip','med','food'];
 const bins={parts:['工具箱','拆车台'],fuel:['油料柜','备件台'],food:['食品架','收银台'],ammo:['枪械柜','警用储物柜'],chip:['设备架','终端机'],med:['药柜','急救台']};
 L.camps=[{x:flip*-13,z:-17,side:-1},{x:flip*13,z:0,side:1}];
 for(let [i,[x,z]] of lots.entries()){
  const type=i===0?'parts':i===1?'fuel':typePool.splice(Math.floor(rand(0,typePool.length)),1)[0];
  if(i>=7&&buildings.some(o=>o.type===type)&&rand()<.37)continue;
  const m={x:x*flip+rand(-1.05,1.05),z:z+rand(-1.42,1.42),type,side:rand()<.5?1:-1};
  buildings.push(m);
  if(i<2)cache(m.x-Math.sign(m.x)*4.7,m.z+4.86,type,[item(type,i?7:4),item('ammo',8)],i?'备用油箱':'路边工具箱');
  let contents=loot(type);contents.splice(1,0,item(salvage[type]));
  if(type==='ammo')contents.push(item(pick(['smg','bolt'])));else if(i===3||type==='food'&&rand()<.55)contents.push(item('bow'));
  for(let j=0;j<2;j++){
   const X=m.x+(j?m.side*2.76:-m.side*1.532),Z=m.z+(j?1.126:-2.218);
   const a=cache(X,Z,type,j?[item(pick(['med','chip','fuel','food']),2),item('parts',4),item(salvage[type])]:contents,bins[type][j]);
   a.room=m;a.model.scale.setScalar(.669);a.model.position.y=j?1.162:.09;a.model.visible=false
  }
 }
 townBase(zone,L.blocks,buildings);
 let barriers=new Batch();
 for(const point of L.camps){
   const side=point.side;
   outpost(barriers,point,side);
  for(let d of [-1,1])L.blocks.push({x:point.x+d*2.7,z:point.z,a:1.59,b:.38});
  const faction=side===1?'raider':'guard';
  cache(point.x,point.z-2.63,'ammo',[item('chip',2),item('parts',8),item('receiver'),item(side>0?pick(['gun','smg']):pick(['rifle','bolt'])),item('ammo',30),item('core')],side>0?'流亡盗匪 · 军火箱':'铁墙聚集地 · 保险箱');
  spawner(point.x-3,point.z-1.8,faction);spawner(point.x+2,point.z+1.51,faction);
  if(R.day>1)spawner(point.x+5.35,point.z-.89,faction)
 }
 if(R.day){
  const x=R.seed%2?-1.8:1.8,z=R.day%2?6:-6;
  for(let d of [-1,1]){
   const cx=x+1.34*d;
   barriers.b(0x9c9280,cx,.61,z,2.66,1.22,.76);
   for(let j=-2;j<=2;j++)barriers.b(j%2?ink:orange,cx+j*.49,.81,z+.4,.35,.52,.05,0,0,.31);
   L.blocks.push({x:cx,z,a:1.33,b:.38})
  }
 }
 barriers.finish(world);
 spawner(4*flip,3,'raider');spawner(-3*flip,-10,'guard');
 for(let i=0;i<30+R.day*4;i++){
  const x=rand(-30,30),z=rand(-33,29);if(Math.hypot(x,z-32)>10)spawner(x,z,i%9===7?'tank':i%4?'rot':'fast')
 }
 spawner(-5,20,'rot');spawner(5,16,'rot');
 let avail=crewPool.map((_,i)=>i).filter(i=>!owned(i));
 for(const [x,z] of [[-6.7,15.1],[7,-18.62],[4,19],[-4,-25]]){
  if(!avail.length||L.friends.length>=2)break;if(!clear(x,z,.49)||roomAt({x,z}))continue;
  let i=avail.splice(Math.floor(rand(0,avail.length)),1)[0];let f=createUnit(x,z,'rescue',teal);f.i=i;L.friends.push(f)
 }
 camper=makeVan(world,R.mods);hero=human(world);hero.root.visible=false;
 const count=R.weather==='sun'?0:420,points=new Float32Array(count*3);
 for(let i=0;i<points.length;i+=3){points[i]=rand(-30,30);points[i+1]=rand(0,16);points[i+2]=rand(-32,32)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(points,3));
 const mat=new T.PointsMaterial({color:dusty?0xffd382:0xf1f9ff,size:wet?.091:.16,transparent:true,opacity:.62});mat.userData.temp=true;
 L.dust=new T.Points(geo,mat);world.add(L.dust);
 $('marks').innerHTML='';$('blood').style.opacity=0;
 resume();syncCamera(1);notice('第 '+(R.day+1)+' 站 · '+R.name+'　'+weather[R.weather])
}
function clear(x,z,r){
 return Math.abs(x)<34-r&&Math.abs(z)<40-r&&!L.blocks.some(o=>Math.abs(x-o.x)<o.a+r&&Math.abs(z-o.z)<o.b+r)
}
function move(o,vx,vz,r){
 const x=o.x+vx,z=o.z+vz;let before=o.x,prev=o.z;
 if(clear(x,o.z,r)&&(o!==L.man||vanHit({x,z:o.z},0,0)>0))o.x=x;
 if(clear(o.x,z,r)&&(o!==L.man||vanHit({x:o.x,z},0,0)>0))o.z=z;
 return Math.hypot(o.x-before,o.z-prev)
}
function vanHit(a,dx,dz){
 const x=a.x-L.van.x,z=a.z-L.van.z,s=Math.sin(L.van.angle),c=Math.cos(L.van.angle);
 const vx=c*dx-s*dz||1e-7,vz=s*dx+c*dz||1e-7;
 const ox=(s*z-c*x)/vx,oz=(-s*x-c*z)/vz,rx=1.13/Math.abs(vx),rz=2.45/Math.abs(vz);
 const enter=Math.max(0,ox-rx,oz-rz);
 return enter<=Math.min(ox+rx,oz+rz)?enter:Infinity
}
function inSight(a,b){
 const dx=b.x-a.x,dz=b.z-a.z;
 if(!L.driving&&a!==L.van&&b!==L.van&&vanHit(a,dx,dz)<1)return false;
 for(const o of L.blocks){
  const x1=(o.x-o.a-a.x)/(dx||.000001),x2=(o.x+o.a-a.x)/(dx||.000001),z1=(o.z-o.b-a.z)/(dz||.000001),z2=(o.z+o.b-a.z)/(dz||.000001);
  if(Math.max(0,Math.min(x1,x2),Math.min(z1,z2))<Math.min(1,Math.max(x1,x2),Math.max(z1,z2)))return false
 }
 return true
}
function visibleFrom(origin,list,range){
 let target=null,d=range;
 for(let a of list){
  if(!a||a===origin||a.hp<=0)continue;
  const r=dist(a,origin);if(r<d&&inSight(origin,a)){target=a;d=r}
 }
 return target
}
function heroPos(){return L.driving?L.van:L.man}
const paintMats={};
function glowColor(color){return paintMats[color]??=new T.MeshBasicMaterial({color})}
box.userData.keep=true;rock.userData.keep=true;
function spark(x,z,color,n=7,y=1){
 for(let j=0;j<n&&L.fx.length<110;j++){
  const a=new T.Mesh(rock,glowColor(color));a.scale.setScalar(rand(.046,.159));a.position.set(x,y,z);world.add(a);
  L.fx.push({a,v:V(rand(-3,3),rand(1,4),rand(-3,3)),life:rand(.19,.6)})
 }
}
function segment(a,b,col,w,y=1.19){
 const mesh=new T.Mesh(box,glowColor(col));world.add(mesh);mesh.position.set((a.x+b.x)/2,y,(a.z+b.z)/2);mesh.rotation.y=dir(a,b);mesh.scale.set(w,w,dist(a,b));return mesh
}
function ray(o,angle,color,dmg,faction,range=22){
 const a=new T.Mesh(box,glowColor(color));a.scale.set(.085,.085,.87);a.rotation.y=angle;
 a.position.set(o.x,1.15,o.z);world.add(a);
 const s=faction==='hero'?42:17;
 L.shot.push({a,vx:Math.sin(angle)*s,vz:Math.cos(angle)*s,s,range,dmg,faction,turret:o===L.van,canPierce:faction==='hero'&&R.weapon==='bolt'});
 spark(o.x+Math.sin(angle),o.z+Math.cos(angle),color,2)
}
function hit(damage,van){
 if(!van&&(L.inv>0||L.roll>0))return;
 if(van)R.hull=Math.max(0,R.hull-damage*(1-tier('armor')*.12));
 else{R.hp=Math.max(0,R.hp-damage);L.inv=.25;if(state==='box'){resume();notice('受到攻击，搜索中断')}L.search=null}
 L.hit=.4;L.shake=.14;beep(115,36,.14,.07,'sawtooth')
}
function hurt(e,dmg,credit){
 if(e.hp<=0)return;
 e.hp-=dmg;e.alert=6;if(credit)e.last={x:heroPos().x,z:heroPos().z};e.flash=.14;
 spark(e.x,e.z,e.faction==='dead'?0xbac545:0xf77336,e.hp<=0?10:4);
 if(e.hp>0)return;
 if(credit){L.kills++;R.kills++}
 world.remove(e.root);if(e.line)world.remove(e.line);
 if(e.faction!=='dead'){
  cache(e.x,e.z,'ammo',[item('ammo',17),item('parts',3),item(Math.random()<.45?'med':'chip'),item(e.kind==='guard'?'receiver':'straps')],'遗落背囊')
 }else if(credit&&Math.random()<.19)cache(e.x,e.z,'parts',[item('parts',2),item('ammo',6)],'散落物资')
}
function projectiles(dt){
 for(let i=L.shot.length-1;i>=0;i--){
  let q=L.shot[i],a=q.a.position,steps=Math.ceil(q.s*dt/.3);
  for(let j=0;j<steps;j++){
   a.x+=q.vx*dt/steps;a.z+=q.vz*dt/steps;q.range-=dt*q.s/steps;
   if(!clear(a.x,a.z,0)){spark(a.x,a.z,0xffce66,3);q.range=0;break}
   const fromUs=q.faction==='hero';
   if(!fromUs){
    if(!L.driving&&dist(a,L.man)<.534&&L.roll<=0){hit(q.dmg,false);q.range=0;break}
    if(dist(a,L.van)<1.5){hit(q.dmg*.41,true);q.range=0;break}
   }
   let victim=L.enemies.find(e=>e.hp>0&&e!==q.pierced&&e.faction!==q.faction&&dist(e,a)<(e.kind==='tank'?.79:.54));
   if(victim){hurt(victim,q.dmg,fromUs);if(q.canPierce&&!q.pierced){q.pierced=victim;continue}q.range=0;break}
  }
  if(q.range<=0){world.remove(q.a);L.shot.splice(i,1)}
 }
 for(let i=L.fx.length-1;i>=0;i--){
  const q=L.fx[i];q.v.y-=10*dt;q.a.position.addScaledVector(q.v,dt);q.life-=dt;
  if(q.life<=0){world.remove(q.a);L.fx.splice(i,1)}
 }
}
function reload(){
 if(state!=='play'||L.driving||L.reload>0||L.mag===weapon()[1])return;
 if(getStock('ammo')<=0)return notice('弹药用尽，靠近敌人用刀反击');
 L.reload=L.reloadTime=(R.weapon==='gun'?1.5:R.weapon==='bow'?.82:1.07)*(R.gear==='grip'?.7:R.gear==='mag'?1.2:1);beep(230,112,.17)
}
function spend(k,n){
 R.stock[k]-=n;
 if(R.saved!=='town')return;
 for(const q of L.bag)if(q.k===k&&n>0){const take=Math.min(n,q.n);q.n-=take;n-=take}
 L.bag=L.bag.filter(q=>q.n>0)
}
function heal(){
 if(!getStock('med'))return notice('没有医疗包');
 if(R.hp>=100)return notice('生命已满');
 R.hp=Math.min(100,R.hp+48);spend('med',1);beep(385,920,.3);notice('已处理伤口')
}
function dodge(){
 if(!L.driving&&L.rollCd<=0&&!L.search&&L.stamina>=26){
  L.stamina-=26;
  L.roll=.26;L.rollCd=2.24;
  let v=axis();L.rollAngle=v.len?Math.atan2(v.x,v.z):L.man.angle;beep(150,41,.17)
 }
}
const pointer=new T.Vector2(),raycaster=new T.Raycaster(),aimPlane=new T.Plane(V(0,1,0),-1.15);
// Firing profiles: hip cone, ADS cone, horizontal impulse, kick, recovery, bloom.
const handling={
 pistol:[.021,.005,.024,.23,9,.014],
 rifle:[.03,.006,.032,.312,5.35,.018],
 gun:[.054,.024,.064,.552,5.8,.044],
 smg:[.044,.012,.026,.198,6.4,.023],
 bolt:[.064,.002,.049,.734,4.5,.055],
 bow:[.012,.003,.008,.066,10,.009]
};
const sight=$('sight'),pen=sight.getContext('2d'),arc=2*PI;
function eyeRange(){
 return (R.weather==='fog'?11:R.weather==='sand'?14:R.weather==='snow'?16:20)+L.ads*7
}
function perception(o){
 const p=heroPos(),d=dist(p,o);
 if(d>eyeRange()||!inSight(p,o))return false;
 return Math.cos(dir(p,o)-(L.driving?p.angle:L.facing))>(L.driving?-.58:-.29+.87*L.ads)
}
function castDist(a,angle,limit){
 const dx=Math.sin(angle)||1e-7,dz=Math.cos(angle)||1e-7;
 let r=L.driving?limit:Math.min(limit,vanHit(a,dx,dz));
 for(const o of L.blocks){
  if(Math.abs(o.x-a.x)>r+o.a||Math.abs(o.z-a.z)>r+o.b)continue;
  const u=(o.x-a.x)/dx,v=(o.z-a.z)/dz,s=Math.abs(o.a/dx),t=Math.abs(o.b/dz);
  const start=Math.max(0,u-s,v-t);
  if(start<=Math.min(r,u+s,v+t))r=start
 }
 return r
}
function steady(dt){
 const a=handling[R.weapon],intent=!L.driving&&(mouse.ads||keys.KeyC||L.holdAim)&&!L.search&&L.roll<=0;
 L.ads+=((intent?1:0)-L.ads)*(1-Math.exp(-dt*13));
 L.since+=dt;
 const decay=Math.exp(-dt*a[4]*(L.since>.147?1:.29));
 L.drift*=decay;L.lift*=decay;L.bloom*=decay;
 if(L.since>.34)L.chain=0;
 const move=axis().len*(R.gear==='grip'?.013:.039)*(1-L.ads*.66);
 L.spread=a[0]+(a[1]-a[0])*L.ads+move+L.bloom
}
function recoil(){
 const a=handling[R.weapon],scale=(1-.44*L.ads)*(R.gear==='grip'?.66:1);
 L.chain++;L.since=0;
 const sway=Math.sin(L.chain*.74)+.41+rand(-.24,.24);
 L.drift=clamp(L.drift+a[2]*sway*scale,-.18,.18);
 L.lift=Math.min(2.4,L.lift+a[3]*scale);
 L.bloom=Math.min(.147,L.bloom+a[5]*scale)
}
function aimGun(p,point){
 const d=clamp(dist(p,point),1.4,32),base=dir(p,point);
 L.facing=base;L.aimDist=d;
 const dx=Math.sin(base)*d,dz=Math.cos(base)*d-L.lift;
 p.angle=Math.atan2(dx,dz)-L.drift;
 L.aimDist=Math.hypot(dx,dz);
 L.aimed=true
}
function drawSight(){
 const w=innerWidth,h=innerHeight,ratio=Math.min(1.5,devicePixelRatio||1);
 if(sight.width!==Math.round(w*ratio)||sight.height!==Math.round(h*ratio)){
  sight.width=Math.round(w*ratio);sight.height=Math.round(h*ratio)
 }
 const c=pen;c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);
 const p=heroPos(),eye=project(p,1.15);
 {
  const half=Math.acos(L.driving?-.58:-.29+.87*L.ads),range=eyeRange();
  c.beginPath();c.rect(0,0,w,h);
  const steps=w<650?88:136;
  for(let j=0;j<steps;j++){
   const k=(j/steps-.5)*arc,a=(L.driving?p.angle:L.facing)+k,l=castDist(p,a,Math.abs(k)<half?range:(L.driving?3.3:1.39));
   const q=project({x:p.x+Math.sin(a)*l,z:p.z+Math.cos(a)*l},.3);
   if(!j)c.moveTo(q.x,q.y);else c.lineTo(q.x,q.y)
  }
  c.closePath();c.fillStyle='rgba(15,24,32,'+(.245+.09*L.ads)+')';c.fill('evenodd');
 }
 if(L.driving||!L.aimed||L.search||L.roll>0)return;
 const a=p.angle,cfg=weapon(),range=cfg[4],d=L.aimDist,clip=castDist(p,a,range);
 const xy=(rad,len)=>project({x:p.x+Math.sin(rad)*len,z:p.z+Math.cos(rad)*len},1.15);
 const q=xy(a,d),end=xy(a,clip),muzzle=xy(a,1.23);
 const blocked=clip<d-.08,colour=blocked?(clip<range?'#ff7458':'#ffb344'):'#fff8d2';
 const line=(p,q,col,size)=>{c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.strokeStyle=col;c.lineWidth=size;c.stroke()};
 if(L.ads>.06){
  c.globalAlpha=L.ads;
  line(muzzle,end,'#201a1699',3.5);line(muzzle,end,blocked?'#ff9a52':'#fceaa9',1.4);
  if(clip<range){c.fillStyle='#ff8053';c.beginPath();c.arc(end.x,end.y,4,0,arc);c.fill()}
  c.globalAlpha=1
 }
 let spread=L.spread+(cfg[5]-1)*.5*(R.gear==='choke'?.042:.084);
 const edge=xy(a+spread,d),gap=clamp(Math.hypot(edge.x-q.x,edge.y-q.y),4,78);
 for(const [x,y] of [[1,0],[0,1],[-1,0],[0,-1]]){
  const b={x:q.x+x*gap,y:q.y+y*gap},e={x:q.x+x*(gap+8),y:q.y+y*(gap+8)};
  line(b,e,'#191916cb',4);line(b,e,colour,2)
 }
 c.fillStyle=colour;c.fillRect(q.x-1.5,q.y-1.5,3,3);
 if(L.ads>.3){
  const msg=blocked?(clip<range?'掩体':'射程外'):Math.round(d)+' m';
  c.font='bold 12px sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#15201b';c.strokeText(msg,q.x,q.y+gap+24);c.fillText(msg,q.x,q.y+gap+24)
 }
}

function shoot(dt){
 const p=L.man,c=weapon(),auto=(autoAim||keys.KeyX)&&!mouse.ads;
 L.facing=p.angle;L.aimed=false;
 let target=auto?visibleFrom(p,L.enemies.filter(e=>e.root.visible&&perception(e)),Math.min(eyeRange(),c[4])):null;
 if(L.reload>0){
  L.reload-=dt;
  if(L.reload<=0){let qty=Math.min(getStock('ammo'),c[1]-L.mag);spend('ammo',qty);L.mag+=qty;beep(250,460,.09)}
 }
 if(L.roll>0||L.search)return;
 if(target)aimGun(p,target);
 else if(mouse.valid&&!auto){
  pointer.set(mouse.x/innerWidth*2-1,1-mouse.y/innerHeight*2);raycaster.setFromCamera(pointer,cam);
  const point=raycaster.ray.intersectPlane(aimPlane,V());if(point)aimGun(p,point)
 }
 if(L.cool>0||L.reload>0)return;
 if(L.mag===0){
  if(getStock('ammo')>0){reload();return}
  let e=visibleFrom(p,L.enemies,2.2);if(e){L.cool=.57;hurt(e,34,true);beep(177,29,.12)}return
 }
 if(!(target||mouse.down))return;
 L.mag--;L.cool=c[3];L.shake=R.weapon==='bow'?.017:.068;
 const radius=R.weapon==='bow'?0:R.gear==='can'?7:23;
 if(radius){L.gunSound=.64;L.noise={x:p.x,z:p.z,life:3.8,radius}}
 const spread=L.spread;
 for(let j=0;j<c[5];j++)ray(p,p.angle+(j-(c[5]-1)/2)*(R.gear==='choke'?.042:.084)+rand(-spread,spread),0xffe572,c[2]*(owned(2)?1.25:1),'hero',c[4]);
 recoil();beep(R.weapon==='gun'?113:183,29,R.weapon==='gun'?.285:.106,radius<10?.034:.086,radius<10?'triangle':'sawtooth')
}
// One flood per player cell serves the entire pursuing crowd, including doorways.
function routeToPlayer(e,p){
 const w=137,h=161,toIndex=a=>Math.round((a.z+40)*2)*w+Math.round((a.x+34)*2);
 if(!L.walkable){
  L.walkable=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++)L.walkable[i]=+clear((i%w)/2-34,Math.floor(i/w)/2-40,.42)
 }
 const goal=toIndex(p);
 L.routes??=new Map();
 let cost=L.routes.get(goal);
 if(!cost){
  cost=new Int16Array(w*h).fill(-1);const q=new Int32Array(w*h);
  if(L.routes.size>20)L.routes.delete(L.routes.keys().next().value);
  L.routes.set(goal,cost);
  q[0]=goal;cost[goal]=0;let size=1;
  const steps=[1,-1,w,-w];
  for(let k=0;k<size;k++){
   let cur=q[k];
   for(let step of steps){
    const next=cur+step;
    if(L.walkable[next]&&cost[next]<0){cost[next]=cost[cur]+1;q[size++]=next}
   }
  }
 }
 const i=toIndex(e);
 let best=i,low=cost[i]<0?32767:cost[i];
 for(let step of [1,-1,w,-w,w-1,w+1,-w-1,-w+1]){
  const j=i+step;
  if(cost[j]<0||cost[j]>=low)continue;
  if(Math.abs(step)>1&&Math.abs(step)!==w&&(!L.walkable[i+(step>0?w:-w)]||!L.walkable[j-(step>0?w:-w)]))continue;
  best=j;low=cost[j]
 }
 return best===i?p:{x:(best%w)/2-34,z:Math.floor(best/w)/2-40}
}
function ai(e,dt){
 const zombie=e.faction==='dead',p=heroPos(),horde=L.time>=L.limit;
 const playerRange=dist(e,p);
 if(playerRange>24&&!e.aim&&!horde&&e.alert<=0)return;
 e.cool-=dt;e.alert-=dt;e.flash=(e.flash||0)-dt;
 const vision=zombie?(horde?70:e.alert>0?18:10):(R.weather==='fog'?10:16);
 const canSee=o=>Math.cos(dir(e,o)-e.root.rotation.y)>(zombie?-.32:.08)&&inSight(e,o);
 const humanThreat=playerRange<vision&&canSee(p);
 const soundRadius=L.driving?(L.van.speed>1?14:3.8):L.sprint?10:L.roll>0?5:axis().len>.1?(L.ads>.55?1.7:4.5):.78;
 if(humanThreat||playerRange<soundRadius||zombie&&horde){
  e.alert=5.7;e.last={x:p.x,z:p.z}
 }else if(L.noise&&dist(e,L.noise)<(L.noise.radius||21)&&L.noise.faction!==e.faction){
  e.alert=4.7;e.last={x:L.noise.x,z:L.noise.z}
 }
 let focus=humanThreat?p:null,closest=focus?dist(p,e):vision;
 for(let q of L.enemies){
  if(e.faction===q.faction||q.hp<=0)continue;
  let d=dist(e,q);
  if(d<closest&&d<(zombie?11:15)&&canSee(q)){closest=d;focus=q}
 }
 let goal=focus,pace=0,strafe=0;
 const tracking=!focus&&e.alert>0&&e.last;
 if(tracking){
  goal=routeToPlayer(e,e.last);if(dist(e,e.last)<.64)e.alert=0;pace=zombie?(e.kind==='fast'?4.7:e.kind==='tank'?1.7:2.36)*(horde?1.36:1):2.64
 }
 if(!goal){
  const radius=zombie?2.35:e.faction==='raider'?4:1.6;
  goal={x:e.home.x+Math.sin(L.time*.53+e.phase)*radius,z:e.home.z+Math.cos(L.time*.36+e.phase)*radius};
  pace=.72
 }
 const yaw=dir(e,goal),d=dist(e,goal);
 const speed=1+R.day*.055;
 if(focus){
  if(zombie){
   let reach=focus===L.van?2.08:e.kind==='tank'?1.76:1.27;
   pace=(e.kind==='fast'?4.87:e.kind==='tank'?1.8:2.45)*speed*(horde?1.29:1);
   if(d<reach&&focus&&inSight(e,focus)){
    pace=0;
    if(e.cool<=0){
     const damage=e.kind==='tank'?19:9;
     if(focus===p)hit(L.driving?damage*.46:damage,L.driving);else hurt(focus,damage*2,false);
     e.cool=e.kind==='tank'?1.33:.86
    }
   }
  }else{
   const guard=e.faction==='guard';
   pace=d>(guard?11:8)?2.31:d<4.5?-1.49:0;strafe=Math.sin(L.time*1.83+e.phase)*1.39;
   if(e.cool<=0&&!e.aim){
    e.aim=guard?.94:.678;e.angle=yaw;e.goal={x:focus.x,z:focus.z};e.line=segment(e,e.goal,guard?0xff832f:0xff3c56,.054)
   }
  }
 }
 if(e.aim>0){
  e.aim=Math.max(0,e.aim-dt);pace=strafe=0;
  if(e.aim===0){
   world.remove(e.line);e.line=null;
   if(e.faction==='guard')ray(e,e.angle,0xff923c,18,e.faction);
   else for(let i=-1;i<=1;i++)ray(e,e.angle+.108*i,0xff5640,9,e.faction,16);
   e.cool=e.faction==='guard'?1.65:2.1;L.noise={x:e.x,z:e.z,life:2.8,faction:e.faction};
   fieldSound(e,'shot')
  }
 }
 if(d<.16&&!focus&&!tracking)pace=0;
 let vx=Math.sin(yaw)*pace+Math.cos(yaw)*strafe,vz=Math.cos(yaw)*pace-Math.sin(yaw)*strafe;
 for(let q of L.enemies)if(e!==q&&Math.abs(q.x-e.x)<1.1&&Math.abs(q.z-e.z)<1.1){
  const l=dist(e,q);if(l<1&&l>.001){vx+=(e.x-q.x)*3*(1-l)/l;vz+=(e.z-q.z)*3*(1-l)/l}
 }
 if(!zombie&&!tracking&&!e.aim&&dist(e,e.home)>(e.kind==='guard'?4:6)){
   vx=(e.home.x-e.x)*.55;vz=(e.home.z-e.z)*.55
  }
  if(!e.aim&&move(e,vx*dt,vz*dt,.42)<.1*dt&&pace>0)move(e,Math.cos(yaw)*dt*1.8,-Math.sin(yaw)*dt*1.8,.43);
 e.root.rotation.y=e.aim?e.angle:yaw;e.root.position.set(e.x,0,e.z);walk(e,L.time+e.phase,Math.min(1,Math.abs(pace)*.56));
 audible(e,Math.abs(pace)+Math.abs(strafe)>.35);
 if(e.flash>0)e.body.rotation.z=.31
}
function axis(){
 let x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+stick.x;
 let z=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+stick.z;
 let len=Math.hypot(x,z);return {x:x/Math.max(1,len),z:z/Math.max(1,len),len:Math.min(1,len)}
}
function rotate(a,b,k){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*Math.min(1,k)}
function driving(dt,v){
 let p=L.van;
 const boost=keys.ShiftLeft||keys.ShiftRight;
 const gas=R.stock.fuel>.001;
 let desired=v.len*(gas?(boost?14.85:10.63):2.45)*(R.weather==='snow'?.81:1);
 if(v.len>.08)p.angle=rotate(p.angle,Math.atan2(v.x,v.z),dt*10);
 p.speed+=(desired-p.speed)*Math.min(1,dt*(desired?4:9));
 let s=move(p,Math.sin(p.angle)*p.speed*dt,Math.cos(p.angle)*p.speed*dt,1.51);
 if(s<dt*.12)p.speed*=.46;
 R.stock.fuel=Math.max(0,R.stock.fuel-s*.064*(1-.2*tier('motor'))*(boost?1.4:1)*(R.weather==='sand'?1.4:1));
 for(let w of camper.wheels)w.rotation.x+=s*1.98;
 if(p.speed>3){
  for(let e of L.enemies){
   if(e.hp<=0||dist(e,p)>2.25)continue;
   hurt(e,285,true);hit((e.kind==='tank'?5:1.75)*(owned(5)?.5:1)*(1-tier('armor')*.28),true);spark(e.x,e.z,orange,6);L.hit=0
  }
 }
}
function update(dt){
 let p=heroPos(),v=axis();L.time+=dt;
 if(L.time>=L.limit&&!L.horde){L.horde=true;notice('尸潮来袭！向北撤离');beep(90,880,.88,.15,'sawtooth')}
 L.spawn-=dt;
 if(L.spawn<=0&&L.enemies.length<68){
  let n=L.horde?6:1;
  for(let j=0;j<n;j++){
   const a=rand(0,2*PI),r=rand(13,22);
   spawner(p.x+r*Math.sin(a),p.z+r*Math.cos(a),Math.random()<.25?'fast':'rot')
  }
  L.spawn=L.horde?1.17:6
 }
 if(L.gunSound>0)L.gunSound-=dt;
 if(L.noise&&(L.noise.life-=dt)<0)L.noise=null;
 for(let k of ['roll','inv','rollCd','cool','shake','hit'])L[k]=Math.max(0,L[k]-dt);
 steady(dt);
 if(L.stamina<1)L.exhausted=true;if(L.stamina>=23)L.exhausted=false;
 L.sprint=!L.driving&&!L.exhausted&&L.roll<=0&&v.len>.45&&L.ads<.12&&(keys.ShiftLeft||keys.ShiftRight||stick.id!==null&&v.len>.96);
 L.stamina=clamp(L.stamina+(L.sprint?-21:L.roll>0?0:15)*dt,0,100);
 if(L.driving)driving(dt,v);
 else{
  if(L.roll>0){move(p,Math.sin(L.rollAngle)*dt*14,Math.cos(L.rollAngle)*dt*14,.41)}
  else if(v.len>.09){L.search=null;const speed=dt*(L.sprint?7.266:4.79)*(1-.53*L.ads)*(owned(3)?1.15:1)*(R.weather==='rain'?.9:1);
   move(p,v.x*speed,v.z*speed,.42);p.angle=Math.atan2(v.x,v.z)}
  shoot(dt);hero.root.position.set(p.x,0,p.z);hero.root.rotation.y=p.angle;
  walk(hero,L.time*1.47,v.len);hero.body.rotation.x=L.roll>0?2*PI*(1-L.roll/.26):0
 }
 camper.root.position.set(L.van.x,0,L.van.z);camper.root.rotation.y=L.van.angle;
 camper.body.position.y=.012*Math.sin(L.time*12)*L.van.speed;
 if(tier('turret')){
  L.gunCd=(L.gunCd||0)-dt;
  const e=visibleFrom(L.van,L.enemies,13+2*tier('turret'));
  if(e){let angle=dir(L.van,e);camper.gun.rotation.y=angle-L.van.angle;
   if(L.gunCd<=0){ray(L.van,angle,0xffcb58,22+tier('turret')*8,'hero',17);L.gunCd=.54-.075*tier('power')-.061*tier('turret');beep(118,42,.12,.033,'square')}
  }
 }
 for(let e of L.enemies)if(e.hp>0)ai(e,dt);
 projectiles(dt);L.enemies=L.enemies.filter(e=>e.hp>0);
 if(R.hp<=0||R.hull<=0){lose();return}
 if(state==='box')scan(dt);
 if(L.driving&&p.z<=-34.28&&Math.abs(p.x)<4.48&&ready()){
  L.escape+=dt;if(L.escape>=5){L.escape=0;extractPrompt();return}
 }else L.escape=0;
 const dust=L.dust.geometry.attributes.position;
 for(let j=0;j<dust.count;j++){
  dust.array[j*3]+=dt*(R.weather==='sand'?12:2.2);dust.array[j*3+1]-=dt*(R.weather==='rain'?19:3);
  if(dust.array[j*3]>30)dust.array[j*3]=-30;if(dust.array[j*3+1]<0)dust.array[j*3+1]=16
 }
 dust.needsUpdate=true;L.dust.position.set(p.x,0,p.z)
}
function action(){
 const p=heroPos();
 if(L.driving){
  if(p.z<=-34.28&&Math.abs(p.x)<4.48)return ['wait',ready()?'撤离 '+Math.max(0,5-L.escape).toFixed(1)+'s':'需要物资或救援',''];
  return ['van','下车','F']
 }
 if(L.search)return ['wait','搜索中',''];
 const f=L.friends.find(a=>dist(a,p)<2.58&&inSight(p,a));if(f)return ['friend','救援 '+crewPool[f.i][0],'E',f];
 const a=L.caches.filter(a=>canLoot(a,p)).sort((a,b)=>dist(p,a)-dist(p,b))[0];
 if(a)return ['box','搜索 '+a.label,'E',a];
 if(dist(L.van,p)<3.78&&inSight(p,L.van))return ['van','上车卸货','F'];
 return ['roll',L.rollCd>0?'翻滚 '+L.rollCd.toFixed(1)+'s':'翻滚','空格']
}
function interact(force=false){
 if(state!=='play')return;
 if(force)return toggleVan();
 const [key,,,a]=action();

 if(key==='van')return toggleVan();
 if(key==='roll')return dodge();
 if(key==='friend'){
  if(R.crew.length>=4)return notice('座位已满');
  L.rescued=true;R.crew.push(a.i);world.remove(a.root);L.friends.splice(L.friends.indexOf(a),1);
  notice(crewPool[a.i][0]+' 入队 · '+crewPool[a.i][2]);beep(330,990,.32);return
 }
 if(key==='box'){
  return openBox(a)
 }
}
function toggleVan(){
 const v=L.van;
 if(L.driving){
  for(const angle of [PI/2,-PI/2,PI,0]){
   const x=v.x+Math.sin(v.angle+angle)*2.52,z=v.z+Math.cos(v.angle+angle)*2.52;
   if(!clear(x,z,.46)||roomAt({x,z})||!inSight(v,{x,z}))continue;
   L.man={x,z,angle:v.angle};L.driving=false;v.speed=0;hero.root.visible=true;hero.root.position.set(x,0,z);L.inv=.57;beep(213,70,.12);
   if(!L.stepped){L.stepped=true;notice('沿黄色箭头进屋搜柜子')}
   return
  }notice('车门被挡，挪一下车')
 }else{
  if(dist(v,L.man)>3.78||!inSight(v,L.man))return notice('离房车太远');
  L.search=null;L.reload=0;
  const count=L.bag.length;
  for(const {k,n} of L.bag){
   if(guns[k]){if(!R.armory.includes(k))R.armory.push(k);else R.stock.parts+=4}
   else if(k!=='ammo'&&k!=='med')R.stock[k]=getStock(k)+n;
   L.stow[k]=(L.stow[k]||0)+n
  }
  L.bag=[];L.driving=true;hero.root.visible=false;beep(99,290,.15);if(count)notice('已存入房车 · '+count+' 格物资')
 }
}
function stack(q){
 const n=sizes[q.k];let left=q.n;
 for(const s of L.bag)if(s.k===q.k&&s.n<n){
  let take=Math.min(n-s.n,left);left-=take;s.n+=take
 }
 while(left>0&&L.bag.length<cap()){let take=Math.min(n,left);L.bag.push(item(q.k,take));left-=take}
 if(q.k==='ammo'||q.k==='med')R.stock[q.k]+=q.n-left;
 const took=q.n-left;q.n=left;return took
}
const grade=[
 ['普通','#c0c9bc',.38],['优良','#81d787',.74],['稀有','#68bcff',1.22],['史诗','#d3a0ff',1.96],['传说','#ffc454',3.05]
];
const ranks={ammo:0,food:0,parts:0,fuel:1,med:1,chip:2,plate:1,coil:2,receiver:3,seeds:2,pump:2,straps:1,gun:2,smg:2,rifle:3,bolt:4,bow:2,core:4};
const needs={armor:['plate','修理厂'],turret:['receiver','流亡盗匪、铁墙聚集地'],power:['coil','通讯站'],farm:['seeds','杂货铺'],motor:['pump','加油站'],cargo:['straps','诊所']};
const salvage={parts:'plate',food:'seeds',fuel:'pump',chip:'coil',med:'straps',ammo:'receiver'};
const details={plate:'装甲钢板',coil:'铜线圈',receiver:'枪机',seeds:'种子盒',pump:'油泵',straps:'捆扎带',core:'军用核心'};
Object.assign(goods,details);
for(let k in details)sizes[k]=4;
Object.assign(icons,{
 plate:'M3 5L18 3L21 18L6 21Z M7 8L8 8M16 15H17',coil:'M4 5H20M4 19H20M7 5V19M17 5V19M7 9L17 7M7 13L17 11M7 17L17 15',
 receiver:'M3 9H17V15H3ZM17 11H22M10 15V20H15L14 15M6 9V5H12',
 seeds:'M12 21V10Q13 2 22 3Q21 11 12 11M12 17Q11 9 2 10Q3 18 12 17',
 pump:'M6 5H18V19H6ZM10 5V2H15V5M6 11H2V16M18 14H22V8',
 straps:'M3 7L21 17L18 21L1 11ZM4 15L2 17L6 21L11 17M12 8L18 3L22 7L17 12',
 core:'M12 2L21 7V17L12 22L3 17V7ZM12 7L17 12L12 17L7 12Z'
});
function lootCell(q,index,bag){
 let slot='<button class="cell" data-index="'+index+'" data-side="'+(bag?'pack':'loot')+'" ';
 if(!q?.n)return slot+'aria-label="空格"></button>';
 if(!bag&&!q.found)return slot+'disabled><span class="unseen">?</span><i></i></button>';
 const [name,col]=grade[ranks[q.k]||0],art=guns[q.k]?'<svg viewBox="0 0 96 36"><path fill="currentColor" d="'+silhouettes[q.k]+'"/></svg>':icon(q.k);
 const use=Object.entries(needs).find(([,v])=>v[0]===q.k);
 return slot+'draggable="true" style="--tone:'+col+'" title="'+name+' · '+goods[q.k]+(use?' · '+mods[use[0]][0]:q.k==='core'?' · 可代替一件改装专材':'')+'"><small>'+name+'</small>'+art+'<strong>'+goods[q.k]+'</strong><em>×'+q.n+'</em></button>'
}
function focusSearch(){
 const a=L.search.a,i=a.items.findIndex(q=>q?.n&&!q.found);
 const cell=$('lootGrid').children[i];
 $('scanLabel').textContent=i<0?'搜索完成':'正在搜索';
 if(cell){cell.classList.add('scanning');cell.querySelector('span').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="6"/><path d="M14 14L21 21"/></svg>'}
}
function refreshLoot(){
 const a=L.search.a;
 $('lootGrid').innerHTML=Array.from({length:a.space},(_,i)=>lootCell(a.items[i],i,false)).join('');
 $('packGrid').innerHTML=Array.from({length:cap()},(_,i)=>lootCell(L.bag[i],i,true)).join('');
 $('packLabel').textContent=L.bag.length+' / '+cap();
 focusSearch()
}
function scan(dt){
 const a=L.search.a,i=a.items.findIndex(q=>q?.n&&!q.found);
 if(i<0)return;
 const q=a.items[i],rarity=ranks[q.k]||0;
 q.progress=Math.min(1,(q.progress||0)+dt/grade[rarity][2]);
 const cell=$('lootGrid').children[i];
 cell.querySelector('i').style.width=q.progress*100+'%';
 if(q.progress>=1){
  q.found=true;beep(360+rarity*137,520+rarity*186,.13);
  cell.outerHTML=lootCell(q,i,false);focusSearch()
 }
}
function pocket(q,sign){
 if(q.k==='ammo'||q.k==='med')R.stock[q.k]+=sign*q.n
}
function transfer(side,i,to=-1){
 if(state!=='box')return;
 const a=L.search.a,pack=side==='pack',from=pack?L.bag:a.items,into=pack?a.items:L.bag,q=from[i];
 if(!q?.n||(!pack&&!q.found))return;
 const other=into[to];
 if(other?.n&&pack&&!other.found)return notice('该格尚未搜完');
 if(other?.n&&q.k!==other.k){
  pocket(q,pack?-1:1);pocket(other,pack?1:-1);
  q.found=other.found=true;from[i]=other;into[to]=q
 }else if(!pack){
  if(!stack(q))return notice('背包已满，可拖到背包物品上交换')
 }else{
  const j=to>=0?to:Array.from({length:a.space},(_,n)=>n).find(n=>!into[n]?.n||into[n].found&&into[n].k===q.k&&into[n].n<sizes[q.k]);
  if(j===undefined)return notice('容器已满，拖到已搜索的物品上交换');
  const dest=into[j]||item(q.k,0);
  if(!dest.n)dest.k=q.k;
  const n=Math.min(q.n,sizes[q.k]-dest.n);
  dest.found=true;dest.n+=n;into[j]=dest;pocket(item(q.k,n),-1);q.n-=n;
  if(!q.n)from.splice(i,1)
 }
 beep(500,680,.09);refreshLoot()
}
function openBox(a){
 if(owned(4)&&L.first){a.items.push(item('parts',4));L.first=false}
 a.space??=Math.max(6,a.items.length+1);
 fn={};L.search={a};L.roll=0;$('notice').style.opacity=0;
 modal('box','现场搜索  /  周围仍有危险',a.label,
 '<div class="inventories"><div><h3>随身背包 <span id="packLabel"></span></h3><div id="packGrid" class="inventory"></div></div>'+
 '<div><h3>容器 <span id="scanLabel"></span></h3><div id="lootGrid" class="inventory"></div></div></div>'+
 '<p>点击转移，拖到对侧可交换。未搜完的格子下次继续。受击会中断搜索。</p><div class="actions">'+button('离开 · Esc',resume)+button('拿取已搜物品',()=>{
  let got=0;
  for(let q of a.items)if(q?.found&&q.n)got+=stack(q);
  if(!got)return notice(L.bag.length>=cap()?'背包已满':'还没有搜出物品');
  beep(480,720,.12);
  if(!a.items.some(q=>q?.n))resume();else refreshLoot()
 },'primary')+'</div>',true);
 refreshLoot();
 let drag=null;
 const grids=$('sheet').querySelector('.inventories');
 grids.onclick=e=>{const t=e.target.closest('.cell');if(t)transfer(t.dataset.side,+t.dataset.index)};
 grids.ondragstart=e=>{const t=e.target.closest('[draggable=true]');if(t){drag=t.dataset;e.dataTransfer.setData('text/plain',drag.side)}};
 grids.ondragover=e=>e.preventDefault();
 grids.ondrop=e=>{e.preventDefault();const t=e.target.closest('.cell');if(t&&drag&&t.dataset.side!==drag.side)transfer(drag.side,+drag.index,+t.dataset.index);drag=null};
 beep(240,148,.17)
}
function items(obj){
 return '<div class="items">'+Object.entries(obj).filter(([,n])=>n>0).map(([k,n])=>'<span>'+icon(guns[k]?'gun':k)+goods[k]+' '+Math.floor(n)+'</span>').join('')+'</div>'
}
function bag(source=null){
 fn={};modal('bag','移动仓库  /  '+R.name,'随身背包 '+L.bag.length+' / '+cap(),
 '<div class="grid">'+L.bag.map(({k,n},i)=>button(icon(guns[k]?'gun':k)+'<span>'+goods[k]+' × '+n+'<small>点击丢弃</small></span>',()=>{
  if(k==='ammo'||k==='med')R.stock[k]=Math.max(0,R.stock[k]-n);L.bag.splice(i,1);bag(source)
 },'slot')).join('')+'</div><h3>房车储备与随身消耗品</h3>'+items(R.stock)+crewText()+
 '<p>本次委托 · 存入 '+L.need+' '+goods[L.task]+'　进度 '+(L.stow[L.task]||0)+' / '+L.need+'</p>'+
 '<div class="actions">'+button('使用医疗包',()=>{heal();bag(source)},'',R.hp>=100||!getStock('med'))+button(autoAim?'切为手动瞄准':'切为自动开火',()=>{autoAim=!autoAim;bag(source)})+button(source?'返回搜索':'继续',source?()=>openBox(source):resume,'primary')+'</div>')
}
function crewText(){
 return '<h3>同行者 '+R.crew.length+' / 4</h3>'+R.crew.map(i=>'<p>'+crewPool[i].join(' · ')+'</p>').join('')
}
function ready(){return L.rescued||Object.keys(L.stow).length>0}
function extractPrompt(){
 if(!ready())return notice('先上车存入一件物资，或救出一位幸存者');
 fn={};const success=(L.stow[L.task]||0)>=L.need;
 modal('exit','北向公路  /  第 '+(R.day+1)+' 站','离开'+R.name+'？',items(L.stow)+
 '<p>消灭 '+L.kills+' 个敌人　·　剩余燃油 '+Math.floor(getStock('fuel'))+' L</p><p class="'+(success?'good':'warn')+'">'+(success?'委托完成，可领取 5 零件和 1 电路板。':'委托未完成，仍可带现有物资离开。')+'</p>'+
 '<div class="actions">'+button('再搜一趟',resume)+button('安全撤离',()=>{
  if(success){R.stock.parts+=5;R.stock.chip++}
  if(owned(1))R.hull=Math.min(maxHP(),R.hull+20);
  if(owned(0))R.hp=Math.min(100,R.hp+14);
  R.stock.food+=tier('farm')*3;R.stock.ammo+=tier('power')*12;
  R.delay=0;R.saved='camp';R.reward=success;R.last=L.stow;
  const pair=towns[R.day+1];
  if(!pair)return win();
  R.paths=pair.map((name,i)=>({name,km:i?410:290,fuel:i?11:7,weather:pick(R.day===3||R.day===4?['snow','fog','sun']:R.day===0?['sand','sun','rain']:['fog','sun','rain']),rich:i}));
  write();camp()
 },'primary')+'</div>')
}
function camp(){
 state='camp';$('game').hidden=true;fn={};
 let weapons=R.armory.map(k=>button(guns[k][0],()=>{R.weapon=k;if(k==='bow'&&['can','mag'].includes(R.gear))R.gear='';write();camp()},k===R.weapon?'active':'')).join('');
 const cards=Object.entries(mods).map(([k,[name,info,parts,chip]])=>{
  const lv=tier(k),a=parts+lv*5,b=chip+lv,[part,source]=needs[k],qty=lv+1,short=Math.max(0,qty-getStock(part));
  const cost=a+' 零件'+(b?' · '+b+' 板':'');
  return '<article class="tile"><div class="line"><h3>'+name+' <small>等级 '+lv+' / 2</small></h3>'+
  button(lv===2?'已满级':cost,()=>{
   if(lv>=2||getStock('parts')<a||getStock('chip')<b||short>getStock('core'))return;
   R.stock[part]=getStock(part)-(qty-short);if(short)R.stock.core-=short;
   R.stock.parts-=a;R.stock.chip-=b;R.mods[k]=lv+1;if(k==='armor')R.hull+=45;beep(155,570,.23);write();camp()
  },'blue',lv===2||getStock('parts')<a||getStock('chip')<b||short>getStock('core'))+'</div><p>'+info+'</p>'+
  (lv===2?'':'<small class="'+(short>getStock('core')?'warn':'good')+'">'+goods[part]+' '+getStock(part)+' / '+qty+' · '+source+(short&&short<=getStock('core')?' · 将消耗 '+short+' 军用核心':'')+'</small>')+'</article>'
 }).join('');
 modal('camp','安全驻营  /  第 '+(R.day+1)+' 站　·　已保存','房车工坊',
 '<p>'+(R.reward?'委托完成 · 奖励已入库。':'已在公路旁扎营。')+'　车体 '+Math.ceil(R.hull)+' / '+maxHP()+'　生命 '+Math.ceil(R.hp)+'</p>'+
 items(R.stock)+'<p>'+gunInfo()+'</p><div class="row">'+weapons+button('武器改装',bench,'blue')+button('修车 +35 · 3 零件',()=>{R.hull=Math.min(maxHP(),R.hull+35);R.stock.parts-=3;write();camp()},'',getStock('parts')<3||R.hull>=maxHP())+button('治疗 +48',()=>{heal();write();camp()},'',!getStock('med')||R.hp>=100)+'</div>'+
 '<div class="grid">'+cards+'</div>'+crewText()+'<div class="actions">'+button('主菜单',home)+button('查看改装',garage)+button('选择公路 '+icon('arrow'),paths,'primary')+'</div>',true)
}
function garage(){
 $('overlay').hidden=true;$('game').hidden=true;state='garage';
 cover=backdrop();world.remove(cover.root);cover=makeVan(world,R.mods);coverCamera(clock);
 $('home').hidden=false;$('home').classList.add('garage');$('new').innerHTML='返回工坊 '+icon('arrow');$('new').className='primary';$('continue').hidden=$('guide').hidden=true
}
function bill(p){return Math.ceil(p.fuel*(1-tier('motor')*.2)*(p.weather==='sand'?1.36:1))}
function paths(){
 const short=Math.min(...R.paths.map(bill));
 const help=R.stock.fuel<short||R.stock.food<foodBill()?button('路边搜寻 · 补齐近路油粮，下站尸潮提前 18 秒',()=>{
  R.delay=18;R.stock.fuel=Math.max(short,R.stock.fuel);R.stock.food=Math.max(foodBill(),R.stock.food);write();paths()
 }):R.delay?'<p class="warn">已补齐油粮，下站尸潮提前 18 秒。</p>':'';
 fn={};modal('paths','东行 '+R.km+' 公里  /  下一站','选择公路',
 '<p>每段公路消耗 '+foodBill()+' 份口粮。食物每缺 1 份扣 8 点生命，燃油每缺 1 升扣 4 点车体拖行。</p>'+items(R.stock)+help+
 '<div class="split">'+R.paths.map(p=>'<article class="tile"><h3>'+p.name+'</h3><p>'+p.km+' km　·　'+weather[p.weather]+'　·　'+bill(p)+' L</p><p>'+ (p.rich?'绕行货运线 · 抵达可得 7 零件和 10 发弹药':'沿国道走近路 · 节省燃油')+'</p>'+button('驶向'+p.name,()=>roadEvent(p),'primary')+'</article>').join('')+'</div><div class="actions">'+button('返回工坊',camp)+'</div>')
}
function foodBill(){return 1+Math.ceil(R.crew.length/2)}
function roadEvent(p){
 const events=[
 ['抛锚的运输车','车厢里还有几个密封油桶。附近的枪声越来越近。','冒险抽油 · 花 10 弹药换 12 油',{ammo:-10,fuel:12}],
 ['收费站路障','公路被人用铁栅栏拦住了。可以绕行，也可以拆了它。','拆路障 · 车损 12 换 8 零件',{hull:-12,parts:8}],
 ['流动商贩','一个戴着旧头盔的商人愿意用电路板换食物。','交换 · 2 口粮换 2 板',{food:-2,chip:2}],
 ['应急电台','远处传来求救声，附近可能还有能用的急救物资。','驱车接应 · 4 油换 2 药',{fuel:-4,med:2}],
 ['废弃靶场','暴露在路边的靶场里，沙袋后还有一箱散弹。','搜刮 · 车损 8 换 32 弹药',{hull:-8,ammo:32}]
 ];
 let [title,txt,opt,cost]=events[(R.seed+p.km)%events.length];
 function go(change){
  for(let [k,n] of Object.entries(change)){if(k==='hull')R.hull+=n;else R.stock[k]+=n}
  const use=bill(p);R.hull-=Math.max(0,use-R.stock.fuel)*4;R.stock.fuel=Math.max(0,R.stock.fuel-use);
  R.hp-=Math.max(0,foodBill()-R.stock.food)*8;R.stock.food=Math.max(0,R.stock.food-foodBill());
  if(R.hull<=0||R.hp<=0)return lose();
  if(p.rich){R.stock.parts+=7;R.stock.ammo+=10}
  R.km+=p.km;R.day++;R.name=p.name;R.weather=p.weather;R.saved='town';R.seed=Math.ceil(Math.random()*1e7);write();loadTown()
 }
 fn={};modal('event','公路事件  /  '+p.name,title,'<p>'+txt+'</p>'+items(R.stock)+'<div class="actions">'+button('直接通过',()=>go({}))+button(opt,()=>go(cost),'primary',Object.keys(cost).some(k=>k==='hull'?R.hull+cost[k]<=0:R.stock[k]+cost[k]<0))+'</div>')
}
function lose(){
 beep(162,29,.85,.13);fn={};modal('loss','旅途受阻  /  '+R.name,R.hp<=0?'你倒在了荒野':'房车失去动力','<p>已走过 '+R.km+' 公里，击倒 '+R.kills+' 个敌人。尚未撤出的物资丢失，保留上次存档。</p><div class="actions">'+button('主菜单',home)+button('回到存档点',()=>{$('continue').click()},'primary')+'</div>')
}
function win(){
 write(null);fn={};beep(330,988,.8,.1);
 modal('win','东岸灯塔　/　07 · 07','终于看见海了','<p>横穿 '+R.km+' 公里，穿过 7 座城镇。'+R.crew.length+' 位同伴与你一起抵达东岸，共击倒 '+R.kills+' 个敌人。</p>'+crewText()+'<div class="actions">'+button('主菜单',home)+button('再走一趟',newTrip,'primary')+'</div>')
}
function roomAt(p){
 return L.buildings.find(m=>Math.abs(m.x-p.x)<3.85&&Math.abs(m.z-p.z)<3.79)
}
function showRooms(p){
 for(const m of L.buildings){
  const dx=Math.abs(m.x-p.x),dz=p.z-m.z;
  const enter=!L.driving&&dx<4.02&&dz>=-3.79&&dz<3.83;
  const open=enter||(!L.driving&&dx<3.5&&dz>3.4&&dz<7.1);
  m.outside.visible=!open;
  m.skin.material=dx<5.36&&dz< -3.78&&dz> -9.77?fadedWall:material;
  m.furniture.visible=m.reveal=open;
  if(enter)L.currentRoom=m
 }
 for(const a of L.caches){if(a.room)a.model.visible=a.room.reveal;else if(a.label==='遗落背囊'||a.label==='散落物资')a.model.visible=perception(a)}
}
function canLoot(a,p){
 if(!a.items.length||dist(p,a)>2.32)return false;
 if(a.room)return roomAt(p)===a.room;
 return inSight(p,a)
}
function syncCamera(k){
 if(!L)return;
 const p=heroPos(),ratio=innerWidth/innerHeight;
 const lead=L.ads*Math.min(L.aimDist?L.aimDist*.42:3,ratio<.8?3.1:5.1);
 L.cam.x+=(p.x+Math.sin(L.facing)*lead-L.cam.x)*k;L.cam.z+=(p.z+Math.cos(L.facing)*lead-L.cam.z)*k;
 L.currentRoom=null;showRooms(p);
 const height=L.driving?19.1:15.3,shake=L.shake;
 const h=height*(ratio<.88?1.29:1),x=L.cam.x,z=L.cam.z;
 cam.position.set(x+rand(-shake,shake),h,z+h*.664);
 cam.aspect=ratio;cam.fov=ratio<.8?59:49;
 cam.lookAt(x,.61,z-.55);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 for(const e of L.enemies){
  const pos=project(e,1.12);
  e.root.visible=perception(e)&&pos.x>=0&&pos.y>=0&&pos.x<=innerWidth&&pos.y<=innerHeight;
  if(e.line)e.line.visible=e.root.visible
 }
 for(const q of L.fx)q.a.visible=perception(q.a.position);
 for(const q of L.shot)q.a.visible=q.faction==='hero'||perception(q.a.position);
}
const colors={parts:'#ffc966',fuel:'#ff905e',med:'#76ecbb',chip:'#cfa0ff',food:'#fae1a5',ammo:'#a3cbff'};
function project(o,h){const v=V(o.x,h,o.z).project(cam);return {x:(1+v.x)*innerWidth/2,y:(1-v.y)*innerHeight/2}}
const markers=[];
function drawMarkers(){
 const p=heroPos();let used=0;
 const marker=(o,h,txt,color,fixed=false)=>{
  let a=project(o,h);
  if(fixed){a.x=clamp(a.x,48,innerWidth-48);a.y=clamp(a.y,innerWidth<600?185:167,innerHeight-139)}
  if(a.x<10||a.y<24||a.x>innerWidth-10||a.y>innerHeight)return;
  let m=markers[used];
  if(!m||!m.isConnected){m=document.createElement('div');$('marks').appendChild(m);markers[used]=m}
  used++;m.hidden=false;m.style.left=Math.round(a.x)+'px';m.style.top=Math.round(a.y)+'px';m.style.color=color;
  if(m.dataset.txt!==txt){m.dataset.txt=txt;m.innerHTML='<span>'+txt+'</span>'}
 };
 for(let a of L.caches)if(a.items.length&&a.model.visible&&(!a.room||a.room.reveal)&&dist(p,a)<(innerWidth<600?11:16))marker(a,1.43+(a.model.position.y||0),a.label,colors[a.type]);
 if(!L.driving)for(const m of L.buildings){
  if(m.reveal||dist(m,p)>14||p.z<m.z)continue;
  marker({x:m.x,z:m.z+4},.91,'进入 · '+sites[m.type][0],'#ffe398')
 }
 for(let a of L.friends)if(dist(p,a)<17)marker(a,2.43,'救援 · '+crewPool[a.i][0],'#61e8f5');
 for(let e of L.enemies){
  if(!e.root.visible)continue;
  if(e.faction!=='dead'||e.hp<e.max||e.kind==='tank')marker(e,e.kind==='tank'?3.1:2.33,(e.kind==='guard'?'哨兵':e.kind==='raider'?'盗匪':e.kind==='tank'?'巨尸':'感染者')+(e.hp<e.max?' '+Math.ceil(e.hp):''),e.kind==='guard'?'#ff9c50':e.kind==='raider'?'#f7a7ff':'#ff7f67')
 }
 if(!L.driving)marker(L.van,3.75,'房车 '+Math.round(dist(p,L.van))+' m','#ffda5e',true);
 else if(p.z<-16)marker({x:0,z:-37},1.15,'北口 · 撤离','#73ffca',true);
 for(let i=used;i<markers.length;i++)markers[i].hidden=true
}
function radar(){
 const a=$('radar'),c=a.getContext('2d');
 c.clearRect(0,0,270,270);c.save();c.translate(135,135);c.beginPath();c.arc(0,0,131,0,PI*2);c.fillStyle='#102022e8';c.fill();c.lineWidth=4;c.strokeStyle='#fceab7ab';c.stroke();c.clip();
 c.scale(2.86,2.86);
 const rect=(x,z,w,h,col)=>{c.fillStyle=col;c.fillRect(x-w/2,z-h/2,w,h)};
 const dot=(o,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(o.x,o.z,r,0,PI*2);c.fill()};
 for(const road of L.roads){
   c.beginPath();c.lineWidth=road.width;c.strokeStyle=road.paved?'#536160':'#38463f';for(let p of road.path)c.lineTo(p.x,p.z);c.stroke()
  }
  for(const o of L.buildings)rect(o.x,o.z,7.6,7.6,'#627671');
 for(let o of L.blocks)rect(o.x,o.z,o.a*2,o.b*2,'#67706a');
 for(let o of L.caches)if(o.items.length&&o.model.visible&&(!o.room||o.room.reveal))rect(o.x,o.z,2.05,2.05,colors[o.type]);
 for(const o of L.camps)rect(o.x,o.z,5,3,o.side>0?'#d87deb':'#f2924f');
  for(let o of L.friends)dot(o,1.93,'#50efff');
 for(let o of L.enemies)if(o.root.visible)dot(o,o.faction==='dead'?1.04:1.55,o.faction==='dead'?'#fa5249':'#f68aff');
 rect(0,-37,9,3,'#52f6ae');rect(L.van.x,L.van.z,3.6,4.31,'#ffb137');
 const p=heroPos();c.translate(p.x,p.z);c.rotate(-p.angle);c.beginPath();c.moveTo(0,3.84);c.lineTo(2.56,-2.18);c.lineTo(-2.56,-2.18);c.closePath();c.fillStyle='white';c.fill();c.restore()
}
const bar=(s,n,max,color)=>'<div class="bar">'+s+'<div class="track"><i style="width:'+clamp(n/max*100,0,100)+'%;background:'+color+'"></i></div>'+Math.ceil(n)+'</div>';
const silhouettes={
 pistol:'M23 7H74V16H52L49 22H40L36 33H23L29 16H23ZM41 16L40 20H47L48 16Z',
 rifle:'M1 12H18L23 9H45V7H51V10H74V12H94V16H74V18H52L55 28L46 30L42 19H34L30 31H23L26 20H15L3 25H1ZM34 7H45V4H34Z',
 gun:'M1 17L23 11H94V15H72V21H48V17H31L23 23H18L4 30H1ZM26 18L21 28H26L32 18Z',
 smg:'M12 13H26L32 7H66V11H82V15H69V20H55V33H47V20H36L31 31H23L27 18H16V25H12ZM39 4H50V7H39Z',
 bolt:'M1 16L21 11H59V13H96V16H64L56 19H41V25H32V19H27L18 24H14L1 30ZM27 4H53V8H27ZM35 8H40V12H35Z',
 bow:'M14 15L25 11H62L54 2H59L72 16L59 32H54L63 20H39L33 30H26L29 20H21L14 25ZM72 15H87V18H72Z'
};
function updateWeapon(){
 const card=$('weapon'),[label,max]=weapon(),mag=L.mag;
 $('aim').hidden=card.hidden=L.driving;
 if(L.driving)return;
 const phase=L.reload>0?'换弹中':L.ads>.46?'精瞄':R.weapon==='rifle'||R.weapon==='smg'?'连发':'单发';
 const key=[R.weapon,mag,R.stock.ammo,phase,R.gear].join();
 if(card.dataset.key!==key){
  card.dataset.key=key;card.classList.toggle('low',mag<=max*.25);
  card.innerHTML='<div class="gunTitle"><svg viewBox="0 0 96 36"><path fill="currentColor" fill-rule="evenodd" d="'+silhouettes[R.weapon]+'"/></svg><span>'+label+'<small>'+phase+'</small></span></div><div class="ammoCount"><b>'+String(mag).padStart(2,'0')+'</b><span> / '+R.stock.ammo+'</span></div><div class="magLine"><i></i></div>'
 }
 card.style.setProperty('--size',100/max+'%');
 card.querySelector('i').style.width=100*clamp(L.reload>0?1-L.reload/L.reloadTime:mag/max,0,1)+'%';
 $('aim').classList.toggle('held',!!L.holdAim)
}

function refresh(){
 const t=Math.ceil(L.limit-L.time),horde=t<=0;
 $('hud').innerHTML='<div class="line">'+R.name+' <small>0'+(R.day+1)+' / 07 · '+weather[R.weather]+'</small></div>'+bar('生命',R.hp,100,'#ff6749')+bar('车体',R.hull,maxHP(),'#75d8bc')+bar('燃油',R.stock.fuel,50,'#ffb345')+(L.driving?'':bar('体力',L.stamina,100,'#ace377'));
 updateWeapon();
 $('watch').innerHTML='<small>'+(horde?'尸潮已至':'尸潮倒计时')+'</small><b class="'+(t<=20?'warn':'')+'">'+(horde?'撤离':String(Math.floor(t/60)).padStart(2,0)+':'+String(t%60).padStart(2,0))+'</b>';
 const amount=L.stow[L.task]||0;
 const aim=L.currentRoom&&!L.search?sites[L.currentRoom.type][0]+' · 靠近柜子搜索':L.driving?(!ready()?'下车带回物资或救人':'向北开至绿色出口'):(L.search?'搜索中，请勿移动':L.reload>0?'正在换弹':L.bag.length?'回到车旁卸货':autoAim?'自动射击 · 靠近物资箱':'左键射击 · 靠近物资箱');
 $('objective').innerHTML=aim+'　<b class="'+(amount>=L.need?'good':'')+'">'+goods[L.task]+' '+amount+'/'+L.need+'</b>';
 $('resources').innerHTML='<span>'+icon('food')+R.stock.food+'</span><button data-in="med">'+icon('med')+' '+R.stock.med+'</button><button data-in="bag">'+icon('bag')+' '+L.bag.length+'/'+cap()+'</button>';
 $('controls').innerHTML=L.driving?'<kbd>WASD</kbd>驾驶 <kbd>Shift</kbd>加速 <kbd>F</kbd>下车 <kbd>B</kbd>背包':'<kbd>右键</kbd>精瞄 <kbd>E</kbd>互动 <kbd>F</kbd>上车 <kbd>R</kbd>换弹 <kbd>Q</kbd>治疗 <kbd>空格</kbd>翻滚';
 const [key,label,hint]=action();
 $('action').innerHTML=(hint?'<kbd>'+hint+'</kbd> ':'')+label;
 $('action').disabled=key==='wait'||(key==='roll'&&(L.rollCd>0||L.stamina<26));
 $('stage').style.cursor=L.driving||autoAim?'default':'none';
 radar()
}
$('resources').onpointerdown=e=>{
 const button=e.target.closest('button');if(!button||state!=='play')return;
 if(button.dataset.in==='med')heal();else bag()
};
$('action').onclick=()=>interact();
addEventListener('keydown',e=>{
 if(e.repeat)return;
 const k=e.code;
 if(state==='box'&&['KeyE','KeyF','Tab','KeyB'].includes(k)){e.preventDefault();return resume()}
 if(k==='Escape'){
  if(state==='play')pause();else if(['pause','box','bag','exit'].includes(state))resume();else if(state==='garage')backToCamp();
  return
 }
 if(state!=='play')return;
 if(k.startsWith('Arrow')||k==='Space')e.preventDefault();
 keys[k]=true;
 if(k==='KeyF'){if(action()[0]==='box'&&dist(L.man,L.van)>3.78)interact();else toggleVan()}
 if(k==='KeyE')interact();
 if(k==='KeyB'||k==='Tab'){e.preventDefault();bag()}
 if(k==='KeyQ')heal();
 if(k==='KeyR')reload();
 if(k==='Space')dodge()
});
addEventListener('keyup',e=>{keys[e.code]=false});
function dragStick(e){
 let x=e.clientX-stick.sx,z=e.clientY-stick.sz,k=Math.max(44,Math.hypot(x,z));
 stick.x=x/k;stick.z=z/k;$('joy').firstElementChild.style.transform='translate('+stick.x*39+'px,'+stick.z*39+'px)'
}
const focusButton=$('aim');
focusButton.onpointerdown=e=>{
 if(state!=='play'||L.driving)return;
 focusButton.setPointerCapture(e.pointerId);L.holdAim=true;autoAim=true
};
focusButton.onlostpointercapture=focusButton.onpointercancel=focusButton.onpointerup=()=>{if(L)L.holdAim=false};
$('stage').oncontextmenu=e=>e.preventDefault();
$('stage').onpointerdown=e=>{
 if(state!=='play')return;
 $('stage').setPointerCapture(e.pointerId);
 if(e.pointerType==='touch'&&stick.id===null){
  autoAim=true;stick.id=e.pointerId;stick.sx=e.clientX;stick.sz=e.clientY;
  Object.assign($('joy').style,{left:e.clientX+'px',top:e.clientY+'px',display:'block'});dragStick(e)
 }else if(e.pointerType!=='touch'){
  if(e.button===2)mouse.ads=true;else if(e.button===0)mouse.down=true;
  Object.assign(mouse,{x:e.clientX,y:e.clientY,valid:true});autoAim=false
 }
};
$('stage').onpointermove=e=>{
 if(state!=='play')return;
 if(e.pointerId===stick.id)dragStick(e);
 else if(e.pointerType!=='touch'){mouse.x=e.clientX;mouse.y=e.clientY;mouse.valid=true}
};
$('stage').onpointercancel=$('stage').onpointerup=e=>{
 if(e.pointerId===stick.id){stick={x:0,z:0,id:null};$('joy').style.display='none'}
 if(e.pointerType!=='touch')mouse.down=mouse.ads=false
};
// Pointer events merge simultaneous mouse buttons. Read buttons on every transition.
function mouseButtons(e){
 if(state!=='play')return;
 mouse.down=!!(e.buttons&1);mouse.ads=!!(e.buttons&2)
}
$('stage').addEventListener('mousedown',mouseButtons);
addEventListener('mouseup',mouseButtons);
addEventListener('blur',()=>{wipe();if(state==='box')resume();if(state==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state==='box')resume();if(state==='play')pause()}});
function backToCamp(){
 $('home').hidden=true;$('home').classList.remove('garage');$('new').innerHTML='开始旅途 '+icon('arrow');$('guide').hidden=false;camp()
}
function frame(now){
 requestAnimationFrame(frame);
 const dt=clamp((now-lastFrame)/1000,0,.09);lastFrame=now;clock+=dt;
 if(state==='home'||state==='garage'){
  coverCamera(clock);cover.body.position.y=Math.sin(clock*2)*.007;renderer.render(scene,cam)
 }else if(state==='play'||state==='box'){
  const n=Math.ceil(dt/.026);for(let j=0;j<n&&(state==='play'||state==='box');j++)update(dt/n);
  if(state!=='play'&&state!=='box')return;
  syncCamera(1-Math.exp(-dt*9));renderer.render(scene,cam);
  $('blood').style.opacity=L.hit;
  if(now-L.visiting>115){refresh();L.visiting=now}
  drawMarkers();drawSight()
 }
}
soundIcon();home();$('loading').hidden=true;requestAnimationFrame(frame);
