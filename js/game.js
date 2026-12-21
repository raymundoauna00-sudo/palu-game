/* PALU — EL MUNDO ES NUESTRO · prototipo v0.2 (píxeles N64 + humor negro) */
(function(){
"use strict";
const $ = (id)=>document.getElementById(id);
window.addEventListener('error', (e)=>{ const el=$('err'); if(el) el.textContent = 'Error: '+(e.message||e); });

/* ======================= storage ======================= */
const store = {
  get(k,d){ try{ const v=localStorage.getItem('palu_'+k); return v===null?d:JSON.parse(v);}catch(e){return d;} },
  set(k,v){ try{ localStorage.setItem('palu_'+k, JSON.stringify(v)); }catch(e){} }
};

/* ======================= audio (Web Audio retro synth) ======================= */
const Audio = {
  ctx:null, master:null, musicGain:null, enabled: store.get('sound',true), music: store.get('music',true), started:false, musicTimer:null, step:0, mode:'menu',
  init(){
    if(this.ctx) { if(this.ctx.state==='suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext||window.webkitAudioContext; if(!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = this.enabled?0.6:0; this.master.connect(this.ctx.destination);
    this.musicGain = this.ctx.createGain(); this.musicGain.gain.value = this.music?0.22:0; this.musicGain.connect(this.master);
    this.started=true;
    this.startMusic();
  },
  tone(freq, dur, type, vol, slide, delay){
    if(!this.ctx||!this.enabled) return;
    const t0=this.ctx.currentTime+(delay||0);
    const o=this.ctx.createOscillator(), g=this.ctx.createGain();
    o.type=type||'square'; o.frequency.setValueAtTime(freq,t0);
    if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,slide), t0+dur);
    g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(vol||0.25, t0+0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0+dur);
    o.connect(g); g.connect(this.master); o.start(t0); o.stop(t0+dur+0.05);
  },
  noise(dur, vol, freq, delay){
    if(!this.ctx||!this.enabled) return;
    const t0=this.ctx.currentTime+(delay||0);
    const n=Math.floor(this.ctx.sampleRate*dur); const buf=this.ctx.createBuffer(1,n,this.ctx.sampleRate); const d=buf.getChannelData(0);
    for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*(1-i/n);
    const src=this.ctx.createBufferSource(); src.buffer=buf;
    const f=this.ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=freq||1200;
    const g=this.ctx.createGain(); g.gain.value=vol||0.4;
    src.connect(f); f.connect(g); g.connect(this.master); src.start(t0);
  },
  sfx(name){
    if(!this.ctx) return;
    switch(name){
      case 'hit': this.noise(0.12,0.5,900); this.tone(180,0.12,'square',0.25,70); break;
      case 'crit': this.noise(0.18,0.6,1600); this.tone(320,0.2,'sawtooth',0.25,60); break;
      case 'swing': this.noise(0.1,0.18,2500); break;
      case 'hurt': this.tone(220,0.25,'sawtooth',0.3,80); this.noise(0.15,0.3,600); break;
      case 'jump': this.tone(300,0.18,'square',0.18,620); break;
      case 'dash': this.noise(0.18,0.25,3000); this.tone(500,0.15,'triangle',0.15,900); break;
      case 'pickup': this.tone(660,0.08,'square',0.2); this.tone(880,0.08,'square',0.2,null,0.08); this.tone(1320,0.14,'square',0.2,null,0.16); break;
      case 'ko': this.tone(400,0.3,'square',0.22,90); this.noise(0.25,0.4,500); break;
      case 'wave': [392,494,587,784].forEach((f,i)=>this.tone(f,0.18,'square',0.2,null,i*0.12)); break;
      case 'boss': [110,104,98,92].forEach((f,i)=>this.tone(f,0.3,'sawtooth',0.3,null,i*0.22)); break;
      case 'click': this.tone(700,0.06,'square',0.15,500); break;
      case 'boost': this.tone(300,0.35,'sawtooth',0.2,1200); break;
      case 'lap': this.tone(880,0.1,'square',0.2); this.tone(1175,0.18,'square',0.2,null,0.1); break;
      case 'count': this.tone(440,0.2,'square',0.25); break;
      case 'go': this.tone(880,0.5,'square',0.3); break;
      case 'win': [523,659,784,1046,784,1046].forEach((f,i)=>this.tone(f,0.22,'square',0.22,null,i*0.14)); break;
      case 'lose': [392,370,330,262].forEach((f,i)=>this.tone(f,0.3,'triangle',0.25,null,i*0.22)); break;
      case 'bump': this.noise(0.1,0.35,700); this.tone(120,0.1,'square',0.2,60); break;
    }
  },
  startMusic(){
    if(this.musicTimer) return;
    const menuMel=[220,0,262,330,0,294,262,0, 196,0,247,294,0,262,247,0];
    const fightMel=[147,147,175,147,165,147,131,139, 147,147,175,196,175,165,147,131];
    const kartMel=[262,330,392,330,349,440,392,330, 294,349,440,349,330,392,494,392];
    const tick=()=>{
      if(!this.ctx) return;
      const mel = this.mode==='arena'?fightMel: this.mode==='kart'?kartMel: menuMel;
      const tempo = this.mode==='kart'?0.13: this.mode==='arena'?0.16:0.24;
      const f=mel[this.step%mel.length];
      if(this.music && f){
        const t0=this.ctx.currentTime;
        const o=this.ctx.createOscillator(), g=this.ctx.createGain();
        o.type= this.mode==='menu'?'triangle':'square'; o.frequency.value=f;
        g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(0.5,t0+0.02); g.gain.exponentialRampToValueAtTime(0.0001,t0+tempo*0.9);
        o.connect(g); g.connect(this.musicGain); o.start(t0); o.stop(t0+tempo);
        // bass
        if(this.step%2===0){ const b=this.ctx.createOscillator(), bg=this.ctx.createGain(); b.type='triangle'; b.frequency.value=f/2;
          bg.gain.setValueAtTime(0.0001,t0); bg.gain.exponentialRampToValueAtTime(0.6,t0+0.02); bg.gain.exponentialRampToValueAtTime(0.0001,t0+tempo*1.8);
          b.connect(bg); bg.connect(this.musicGain); b.start(t0); b.stop(t0+tempo*2);}        
      }
      // percussion
      if(this.music && this.mode!=='menu' && this.step%2===0) this.noise(0.05,0.08, this.step%4===0?200:4000);
      this.step++;
      this.musicTimer=setTimeout(tick, tempo*1000);
    };
    tick();
  },
  setMode(m){ this.mode=m; this.step=0; },
  setEnabled(v){ this.enabled=v; store.set('sound',v); if(this.master) this.master.gain.value=v?0.6:0; },
  setMusic(v){ this.music=v; store.set('music',v); if(this.musicGain) this.musicGain.gain.value=v?0.22:0; }
};
const unlockAudio=()=>{ Audio.init(); };
['pointerdown','touchstart','keydown'].forEach(ev=>window.addEventListener(ev, unlockAudio, {passive:true}));

/* ======================= renderer / scene ======================= */
const canvas = $('gl');
let renderer;
try{
  renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
}catch(e){ $('loading').textContent='Tu navegador no soporta WebGL :('; throw e; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
if(THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
const env = PW.buildWorld(scene);

function resize(){
  const w=window.innerWidth, h=window.innerHeight;
  renderer.setSize(w,h,false);
  camera.aspect = w/h;
  camera.fov = (w/h < 0.8) ? 66 : 55;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize); window.addEventListener('orientationchange', ()=>setTimeout(resize,200));
resize();

/* ======================= player profile ======================= */
const profile = {
  mat: store.get('mat','madera'),
  face: store.get('face','sonrisa'),
  outfit: store.get('outfit','esmoquin'),
  robe: store.get('robe','azul'),
  customImg: null,
  drawImg: null
};
if(!PT.OUTFITS.includes(profile.outfit)) profile.outfit='esmoquin';
if(!PT.ROBE_COLORS.some(c=>c[0]===profile.robe)) profile.robe='azul';
if(profile.face!=='custom' && !PT.FACES.includes(profile.face)) profile.face='sonrisa';
if(!PT.MATERIALS[profile.mat]) profile.mat='madera';
const customImageEl = new Image();
function loadCustomFromStore(cb){
  const d = store.get('customImg', null);
  if(!d){ cb&&cb(); return; }
  customImageEl.onload=()=>{ profile.customImg=customImageEl; if(!store.get('face',null)) profile.face='custom'; cb&&cb(); };
  customImageEl.onerror=()=>{ cb&&cb(); };
  customImageEl.src=d;
}

/* finger-drawn face (loaded from storage) */
const drawImageEl = new Image();
function loadDrawFromStore(cb){
  const d = store.get('drawImg', null);
  if(!d){ cb&&cb(); return; }
  drawImageEl.onload=()=>{ profile.drawImg=drawImageEl; cb&&cb(); };
  drawImageEl.onerror=()=>{ cb&&cb(); };
  drawImageEl.src=d;
}

/* preview palo (menu) */
const faceImg = ()=> profile.face==='dibujo' ? profile.drawImg : profile.customImg;
const preview = PW.createPalo({mat:profile.mat, face:profile.face, customImg:null, club:true, outfit:profile.outfit, robe:profile.robe});
scene.add(preview.root);
const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.7,0.5,10), env.stoneMat);
pedestal.position.y=0.25; scene.add(pedestal);
const previewGlow = new THREE.PointLight(0xffc070, 0.9, 10, 1.5); previewGlow.position.set(1.5,3.5,3); scene.add(previewGlow);

/* ======================= state ======================= */
const G = {
  state:'menu', // menu | arena | kart
  paused:false, time:0, shake:0,
  keys:{}, joy:{x:0,y:0,active:false}, btn:{a:false,b:false,c:false},
  press:{a:false,b:false,c:false}, // edge-triggered
};
const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints>0;
if(isTouch) document.body.classList.add('touchdev');

/* ======================= input ======================= */
window.addEventListener('keydown',(e)=>{
  const k=e.key.toLowerCase();
  G.keys[k]=true;
  if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k)) e.preventDefault();
  if(k==='j'||k==='z') G.press.a=true;
  if(k===' '||k==='arrowup'&&false) G.press.b=true;
  if(k==='k'||k==='shift'||k==='x') G.press.c=true;
  if(k==='escape'||k==='p'){ if(G.state!=='menu') togglePause(); }
  if(k==='enter' && G.state==='menu'){}
});
window.addEventListener('keyup',(e)=>{ G.keys[e.key.toLowerCase()]=false; });
window.addEventListener('blur', ()=>{ G.keys={}; });

