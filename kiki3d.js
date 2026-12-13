/* Kiki Matematik 3D: pustaka bersama (three.js r128) */
(function(){
const K3={};window.K3=K3;
const R=K3.R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const rnd=K3.rnd=(a,b)=>a+Math.random()*(b-a);
const pick=K3.pick=a=>a[R(0,a.length-1)];
K3.shuffle=a=>a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
K3.reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
K3.esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
K3.load=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}};
K3.save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
K3.stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);

/* ---------- soalan ---------- */
K3.gen=function(op,l,k=4){
 if(op==='?')op=['+','−','×','÷'][R(0,3)];
 let a,b,ans,hint;
 if(op==='+'){if(l<3){a=R(11,79);b=R(2,Math.min(19,100-a))}else if(l<7){a=R(20,80);b=R(10,100-a)}else{a=R(100,800);b=R(10,Math.min(199,1000-a))}ans=a+b;hint=`${a} + ${b} = ${ans}`}
 else if(op==='−'){if(l<3){a=R(20,99);b=R(1,9)}else if(l<7){a=R(30,99);b=R(10,a-5)}else{a=R(200,999);b=R(10,Math.min(299,a-10))}ans=a-b;hint=`Semak: ${ans} + ${b} = ${a}`}
 else if(op==='×'){const t=l<4?[2,5,10][R(0,2)]:[2,3,4,5,10][R(0,4)];a=R(2,10);b=t;ans=a*b;hint=a<=5?`${a} × ${b} = ${Array(a).fill(b).join(' + ')}`:`Sifir ${b}: ${a} × ${b} = ${ans}`}
 else{const t=l<4?[2,5,10][R(0,2)]:[2,3,4,5,10][R(0,4)];ans=R(1,10);b=t;a=t*ans;hint=`Sebab ${b} × ${ans} = ${a}`}
 const s=new Set([ans]);const d=op==='×'?[b,-b,1,-1,2]:op==='÷'?[1,-1,2,-2,3]:ans<100?[1,-1,10,-10,2,-2]:[1,-1,10,-10,100,-100];
 let g=0;while(s.size<k&&g++<80){const v=ans+pick(d);if(v>=0)s.add(v)}let j=1;while(s.size<k)s.add(ans+j++*3);
 return{a,b,op,ans,hint,opts:K3.shuffle([...s])};
};
K3.TIPS={'+':'Tambah puluh dulu, kemudian sa.','−':'Tolak puluh dulu, kemudian sa. Atau kira naik dari nombor kecil.','×':'Kira lompat ikut sifir.','÷':'Fikir: nombor apa darab pembahagi jadi jumlah itu?'};

/* ---------- bunyi ---------- */
let AC=null;K3.sound=true;
const tone=K3.tone=(f,d,t=0,type='sine',v=.06)=>{if(!K3.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+t;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.008);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+d+.03)}catch(e){}};
K3.sfx={ok:()=>[880,1175].forEach((f,i)=>tone(f,.2,i*.06,'sine',.05)),chime:()=>[1047,1319,1568,2093].forEach((f,i)=>tone(f,.35,i*.07,'sine',.05)),
 bad:()=>{tone(330,.25,0,'triangle',.07);tone(247,.35,.15,'triangle',.07)},hit:()=>{tone(90,.2,0,'sine',.25);tone(R(400,600),.06,0,'triangle',.06)},
 whoosh:()=>{for(let i=0;i<6;i++)tone(500+i*90,.08,i*.025,'triangle',.025)},pop:()=>{tone(660,.06,0,'sine',.06);tone(990,.1,.05,'sine',.05)},
 win:()=>[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,.5,i*.12,'sine',.06)),lose:()=>[440,392,330,262].forEach((f,i)=>tone(f,.4,i*.18,'triangle',.06)),
 tap:()=>tone(880,.08,0,'sine',.04),gong:()=>{tone(98,1.6,0,'sine',.2);tone(147,1.2,0,'sine',.08)},
 drum:(k=0)=>{[0,.18,.36,.45,.63].forEach((t,i)=>tone(i%2?170:95,.15,t+k,'sine',.2))},
 siren:()=>{for(let i=0;i<4;i++){tone(960,.14,i*.3,'triangle',.05);tone(720,.14,i*.3+.15,'triangle',.05)}},
 ding:()=>{tone(988,.3,0,'sine',.08);tone(784,.4,.25,'sine',.08)},ching:()=>{[1568,2093,2637].forEach((f,i)=>tone(f,.15,i*.07,'sine',.05))}};
