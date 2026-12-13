/* Kiki Matematik 3D: enjin sambungan (8 mod baharu). Perlu kiki3d.js dahulu. */
(function(){
const K3=window.K3;if(!K3)return;
const $=s=>document.querySelector(s);

/* ---------- gaya tambahan ---------- */
const css=`.pbar{height:12px;border-radius:99px;background:#e9dfc9;overflow:hidden;margin:8px 0 6px}.pbar b{display:block;height:100%;width:0;background:repeating-linear-gradient(45deg,#ffc94a 0 8px,#fab005 8px 16px);transition:width .5s}
.qrow{display:flex;gap:10px;align-items:flex-start}.qrow p{flex:1;margin:6px 0 8px;font-size:clamp(17px,4.4vw,20px);line-height:1.35;font-weight:700}
.spk{--c:#d0bfff;min-height:44px!important;padding:8px 12px!important;font-size:20px!important;flex:none}
.eq{font:800 clamp(22px,6.4vw,34px)/1.15 'Baloo 2';text-align:center;margin:2px 0 10px;color:#3a2470}.eq:empty{display:none}
#ctl{margin:2px 0 12px}#ctl:empty{display:none}
.tools{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.tools+.tools{margin-top:8px}
.tools .btn{min-height:58px;font-size:clamp(17px,4.6vw,22px);border-radius:16px;padding:8px 14px}
.tools .btn.go{--c:#a8f0b8}.tools .btn.clr{--c:#ffc9c9}.tools .btn.c2{--c:#9fd4ff}.tools .btn.c3{--c:#ffd29a}.tools .btn.c4{--c:#e5dbff}
.live{text-align:center;font:800 clamp(20px,5.6vw,28px)/1.2 'Baloo 2';color:#3a2470;margin:0 0 10px}
.live small{display:block;font:700 14px 'Nunito';color:#6b5a8a}
.fr{display:inline-flex;flex-direction:column;align-items:center;line-height:.95;vertical-align:middle}.fr i{font-style:normal}.fr i:first-child{border-bottom:3px solid currentColor;padding:0 6px 2px}
.card .msg.good{color:#2b8a3e}.card .msg.bad{color:#c92a2a}
.hudmid{justify-self:stretch;display:grid;gap:4px;max-width:280px;width:100%;margin:0 auto}
.hudmid .pill{display:flex;align-items:center;gap:8px;padding:4px 10px}.hudmid .meter{flex:1}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ---------- pembantu ---------- */
K3.opts=function(ans,deltas,k=4,min=0,max=1e9){const s=new Set([ans]);let g=0;while(s.size<k&&g++<120){const v=ans+K3.pick(deltas);if(v>=min&&v<=max)s.add(v)}let j=1;while(s.size<k){const v=ans+j*(j%2?1:-1)*Math.ceil(j/2);if(v>=min&&v<=max)s.add(v);j++}return K3.shuffle([...s])};
K3.rm=sen=>sen<100?`${sen} sen`:sen%100===0?`RM${sen/100}`:`RM${Math.floor(sen/100)}.${String(sen%100).padStart(2,'0')}`;
K3.frac=(n,d)=>`<span class="fr"><i>${n}</i><i>${d}</i></span>`;
const NUMW=['kosong','satu','dua','tiga','empat','lima','enam','tujuh','lapan','sembilan','sepuluh'];
K3.spoken=function(s){return String(s)
 .replace(/RM(\d+)\.(\d\d)/g,(m,a,b)=>`${a} ringgit ${+b} sen`).replace(/RM(\d+)/g,'$1 ringgit')
 .replace(/(\d+)\s*\/\s*(\d+)/g,(m,a,b)=>`${NUMW[+a]||a} per ${NUMW[+b]||b}`)
 .replace(/(\d+):(\d\d)/g,(m,h,mm)=>+mm?`${h} ${+mm} minit`:`${h}`)
 .replace(/×/g,' darab ').replace(/÷/g,' bahagi ').replace(/−/g,' tolak ').replace(/\+/g,' tambah ').replace(/=/g,' sama dengan ')
 .replace(/\bml\b/g,'mililiter').replace(/\bℓ\b/g,'liter').replace(/(\d)\s*kg\b/g,'$1 kilogram').replace(/(\d)\s*g\b/g,'$1 gram').replace(/\?/g,'.')};
let voice=null;
const pickVoice=()=>{try{const vs=speechSynthesis.getVoices();voice=vs.find(v=>/^ms/i.test(v.lang))||vs.find(v=>/^id/i.test(v.lang))||null}catch(e){}};
try{pickVoice();speechSynthesis.addEventListener('voiceschanged',pickVoice)}catch(e){}
K3.speak=function(t){try{const s=window.speechSynthesis;if(!s)return;s.cancel();const u=new SpeechSynthesisUtterance(K3.spoken(t));if(voice){u.voice=voice;u.lang=voice.lang}else u.lang='ms-MY';u.rate=.9;s.speak(u)}catch(e){}};
K3.ease=t=>t<.5?2*t*t:1-(-2*t+2)**2/2;
K3.label=(text,o={},w=1.2)=>K3.sign(text,Object.assign({fs:o.fs||(String(text).length>5?44:String(text).length>3?56:80)},o),w);

/* ---------- enjin mod ---------- */
K3.game=function(cfg){
 const ROUNDS=cfg.rounds||8;
 document.body.insertAdjacentHTML('afterbegin',`<div class="wrap">
 <header><a class="btn dim" href="index.html">← Menu</a><div><h1>${cfg.title}</h1><p class="sub">${cfg.sub}</p></div><button class="btn dim" id="snd">Bunyi: ON</button></header>
 <div class="screen" id="screen"><div id="stage" aria-label="${K3.esc(cfg.aria||cfg.title)}"></div>
  <div class="hud" id="hud" hidden><div class="pill">Soalan <b id="lvl">0/${ROUNDS}</b></div><div class="hudmid" id="hudMid"></div><div class="pill">Salah <b id="hudMs">0</b></div></div>
  <div id="fts"></div><div class="banner" id="banner" hidden></div><div class="over" id="over" hidden></div></div>
 <section id="map"><h3>Pilih tahap</h3><div class="worlds" id="worlds"></div><div class="how">${cfg.how.map(p=>`<p>${p}</p>`).join('')}</div></section>
 <section id="game" hidden><div class="bar"><button class="btn dim" id="back">← Peta</button><span class="tag" id="wname"></span></div>
  <div class="card" id="play"><div class="ttl" id="stgT"></div><div class="pbar"><b id="pbar"></b></div>
  <div class="qrow"><p id="qtext"></p><button class="btn spk" id="spk" aria-label="Dengar soalan">🔊</button></div>
  <div class="eq" id="eq"></div><div id="ctl"></div><div class="ans wrap4" id="ans"></div><div class="msg" id="msg" aria-live="polite"></div></div></section></div>`);
 const best=K3.load(cfg.key,{});
 const S={view:'map',state:'idle',wi:0,w:cfg.worlds[0],n:0,mist:0,tries:0,busy:false,q:null,spoken:'',k:0};
 const G=K3.init($('#stage'),{fov:cfg.fov||42,shadow:cfg.shadow||10,far:cfg.far||160});
 let world=null;const over=$('#over'),msgEl=$('#msg');
 const api={S,G,K3,best};
 api.msg=(t,c)=>{msgEl.textContent=t;msgEl.className='msg'+(c?' '+c:'')};
 api.hud=()=>{$('#lvl').textContent=S.n+'/'+ROUNDS;$('#hudMs').textContent=S.mist;$('#pbar').style.width=(100*S.n/ROUNDS)+'%'};
 api.ask=(title,text,eq='')=>{$('#stgT').textContent=title;$('#qtext').innerHTML=text;$('#eq').innerHTML=eq;S.spoken=$('#qtext').textContent+' '+$('#eq').textContent};
 api.ctl=html=>{$('#ctl').innerHTML=html};
 api.live=html=>{const el=$('#live');if(el)el.innerHTML=html};
 api.choices=(opts,fmt=v=>v,n)=>{S.opts=opts;const a=$('#ans');a.style.setProperty('--n',n||Math.min(4,opts.length));a.innerHTML=opts.map((v,i)=>`<button class="btn" data-i="${i}">${fmt(v)}</button>`).join('')};
 api.lock=btn=>{$('#ans').querySelectorAll('button').forEach(b=>b.disabled=b!==btn);$('#ctl').querySelectorAll('button').forEach(b=>b.disabled=true);if(btn)btn.classList.add('ok')};
 api.ok=(text,say,at)=>{if(S.busy)return false;S.busy=true;K3.sfx.ok();S.n++;api.hud();api.msg(text||'Betul! Hebat!','good');
  if(say&&G)K3.say(say,at||K3.V(0,2.5,0),'#ffe29a');
  if(S.n>=ROUNDS)setTimeout(done,cfg.doneDelay||1700);else setTimeout(next,cfg.delay||1600);return true};
 api.bad=(tip,reveal)=>{if(S.busy)return;S.mist++;S.tries++;K3.sfx.bad();api.hud();api.msg(S.tries>=2&&reveal?reveal:'Hampir! '+tip,'bad')};
 function next(){S.tries=0;S.busy=false;S.k++;$('#ans').innerHTML='';$('#ctl').innerHTML='';api.msg('','');cfg.next(S,api);if(api.auto)K3.speak(S.spoken)}
 api.next=next;
 function build(w){if(!G)return;K3.dispose(world);K3.setLight(w.night,w.fog||0xdfefff,cfg.fogNear||22,cfg.fogFar||80);K3.sky($('#screen'),w.sky);world=cfg.build(w,api)||new K3.T.Group();G.scene.add(world)}
 function setView(v){S.view=v;$('#map').hidden=v!=='map';$('#game').hidden=v!=='game';$('#hud').hidden=v!=='game';over.hidden=true}
 function start(i){S.wi=i;S.w=cfg.worlds[i];S.n=0;S.mist=0;S.k=0;S.state='run';build(S.w);$('#wname').textContent=S.w.name+' · '+S.w.topic;$('#hudMid').innerHTML=cfg.hudMid?cfg.hudMid(S):'';
  if(cfg.start)cfg.start(S,api);setView('game');api.hud();next();$('#screen').scrollIntoView({behavior:K3.reduce?'auto':'smooth',block:'start'})}
 function done(){S.state='done';K3.sfx.win();for(let i=0;i<7;i++)setTimeout(()=>K3.sparkle(K3.V(K3.rnd(-3,3),K3.rnd(2.5,5),K3.rnd(-1,1)),[0xffe29a,0xff9f9f,0x9fd4ff,0xa8f0b8,0xc9b6ff,0xffffff],28,.13),i*220);
  const stars=S.mist<=1?3:S.mist<=4?2:1;if(stars>(best[S.wi]||0)){best[S.wi]=stars;K3.save(cfg.key,best)}if(cfg.onDone)cfg.onDone(S,api);
  const nx=S.wi<cfg.worlds.length-1?`<button class="btn" data-act="next" style="--c:#a8f0b8">Tahap seterusnya →</button>`:'';
  setTimeout(()=>{over.innerHTML=`<h2>${cfg.winTitle||'Tahniah!'}</h2><div class="big-stars">${K3.stars(stars)}</div><p>${cfg.winText?cfg.winText(S):'Kamu berjaya!'} Salah: ${S.mist} kali.</p><div class="row"><button class="btn" data-act="again">Main lagi</button>${nx}<button class="btn dim" data-act="map">Peta</button></div>`;over.hidden=false},1400)}
 function toMap(){S.state='idle';try{speechSynthesis.cancel()}catch(e){}renderMap();setView('map');build(S.w);if(cfg.start)cfg.start(S,api)}
 function renderMap(){K3.renderWorlds($('#worlds'),cfg.worlds,best,(x,w,i)=>{K3.cardKiki(x,44,98,.75,w.c2);x.fillStyle='#fff';x.strokeStyle='#3a2470';x.lineWidth=6;x.font="800 46px 'Baloo 2',sans-serif";x.textAlign='center';x.textBaseline='middle';x.strokeText(w.ico||String(i+1),96,46);x.fillText(w.ico||String(i+1),96,46)})}
 $('#ans').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||S.busy||S.state!=='run')return;const v=S.opts[+b.dataset.i];
  if(cfg.pick){cfg.pick(v,b,S,api);return}
  if(String(v)===String(S.q.ans)){api.lock(b);if(cfg.onRight)cfg.onRight(S,api);else api.ok()}else{b.disabled=true;if(cfg.onWrong)cfg.onWrong(v,S,api);api.bad(S.q.tip||'Cuba lagi.',S.q.reveal)}});
 $('#ctl').addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b||b.disabled||S.busy||S.state!=='run')return;if(cfg.ctl)cfg.ctl(b.dataset.a,b,S,api)});
 $('#worlds').addEventListener('click',e=>{const b=e.target.closest('.world');if(b){K3.sfx.tap();start(+b.dataset.w)}});
 over.addEventListener('click',e=>{const a=e.target.closest('button')?.dataset.act;if(!a)return;K3.sfx.tap();if(a==='again')start(S.wi);else if(a==='next')start(S.wi+1);else toMap()});
 $('#back').addEventListener('click',()=>{K3.sfx.tap();toMap()});K3.soundBtn($('#snd'));
 $('#spk').addEventListener('click',()=>{K3.sfx.tap();K3.speak(S.spoken)});
 addEventListener('keydown',e=>{if(S.view==='game'&&S.state==='run'&&/^[1-4]$/.test(e.key)){const b=$('#ans').children[+e.key-1];if(b)b.click()}});
 if(G&&cfg.pointer)G.renderer.domElement.addEventListener('pointerdown',e=>{if(S.state==='run'&&!S.busy)cfg.pointer(e,S,api)});
 if(G&&cfg.init)cfg.init(G,api);
 let last=performance.now();
 function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;const t=now*.001;
  if(G){if(cfg.frame)cfg.frame(dt,t,S,api);if(cfg.cam)cfg.cam(t,S,G.cam,dt);K3.frame(dt);K3.render()}requestAnimationFrame(loop)}
 renderMap();setView('map');build(S.w);if(cfg.start)cfg.start(S,api);requestAnimationFrame(loop);
 window.KG=api;return api;
};
})();