// joystick
const joy=$('joy'), knob=$('knob');
let joyId=null;
function joyUpdate(t){
  const r=joy.getBoundingClientRect(); const cx=r.left+r.width/2, cy=r.top+r.height/2;
  let dx=t.clientX-cx, dy=t.clientY-cy; const max=r.width*0.38; const l=Math.hypot(dx,dy);
  if(l>max){dx=dx/l*max; dy=dy/l*max;}
  knob.style.transform='translate('+dx+'px,'+dy+'px)';
  G.joy.x=dx/max; G.joy.y=dy/max; G.joy.active=true;
}
function joyReset(){ knob.style.transform=''; G.joy.x=0; G.joy.y=0; G.joy.active=false; joyId=null; }
joy.addEventListener('touchstart',(e)=>{ e.preventDefault(); const t=e.changedTouches[0]; joyId=t.identifier; joyUpdate(t); },{passive:false});
joy.addEventListener('touchmove',(e)=>{ e.preventDefault(); for(const t of e.changedTouches) if(t.identifier===joyId) joyUpdate(t); },{passive:false});
const joyEnd=(e)=>{ for(const t of e.changedTouches) if(t.identifier===joyId) joyReset(); };
joy.addEventListener('touchend',joyEnd); joy.addEventListener('touchcancel',joyEnd);
// mouse fallback for joystick
let joyMouse=false;
joy.addEventListener('mousedown',(e)=>{ joyMouse=true; joyUpdate(e); });
window.addEventListener('mousemove',(e)=>{ if(joyMouse) joyUpdate(e); });
window.addEventListener('mouseup',()=>{ if(joyMouse){joyMouse=false; joyReset();} });

function bindBtn(el, key){
  const down=(e)=>{ e.preventDefault(); el.classList.add('down'); if(!G.btn[key]) G.press[key]=true; G.btn[key]=true; Audio.init(); };
  const up=(e)=>{ el.classList.remove('down'); G.btn[key]=false; };
  el.addEventListener('touchstart',down,{passive:false}); el.addEventListener('touchend',up); el.addEventListener('touchcancel',up);
  el.addEventListener('mousedown',down); el.addEventListener('mouseup',up); el.addEventListener('mouseleave',up);
}
bindBtn($('btnA'),'a'); bindBtn($('btnB'),'b'); bindBtn($('btnC'),'c');
document.addEventListener('touchmove',(e)=>{ if(e.target===canvas || e.target.closest('#touch')) e.preventDefault(); },{passive:false});
document.addEventListener('gesturestart',(e)=>e.preventDefault());
document.addEventListener('dblclick',(e)=>e.preventDefault());

function axis(){
  let x=G.joy.x, y=G.joy.y;
  if(G.keys['a']||G.keys['arrowleft']) x-=1;
  if(G.keys['d']||G.keys['arrowright']) x+=1;
  if(G.keys['w']||G.keys['arrowup']) y-=1;
  if(G.keys['s']||G.keys['arrowdown']) y+=1;
  const l=Math.hypot(x,y); if(l>1){x/=l;y/=l;}
  return {x,y,l:Math.min(1,l)};
}
function consume(k){ const v=G.press[k]; G.press[k]=false; return v; }

/* ======================= effects ======================= */
const fx = [];
const glowTex = env.glowTex;
function burst(x,y,z,color,n,speed,life){
  for(let i=0;i<(n||8);i++){
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex, color:color||0xffcc66, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false}));
    s.position.set(x,y,z); const sc=0.25+Math.random()*0.35; s.scale.set(sc,sc,1);
    scene.add(s);
    const a=Math.random()*Math.PI*2, sp=(speed||4)*(0.4+Math.random());
    fx.push({s, vx:Math.cos(a)*sp, vy:1+Math.random()*(speed||4)*0.6, vz:Math.sin(a)*sp, life:life||0.5, t:0, grav:6});
  }
}
function floatText(x,y,z,text,color){
  const c=PT.mk(128,64), g=c.getContext('2d');
  g.font='bold 40px Arial Black, Arial'; g.textAlign='center'; g.textBaseline='middle';
  g.lineWidth=8; g.strokeStyle='#2a1206'; g.strokeText(text,64,34); g.fillStyle=color||'#ffd86b'; g.fillText(text,64,34);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:PT.tex(c, null, true), transparent:true, depthWrite:false}));
  s.position.set(x,y,z); s.scale.set(1.8,0.9,1); scene.add(s);
  fx.push({s, vx:0, vy:2.2, vz:0, life:0.9, t:0, grav:0, fade:true});
}
function updateFx(dt){
  for(let i=fx.length-1;i>=0;i--){
    const f=fx[i]; f.t+=dt;
    if(f.t>=f.life){ scene.remove(f.s); f.s.material.dispose(); fx.splice(i,1); continue; }
    f.vy-=f.grav*dt; f.s.position.x+=f.vx*dt; f.s.position.y+=f.vy*dt; f.s.position.z+=f.vz*dt;
    const k=1-f.t/f.life; f.s.material.opacity=k; if(!f.fade) f.s.scale.multiplyScalar(0.97);
  }
}
function clearFx(){ fx.forEach(f=>scene.remove(f.s)); fx.length=0; }

let bannerTimer=null;
function quip(x,y,z,text,color){
  const c=PT.mk(512,64), g=c.getContext('2d');
  let size=40; g.font='bold '+size+'px Arial Black, Arial';
  while(g.measureText(text).width>490 && size>14){ size-=2; g.font='bold '+size+'px Arial Black, Arial'; }
  g.textAlign='center'; g.textBaseline='middle';
  g.lineWidth=8; g.strokeStyle='#2a1206'; g.lineJoin='round'; g.strokeText(text,256,34); g.fillStyle=color||'#ffe9a8'; g.fillText(text,256,34);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:PT.tex(c, null, true), transparent:true, depthWrite:false}));
  s.position.set(x,y,z); s.scale.set(6.4,0.8,1); scene.add(s);
  fx.push({s, vx:0, vy:1.4, vz:0, life:1.6, t:0, grav:0, fade:true});
}

function banner(text, ms){
  const b=$('banner'); b.textContent=text; b.classList.toggle('long', (text||'').length>24); b.classList.add('show');
  clearTimeout(bannerTimer); bannerTimer=setTimeout(()=>b.classList.remove('show'), ms||1600);
}

/* ======================= MENU UI ======================= */
const faceChips=$('faceChips'), matChips=$('matChips');
function faceThumb(kind){
  const big=PT.mk(60,88), g=big.getContext('2d');
  g.drawImage(PT.materialCanvas('madera',60,88,5),0,0);
  if(kind==='custom'){
    if(profile.customImg){ g.save(); g.beginPath(); g.rect(6,5,48,36); g.clip(); const im=profile.customImg; const s=Math.max(48/im.width,36/im.height); g.drawImage(im, 6+(48-im.width*s)/2, 5+(36-im.height*s)/2, im.width*s, im.height*s); g.restore(); g.strokeStyle='#201008'; g.lineWidth=2; g.strokeRect(6,5,48,36);}
    else { g.fillStyle='#201008'; g.font='bold 26px Arial'; g.textAlign='center'; g.fillText('📷',30,36); }
  } else if(kind==='dibujo'){
    if(profile.drawImg){ const px=PT.pixelize(big,30,44,32,true); px.getContext('2d').drawImage(profile.drawImg,0,0,30,44); return px.toDataURL(); }
  } else PT.drawFace(g, kind, 60, 88);
  return PT.pixelize(big, 30, 44, 32, true).toDataURL();
}
function buildChips(){
  faceChips.innerHTML='';
  const kinds = PT.FACES.concat(profile.customImg?['custom']:[]).concat(profile.drawImg?['dibujo']:[]);
  kinds.forEach(k=>{
    const b=document.createElement('button'); b.className='chip'+(profile.face===k?' sel':''); b.dataset.face=k;
    const img=document.createElement('img'); img.src=faceThumb(k); img.style.imageRendering='pixelated'; img.style.width='30px'; img.style.height='44px'; img.style.borderRadius='3px';
    b.appendChild(img); const s=document.createElement('span'); s.textContent=PT.FACE_NAMES[k]; b.appendChild(s);
    b.onclick=()=>{ profile.face=k; store.set('face',k); Audio.sfx('click'); refreshLook(); };
    faceChips.appendChild(b);
  });
  matChips.innerHTML='';
  PT.MAT_ORDER.forEach(m=>{
    const M=PT.MATERIALS[m];
    const b=document.createElement('button'); b.className='chip'+(profile.mat===m?' sel':''); b.dataset.mat=m;
    const img=document.createElement('img'); const mc=PT.pixelize(PT.materialCanvas(m,40,40,m.length*13+3),20,20,32,true); img.src=mc.toDataURL(); img.style.imageRendering='pixelated'; img.style.width='28px'; img.style.height='20px'; img.style.borderRadius='4px'; img.style.border='1px solid rgba(0,0,0,.5)';
    b.appendChild(img); const s=document.createElement('span'); s.textContent=M.name; b.appendChild(s);
    b.onclick=()=>{ profile.mat=m; store.set('mat',m); Audio.sfx('click'); refreshLook(); };
    matChips.appendChild(b);
  });
}
const outfitChips=$('outfitChips');
function outfitThumb(o){
  const big=PT.mk(60,88), g=big.getContext('2d');
  g.drawImage(PT.materialCanvas('madera',60,88,5),0,0);
  PT.drawFace(g,'sonrisa',60,88);
  PT.drawOutfit(g,60,88,o,'front',profile.robe);
  return PT.pixelize(big, 30, 44, 32, true).toDataURL();
}
function buildOutfitChips(){
  if(!outfitChips) return;
  outfitChips.innerHTML='';
  PT.OUTFITS.forEach(o=>{
    const b=document.createElement('button'); b.className='chip outfitChip'+(profile.outfit===o?' sel':''); b.dataset.outfit=o;
    const img=document.createElement('img'); img.src=outfitThumb(o); img.style.imageRendering='pixelated'; img.style.width='30px'; img.style.height='44px'; img.style.borderRadius='3px';
    b.appendChild(img); const sp=document.createElement('span'); sp.textContent=PT.OUTFIT_NAMES[o]; b.appendChild(sp);
    b.onclick=()=>{ profile.outfit=o; store.set('outfit',o); Audio.sfx('click'); refreshLook(); applyOutfitInMatch(); };
    outfitChips.appendChild(b);
  });
  const d=$('outfitInfo'); if(d) d.textContent=PT.OUTFIT_DESC[profile.outfit];
  buildRobeDots();
}
const robeDots=$('robeDots');
function buildRobeDots(){
  if(!robeDots) return;
  const row=$('robeRow'); if(row) row.classList.toggle('hidden', profile.outfit!=='bata');
  robeDots.innerHTML='';
  PT.ROBE_COLORS.forEach(([id,hex])=>{
    const b=document.createElement('button'); b.className='robeDot'+(profile.robe===id?' sel':''); b.style.background=hex; b.dataset.robe=id; b.setAttribute('aria-label','Bata '+id);
    b.onclick=()=>{ profile.robe=id; store.set('robe',id); Audio.sfx('click'); refreshLook(); applyOutfitInMatch(); };
    robeDots.appendChild(b);
  });
}
function applyOutfitInMatch(){
  if(G.state==='arena' && arena.player) PW.setPaloLook(arena.player, profile.mat, profile.face, faceImg(), profile.outfit, profile.robe);
  if(G.state==='kart' && kart.list[0]) PW.setPaloLook(kart.list[0].palo, profile.mat, profile.face, faceImg(), profile.outfit, profile.robe);
}
function refreshLook(){
  PW.setPaloLook(preview, profile.mat, profile.face, faceImg(), profile.outfit, profile.robe);
  buildChips();
  buildOutfitChips();
  const M=PT.MATERIALS[profile.mat];
  $('matInfo').innerHTML='<b>'+M.name.toUpperCase()+' · '+M.desc+'</b><br>'+M.stats;
}
buildChips();