K3.soundBtn=btn=>btn.addEventListener('click',()=>{K3.sound=!K3.sound;btn.textContent='Bunyi: '+(K3.sound?'ON':'OFF');K3.sfx.tap()});

/* ---------- 3D asas ---------- */
const T=window.THREE;K3.T=T;
K3.init=function(stage,opts={}){
 if(!T){stage.innerHTML='<div class="err">Grafik 3D tidak dapat dimuatkan. Semak sambungan internet, kemudian muat semula.</div>';return null}
 let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){stage.innerHTML='<div class="err">Peranti ini tidak menyokong grafik 3D, tetapi soalan masih boleh dijawab di bawah.</div>';return null}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 stage.appendChild(renderer.domElement);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(opts.fov||45,16/10,.1,opts.far||160);
 const hemi=new T.HemisphereLight(0xfff2e0,0x5a6b4a,.95);scene.add(hemi);
 const sun=new T.DirectionalLight(0xfff4e0,1.05);sun.position.set(5,12,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 const sz=opts.shadow||9;Object.assign(sun.shadow.camera,{left:-sz,right:sz,top:sz,bottom:-sz,near:1,far:60});sun.shadow.bias=-.0005;scene.add(sun);scene.add(sun.target);
 const rs=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
 new ResizeObserver(rs).observe(stage);rs();
 return K3.G={renderer,scene,cam,hemi,sun};
};
K3.setLight=function(night,fogColor,near=18,far=70){const G=K3.G;if(!G)return;G.scene.fog=new T.Fog(fogColor,near,far);
 G.hemi.intensity=night?.55:.95;G.hemi.color.set(night?0x9f8fd0:0xfff2e0);G.hemi.groundColor.set(night?0x1a1440:0x5a6b4a);G.sun.intensity=night?.45:1.05;G.sun.color.set(night?0xbfc8ff:0xfff4e0)};
K3.sky=(el,c)=>{el.style.background=`linear-gradient(${c[0]},${c[1]} 45%,${c[2]} 72%)`};
const std=K3.std=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:0},o));
const SP=K3.SP=(r,w=28,h=20)=>new T.SphereGeometry(r,w,h);
const M=K3.M=(geo,mat,x,y,z,par,sx=1,sy=1,sz=1)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;if(par)par.add(m);return m};
K3.KEEP=new Set();
K3.dispose=function(o){if(!o)return;if(o.parent)o.parent.remove(o);o.traverse(n=>{if(n.geometry)n.geometry.dispose();if(n.material){const ms=Array.isArray(n.material)?n.material:[n.material];ms.forEach(m=>{if(m.map&&!K3.KEEP.has(m.map))m.map.dispose();m.dispose()})}})};
K3.mats=g=>{const ms=[];g.traverse(n=>{if(n.material&&n.material.emissive&&!ms.includes(n.material))ms.push(n.material)});return ms};
K3.glow=(ms,hex)=>ms.forEach(m=>m.emissive.setHex(hex));