/* image upload */
$('uploadBtn').onclick=()=>{ $('fileInput').click(); };
$('fileInput').onchange=(e)=>{
  const f=e.target.files && e.target.files[0]; if(!f) return;
  const msg=$('uploadMsg');
  if(!/^image\//.test(f.type) && !/\.(heic|heif|jpe?g|png|webp|gif)$/i.test(f.name)){ msg.style.color='#ff9a80'; msg.textContent='Ese archivo no es una imagen.'; return; }
  const big = f.size > 1024*1024;
  msg.style.color='#f6e3b8'; msg.textContent='Procesando imagen…';
  const url=URL.createObjectURL(f);
  const img=new Image();
  img.onload=()=>{
    // resize to max 512 px, jpeg
    const max=512; const s=Math.min(1, max/Math.max(img.width,img.height));
    const c=PT.mk(Math.max(1,Math.round(img.width*s)), Math.max(1,Math.round(img.height*s)));
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    let data=c.toDataURL('image/jpeg',0.85);
    URL.revokeObjectURL(url);
    const im=new Image();
    im.onload=()=>{
      profile.customImg=im; customImageEl.src=data; profile.face='custom';
      store.set('customImg',data); store.set('face','custom');
      msg.style.color='#9fe39f';
      msg.textContent = big ? 'Imagen grande ('+(f.size/1048576).toFixed(1)+' MB): la hice chiquita y pixelada ✔ ¡Ya es parte de la familia disfuncional!' : '¡Imagen pegada a tu Palo! ✔ Ahora también puede ir a terapia.';
      refreshLook(); Audio.sfx('pickup');
    };
    im.src=data;
  };
  img.onerror=()=>{ msg.style.color='#ff9a80'; msg.textContent='No pude leer esa imagen. Prueba con JPG o PNG.'; URL.revokeObjectURL(url); };
  img.src=url;
  e.target.value='';
};

/* ======================= DIBUJAR CARA (finger pixel editor) ======================= */
const Draw = {
  W:64, H:128, color:'#141414', brush:1, eraser:false, guide:true, drawing:false, last:null, undo:[], pid:null,
  colors:[['Negro','#141414'],['Blanco','#ffffff'],['Rojo','#e02a2a'],['Amarillo','#ffd62a'],['Verde','#3cb843'],['Azul','#2a6ae0'],['Rosa','#ff7ac0'],['Café','#7a4a22']],
  init(){
    this.pad=$('pad'); this.ctx=this.pad.getContext('2d'); this.guideC=$('padGuide');
    const row=$('colorRow');
    this.colors.forEach(([name,hex])=>{
      const b=document.createElement('button'); b.className='swatch'+(hex===this.color?' sel':''); b.style.background=hex; b.dataset.color=hex; b.title=name; b.setAttribute('aria-label',name);
      b.onclick=()=>{ this.color=hex; this.eraser=false; this.syncTools(); Audio.sfx('click'); };
      row.appendChild(b);
    });
    document.querySelectorAll('#brushRow .tbtn2').forEach(b=>b.onclick=()=>{ this.brush=+b.dataset.brush; this.syncTools(); Audio.sfx('click'); });
    $('eraserBtn').onclick=()=>{ this.eraser=!this.eraser; this.syncTools(); Audio.sfx('click'); };
    $('undoBtn').onclick=()=>{ this.doUndo(); };
    $('clearDrawBtn').onclick=()=>{ this.pushUndo(); this.ctx.clearRect(0,0,this.W,this.H); Audio.sfx('swing'); };
    $('guideBtn').onclick=()=>{ this.guide=!this.guide; this.drawGuide(); this.syncTools(); Audio.sfx('click'); };
    $('drawBtn').onclick=()=>{ Audio.sfx('click'); this.open(); };
    $('applyDrawBtn').onclick=()=>{ this.apply(); };
    $('cancelDrawBtn').onclick=()=>{ this.close(); Audio.sfx('click'); };
    const pd=this.pad;
    pd.addEventListener('pointerdown',(e)=>this.down(e));
    pd.addEventListener('pointermove',(e)=>this.move(e));
    ['pointerup','pointercancel','lostpointercapture'].forEach(t=>pd.addEventListener(t,(e)=>this.up(e)));
    pd.addEventListener('touchstart',(e)=>e.preventDefault(),{passive:false});
    pd.addEventListener('touchmove',(e)=>e.preventDefault(),{passive:false});
  },
  syncTools(){
    document.querySelectorAll('#colorRow .swatch').forEach(b=>b.classList.toggle('sel', !this.eraser && b.dataset.color===this.color));
    document.querySelectorAll('#brushRow .tbtn2').forEach(b=>b.classList.toggle('sel', +b.dataset.brush===this.brush));
    $('eraserBtn').classList.toggle('sel', this.eraser);
    $('guideBtn').textContent = this.guide? '🪵 GUÍA: SÍ' : '🪵 GUÍA: NO';
    $('undoBtn').disabled = this.undo.length===0; $('undoBtn').style.opacity = this.undo.length? 1 : .5;
  },
  drawGuide(){
    const g=this.guideC.getContext('2d');
    g.clearRect(0,0,this.W,this.H);
    if(!this.guide){ this.guideC.style.background='#2a2118'; return; }
    this.guideC.style.background='';
    // current material, pixelated like the Palo, slightly faded
    const m=PT.pixelize(PT.materialCanvas(profile.mat,128,256,5), this.W, this.H, 32, true);
    g.drawImage(m,0,0);
    g.fillStyle='rgba(255,240,210,.18)'; g.fillRect(0,0,this.W,this.H);
    // faint guide: where the preset face sits (eyes / mouth) + tuxedo zone
    g.save();
    g.globalAlpha=0.28; g.strokeStyle='#1a0c04'; g.lineWidth=1; g.setLineDash([2,2]);
    g.beginPath(); g.arc(this.W*0.34, this.H*0.22, 4, 0, Math.PI*2); g.stroke();
    g.beginPath(); g.arc(this.W*0.66, this.H*0.22, 4, 0, Math.PI*2); g.stroke();
    g.beginPath(); g.arc(this.W*0.5, this.H*0.29, 11, 0.15*Math.PI, 0.85*Math.PI); g.stroke();
    g.restore();
    if(profile.outfit && profile.outfit!=='clasico'){
      g.save(); g.globalAlpha=0.22; g.fillStyle='#000'; g.fillRect(0, this.H*0.52, this.W, this.H*0.48);
      g.fillStyle='#fff'; g.globalAlpha=0.18; g.beginPath(); g.moveTo(this.W*0.36,this.H*0.52); g.lineTo(this.W*0.64,this.H*0.52); g.lineTo(this.W*0.5,this.H*0.84); g.closePath(); g.fill();
      g.restore();
    }
  },
  open(){
    this.ctx.clearRect(0,0,this.W,this.H);
    if(profile.drawImg){ this.ctx.imageSmoothingEnabled=false; this.ctx.drawImage(profile.drawImg,0,0,this.W,this.H); }
    this.undo=[]; this.eraser=false; this.drawing=false;
    this.drawGuide(); this.syncTools();
    openModal('drawModal');
  },
  close(){ closeModal('drawModal'); },
  pushUndo(){
    this.undo.push(this.ctx.getImageData(0,0,this.W,this.H));
    if(this.undo.length>10) this.undo.shift();
    this.syncTools();
  },
  doUndo(){
    const d=this.undo.pop(); if(!d) return;
    this.ctx.putImageData(d,0,0); this.syncTools(); Audio.sfx('click');
  },
  cell(e){
    const r=this.pad.getBoundingClientRect();
    const x=Math.floor((e.clientX-r.left)/r.width*this.W), y=Math.floor((e.clientY-r.top)/r.height*this.H);
    return [Math.max(0,Math.min(this.W-1,x)), Math.max(0,Math.min(this.H-1,y))];
  },
  stamp(x,y){
    const b=this.brush, o=Math.floor((b-1)/2);
    if(this.eraser) this.ctx.clearRect(x-o,y-o,b,b);
    else { this.ctx.fillStyle=this.color; this.ctx.fillRect(x-o,y-o,b,b); }
  },
  line(a,b){
    let [x0,y0]=a, [x1,y1]=b;
    const dx=Math.abs(x1-x0), dy=Math.abs(y1-y0), sx=x0<x1?1:-1, sy=y0<y1?1:-1;
    let err=dx-dy;
    for(;;){ this.stamp(x0,y0); if(x0===x1&&y0===y1) break; const e2=2*err; if(e2>-dy){err-=dy; x0+=sx;} if(e2<dx){err+=dx; y0+=sy;} }
  },
  down(e){
    if(this.drawing) return;
    e.preventDefault();
    this.drawing=true; this.pid=e.pointerId;
    try{ this.pad.setPointerCapture(e.pointerId); }catch(_){}
    this.pushUndo();
    const c=this.cell(e); this.last=c; this.stamp(c[0],c[1]);
  },
  move(e){
    if(!this.drawing || (this.pid!==null && e.pointerId!==this.pid)) return;
    e.preventDefault();
    const c=this.cell(e);
    if(this.last && c[0]===this.last[0] && c[1]===this.last[1]) return;
    this.line(this.last||c, c); this.last=c;
  },
  up(e){
    if(!this.drawing || (this.pid!==null && e.pointerId!==this.pid)) return;
    this.drawing=false; this.pid=null; this.last=null;
  },
  apply(){
    const data=this.pad.toDataURL('image/png');
    const im=new Image();
    im.onload=()=>{
      profile.drawImg=im; profile.face='dibujo';
      store.set('drawImg',data); store.set('face','dibujo');
      refreshLook(); applyOutfitInMatch();
      const msg=$('uploadMsg'); msg.style.color='#9fe39f'; msg.textContent='¡Tu dibujo ya está en tu Palo! ✔ Hecho a mano, como tus traumas.';
      this.close(); Audio.sfx('pickup');
    };
    im.src=data;
  }
};
Draw.init();

/* modals */
function openModal(id){ $(id).classList.remove('hidden'); }
function closeModal(id){ $(id).classList.add('hidden'); }
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{ closeModal(b.dataset.close); Audio.sfx('click'); });
/* ======================= HISTORIA: 10 storyboard slides ======================= */
const STORY = [
  {t:'<b>Los humanos desaparecieron.</b> Nadie sabe por qué. Dejaron ruinas, ciudades vacías y un montón de deudas sin pagar.', art:'ruinas'},
  {t:'<b>Solo quedaron imágenes.</b> Dibujos, símbolos, fotos y pinturas en las paredes. Los humanos se fueron, pero su ego se quedó enmarcado.', art:'imagenes'},
  {t:'<b>Los dibujos se volvieron dioses.</b> Los palos encontraron las imágenes de los humanos y les rezaron. Cualquiera con crayones y tiempo libre habría hecho lo mismo.', art:'dioses'},
  {t:'<b>Templos, leyendas y guerras.</b> Cada imagen tuvo su ciudad, su templo, sus reglas y sus impuestos. Luego pelearon por cuál dibujo era el verdadero… y la fogata esperaba su leña.', art:'templos'},
  {t:'<b>Un palo recordaba.</b> Leo empezó a contar la verdadera historia: los dioses, los humanos, las imágenes y el misterio. Le aplaudieron poquito. La verdad casi nunca es popular.', art:'leo'},
  {t:'<b>Entonces habló una voz.</b> Una voz de fuera… no venía de ningún país, venía de afuera. ¿De dónde? Nadie sabe. Qué amable de su parte no dejar número de contacto.', art:'voz'},
  {t:'<b>Materiales con personalidad.</b> Madera, piedra, hierro, cobre, oro y cristal: cada palo elige de qué estar hecho… y de qué trauma estar hecho también.', art:'materiales'},
  {t:'<b>Habilidades y caos.</b> Golpear, saltar, hacer dash, derrapar en kart. Todo muy divertido, hasta que alguien termina de leña en la fogata con una sonrisa.', art:'caos'},
  {t:'<b>Leo miró hacia arriba.</b> Más allá del cielo de los palos hay otro viaje: la aventura espacial de Leo en Twisted Rabbit Stories. Todas las historias, músicas y mundos están conectados.', art:'espacio'},
  {t:'<b>Y así comenzaron los juegos.</b> Competir, explorar, crear, sobrevivir. Tu palo, tu imagen, tu historia. El misterio continúa… y la fogata también.', art:'juegos'}
];
const Story = {
  i:0,
  init(){
    const dots=$('storyDots');
    STORY.forEach((_,k)=>{ const d=document.createElement('span'); d.className='sdot'; dots.appendChild(d); });
    $('storyPrev').onclick=()=>{ if(this.i>0){ this.i--; this.show(); Audio.sfx('click'); } };
    $('storyNext').onclick=()=>{ if(this.i<STORY.length-1){ this.i++; this.show(); Audio.sfx('click'); } else { this.finish(false); } };
    $('storySkipBtn').onclick=()=>{ this.finish(true); };
    $('storyCloseBtn').onclick=()=>{ this.finish(false); };
    $('btnStory').onclick=()=>{ Audio.sfx('click'); this.open(0); };
  },
  open(i){ this.i=i||0; this.show(); openModal('storyModal'); },
  finish(play){
    store.set('storySeen', true);
    closeModal('storyModal');
    Audio.sfx(play?'go':'click');
    if(play && G.state!=='menu') return;
  },
  show(){
    const sl=STORY[this.i];
    $('storyNum').textContent='ESCENA '+(this.i+1)+' / '+STORY.length;
    $('storyText').innerHTML=sl.t;
    $('storyNext').textContent = this.i===STORY.length-1? '¡A JUGAR! ▶' : 'SIGUIENTE ▶';
    $('storyPrev').style.visibility = this.i===0? 'hidden':'visible';
    [...$('storyDots').children].forEach((d,k)=>d.classList.toggle('on', k===this.i));
    this.draw(sl.art);
  },
  draw(kind){
    const c=$('storyArt'), g=c.getContext('2d'), W=160, H=90;
    const R=(x,y,w,h,col)=>{ g.fillStyle=col; g.fillRect(x,y,w,h); };
    // sky
    const sky=g.createLinearGradient(0,0,0,H); sky.addColorStop(0,'#3f8be6'); sky.addColorStop(1,'#ffd0a0');
    g.fillStyle=sky; g.fillRect(0,0,W,H);
    R(0,64,W,26,'#6aa83a');
    const plank=(x,y,w,h,col,face)=>{ R(x,y,w,h,col||'#c8904a'); R(x,y,1,h,'#e0aa60'); R(x+w-1,y,1,h,'#8a5a28');
      if(face!==false){ R(x+w*0.25,y+h*0.22,2,2,'#1a0c04'); R(x+w*0.62,y+h*0.22,2,2,'#1a0c04'); R(x+w*0.32,y+h*0.42,w*0.36,1,'#1a0c04'); } };
    const tux=(x,y,w,h)=>{ R(x,y+h*0.52,w,h*0.48,'#17171c'); R(x+w*0.38,y+h*0.52,w*0.24,h*0.3,'#f6f4ee'); R(x+w*0.36,y+h*0.55,w*0.28,2,'#050507'); };
    if(kind==='ruinas'){
      R(10,30,14,34,'#6d7fb0'); R(30,20,10,44,'#5f70a0'); R(46,38,18,26,'#7a8cc0'); R(120,26,12,38,'#6d7fb0'); R(136,40,16,24,'#5f70a0');
      R(31,16,8,4,'#5f70a0'); R(12,26,4,4,'#6d7fb0');
      plank(76,40,12,24); 
    } else if(kind==='imagenes'){
      R(18,14,44,40,'#e8d8b0'); R(20,16,40,36,'#f4ead0'); plank(32,22,14,24,'#9a6a34');
      R(96,18,46,34,'#e8d8b0'); R(98,20,42,30,'#f4ead0'); R(110,26,16,16,'#d8a020'); R(104,44,30,2,'#3a2a14');
    } else if(kind==='dioses'){
      R(50,8,60,44,'#d8c49a'); R(72,16,16,28,'#3a2a14'); R(64,24,8,2,'#3a2a14'); R(88,24,8,2,'#3a2a14'); R(76,40,2,8,'#3a2a14'); R(82,40,2,8,'#3a2a14');
      R(70,10,20,5,'#d8a020');
      plank(30,56,10,22); plank(120,56,10,22);
    } else if(kind==='templos'){
      R(20,34,50,30,'#b8a888'); R(16,28,58,6,'#8a7a60'); R(26,40,5,24,'#d8ccb0'); R(40,40,5,24,'#d8ccb0'); R(56,40,5,24,'#d8ccb0');
      R(14,24,62,5,'#9a8a70');
      R(100,40,40,24,'#5a2a8a'); R(118,30,4,12,'#5a3618');
      plank(80,48,10,20,'#c8904a'); plank(90,52,9,18,'#a0a0a0');
      R(128,52,14,12,'#ff8a30'); R(131,46,8,8,'#ffd040');
    } else if(kind==='leo'){
      plank(70,26,20,40,'#c8904a'); tux(70,26,20,40);
      R(30,14,40,18,'#f4ead0'); R(44,32,4,4,'#f4ead0');
      R(36,20,28,2,'#5a3a18'); R(36,25,20,2,'#5a3a18');
    } else if(kind==='voz'){
      plank(72,46,16,30,'#c8904a');
      g.strokeStyle='rgba(255,255,255,.9)'; g.lineWidth=2;
      for(let r=6;r<=18;r+=6){ g.beginPath(); g.arc(80,16,r,0.15*Math.PI,0.85*Math.PI); g.stroke(); }
      R(76,10,8,8,'#fff6c0');
    } else if(kind==='materiales'){
      const cols=['#c8904a','#8a8a86','#9aa2aa','#d0803c','#f0c840','#9fe2ff'];
      cols.forEach((col,k)=>plank(14+k*24,34,16,34,col));
    } else if(kind==='caos'){
      R(62,54,36,10,'#5a5a5a'); R(70,40,20,16,'#ff9a20'); R(75,34,10,12,'#ffe060');
      plank(20,40,12,26,'#c8904a'); R(10,46,10,3,'#8a5a28');
      R(118,52,26,10,'#b8302a'); R(120,62,6,6,'#1a1a1a'); R(136,62,6,6,'#1a1a1a'); plank(124,38,10,16,'#c8904a');
    } else if(kind==='espacio'){
      R(0,0,W,H,'#07061a');
      for(let k=0;k<40;k++){ R((k*37)%W,(k*53)%H,1,1,'#ffffff'); }
      g.fillStyle='#c8b8e0'; g.beginPath(); g.arc(130,24,12,0,Math.PI*2); g.fill();
      g.fillStyle='#9a8ab8'; g.beginPath(); g.arc(126,20,3,0,Math.PI*2); g.fill();
      R(20,50,120,6,'#3a3a5a');
      plank(70,22,18,36,'#c8904a'); tux(70,22,18,36);
      R(66,18,26,6,'#bfe8ff');
    } else if(kind==='juegos'){
      R(62,54,36,10,'#5a5a5a'); R(70,40,20,16,'#ff9a20'); R(75,34,10,12,'#ffe060');
      plank(40,36,14,30,'#c8904a'); tux(40,36,14,30);
      plank(104,38,14,28,'#f0c840');
      R(14,70,132,4,'#8a5a28');
    }
  }
};
Story.init();
$('btnOpts').onclick=()=>{ refreshOpts(); openModal('optsModal'); Audio.sfx('click'); };
function refreshOpts(){
  $('optSound').textContent=Audio.enabled?'ACTIVADO':'SILENCIO';
  $('optMusic').textContent=Audio.music?'ACTIVADA':'SILENCIO';
  const bf=store.get('bestFight',0); $('optBestFight').textContent = bf? ('Oleada '+bf) : '—';
  const bl=store.get('bestLap',0); $('optBestLap').textContent = bl? fmtTime(bl) : '—';
}
$('optSound').onclick=()=>{ Audio.setEnabled(!Audio.enabled); refreshOpts(); };
$('optMusic').onclick=()=>{ Audio.setMusic(!Audio.music); refreshOpts(); };
$('optClearImg').onclick=()=>{ store.set('customImg',null); profile.customImg=null; if(profile.face==='custom'){profile.face='sonrisa'; store.set('face','sonrisa');} refreshLook(); $('uploadMsg').textContent=''; };

/* ======================= ARENA: Pelea de la Fogata ======================= */
const arena = {
  player:null, enemies:[], pickups:[], wave:0, score:0, kills:0, combo:0, comboT:0, spawnQueue:0, spawnT:0, waveDelay:0,
  hp:100, maxhp:100, over:false, time:0, camYaw:0
};
const ARENA_R = 27.5;

function applyStats(p){
  const M=PT.MATERIALS[profile.mat];
  p.stats=M;
}

function spawnPlayerPalo(club){
  const p = PW.createPalo({mat:profile.mat, face:profile.face, customImg:faceImg(), club:club, clubMat:profile.mat, outfit:profile.outfit, robe:profile.robe});
  applyStats(p);
  return p;
}

function collideWorld(pos, radius, extra){
  // palisade
  const d=Math.hypot(pos.x,pos.z);
  const lim=ARENA_R-radius;
  if(d>lim){ pos.x*=lim/d; pos.z*=lim/d; }
  for(const c of env.colliders){
    const dx=pos.x-c.x, dz=pos.z-c.z; const dist=Math.hypot(dx,dz); const min=c.r+radius;
    if(dist<min && dist>0.0001){ pos.x=c.x+dx/dist*min; pos.z=c.z+dz/dist*min; }
    else if(dist<=0.0001){ pos.x=c.x+min; }
  }
}