/* ---------- tekstur ---------- */
K3.badge=function(text,o={}){
 const c=document.createElement('canvas'),W=o.w||256,H=o.h||(o.round?256:160);c.width=W;c.height=H;const x=c.getContext('2d'),s=String(text);
 const rr=(X,Y,w,h,r)=>{x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()};
 if(o.round){const g=x.createRadialGradient(W/2,H/2,20,W/2,H/2,W/2-10);g.addColorStop(0,'#fffaf0');g.addColorStop(1,o.bg||'#ffe29a');x.fillStyle=g;x.beginPath();x.arc(W/2,H/2,W/2-14,0,7);x.fill();x.lineWidth=10;x.strokeStyle=o.ring||'#b3741c';x.stroke()}
 else{rr(6,6,W-12,H-12,28);x.fillStyle=o.ring||'#3a2470';x.fill();rr(16,16,W-32,H-32,20);x.fillStyle=o.bg||'#fff8ec';x.fill();if(o.top){x.fillStyle=o.top;rr(16,16,W-32,30,14);x.fill()}}
 if(o.small){x.fillStyle=o.fg||'#3a2470';x.font=`800 26px "Baloo 2",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(o.small,W/2,o.round?H*.3:36)}
 x.fillStyle=o.fg||'#3a2470';const fs=o.fs||(s.length>=4?64:s.length===3?84:104);x.font=`800 ${fs}px "Baloo 2",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(s,W/2,o.small?H*.62:H/2+6);
 return new T.CanvasTexture(c);
};
K3.sign=function(text,o={},w=1.2){const t=K3.badge(text,o);const sp=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:o.depth!==false,depthWrite:false}));const ar=(o.round?1:(o.h||160)/(o.w||256));sp.scale.set(w,w*ar,1);sp.renderOrder=5;return sp};
K3.setSign=(sp,text,o={})=>{sp.material.map.dispose();sp.material.map=K3.badge(text,o);sp.material.needsUpdate=true};
K3.songket=function(){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='#8f1d33';x.fillRect(0,0,256,64);x.fillStyle='#f2b33d';x.fillRect(0,4,256,5);x.fillRect(0,55,256,5);
 for(let i=0;i<16;i++){const cx=8+i*16;x.beginPath();x.moveTo(cx,20);x.lineTo(cx+7,32);x.lineTo(cx,44);x.lineTo(cx-7,32);x.closePath();x.fill()}const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;K3.KEEP.add(t);return t};