function startArena(){
  cleanupModes();
  G.state='arena'; Audio.setMode('arena');
  env.fortress.visible=true; env.track.visible=false; preview.root.visible=false; pedestal.visible=false; previewGlow.visible=false;
  arena.enemies=[]; arena.pickups=[]; arena.wave=0; arena.score=0; arena.kills=0; arena.combo=0; arena.comboT=0; arena.over=false; arena.time=0;
  const M=PT.MATERIALS[profile.mat];
  arena.maxhp=Math.round(100*M.vida); arena.hp=arena.maxhp;
  const p=spawnPlayerPalo(true); arena.player=p;
  p.pos=new THREE.Vector3(0,0,7); p.vel=new THREE.Vector3(); p.vy=0; p.facing=Math.PI; p.atkCd=0; p.dashT=0; p.dashCd=0; p.inv=0; p.hurt=0;
  scene.add(p.root);
  $('menu').classList.add('hidden'); $('hud').classList.remove('hidden'); $('touch').classList.remove('hidden');
  $('btnA').textContent='GOLPEAR'; $('btnB').textContent='SALTAR'; $('btnC').textContent='DASH';
  $('keyHint').textContent='WASD / Flechas: mover · J: golpear · Espacio: saltar · K / Shift: dash · ESC: pausa';
  camera.position.set(0,6,15);
  nextWave();
}

function nextWave(){
  arena.wave++;
  const isBoss = arena.wave%3===0;
  const count = isBoss ? 1 + Math.floor(arena.wave/3) : Math.min(3 + arena.wave, 9);
  arena.spawnQueue = count; arena.spawnT=0.3; arena.bossWave=isBoss;
  banner(isBoss? '¡JEFE PALO! · OLEADA '+arena.wave+' · '+pick(BOSS_QUIPS) : 'OLEADA '+arena.wave+' · '+pick(WAVE_QUIPS), 2000);
  Audio.sfx(isBoss?'boss':'wave');
}

const pick=(a)=>a[Math.floor(Math.random()*a.length)];
const KO_QUIPS=['¡A la fogata con una sonrisa!','Reciclado como leña','Sin terapia, pura astilla','¡Astillas por todos lados!','Se fue a dormir la siesta eterna','Descansa en pino','Vuelve a ser mueble','Leña premium','Adiós, pedazo de tabla','¡Crujió bonito!'];
const HURT_QUIPS=['¡Auch, mis fibras!','Eso dejó marca','Terapia: +1 sesión','¡Me astillaste!','Con cariño, ¿no?'];
const BOSS_KO_QUIPS=['¡El jefe ahora es leña de lujo!','Jefe reciclado. El trono queda vacío… otra vez.'];
const WAVE_QUIPS=['Más madera para la fogata','Vienen a cobrarte la renta','Sonríen… pero traen garrotes','Nadie sale de aquí siendo mueble','La fogata tiene hambre'];
const BOSS_QUIPS=['Viene con problemas de la infancia','Trae garrote y rencor acumulado','No acepta disculpas'];
const LAP_QUIPS=['Vas en círculos, como tus pensamientos','Otra vuelta existencial','Girando sin encontrar sentido','¿Ya llegamos? No. Nunca.'];
const RIVAL_FACES=['clasico','rey','calavera','rana'];
const RIVAL_MATS=['madera','madera','piedra','hierro','cobre','oro','cristal'];
function spawnEnemy(boss){
  const mat = boss? 'hierro' : RIVAL_MATS[Math.floor(Math.random()*RIVAL_MATS.length)];
  const face = boss? 'calavera' : RIVAL_FACES[Math.floor(Math.random()*RIVAL_FACES.length)];
  const scale = boss? 1.9 : 0.9+Math.random()*0.2;
  const e = PW.createPalo({mat, face, scale, club:true, clubMat:mat, seed:Math.floor(Math.random()*50)});
  const a=Math.random()*Math.PI*2, r=ARENA_R-2.5;
  e.pos=new THREE.Vector3(Math.cos(a)*r, 0, Math.sin(a)*r);
  e.vel=new THREE.Vector3();
  e.boss=boss;
  const w=arena.wave;
  e.maxhp = boss? 260 + w*40 : 30 + w*6;
  e.hp=e.maxhp;
  e.speed = boss? 2.6 : (2.4 + Math.random()*0.8 + Math.min(w,8)*0.08) * (mat==='cobre'||mat==='cristal'?1.2: mat==='piedra'?0.8:1);
  e.dmg = (boss? 16 : 7) + w*0.8;
  e.atkCd=1+Math.random(); e.stun=0; e.flash=0; e.dead=false; e.deadT=0; e.facing=0; e.knock=new THREE.Vector3();
  e.reach = boss? 3.0 : 1.7;
  scene.add(e.root);
  burst(e.pos.x,0.5,e.pos.z,0xaa77ff,10,3,0.6);
  arena.enemies.push(e);
}

function spawnPickup(x,z){
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex, color:0x66ff88, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false}));
  s.position.set(x,0.8,z); s.scale.set(1.2,1.2,1); scene.add(s);
  arena.pickups.push({s, x, z, t:0});
}

function playerAttack(){
  const p=arena.player; if(p.atkCd>0||arena.over) return;
  const M=p.stats;
  p.atkCd = 0.42 / M.atk;
  p.anim.attack=1;
  // auto-orient toward the nearest rival in range (mobile friendly)
  let best=null, bd=4.2;
  for(const e of arena.enemies){ if(e.dead) continue; const d=Math.hypot(e.pos.x-p.pos.x, e.pos.z-p.pos.z); if(d<bd){bd=d; best=e;} }
  if(best) p.facing = Math.atan2(best.pos.x-p.pos.x, best.pos.z-p.pos.z);
  Audio.sfx('swing');
  const reach = 2.4, arc = Math.cos(0.95);
  let hits=0;
  for(const e of arena.enemies){
    if(e.dead) continue;
    const dx=e.pos.x-p.pos.x, dz=e.pos.z-p.pos.z; const d=Math.hypot(dx,dz);
    if(d > reach + (e.boss?1.0:0.4)) continue;
    const dot=(dx/d)*Math.sin(p.facing)+(dz/d)*Math.cos(p.facing);
    if(dot < arc && d>1.0) continue;
    const crit = Math.random() < (profile.mat==='cristal'?0.3:0.1);
    let dmg = (14 + Math.random()*6) * M.dano * (crit? M.crit*1.0+0.5 : 1) * (1 + Math.min(arena.combo,20)*0.02);
    dmg=Math.round(dmg);
    e.hp-=dmg; e.flash=0.12; hits++;
    const kb = (e.boss? 2.5 : 7) * (crit?1.4:1);
    e.knock.set(dx/d*kb, 0, dz/d*kb); e.stun=0.28;
    PW.flashPalo(e,true);
    burst(e.pos.x, 1.3*e.scale, e.pos.z, crit?0xfff0a0:0xffa040, crit?14:8, 5, 0.45);
    floatText(e.pos.x, 2.4*e.scale, e.pos.z, (crit?'¡'+dmg+'!':''+dmg), crit?'#fff4b0':'#ffd86b');
    arena.combo++; arena.comboT=2.2;
    if(e.hp<=0) killEnemy(e);
  }
  if(hits){ Audio.sfx(hits>1?'crit':'hit'); G.shake=0.15; }
}

function killEnemy(e){
  e.dead=true; e.deadT=0; arena.kills++;
  const pts=Math.round((e.boss?500:50+arena.wave*5) * PT.MATERIALS[profile.mat].pts * (1+Math.min(arena.combo,30)*0.05));
  arena.score+=pts;
  floatText(e.pos.x, 2.8*e.scale, e.pos.z, '+'+pts, '#9fffa0');
  quip(e.pos.x, 3.6*e.scale, e.pos.z, e.boss? pick(BOSS_KO_QUIPS) : pick(KO_QUIPS), '#ffe9a8');
  burst(e.pos.x, 1.0, e.pos.z, 0xffcc66, e.boss?40:14, 6, 0.8);
  Audio.sfx('ko');
  if(e.boss || Math.random()<0.28) spawnPickup(e.pos.x, e.pos.z);
}

function updateArena(dt){
  const p=arena.player; if(!p) return;
  arena.time+=dt;
  const M=p.stats;
  const ax=axis();
  // movement relative to camera (camera behind player along +z offset)
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd); fwd.y=0; fwd.normalize();
  const right = new THREE.Vector3(-fwd.z, 0, fwd.x); // screen right
  const mv = new THREE.Vector3().addScaledVector(right, ax.x).addScaledVector(fwd, -ax.y);
  const moving = mv.lengthSq()>0.01;
  if(moving) mv.normalize();
  let speed = 7.2*M.vel;

  // dash
  p.dashCd-=dt;
  if(consume('c') && p.dashCd<=0 && !arena.over){
    p.dashT=0.22; p.dashCd=0.9/ (M.dash||1); p.inv=Math.max(p.inv,0.3);
    if(moving) p.dashDir=mv.clone(); else p.dashDir=new THREE.Vector3(Math.sin(p.facing),0,Math.cos(p.facing));
    Audio.sfx('dash'); burst(p.pos.x,0.4,p.pos.z,0xaaddff,8,3,0.4);
  }
  // jump
  if(consume('b') && p.pos.y<=0.001 && !arena.over){ p.vy=8.2*Math.sqrt(M.salto); Audio.sfx('jump'); }
  if(consume('a')) playerAttack();
  if((G.btn.a || G.keys['j'] || G.keys['z']) && p.atkCd<=0) playerAttack(); // hold to keep swinging

  p.vy-=22*dt; p.pos.y+=p.vy*dt; if(p.pos.y<0){p.pos.y=0; p.vy=0;}
  if(p.dashT>0){ p.dashT-=dt; p.pos.addScaledVector(p.dashDir, 20*M.dash*dt); burst(p.pos.x,0.6,p.pos.z,0xbbeeff,1,1,0.25); }
  else if(!arena.over){ p.pos.addScaledVector(mv, speed*ax.l*dt * (p.pos.y>0?0.9:1)); }
  if(moving && p.anim.attack<=0){ const target=Math.atan2(mv.x,mv.z); p.facing = lerpAngle(p.facing, target, Math.min(1,dt*14)); }
  collideWorld(p.pos, 0.45);
  p.atkCd-=dt; p.inv-=dt; p.hurt-=dt;

  p.root.position.copy(p.pos); p.root.rotation.y=p.facing;
  PW.animatePalo(p, dt, moving?ax.l:0, {airborne:p.pos.y>0.05, atkSpeed:M.atk});
  if(p.hurt>0){ p.body.rotation.z=Math.sin(p.hurt*40)*0.12; } else p.body.rotation.z=0;
  p.root.visible = !(p.inv>0 && Math.floor(p.inv*14)%2===0);

  // combo
  if(arena.comboT>0){ arena.comboT-=dt; if(arena.comboT<=0) arena.combo=0; }
  $('combo').textContent = arena.combo>1 ? arena.combo+(arena.combo>=8?' COMBO ¡SIN PIEDAD!':' COMBO') : '';

  // spawn queue
  if(arena.spawnQueue>0){
    arena.spawnT-=dt;
    if(arena.spawnT<=0){
      const boss = arena.bossWave && arena.spawnQueue===1+Math.floor(arena.wave/3);
      spawnEnemy(boss); arena.spawnQueue--; arena.spawnT=0.6;
    }
  }

  // enemies
  let alive=0;
  for(let i=arena.enemies.length-1;i>=0;i--){
    const e=arena.enemies[i];
    if(e.dead){
      e.deadT+=dt; e.root.rotation.x = -Math.min(1,e.deadT*3)*Math.PI/2; e.root.position.y = Math.sin(Math.min(1,e.deadT*3)*Math.PI)*0.3;
      if(e.flash>0){ e.flash-=dt; if(e.flash<=0) PW.flashPalo(e,false);} 
      if(e.deadT>1.4){ e.root.scale.setScalar(e.scale*Math.max(0.01,1-(e.deadT-1.4)*2)); }
      if(e.deadT>2.0){ scene.remove(e.root); arena.enemies.splice(i,1); }
      continue;
    }
    alive++;
    if(e.flash>0){ e.flash-=dt; if(e.flash<=0) PW.flashPalo(e,false); }
    e.stun-=dt; e.atkCd-=dt;
    const dx=p.pos.x-e.pos.x, dz=p.pos.z-e.pos.z; const d=Math.hypot(dx,dz)||0.001;
    let sp=0;
    if(e.stun>0){ e.pos.addScaledVector(e.knock, dt); e.knock.multiplyScalar(Math.max(0,1-dt*6)); }
    else if(!arena.over){
      if(d > e.reach*0.8){ e.pos.x+=dx/d*e.speed*dt; e.pos.z+=dz/d*e.speed*dt; sp=1; }
      // separation
      for(const o of arena.enemies){ if(o===e||o.dead) continue; const ox=e.pos.x-o.pos.x, oz=e.pos.z-o.pos.z; const od=Math.hypot(ox,oz); const min=(e.scale+o.scale)*0.6; if(od<min && od>0.001){ e.pos.x+=ox/od*(min-od)*0.5; e.pos.z+=oz/od*(min-od)*0.5; } }
      if(d <= e.reach && e.atkCd<=0){
        e.atkCd = e.boss? 1.6 : 1.3+Math.random()*0.5;
        e.anim.attack=1;
        // delayed hit check
        e.pendingHit=0.25;
      }
      if(e.pendingHit!==undefined && e.pendingHit>0){
        e.pendingHit-=dt;
        if(e.pendingHit<=0){
          const dd=Math.hypot(p.pos.x-e.pos.x,p.pos.z-e.pos.z);
          if(dd<=e.reach+0.5 && p.inv<=0 && p.pos.y<1.2 && !arena.over){
            const dmg=Math.round(e.dmg);
            arena.hp-=dmg; p.inv=0.8; p.hurt=0.3; arena.combo=0;
            const kx=(p.pos.x-e.pos.x)/dd, kz=(p.pos.z-e.pos.z)/dd;
            p.pos.x+=kx*1.2; p.pos.z+=kz*1.2;
            Audio.sfx('hurt'); G.shake=0.3; burst(p.pos.x,1.4,p.pos.z,0xff5533,10,4,0.5);
            floatText(p.pos.x,2.6,p.pos.z,'-'+dmg,'#ff7a5a');
            if(Math.random()<0.5) quip(p.pos.x, 3.5, p.pos.z, pick(HURT_QUIPS), '#ffb0a0');
            if(arena.hp<=0){ arena.hp=0; gameOverArena(); }
          }
        }
      }
    }
    e.facing=Math.atan2(dx,dz);
    collideWorld(e.pos, 0.45*e.scale);
    e.root.position.copy(e.pos); e.root.rotation.y=e.facing;
    PW.animatePalo(e, dt, sp, {});
  }

  // pickups
  for(let i=arena.pickups.length-1;i>=0;i--){
    const k=arena.pickups[i]; k.t+=dt; k.s.position.y=0.8+Math.sin(k.t*4)*0.15; const s=1.1+Math.sin(k.t*6)*0.15; k.s.scale.set(s,s,1);
    if(Math.hypot(p.pos.x-k.x,p.pos.z-k.z)<1.3){
      const heal=Math.round(arena.maxhp*0.25); arena.hp=Math.min(arena.maxhp, arena.hp+heal);
      floatText(p.pos.x,2.6,p.pos.z,'+'+heal,'#7dff8a'); quip(p.pos.x,3.5,p.pos.z, pick(['Brasa curativa: sabe a infancia','Calientito como un abrazo falso']), '#b0ffb8'); Audio.sfx('pickup'); burst(k.x,0.8,k.z,0x66ff88,10,3,0.5);
      scene.remove(k.s); arena.pickups.splice(i,1); continue;
    }
    if(k.t>18){ scene.remove(k.s); arena.pickups.splice(i,1); }
  }

  // wave clear
  if(arena.spawnQueue===0 && alive===0 && !arena.over){
    arena.waveDelay+=dt;
    if(arena.waveDelay>2.0){ arena.waveDelay=0; arena.score+=Math.round(100*arena.wave*PT.MATERIALS[profile.mat].pts); nextWave(); }
  } else arena.waveDelay=0;

  // camera follow
  const camDist = 8.5, camH=5.2;
  // camera sits behind player relative to center? use fixed orientation: camera from outside looking toward center-ish
  const dirx=p.pos.x, dirz=p.pos.z; const dl=Math.hypot(dirx,dirz);
  let bx=0, bz=1; if(dl>1.5){ bx=dirx/dl; bz=dirz/dl; }
  const tx=p.pos.x+bx*camDist, tz=p.pos.z+bz*camDist;
  camera.position.x += (tx-camera.position.x)*Math.min(1,dt*3.2);
  camera.position.z += (tz-camera.position.z)*Math.min(1,dt*3.2);
  camera.position.y += (camH+p.pos.y*0.5-camera.position.y)*Math.min(1,dt*3);
  camera.lookAt(p.pos.x*0.85, 1.4, p.pos.z*0.85);

  // HUD
  $('hudTL').innerHTML = '❤️ '+Math.ceil(arena.hp)+' / '+arena.maxhp+'<div id="hpWrap"><div id="hpBar" class="'+(arena.hp/arena.maxhp<0.3?'low':'')+'" style="width:'+(arena.hp/arena.maxhp*100)+'%"></div></div><div style="font-size:11px;margin-top:2px">'+PT.MATERIALS[profile.mat].name+' · '+PT.MATERIALS[profile.mat].desc+'</div>';
  $('hudTR').innerHTML = 'OLEADA '+arena.wave+'<br>PUNTOS '+arena.score+'<br><span style="font-size:11px">K.O. '+arena.kills+'</span>';
  const boss=arena.enemies.find(e=>e.boss&&!e.dead);
  document.body.classList.toggle('bossmode', !!boss);
  if(boss){ $('bossWrap').classList.remove('hidden'); $('bossFill').style.width=(boss.hp/boss.maxhp*100)+'%'; } else $('bossWrap').classList.add('hidden');
}

function gameOverArena(){
  arena.over=true; Audio.sfx('lose');
  const best=store.get('bestFight',0); if(arena.wave>best) store.set('bestFight',arena.wave);
  setTimeout(()=>{
    $('resultTitle').textContent=pick(['¡TE VOLVIERON LEÑA!','¡RECICLADO COMO LEÑA!','¡A LA FOGATA CON UNA SONRISA!']);
    $('resultBody').innerHTML='<i>Crisis existencial en 3... 2... 1...</i><br>Llegaste a la <b>oleada '+arena.wave+'</b><br>Puntos: <b>'+arena.score+'</b> · K.O.: <b>'+arena.kills+'</b><br>Mejor: oleada '+store.get('bestFight',0)+'<br><small>Tu Palo volverá. La madera siempre vuelve… en forma de mesa.</small>';
    openModal('resultModal'); G.lastMode='arena';
  }, 900);
}

/* ======================= KART: Carrera de Karts ======================= */
const kart = { list:[], laps:3, time:0, started:false, countdown:0, over:false, bestLap:0, playerLapStart:0, finished:0 };
const KART_COLORS = [0xff4444, 0x44aaff, 0x66dd55];

function trackProgress(x,z){
  // find t by angle approximation then refine
  let a=Math.atan2(z/env.trackB, x/env.trackA); if(a<0) a+=Math.PI*2;
  let t=a/(Math.PI*2);
  let best=t, bd=1e9;
  for(let k=-6;k<=6;k++){ const tt=t+k*0.004; const p=PW.trackPoint(tt); const d=(p.x-x)*(p.x-x)+(p.z-z)*(p.z-z); if(d<bd){bd=d;best=tt;} }
  best = best-Math.floor(best);
  return {t:best, dist:Math.sqrt(bd)};
}
function lateralOffset(x,z,t){
  const p=PW.trackPoint(t); const tn=PW.trackPoint(t+0.001);
  let tx=tn.x-p.x, tz=tn.z-p.z; const l=Math.hypot(tx,tz); tx/=l; tz/=l;
  // right normal
  const nx=tz, nz=-tx;
  return (x-p.x)*nx+(z-p.z)*nz;
}

function makeKartRacer(isPlayer, idx){
  let palo;
  if(isPlayer) palo=spawnPlayerPalo(false);
  else {
    const mats=PT.MAT_ORDER.filter(m=>true); const mat=mats[(idx*2+1)%mats.length];
    palo=PW.createPalo({mat, face:RIVAL_FACES[idx%RIVAL_FACES.length], seed:idx*7+2, outfit: idx===0? profile.outfit : 'clasico', robe: idx===0? profile.robe : 'azul'});
  }
  const k=PW.createKart(palo, isPlayer? 0xb8302a : [0x2a6ad8,0x3a9a3a,0xd8a020][(idx-1)%3]);
  k.isPlayer=isPlayer; k.idx=idx;
  k.speed=0; k.heading=0; k.lap=0; k.prog=0; k.lastT=0; k.boost=0; k.lapStart=0; k.best=0; k.finished=false; k.finishTime=0; k.finishOrder=0;
  k.off=0; k.aiLane=(idx-2)*2.2; k.wob=Math.random()*6;
  scene.add(k.group);
  return k;
}