/* ---------- Kiki ---------- */
K3.kiki=function(o={}){
 const g=new T.Group(),body=new T.Group();g.add(body);
 const fur=std(o.fur||0xf4a259,{roughness:.8}),cream=std(0xfff1dc,{roughness:.8}),pink=std(0xff9fb2,{roughness:.6}),dark=std(0x1e1633,{roughness:.3}),white=new T.MeshBasicMaterial({color:0xffffff});
 const shirt=std(o.shirt||0x7048e8,{roughness:.75}),pants=std(o.pants||0x2f4f8a,{roughness:.8});
 M(SP(.3),shirt,0,.55,0,body,1,1.08,.9);M(SP(.15),o.vest?std(o.vest):cream,0,.55,.2,body,1,1.1,.5);
 for(const sd of[-1,1]){M(new T.CylinderGeometry(.09,.1,.3,16),pants,sd*.13,.17,0,body);M(SP(.1),std(o.shoe||0x5c3a21),sd*.13,.03,.05,body,1,.6,1.4);
  const arm=new T.Group();arm.position.set(sd*.33,.74,0);body.add(arm);M(new T.CylinderGeometry(.07,.075,.32,14),shirt,0,-.14,0,arm);M(SP(.085),fur,0,-.32,0,arm);arm.rotation.z=sd*.35;body.userData[sd<0?'armL':'armR']=arm}
 const head=new T.Group();head.position.set(0,1.04,0);body.add(head);
 M(SP(.3),fur,0,0,0,head,1.08,.95,1);M(SP(.12),cream,0,-.08,.24,head,1.35,.85,.8);M(SP(.032),pink,0,-.03,.33,head);
 for(const sd of[-1,1]){M(SP(.055),dark,sd*.11,.04,.25,head,1,1.15,.7);M(SP(.018),white,sd*.11+.018,.07,.29,head);M(SP(.045),pink,sd*.19,-.08,.2,head,1,.7,.5);
  const ear=M(new T.ConeGeometry(.1,.2,24),fur,sd*.18,.24,0,head);ear.rotation.z=-sd*.4;
  const ein=M(new T.ConeGeometry(.055,.12,20),pink,sd*.175,.23,.04,head);ein.rotation.z=-sd*.4;
  if(o.glasses){const r=M(new T.TorusGeometry(.07,.012,8,24),dark,sd*.11,.04,.3,head)}}
 if(o.glasses)M(new T.CylinderGeometry(.008,.008,.08,6),dark,0,.05,.31,head).rotation.z=Math.PI/2;
 const hat=o.hat;
 if(hat==='songkok'){M(new T.CylinderGeometry(.17,.17,.13,32),std(0x1e1633,{roughness:.5}),0,.28,-.01,head).rotation.x=-.1;M(new T.CylinderGeometry(.171,.172,.03,32),std(0xffc94a,{metalness:.5,roughness:.3}),0,.23,-.01,head)}
 else if(hat==='beanie'){M(new T.SphereGeometry(.31,32,16,0,Math.PI*2,0,Math.PI/2),std(o.hatColor||0xd6334a,{roughness:.9}),0,.12,0,head,1.05,.8,1.05);M(new T.TorusGeometry(.3,.05,12,32),std(0xfff1dc,{roughness:1}),0,.13,0,head,1.05,1.05,1).rotation.x=Math.PI/2;M(SP(.07),std(0xfff1dc),0,.4,0,head)}
 else if(hat==='cap'||hat==='police'){const hc=hat==='police'?0x1c3f94:(o.hatColor||0xd6334a);M(new T.SphereGeometry(.3,32,16,0,Math.PI*2,0,Math.PI/2),std(hc,{roughness:.7}),0,.12,0,head,1.06,.75,1.06);
  const brim=M(new T.CylinderGeometry(.2,.22,.025,24,1,false,-Math.PI/2,Math.PI),std(hat==='police'?0x111111:hc),0,.13,.22,head);brim.scale.set(1,1,.9);
  if(hat==='police'){M(new T.CylinderGeometry(.33,.3,.08,32),std(0x1c3f94),0,.3,0,head);M(new T.CylinderGeometry(.06,.06,.02,16),std(0xffc94a,{metalness:.7,roughness:.3}),0,.24,.29,head).rotation.x=Math.PI/2}}
 else if(hat==='hardhat'){M(new T.SphereGeometry(.31,32,16,0,Math.PI*2,0,Math.PI/2),std(0xffc94a,{roughness:.4}),0,.12,0,head,1.06,.85,1.06);M(new T.CylinderGeometry(.36,.36,.03,32),std(0xffc94a,{roughness:.4}),0,.13,.02,head)}
 else if(hat==='tanjak'){const tj=new T.Group();tj.position.set(0,.2,-.02);head.add(tj);M(new T.CylinderGeometry(.27,.3,.12,32),new T.MeshStandardMaterial({map:K3.SONGKET||(K3.SONGKET=K3.songket()),roughness:.6}),0,0,0,tj);
  const pk=M(new T.ConeGeometry(.16,.36,4),std(0x8f1d33),.06,.2,0,tj);pk.rotation.set(0,Math.PI/4,-.35)}
 else if(hat==='pilot'){M(new T.SphereGeometry(.3,32,16,0,Math.PI*2,0,Math.PI/2),std(0x1e1633),0,.13,0,head,1.06,.7,1.06);M(new T.CylinderGeometry(.2,.22,.025,24,1,false,-Math.PI/2,Math.PI),std(0x111111),0,.14,.22,head);M(new T.BoxGeometry(.12,.06,.02),std(0xffc94a,{metalness:.7}),0,.24,.3,head)}
 else if(hat==='detective'){M(new T.CylinderGeometry(.2,.22,.18,32),std(0x7a5230,{roughness:.8}),0,.28,0,head);M(new T.CylinderGeometry(.4,.4,.025,32),std(0x7a5230,{roughness:.8}),0,.19,0,head);M(new T.CylinderGeometry(.221,.221,.04,32),std(0x2a1a10),0,.22,0,head)}
 else if(hat==='hood'){M(new T.SphereGeometry(.34,32,16,0,Math.PI*2,0,Math.PI*.62),std(0xffd43b,{roughness:.5}),0,.02,-.02,head,1.05,1,1.05)}
 if(o.scarf)M(new T.TorusGeometry(.2,.045,12,32),std(o.scarf,{roughness:.6}),0,.84,0,body).rotation.x=Math.PI/2;
 const tail=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0,.35,-.25),new T.Vector3(-.2,.45,-.45),new T.Vector3(-.25,.75,-.4)]),20,.05,10),fur);tail.castShadow=true;body.add(tail);
 const out={g,body,head,armL:body.userData.armL,armR:body.userData.armR};out.mats=K3.mats(g);return out;
};
/* ---------- raksasa ---------- */
K3.MON={slime:[0x5fd068,0x74c0fc,0xff8787,0xffd43b,0xb197fc],bat:[0x9b6bd6,0xffa94d,0x4dabf7],golem:[0xa8a29e,0x63e6be,0xd9534f]};
K3.monster=function(kind,col,o={}){
 const g=new T.Group(),body=new T.Group();g.add(body);const dk=new T.Color(col).multiplyScalar(.7).getHex();
 const skin=kind==='golem'?std(col,{roughness:.95,flatShading:true}):std(col,{roughness:o.ice?.15:.35});
 const white=std(0xffffff,{roughness:.3}),dark=std(0x1e1633,{roughness:.3});let top=1.1,ey=.7,ez=.5;
 if(kind==='slime'){M(SP(.62),skin,0,.55,0,body,1,.88,1);M(SP(.2),std(0xffffff,{transparent:true,opacity:.35,roughness:.1}),-.22,.85,.38,body,1,.7,.5);top=1.08}
 else if(kind==='bat'){M(SP(.42),skin,0,.95,0,body,1,1.05,.95);for(const sd of[-1,1]){const e=M(new T.ConeGeometry(.12,.3,20),skin,sd*.22,1.42,0,body);e.rotation.z=-sd*.3;
   const sh=new T.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(.5,.45,1,.35);sh.quadraticCurveTo(.85,.1,.95,-.05);sh.quadraticCurveTo(.7,-.05,.65,-.2);sh.quadraticCurveTo(.45,-.1,.35,-.25);sh.quadraticCurveTo(.2,-.05,0,0);
   const w=new T.Mesh(new T.ShapeGeometry(sh),std(dk,{side:T.DoubleSide,roughness:.6}));w.position.set(sd*.3,1,-.05);w.scale.set(sd,1,1);w.castShadow=true;body.add(w);body.userData[sd<0?'wL':'wR']=w;
   M(new T.ConeGeometry(.03,.08,8),white,sd*.08,.72,.38,body).rotation.x=Math.PI}top=1.55;ey=1.02;ez=.36}
 else{M(SP(.55),skin,0,.75,0,body,1.05,1,.9);M(SP(.36),skin,0,1.42,.05,body,1.1,.9,1);for(const sd of[-1,1]){M(SP(.24),skin,sd*.68,.85,.05,body,.8,1.3,.8);M(SP(.2),skin,sd*.3,.2,0,body,1,.7,1.1)}
  for(let i=0;i<5;i++)M(SP(.06,8,6),std(0x51cf66,{roughness:.9}),rnd(-.4,.4),rnd(.6,1.2),.48,body);top=1.8;ey=1.45;ez=.36}
 for(const sd of[-1,1]){M(SP(.1),white,sd*.15,ey,ez,body,1,1.2,.6);M(SP(.05),kind==='golem'?std(0xffd23f,{emissive:0x6a4a00}):dark,sd*.15,ey,ez+.06,body);
  if(o.angry!==false)M(new T.BoxGeometry(.16,.035,.04),dark,sd*.15,ey+.15,ez+.02,body).rotation.z=sd*.35}
 if(o.mask){M(new T.BoxGeometry(kind==='golem'?.62:.66,.12,.06),dark,0,ey,ez+.03,body)}
 if(o.crown){const cr=new T.Group();cr.position.y=top+.05;body.add(cr);const gm=std(0xffc94a,{metalness:.7,roughness:.25});M(new T.CylinderGeometry(.3,.32,.14,24),gm,0,0,0,cr);
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2;M(new T.ConeGeometry(.06,.18,10),gm,Math.cos(a)*.27,.15,Math.sin(a)*.27,cr)}M(SP(.06),std(0xff4d6d,{roughness:.2}),0,.02,.31,cr)}
 else if(o.band){const yb=kind==='slime'?.9:kind==='bat'?1.2:1.55;M(new T.TorusGeometry(kind==='golem'?.36:kind==='bat'?.4:.5,.05,10,32),std(o.band),0,yb,0,body).rotation.x=Math.PI/2}
 if(o.scale)g.scale.setScalar(o.scale);
 const out={g,body,kind,top};out.mats=K3.mats(g);return out;
};
K3.animMon=function(m,t,fast){if(m.kind==='slime'){const q=Math.sin(t*5+(m.ph||0))*.05;m.body.scale.set(1+q,1-q,1+q)}if(m.body.userData.wL){const w=Math.sin(t*(fast?18:7)+(m.ph||0))*.5;m.body.userData.wL.rotation.y=w;m.body.userData.wR.rotation.y=-w}};
K3.person=function(fur,shirt){const k=K3.kiki({fur,shirt});return k};