function startKart(){
  cleanupModes();
  G.state='kart'; Audio.setMode('kart');
  env.fortress.visible=true; env.track.visible=true; preview.root.visible=false; pedestal.visible=false; previewGlow.visible=false;
  kart.list=[]; kart.time=0; kart.started=false; kart.countdown=3.6; kart.over=false; kart.finished=0; kart.lastCount=-1;
  for(let i=0;i<4;i++){
    const k=makeKartRacer(i===0, i);
    // grid behind start line
    const row=Math.floor(i/2), col=i%2;
    const t = 1 - 0.012 - row*0.018;
    const off = col? 2.6 : -2.6;
    const p=PW.trackPoint(t, off);
    k.group.position.copy(p); k.heading=PW.trackTangent(t); k.group.rotation.y=k.heading;
    const pr=trackProgress(p.x,p.z); k.lastT=pr.t; k.prog = pr.t-1; // negative before start
    kart.list.push(k);
  }
  $('menu').classList.add('hidden'); $('hud').classList.remove('hidden'); $('touch').classList.remove('hidden');
  $('btnA').textContent='ACELERAR'; $('btnB').textContent='FRENO'; $('btnC').textContent='TURBO';
  $('btnC').dataset.uses = kart.list[0].turbos = 3;
  $('keyHint').textContent='WASD / Flechas: manejar · J / ↑: acelerar · Espacio: freno/derrape · K / Shift: turbo · ESC: pausa';
  const p=kart.list[0].group.position; camera.position.set(p.x, 5, p.z-10);
  banner('¡PREPÁRATE!', 1200);
}

function kartPosition(k){
  const sorted=[...kart.list].sort((a,b)=>{
    if(a.finished&&b.finished) return a.finishOrder-b.finishOrder;
    if(a.finished) return -1; if(b.finished) return 1;
    return b.prog-a.prog; });
  return sorted.indexOf(k)+1;
}

function updateKart(dt){
  const M=PT.MATERIALS[profile.mat];
  // countdown
  if(!kart.started){
    kart.countdown-=dt;
    const c=Math.ceil(kart.countdown-0.6);
    if(c!==kart.lastCount && c>=0){ kart.lastCount=c; if(c>0){ banner(''+c, 800); Audio.sfx('count'); } else { banner('¡YA! · Atropella con cariño', 1000); Audio.sfx('go'); kart.started=true; kart.time=0; kart.list.forEach(k=>k.lapStart=0); } }
  } else if(!kart.over) kart.time+=dt;

  const player=kart.list[0];
  for(const k of kart.list){
    let accel=false, brake=false, steer=0, turbo=false;
    if(k.isPlayer){
      const ax=axis();
      steer = ax.x; // joystick right -> turn right (heading decreases? see below)
      accel = kart.started && !k.finished && (G.btn.a || G.keys['j'] || G.keys['arrowup'] || G.keys['w'] || ax.y<-0.3);
      brake = G.btn.b || G.keys[' '] || G.keys['arrowdown'] || G.keys['s'] || ax.y>0.5;
      turbo = consume('c');
      if(!kart.started || k.finished){ steer = ax.x; }
      if(k.finished){ accel=true; steer = k.aiSteer||0; autoDrive(k, dt, (s)=>{steer=s;}); }
    } else {
      
      accel = kart.started && !k.finished;
      autoDrive(k, dt, (s)=>{steer=s;});
      if(k.finished) accel=true;
      // AI turbo on straights occasionally
      if(kart.started && Math.random()<dt*0.08 && k.boost<=0) k.boost=1.0;
    }
    if(k.isPlayer && turbo && k.turbos>0 && kart.started && !k.finished){ k.turbos--; k.boost=1.6; Audio.sfx('boost'); burst(k.group.position.x,0.6,k.group.position.z,0xffe070,14,4,0.5); }

    // physics
    let aiMul = (0.86 + k.idx*0.015);
    if(!k.isPlayer && kart.list[0]){ const gap=kart.list[0].prog-k.prog; aiMul *= Math.max(0.86, Math.min(1.08, 1+gap*0.6)); }
    const baseMax = 21 * (k.isPlayer? (0.9 + M.vel*0.1) : aiMul);
    const maxSpeed = baseMax * (k.boost>0? 1.38 : 1);
    if(k.boost>0) k.boost-=dt;
    // check off-track
    const pr=trackProgress(k.group.position.x, k.group.position.z);
    const offTrack = pr.dist > env.trackHalfW;
    const grip = offTrack? 0.55 : 1;
    if(accel){ k.speed += 16*dt*(k.boost>0?1.6:1); }
    else { k.speed -= 6*dt; }
    if(brake){ k.speed -= 22*dt; }
    k.speed -= k.speed* (offTrack? 1.6 : 0.25) * dt; // drag
    const lim = offTrack? maxSpeed*0.55 : maxSpeed;
    if(k.speed>lim) k.speed -= (k.speed-lim)*3*dt;
    if(k.speed< (brake? -6:0)) k.speed = brake? -6:0;
    if(!accel && !brake && Math.abs(k.speed)<0.3) k.speed=0;

    // steering: stronger at speed, drift when braking at speed
    const drift = brake && Math.abs(k.speed)>8;
    const turnRate = (1.9 + (drift?0.9:0)) * Math.min(1, Math.abs(k.speed)/6) * grip * (k.speed<0?-1:1);
    k.steerVis = (k.steerVis||0) + (steer-(k.steerVis||0))*Math.min(1,dt*10);
    k.heading += k.steerVis * turnRate * dt;
    if(k.isPlayer && !k.finished){
      // light steering assist: follow the track curvature when the player isn't steering hard (mobile friendly)
      const pra=trackProgress(k.group.position.x,k.group.position.z);
      const la = PW.trackPoint(pra.t + 0.018 + Math.abs(k.speed)*0.0009, Math.max(-3, Math.min(3, lateralOffset(k.group.position.x,k.group.position.z,pra.t)*0.3)));
      const tan=Math.atan2(la.x-k.group.position.x, la.z-k.group.position.z);
      let d=tan-k.heading; while(d>Math.PI) d-=Math.PI*2; while(d<-Math.PI) d+=Math.PI*2;
      const assist = Math.abs(steer)<0.15 ? 4.0 : 1.2;
      if(Math.abs(d)<1.2 && k.speed>0.5) k.heading += d*Math.min(1, dt*assist);
    }
    k.group.position.x += Math.sin(k.heading)*k.speed*dt;
    k.group.position.z += Math.cos(k.heading)*k.speed*dt;
    // drift slide visual
    k.group.rotation.y = k.heading + (drift? k.steerVis*0.35 : 0);
    k.group.rotation.z = -k.steerVis*Math.min(1,Math.abs(k.speed)/15)*0.12;
    if(drift && Math.random()<0.5) burst(k.group.position.x-Math.sin(k.heading),0.2,k.group.position.z-Math.cos(k.heading),0xccaa77,1,1,0.35);

    // barriers: keep within track bounds +- (HW+2)
    const pr2=trackProgress(k.group.position.x, k.group.position.z);
    const lat=lateralOffset(k.group.position.x,k.group.position.z,pr2.t);
    const bound=env.trackHalfW+1.6;
    if(Math.abs(lat)>bound){
      const p=PW.trackPoint(pr2.t, Math.sign(lat)*bound);
      k.group.position.x=p.x; k.group.position.z=p.z; k.speed*=0.7;
      if(k.isPlayer) { Audio.sfx('bump'); G.shake=0.12; }
    }
    // boost pads
    for(const b of env.boostPads){ if(Math.hypot(k.group.position.x-b.x,k.group.position.z-b.z)<b.r && k.padCd<=0){ k.boost=Math.max(k.boost,1.3); k.padCd=1.5; if(k.isPlayer){Audio.sfx('boost'); banner(pick(['¡IMPULSO!','¡TURBO CON TRAUMA!','¡A TODA ASTILLA!']),700);} burst(b.x,0.5,b.z,0xffe070,12,4,0.5);} }
    if(k.padCd>0) k.padCd-=dt;

    // laps: progress tracking
    let t=pr2.t; let dt_=t-k.lastT; if(dt_>0.5) dt_-=1; if(dt_<-0.5) dt_+=1;
    k.prog += dt_; k.lastT=t;
    const lapNow=Math.floor(k.prog);
    if(lapNow>k.lap && kart.started){
      const lapT=kart.time-k.lapStart; k.lapStart=kart.time;
      if(k.lap>=0 && lapT>5){ if(!k.best||lapT<k.best) k.best=lapT; }
      k.lap=lapNow;
      if(k.isPlayer){
        if(k.best){ const bl=store.get('bestLap',0); if(!bl||k.best<bl) store.set('bestLap',k.best); }
        Audio.sfx('lap');
        if(k.lap<kart.laps) banner(k.lap===kart.laps-1? '¡VUELTA FINAL! · Última oportunidad de decepcionar a tu familia' : 'VUELTA '+(k.lap+1)+'/'+kart.laps+' · '+pick(LAP_QUIPS), 1700);
      }
      if(k.lap>=kart.laps && !k.finished){
        k.finished=true; k.finishTime=kart.time; kart.finished++; k.finishOrder=kart.finished;
        if(k.isPlayer) finishKartRace();
      }
    }
    if(k.prog< -0.5) { /* nothing */ }

    // visuals
    k.wheels.forEach(w=>{ w.w.rotation.x += k.speed*dt*2.4; if(w.front) w.g.rotation.y = k.steerVis*0.5; });
    PW.animatePalo(k.palo, dt, 0, {sitting:true});
    k.palo.body.rotation.z = -k.steerVis*0.15;
    if(k.boost>0 && Math.random()<0.6) burst(k.group.position.x-Math.sin(k.heading)*1.4,0.5,k.group.position.z-Math.cos(k.heading)*1.4,0xffaa33,1,1.5,0.3);
  }
  if(!kart.started){ consume('c'); }

  // kart-kart collisions
  for(let i=0;i<kart.list.length;i++) for(let j=i+1;j<kart.list.length;j++){
    const a=kart.list[i].group.position, b=kart.list[j].group.position;
    const dx=b.x-a.x, dz=b.z-a.z; const d=Math.hypot(dx,dz);
    if(d<2.0 && d>0.001){
      const push=(2.0-d)/2; a.x-=dx/d*push; a.z-=dz/d*push; b.x+=dx/d*push; b.z+=dz/d*push;
      const tmp=kart.list[i].speed; kart.list[i].speed=kart.list[i].speed*0.85+kart.list[j].speed*0.1; kart.list[j].speed=kart.list[j].speed*0.85+tmp*0.1;
    }
  }

  // camera chase
  const kp=player.group.position;
  const cd=8.2, ch=4.2;
  const tx=kp.x-Math.sin(player.heading)*cd, tz=kp.z-Math.cos(player.heading)*cd;
  camera.position.x += (tx-camera.position.x)*Math.min(1,dt*4);
  camera.position.z += (tz-camera.position.z)*Math.min(1,dt*4);
  camera.position.y += (ch-camera.position.y)*Math.min(1,dt*4);
  camera.lookAt(kp.x+Math.sin(player.heading)*4, 1.2, kp.z+Math.cos(player.heading)*4);

  // HUD
  const pos=kartPosition(player);
  const posTxt=['','1°','2°','3°','4°'][pos];
  const lapShown=Math.min(kart.laps, Math.max(0,player.lap)+1);
  const curLap = kart.started? kart.time-player.lapStart : 0;
  $('hudTL').innerHTML='<span style="font-size:22px;color:#ffd86b">'+posTxt+'</span> <span style="font-size:11px">/ 4</span><br>VUELTA '+lapShown+'/'+kart.laps;
  $('hudTR').innerHTML='TIEMPO '+fmtTime(kart.started?kart.time:0)+'<br>VUELTA '+fmtTime(curLap)+'<br><span style="font-size:11px">MEJOR '+(player.best?fmtTime(player.best):(store.get('bestLap',0)?fmtTime(store.get('bestLap',0)):'—'))+'</span><br><span style="font-size:11px">TURBO x'+player.turbos+'</span>';
  $('btnC').textContent='TURBO x'+player.turbos;
}