/* ---------- alam ---------- */
K3.tree=function(x,z,s,leaf,bark=0x8a5a2f,o={}){const g=new T.Group();g.position.set(x,o.y||0,z);
 if(o.pine){M(new T.CylinderGeometry(.18*s,.26*s,1.2*s,12),std(bark),0,.6*s,0,g);[[1.5,1.3],[1.15,2.1],[.75,2.8]].forEach(([r,y],k)=>{M(new T.ConeGeometry(r*s,1.3*s,18),std(leaf[k%leaf.length]),0,y*s,0,g);if(o.snow)M(new T.ConeGeometry(r*s*.62,.5*s,18),std(0xffffff),0,y*s+.42*s,0,g)})}
 else{M(new T.CylinderGeometry(.2*s,.32*s,2*s,12),std(bark),0,s,0,g);for(let k=0;k<5;k++)M(SP(rnd(.7,1)*s,20,16),std(leaf[k%leaf.length],{roughness:.85}),rnd(-.6,.6)*s,(2.1+rnd(0,.9))*s,rnd(-.6,.6)*s,g)}
 return g};
K3.palm=function(x,z,s=1){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(s);for(let i=0;i<6;i++)M(new T.CylinderGeometry(.13,.16,.55,12),std(0xa47148),i*.06,i*.5+.27,0,g).rotation.z=-.08;
 for(let k=0;k<7;k++){const l=M(SP(1,16,8),std(0x2f9e44),.36+Math.cos(k)*.7,3.1,Math.sin(k)*.7,g,1.1,.08,.3);l.rotation.y=-k;l.rotation.z=-.35}return g};
K3.cloud=function(scale=1,col=0xffffff){const g=new T.Group(),m=std(col,{roughness:1});for(let i=0;i<6;i++){const s=new T.Mesh(SP(rnd(.6,1.1)*scale,20,14),m);s.position.set(rnd(-1.4,1.4)*scale,rnd(-.2,.4)*scale,rnd(-.6,.6)*scale);s.scale.y=.75;g.add(s)}return g};
K3.house=function(x,z,s,wall,roof,o={}){const h=new T.Group();h.position.set(x,0,z);h.scale.setScalar(s);
 if(o.stilts!==false)for(const a of[-1,1])for(const b of[-1,1])M(new T.CylinderGeometry(.08,.1,1,10),std(0x5c3a21),a*.85,.5,b*.6,h);
 const by=o.stilts===false?.5:1.5;M(new T.BoxGeometry(2,1,1.5),std(wall),0,by,0,h);const rf=M(new T.ConeGeometry(1.75,1.2,4),std(roof,{roughness:.85}),0,by+1.1,0,h,1.15,1,.95);rf.rotation.y=Math.PI/4;
 M(new T.BoxGeometry(.4,.65,.05),std(0x3d2414),0,by-.15,.76,h);const wm=std(0x8fd0ff,{emissive:o.lit?0x6b4a00:0});M(new T.BoxGeometry(.32,.32,.05),wm,.6,by+.1,.76,h);M(new T.BoxGeometry(.32,.32,.05),wm,-.6,by+.1,.76,h);
 h.userData.win=wm;h.userData.top=by+1.7;return h};
K3.ground=function(col,w=70,d=50,flat=7,amp=.7,strip=0){const gg=new T.PlaneGeometry(w,d,Math.round(w*.8),Math.round(d*.8));gg.rotateX(-Math.PI/2);const p=gg.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),dd=strip?Math.abs(x)-strip+flat:Math.hypot(x,z*1.2);p.setY(i,dd<flat?0:Math.sin(x*.3)*Math.cos(z*.35)*amp*Math.min(1,(dd-flat)/6))}gg.computeVertexNormals();
 const m=new T.Mesh(gg,std(col,{roughness:.95}));m.receiveShadow=true;return m};