function autoDrive(k, dt, setSteer){
  k.wob+=dt;
  // look ahead
  const pr=trackProgress(k.group.position.x,k.group.position.z);
  const look=0.035+Math.abs(k.speed)*0.0012;
  const lane = k.isPlayer? 0 : k.aiLane + Math.sin(k.wob*0.7)*0.8;
  const target=PW.trackPoint(pr.t+look, lane);
  const want=Math.atan2(target.x-k.group.position.x, target.z-k.group.position.z);
  let diff=want-k.heading; while(diff>Math.PI) diff-=Math.PI*2; while(diff<-Math.PI) diff+=Math.PI*2;
  setSteer(Math.max(-1,Math.min(1,diff*2.2)));
}

function finishKartRace(){
  kart.over=true;
  const p=kart.list[0]; const pos=p.finishOrder;
  Audio.sfx(pos===1?'win':'lap');
  setTimeout(()=>{
    $('resultTitle').textContent = pos===1? '¡GANASTE!' : '¡META! '+['','1°','2°','3°','4°'][pos]+' LUGAR';
    const kartQuip = pos===1? 'Aplastaste sus sueños con una sonrisa 🏆' : pos===2? 'Segundo lugar: el primero de los perdedores.' : 'Atropellado con cariño… pero por los demás.';
    const order=[...kart.list].sort((a,b)=>kartPosition(a)-kartPosition(b)).map(k=>(kartPosition(k))+'° '+(k.isPlayer?'TÚ ('+PT.MATERIALS[profile.mat].name+')':'Rival '+k.idx)+(k.finished?' · '+fmtTime(k.finishTime):' · en carrera')).join('<br>');
    $('resultBody').innerHTML='<i>'+kartQuip+'</i><br>Tiempo total: <b>'+fmtTime(p.finishTime)+'</b><br>Mejor vuelta: <b>'+(p.best?fmtTime(p.best):'—')+'</b><br>Récord: '+(store.get('bestLap',0)?fmtTime(store.get('bestLap',0)):'—')+'<br><br>'+order;
    openModal('resultModal'); G.lastMode='kart';
  }, 1500);
}

function fmtTime(s){ if(!s||s<0) s=0; const m=Math.floor(s/60); const r=s-m*60; return m+':'+(r<10?'0':'')+r.toFixed(2); }
function lerpAngle(a,b,t){ let d=b-a; while(d>Math.PI) d-=Math.PI*2; while(d<-Math.PI) d+=Math.PI*2; return a+d*t; }

/* ======================= cleanup / flow ======================= */
function cleanupModes(){
  if(arena.player){ scene.remove(arena.player.root); arena.player=null; }
  arena.enemies.forEach(e=>scene.remove(e.root)); arena.enemies=[];
  arena.pickups.forEach(k=>scene.remove(k.s)); arena.pickups=[];
  kart.list.forEach(k=>scene.remove(k.group)); kart.list=[];
  clearFx();
  $('bossWrap').classList.add('hidden'); $('combo').textContent='';
  closeModal('resultModal'); closeModal('pauseModal'); closeModal('creatorModal');
  G.paused=false;
}
function goMenu(){
  cleanupModes();
  G.state='menu'; Audio.setMode('menu');
  env.track.visible=false; env.fortress.visible=true;
  preview.root.visible=true; pedestal.visible=true; previewGlow.visible=true;
  PW.setPaloLook(preview, profile.mat, profile.face, faceImg(), profile.outfit, profile.robe);
  $('menu').classList.remove('hidden'); $('hud').classList.add('hidden'); $('touch').classList.add('hidden');
  joyReset();
}
function togglePause(){
  if(G.state==='menu') return;
  if(!$('resultModal').classList.contains('hidden')) return;
  G.paused=!G.paused;
  if(G.paused){ $('pauseNote').textContent = G.state==='arena'? 'Pelea de la Fogata · Oleada '+arena.wave : 'Carrera de Karts'; openModal('pauseModal'); }
  else closeModal('pauseModal');
}
$('pauseBtn').onclick=togglePause;
$('resumeBtn').onclick=()=>{ G.paused=false; closeModal('pauseModal'); };
$('quitBtn').onclick=goMenu;
$('resultMenuBtn').onclick=goMenu;
$('retryBtn').onclick=()=>{ if(G.lastMode==='kart') startKart(); else startArena(); };
$('btnFight').onclick=()=>{ Audio.init(); Audio.sfx('click'); startArena(); };
$('btnKart').onclick=()=>{ Audio.init(); Audio.sfx('click'); startKart(); };

/* in-match creator: reuse creator panel */
const creatorHome = $('creator').parentNode;
function openCreator(){
  const box=$('creatorModalBox');
  box.appendChild($('creator'));
  let row=box.querySelector('.closeRow');
  if(!row){ row=document.createElement('div'); row.className='closeRow'; const b=document.createElement('button'); b.className='btn'; b.textContent='LISTO'; b.onclick=closeCreator; row.appendChild(b); box.appendChild(row); }
  closeModal('pauseModal'); closeModal('resultModal');
  openModal('creatorModal');
  G.creatorOpen=true; G.paused=true;
  preview.root.visible=true; pedestal.visible = (G.state==='menu');
}
function closeCreator(){
  creatorHome.insertBefore($('creator'), $('menuBtns'));
  closeModal('creatorModal'); G.creatorOpen=false;
  if(G.state==='menu'){ G.paused=false; return; }
  // apply new look to player
  if(G.state==='arena' && arena.player){
    PW.setPaloLook(arena.player, profile.mat, profile.face, faceImg(), profile.outfit, profile.robe);
    applyStats(arena.player);
    const M=PT.MATERIALS[profile.mat]; const ratio=arena.hp/arena.maxhp; arena.maxhp=Math.round(100*M.vida); arena.hp=Math.max(1,Math.round(arena.maxhp*ratio));
  }
  if(G.state==='kart' && kart.list[0]){ PW.setPaloLook(kart.list[0].palo, profile.mat, profile.face, faceImg(), profile.outfit, profile.robe); }
  preview.root.visible=false;
  G.paused=false;
}
$('pauseCreatorBtn').onclick=openCreator;
$('resultCreatorBtn').onclick=()=>{ G.creatorFromResult=true; openCreator(); };
const _closeCreatorOrig = closeCreator;
closeCreator = function(){
  const fromResult=G.creatorFromResult; G.creatorFromResult=false;
  _closeCreatorOrig();
  if(fromResult && G.state!=='menu'){ openModal('resultModal'); G.paused=true; }
};

/* ======================= menu camera & preview ======================= */
function updateMenu(dt){
  const t=G.time;
  preview.root.rotation.y = Math.sin(G.time*0.8)*0.6;
  PW.animatePalo(preview, dt, 0.15, {});
  // occasional idle swing
  if(Math.floor(t/3)!==Math.floor((t-dt)/3)) preview.anim.attack=1;
  const portrait = camera.aspect<0.8;
  const desktop = window.innerWidth>=900 && window.innerHeight>=560;
  preview.root.position.set(0, 0.5, 6);
  pedestal.position.set(0,0.25,6);
  previewGlow.position.set(2,4,9);
  let cx, cy, cz, lx, ly;
  if(desktop){ cx=Math.sin(t*0.1)*0.6; cy=3.4; cz=15.5; lx=0; ly=1.5; }
  else if(portrait){ cx=0; cy=2.6; cz=13.2; lx=0; ly=-3.0; }
  else { cx=0; cy=3.2; cz=15.5; lx=0; ly=0.4; }
  camera.position.x += (cx-camera.position.x)*Math.min(1,dt*3);
  camera.position.y += (cy-camera.position.y)*Math.min(1,dt*3);
  camera.position.z += (cz-camera.position.z)*Math.min(1,dt*3);
  camera.lookAt(lx, ly, 0);
}
function updateCreatorCam(dt){
  preview.root.rotation.y = Math.sin(G.time*0.8)*0.6;
  PW.animatePalo(preview, dt, 0.1, {});
  const portrait = camera.aspect<0.8;
  const desktop = window.innerWidth>=900 && window.innerHeight>=560;
  const inMatch = G.state!=='menu';
  preview.root.position.set(0, inMatch?0:0.5, 6); pedestal.position.set(0,0.25,6); pedestal.visible = !inMatch;
  previewGlow.position.set(2,4,9);
  if(desktop){ camera.position.lerp(new THREE.Vector3(-2.2, 2.8, 13.5), Math.min(1,dt*3)); camera.lookAt(-2.2, 1.5, 6); }
  else if(portrait){ camera.position.lerp(new THREE.Vector3(0, 2.6, 12.5), Math.min(1,dt*3)); camera.lookAt(0, inMatch? -0.2 : 0.2, 6); }
  else { camera.position.lerp(new THREE.Vector3(0, 3.0, 13), Math.min(1,dt*3)); camera.lookAt(0, 0.2, 6); }
}

/* ======================= main loop ======================= */
let last=performance.now();
let frames=0, fpsT=0, fps=60;
function loop(now){
  requestAnimationFrame(loop);
  let dt=(now-last)/1000; last=now; if(dt>0.05) dt=0.05;
  G.time+=dt;
  PW.updateWorld(env, G.time, dt);
  if(!G.paused){
    if(G.state==='menu') updateMenu(dt);
    else if(G.state==='arena') updateArena(dt);
    else if(G.state==='kart') updateKart(dt);
    updateFx(dt);
  } else if(G.creatorOpen){ updateCreatorCam(dt); }
  // clear unconsumed presses each frame for modes not reading them
  if(G.state==='menu'){ G.press.a=G.press.b=G.press.c=false; }
  if(G.shake>0){ G.shake-=dt; camera.position.x+=(Math.random()-0.5)*G.shake*1.2; camera.position.y+=(Math.random()-0.5)*G.shake*1.2; }
  renderer.render(scene, camera);
  frames++; fpsT+=dt; if(fpsT>1){ fps=frames/fpsT; frames=0; fpsT=0; }
}
loadCustomFromStore(()=>{ loadDrawFromStore(()=>{
  if(store.get('face',null)) profile.face=store.get('face','clasico');
  if(profile.face==='custom' && !profile.customImg) profile.face='sonrisa';
  if(profile.face==='dibujo' && !profile.drawImg) profile.face='sonrisa';
  refreshLook(); goMenu(); $('loading').classList.add('hidden');
  if(!store.get('storySeen', false)) Story.open(0);
}); });
requestAnimationFrame(loop);

// expose for testing
window.PALU = { G, arena, kart, profile, startArena, startKart, goMenu, get fps(){return fps;}, renderer, scene, camera, env, preview };
})();