K3.particles=function(kind,n,box){const pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=rnd(box[0],box[1]);pos[i*3+1]=rnd(box[2],box[3]);pos[i*3+2]=rnd(box[4],box[5])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));
 const col={snow:0xffffff,fly:0xd8ff9a,star:0xfff8e0,rain:0xcfe8ff,leaf:0xf08c00,petal:0xff9fc6,dust:0xd0bfff}[kind]||0xffffff;
 const p=new T.Points(g,new T.PointsMaterial({color:col,size:{snow:.09,fly:.14,star:.3,rain:.06,leaf:.16,petal:.14,dust:.05}[kind]||.1,transparent:true,opacity:.95,depthWrite:false,blending:kind==='fly'||kind==='star'?T.AdditiveBlending:T.NormalBlending,fog:kind!=='star'}));
 p.userData={kind,box};return p};
K3.stepParticles=function(p,dt,t,flow=0){if(!p)return;const a=p.geometry.attributes.position,k=p.userData.kind,b=p.userData.box;
 for(let i=0;i<a.count;i++){let y=a.getY(i),z=a.getZ(i);
  if(k==='fly'){a.setX(i,a.getX(i)+Math.sin(t*2+i)*.005);y+=Math.cos(t*1.7+i)*.005}
  else if(k==='star'||k==='dust'){y+=k==='dust'?.003:0}
  else{y-=k==='rain'?.25:k==='snow'?.02:.012;if(k==='leaf'||k==='petal')a.setX(i,a.getX(i)+Math.sin(t+i)*.008)}
  if(y<b[2])y=b[3];if(y>b[3])y=b[2];z+=flow*dt;if(z>b[5])z=b[4];a.setY(i,y);a.setZ(i,z)}
 a.needsUpdate=true;if(k==='fly')p.material.opacity=.6+Math.sin(t*4)*.4};
K3.moon=(x,y,z,r=2)=>{const m=new T.Mesh(SP(r,32,24),new T.MeshBasicMaterial({color:0xfff6d6,fog:false}));m.position.set(x,y,z);return m};

/* ---------- kesan ---------- */
let sparks=[];
K3.sparkle=function(pos,cols,n=20,spd=.1){const G=K3.G;if(!G)return;for(let i=0;i<(K3.reduce?6:n);i++){const m=new T.Mesh(SP(rnd(.03,.08),8,6),new T.MeshBasicMaterial({color:pick(cols),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 m.position.copy(pos);m.userData={v:new T.Vector3(rnd(-1,1),rnd(-.2,1.2),rnd(-1,1)).multiplyScalar(spd),l:rnd(.5,1),t:0};G.scene.add(m);sparks.push(m)}};
K3.chips=function(pos,cols,n=16){const G=K3.G;if(!G)return;for(let i=0;i<(K3.reduce?5:n);i++){const m=new T.Mesh(i%2?new T.BoxGeometry(rnd(.05,.12),rnd(.03,.06),rnd(.05,.1)):SP(rnd(.04,.07),8,6),std(pick(cols)));
 m.position.copy(pos);m.castShadow=true;m.userData={v:new T.Vector3(rnd(-1,1),rnd(.4,1.4),rnd(-.3,1)).multiplyScalar(.09),l:rnd(.9,1.4),t:0,solid:1};G.scene.add(m);sparks.push(m)}};
K3.stepFx=function(dt){const G=K3.G;sparks=sparks.filter(m=>{const u=m.userData;u.t+=dt;m.position.add(u.v);u.v.y-=u.solid?.004:.003;
 if(u.solid){if(m.position.y<.03){m.position.y=.03;u.v.multiplyScalar(.5);u.v.y=0}m.rotation.x+=.15;if(u.t>u.l)m.scale.multiplyScalar(.9)}else m.material.opacity=Math.max(0,1-u.t/u.l);
 if(u.t<u.l||(u.solid&&m.scale.x>.05))return true;G.scene.remove(m);m.geometry.dispose();m.material.dispose();return false})};
const fts=[];let ftBox=null;
K3.say=function(s,at,c){if(!K3.G)return;ftBox=ftBox||document.getElementById('fts');const el=document.createElement('div');el.className='ft';el.textContent=s;el.style.color=c||'#ffe29a';ftBox.appendChild(el);fts.push({el,p:at.clone(),l:70})};
K3.stepSay=function(){const cam=K3.G.cam;for(let i=fts.length-1;i>=0;i--){const f=fts[i];f.p.y+=.014;const q=f.p.clone().project(cam);f.el.style.left=((q.x+1)/2*100)+'%';f.el.style.top=((1-q.y)/2*100)+'%';f.el.style.opacity=Math.min(1,f.l/20);if(--f.l<=0){f.el.remove();fts.splice(i,1)}}};
K3.V=(x,y,z)=>new T.Vector3(x,y,z);
let bT=0;K3.banner=(txt,sec=1.2)=>{const b=document.getElementById('banner');if(!b)return;b.textContent=txt;b.hidden=false;bT=sec};
K3.stepBanner=dt=>{if(bT>0){bT-=dt;if(bT<=0){const b=document.getElementById('banner');if(b)b.hidden=true}}};
K3.frame=function(dt){K3.stepFx(dt);K3.stepSay();K3.stepBanner(dt)};
K3.render=()=>{if(K3.G)K3.G.renderer.render(K3.G.scene,K3.G.cam)};
K3.pickRay=function(e,objs){const G=K3.G;if(!G)return null;const r=G.renderer.domElement.getBoundingClientRect(),v=new T.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);const ray=new T.Raycaster();ray.setFromCamera(v,G.cam);const h=ray.intersectObjects(objs,true);return h.length?h[0].object:null};

/* ---------- kad peta ---------- */
K3.card=function(c,sky,draw){const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,144);g.addColorStop(0,sky[0]);g.addColorStop(1,sky[2]);x.fillStyle=g;x.fillRect(0,0,144,144);if(draw)draw(x)};
K3.cardKiki=function(x,cx=72,cy=84,s=1,hat){x.save();x.translate(cx,cy);x.scale(s,s);x.fillStyle='#f4a259';x.beginPath();x.arc(0,0,26,0,7);x.fill();
 x.beginPath();x.moveTo(-22,-12);x.lineTo(-16,-36);x.lineTo(-4,-22);x.fill();x.beginPath();x.moveTo(22,-12);x.lineTo(16,-36);x.lineTo(4,-22);x.fill();
 x.fillStyle='#fff1dc';x.beginPath();x.ellipse(0,8,12,8,0,0,7);x.fill();x.fillStyle='#1e1633';x.beginPath();x.arc(-9,-2,4,0,7);x.arc(9,-2,4,0,7);x.fill();x.fillStyle='#ff9fb2';x.beginPath();x.arc(0,5,2.6,0,7);x.fill();
 if(hat){x.fillStyle=hat;x.beginPath();x.ellipse(0,-22,24,10,0,Math.PI,0);x.fill()}x.restore()};
K3.cardMon=function(x,col,cx=72,cy=88,r=34){x.fillStyle=col;x.beginPath();x.ellipse(cx,cy,r,r*.85,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(cx-12,cy-6,7,0,7);x.arc(cx+12,cy-6,7,0,7);x.fill();x.fillStyle='#1e1633';x.beginPath();x.arc(cx-11,cy-5,3.5,0,7);x.arc(cx+13,cy-5,3.5,0,7);x.fill()};
K3.renderWorlds=function(el,worlds,best,draw){el.innerHTML=worlds.map((w,i)=>{const n=best[i]||0;return `<button class="world" data-w="${i}" style="--c1:${w.c1};--c2:${w.c2}"><canvas width="144" height="144" data-m="${i}"></canvas><div><b>${K3.esc(w.name)}</b><span>${K3.esc(w.topic)}</span><div class="stars">${K3.stars(n)}</div></div></button>`}).join('');
 el.querySelectorAll('canvas[data-m]').forEach((c,i)=>K3.card(c,worlds[i].sky,x=>draw(x,worlds[i],i)))};
})();
