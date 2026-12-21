/* PALU — texturas procedurales (canvas). Sin assets externos. */
(function(){
"use strict";
const T = {};
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function rnd(seed){let s=seed>>>0;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};}

T.MATERIALS = {
 madera:{name:'Madera',desc:'Nació para ser mueble',vel:1.00,vida:1.00,dano:1.00,atk:1.00,dash:1.00,salto:1.00,crit:1.00,pts:1.00,metal:0.0,shine:10,
   stats:'vel 100% · vida 100% · daño 100%'},
 piedra:{name:'Piedra',desc:'Dura por fuera, puro trauma por dentro',vel:0.84,vida:1.45,dano:1.15,atk:0.90,dash:0.9,salto:0.9,crit:1.00,pts:1.00,metal:0.0,shine:4,
   stats:'vida 145% · daño 115% · vel 84%'},
 hierro:{name:'Hierro',desc:'Se oxida de tanto llorar',vel:0.92,vida:1.25,dano:1.30,atk:1.00,dash:1.0,salto:0.95,crit:1.00,pts:1.00,metal:0.55,shine:40,
   stats:'vida 125% · daño 130% · vel 92%'},
 cobre:{name:'Cobre',desc:'Rápido como un chisme familiar',vel:1.12,vida:0.95,dano:0.95,atk:1.35,dash:1.35,salto:1.0,crit:1.00,pts:1.00,metal:0.6,shine:50,
   stats:'ataque rápido · dash corto · vel 112%'},
 oro:{name:'Oro',desc:'Brilla mucho, terapia pendiente',vel:1.00,vida:1.10,dano:1.05,atk:1.00,dash:1.0,salto:1.0,crit:1.00,pts:1.50,metal:0.85,shine:90,
   stats:'brillo metálico · +50% puntos · vida 110%'},
 cristal:{name:'Cristal',desc:'Frágil como tu autoestima',vel:1.20,vida:0.80,dano:1.00,atk:1.05,dash:1.1,salto:1.30,crit:1.40,pts:1.00,metal:0.2,shine:120,
   stats:'vel 120% · salto alto · críticos 140% · vida 80%'}
};
T.MAT_ORDER = ['madera','piedra','hierro','cobre','oro','cristal'];

/* material texture: returns canvas */
T.materialCanvas = function(mat, w, h, seed){
  w=w||128; h=h||256; seed=seed||7;
  const c=mk(w,h), g=c.getContext('2d'), R=rnd(seed);
  if(mat==='madera'){
    const grd=g.createLinearGradient(0,0,w,0);
    grd.addColorStop(0,'#a4662c');grd.addColorStop(.25,'#d99a4e');grd.addColorStop(.55,'#cc8a3e');grd.addColorStop(.8,'#e8ac5c');grd.addColorStop(1,'#94581f');
    g.fillStyle=grd;g.fillRect(0,0,w,h);
    for(let i=0;i<26;i++){
      const x=R()*w; g.strokeStyle='rgba('+(70+R()*40|0)+','+(35+R()*25|0)+',10,'+(0.18+R()*0.3)+')';
      g.lineWidth=0.8+R()*2.2; g.beginPath(); g.moveTo(x,0);
      for(let y=0;y<=h;y+=16){g.lineTo(x+Math.sin(y*0.03+i)*3+(R()-0.5)*2,y);} g.stroke();
    }
    // knots
    for(let k=0;k<2;k++){const kx=w*(0.25+R()*0.5), ky=h*(0.15+R()*0.7);
      for(let r=9;r>1;r-=2){g.strokeStyle='rgba(60,30,8,'+(0.25+R()*0.3)+')';g.lineWidth=1.2;g.beginPath();g.ellipse(kx,ky,r*0.6,r,0.2,0,Math.PI*2);g.stroke();}}
    // plank edges / cracks
    g.strokeStyle='rgba(40,20,6,.55)';g.lineWidth=3;g.strokeRect(1.5,1.5,w-3,h-3);
    g.strokeStyle='rgba(50,25,8,.5)';g.lineWidth=1.5;g.beginPath();g.moveTo(w*0.7,0);g.lineTo(w*0.68,h*0.12);g.lineTo(w*0.72,h*0.2);g.stroke();
  } else if(mat==='piedra'){
    g.fillStyle='#7d7a74';g.fillRect(0,0,w,h);
    for(let i=0;i<900;i++){const v=90+R()*90|0;g.fillStyle='rgba('+v+','+(v-3)+','+(v-8)+','+(0.25+R()*0.4)+')';g.fillRect(R()*w,R()*h,1+R()*4,1+R()*4);}
    g.strokeStyle='rgba(40,38,36,.55)';g.lineWidth=1.5;
    for(let i=0;i<5;i++){let x=R()*w,y=R()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=(R()-0.5)*30;y+=R()*24;g.lineTo(x,y);}g.stroke();}
    // chipped corners
    g.fillStyle='#5a5752';g.beginPath();g.moveTo(0,0);g.lineTo(w*0.18,0);g.lineTo(0,h*0.06);g.fill();
    g.beginPath();g.moveTo(w,h);g.lineTo(w*0.82,h);g.lineTo(w,h*0.95);g.fill();
    g.strokeStyle='rgba(30,28,26,.6)';g.lineWidth=3;g.strokeRect(1.5,1.5,w-3,h-3);
  } else if(mat==='hierro'){
    const grd=g.createLinearGradient(0,0,w,0);
    grd.addColorStop(0,'#4d5258');grd.addColorStop(.3,'#8d949c');grd.addColorStop(.5,'#aab1b8');grd.addColorStop(.7,'#7b828a');grd.addColorStop(1,'#454a50');
    g.fillStyle=grd;g.fillRect(0,0,w,h);
    for(let i=0;i<300;i++){g.fillStyle='rgba('+(R()>0.5?'255,255,255':'0,0,0')+','+(R()*0.12)+')';g.fillRect(R()*w,R()*h,1+R()*3,1+R()*2);}
    // rust spots
    for(let i=0;i<14;i++){g.fillStyle='rgba(120,60,25,'+(0.15+R()*0.3)+')';g.beginPath();g.ellipse(R()*w,R()*h,2+R()*7,2+R()*5,R()*3,0,Math.PI*2);g.fill();}
    // rivets
    g.fillStyle='#3a3e44';
    const rv=(x,y)=>{g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fill();g.fillStyle='#b8c0c8';g.beginPath();g.arc(x-1,y-1,1.8,0,Math.PI*2);g.fill();g.fillStyle='#3a3e44';};
    rv(12,12);rv(w-12,12);rv(12,h-12);rv(w-12,h-12);rv(12,h/2);rv(w-12,h/2);
    g.strokeStyle='rgba(20,22,26,.7)';g.lineWidth=3;g.strokeRect(1.5,1.5,w-3,h-3);
  } else if(mat==='cobre'){
    const grd=g.createLinearGradient(0,0,w,0);
    grd.addColorStop(0,'#7a3a1c');grd.addColorStop(.3,'#c8703c');grd.addColorStop(.5,'#e8955a');grd.addColorStop(.75,'#b5612f');grd.addColorStop(1,'#6e3318');
    g.fillStyle=grd;g.fillRect(0,0,w,h);
    // patina
    for(let i=0;i<22;i++){g.fillStyle='rgba(70,160,140,'+(0.12+R()*0.3)+')';g.beginPath();g.ellipse(R()*w,R()*h,3+R()*12,3+R()*10,R()*3,0,Math.PI*2);g.fill();}
    for(let i=0;i<200;i++){g.fillStyle='rgba('+(R()>0.5?'255,220,180':'40,15,5')+','+(R()*0.15)+')';g.fillRect(R()*w,R()*h,1+R()*3,1+R()*2);}
    g.fillStyle='#5a2c12';
    const rv=(x,y)=>{g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fill();g.fillStyle='#ffc08a';g.beginPath();g.arc(x-1,y-1,1.8,0,Math.PI*2);g.fill();g.fillStyle='#5a2c12';};
    rv(12,12);rv(w-12,12);rv(12,h-12);rv(w-12,h-12);
    g.strokeStyle='rgba(50,22,8,.7)';g.lineWidth=3;g.strokeRect(1.5,1.5,w-3,h-3);
  } else if(mat==='oro'){
    const grd=g.createLinearGradient(0,0,w,h);
    grd.addColorStop(0,'#a8741a');grd.addColorStop(.25,'#f6cf55');grd.addColorStop(.45,'#fff1a8');grd.addColorStop(.6,'#e8b53a');grd.addColorStop(.85,'#f8d870');grd.addColorStop(1,'#9a6812');
    g.fillStyle=grd;g.fillRect(0,0,w,h);
    for(let i=0;i<120;i++){g.fillStyle='rgba(255,255,230,'+(R()*0.25)+')';g.fillRect(R()*w,R()*h,1+R()*2,4+R()*20);}
    // engraved border
    g.strokeStyle='rgba(120,75,10,.7)';g.lineWidth=2;g.strokeRect(7,7,w-14,h-14);
    g.fillStyle='#8a5a0c';
    const rv=(x,y)=>{g.beginPath();g.arc(x,y,3.5,0,Math.PI*2);g.fill();g.fillStyle='#fff3b0';g.beginPath();g.arc(x-1,y-1,1.6,0,Math.PI*2);g.fill();g.fillStyle='#8a5a0c';};
    rv(13,13);rv(w-13,13);rv(13,h-13);rv(w-13,h-13);
    g.strokeStyle='rgba(90,55,8,.8)';g.lineWidth=3;g.strokeRect(1.5,1.5,w-3,h-3);
  } else if(mat==='cristal'){
    const grd=g.createLinearGradient(0,0,w,h);
    grd.addColorStop(0,'#7fd4ff');grd.addColorStop(.35,'#c8f0ff');grd.addColorStop(.55,'#9fe2ff');grd.addColorStop(.8,'#b8a8ff');grd.addColorStop(1,'#6fb8f0');
    g.fillStyle=grd;g.fillRect(0,0,w,h);
    // facets
    for(let i=0;i<16;i++){
      g.fillStyle='rgba('+(R()>0.5?'255,255,255':'60,90,200')+','+(0.08+R()*0.22)+')';
      g.beginPath();const x=R()*w,y=R()*h;g.moveTo(x,y);g.lineTo(x+(R()-0.5)*w*0.9,y+(R()-0.5)*h*0.5);g.lineTo(x+(R()-0.5)*w*0.7,y+(R()-0.5)*h*0.6);g.closePath();g.fill();
    }
    g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=3;g.beginPath();g.moveTo(w*0.2,h*0.05);g.lineTo(w*0.45,h*0.35);g.stroke();
    g.lineWidth=1.5;g.beginPath();g.moveTo(w*0.75,h*0.55);g.lineTo(w*0.6,h*0.9);g.stroke();
    g.strokeStyle='rgba(230,250,255,.8)';g.lineWidth=3;g.strokeRect(1.5,1.5,w-3,h-3);
  }
  return c;
};

/* ---------- faces (drawn on transparent canvas; caller draws background) ---------- */
T.FACES = ['sonrisa','clasico','rey','calavera','rana','lentes'];
T.FACE_NAMES = {sonrisa:'Sonrisita',clasico:'Palo Clásico',rey:'Rey Dibujo',calavera:'Calavera',rana:'Rana',lentes:'Lentes',custom:'Tu imagen', dibujo:'Tu dibujo'};

function ink(g,col){g.strokeStyle=col||'#1c1008';g.fillStyle=col||'#1c1008';g.lineCap='round';g.lineJoin='round';}

T.drawFace = function(g, kind, w, h){
  // drawing area: face occupies upper ~55% of the plank front
  g.save();
  const cx=w/2;
  if(kind==='sonrisa'){
    ink(g);
    // cute smiley: two round black eyes + smile
    g.beginPath();g.arc(w*0.34,h*0.22,w*0.085,0,Math.PI*2);g.fill();
    g.beginPath();g.arc(w*0.66,h*0.22,w*0.085,0,Math.PI*2);g.fill();
    g.fillStyle='#ffffff';
    g.beginPath();g.arc(w*0.365,h*0.20,w*0.028,0,Math.PI*2);g.fill();
    g.beginPath();g.arc(w*0.685,h*0.20,w*0.028,0,Math.PI*2);g.fill();
    ink(g);
    g.lineWidth=w*0.05;
    g.beginPath();g.arc(cx,h*0.29,w*0.2,0.15*Math.PI,0.85*Math.PI);g.stroke();
    // rosy cheeks
    g.fillStyle='rgba(235,90,70,.35)';g.beginPath();g.arc(w*0.2,h*0.31,w*0.06,0,Math.PI*2);g.fill();g.beginPath();g.arc(w*0.8,h*0.31,w*0.06,0,Math.PI*2);g.fill();
  } else if(kind==='lentes'){
    // retro pixel sunglasses + smug smirk
    g.fillStyle='#0c0c10';
    g.fillRect(w*0.14,h*0.19,w*0.3,h*0.075);
    g.fillRect(w*0.56,h*0.19,w*0.3,h*0.075);
    g.fillRect(w*0.44,h*0.205,w*0.12,h*0.02);
    g.fillRect(w*0.06,h*0.195,w*0.08,h*0.018); g.fillRect(w*0.86,h*0.195,w*0.08,h*0.018);
    g.fillStyle='#7fd0ff';
    g.fillRect(w*0.18,h*0.20,w*0.07,h*0.022); g.fillRect(w*0.60,h*0.20,w*0.07,h*0.022);
    ink(g);
    g.lineWidth=w*0.045; g.lineCap='round';
    g.beginPath();g.moveTo(w*0.32,h*0.37);g.quadraticCurveTo(w*0.5,h*0.43,w*0.7,h*0.33);g.stroke();
  } else if(kind==='clasico'){
    ink(g);
    // angry brows
    g.lineWidth=w*0.07;
    g.beginPath();g.moveTo(w*0.18,h*0.13);g.lineTo(w*0.42,h*0.21);g.stroke();
    g.beginPath();g.moveTo(w*0.82,h*0.13);g.lineTo(w*0.58,h*0.21);g.stroke();
    // eyes
    g.beginPath();g.ellipse(w*0.33,h*0.26,w*0.07,h*0.035,0,0,Math.PI*2);g.fill();
    g.beginPath();g.ellipse(w*0.67,h*0.26,w*0.07,h*0.035,0,0,Math.PI*2);g.fill();
    // nose line
    g.lineWidth=w*0.035;g.beginPath();g.moveTo(cx,h*0.28);g.lineTo(cx-w*0.03,h*0.36);g.stroke();
    // gritted mouth
    g.lineWidth=w*0.045;g.beginPath();g.moveTo(w*0.28,h*0.44);g.lineTo(w*0.72,h*0.42);g.stroke();
    g.lineWidth=w*0.025;for(let i=0;i<4;i++){const x=w*(0.34+i*0.1);g.beginPath();g.moveTo(x,h*0.41);g.lineTo(x,h*0.455);g.stroke();}
    // cheek scratch
    g.lineWidth=w*0.02;g.beginPath();g.moveTo(w*0.2,h*0.34);g.lineTo(w*0.27,h*0.37);g.stroke();
  } else if(kind==='rey'){
    ink(g);
    // crown
    g.fillStyle='#f2c230';g.strokeStyle='#5a3a08';g.lineWidth=w*0.03;
    g.beginPath();g.moveTo(w*0.2,h*0.17);g.lineTo(w*0.2,h*0.07);g.lineTo(w*0.33,h*0.12);g.lineTo(w*0.5,h*0.03);g.lineTo(w*0.67,h*0.12);g.lineTo(w*0.8,h*0.07);g.lineTo(w*0.8,h*0.17);g.closePath();g.fill();g.stroke();
    g.fillStyle='#d8282a';g.beginPath();g.arc(cx,h*0.14,w*0.035,0,Math.PI*2);g.fill();
    ink(g);
    g.beginPath();g.arc(w*0.35,h*0.26,w*0.055,0,Math.PI*2);g.fill();
    g.beginPath();g.arc(w*0.65,h*0.26,w*0.055,0,Math.PI*2);g.fill();
    g.fillStyle='#fff';g.beginPath();g.arc(w*0.365,h*0.25,w*0.018,0,Math.PI*2);g.fill();g.beginPath();g.arc(w*0.665,h*0.25,w*0.018,0,Math.PI*2);g.fill();
    ink(g);
    // mustache
    g.lineWidth=w*0.045;g.beginPath();g.moveTo(cx,h*0.35);g.quadraticCurveTo(w*0.36,h*0.33,w*0.28,h*0.38);g.stroke();
    g.beginPath();g.moveTo(cx,h*0.35);g.quadraticCurveTo(w*0.64,h*0.33,w*0.72,h*0.38);g.stroke();
    // smile
    g.lineWidth=w*0.04;g.beginPath();g.arc(cx,h*0.39,w*0.16,0.2*Math.PI,0.8*Math.PI);g.stroke();
  } else if(kind==='calavera'){
    // skull drawing like concept: dark skull with hollow eyes
    g.fillStyle='#efe6cf';g.strokeStyle='#1c1008';g.lineWidth=w*0.035;
    g.beginPath();g.moveTo(w*0.22,h*0.3);g.bezierCurveTo(w*0.2,h*0.1,w*0.8,h*0.1,w*0.78,h*0.3);
    g.lineTo(w*0.74,h*0.38);g.lineTo(w*0.66,h*0.4);g.lineTo(w*0.66,h*0.47);g.lineTo(w*0.34,h*0.47);g.lineTo(w*0.34,h*0.4);g.lineTo(w*0.26,h*0.38);g.closePath();g.fill();g.stroke();
    g.fillStyle='#1c1008';
    g.beginPath();g.ellipse(w*0.37,h*0.27,w*0.09,h*0.045,-0.2,0,Math.PI*2);g.fill();
    g.beginPath();g.ellipse(w*0.63,h*0.27,w*0.09,h*0.045,0.2,0,Math.PI*2);g.fill();
    g.beginPath();g.moveTo(cx,h*0.32);g.lineTo(cx-w*0.05,h*0.37);g.lineTo(cx+w*0.05,h*0.37);g.closePath();g.fill();
    g.lineWidth=w*0.02;for(let i=0;i<4;i++){const x=w*(0.4+i*0.066);g.beginPath();g.moveTo(x,h*0.41);g.lineTo(x,h*0.465);g.stroke();}
    // cracks
    g.lineWidth=w*0.018;g.beginPath();g.moveTo(w*0.55,h*0.14);g.lineTo(w*0.52,h*0.19);g.lineTo(w*0.57,h*0.22);g.stroke();
  } else if(kind==='rana'){
    // frog: green head with big eyes on top
    g.fillStyle='#5fae3a';g.strokeStyle='#1a3008';g.lineWidth=w*0.035;
    g.beginPath();g.arc(w*0.3,h*0.13,w*0.13,0,Math.PI*2);g.fill();g.stroke();
    g.beginPath();g.arc(w*0.7,h*0.13,w*0.13,0,Math.PI*2);g.fill();g.stroke();
    g.beginPath();g.ellipse(cx,h*0.3,w*0.36,h*0.14,0,0,Math.PI*2);g.fill();g.stroke();
    g.fillStyle='#f6f6d8';g.beginPath();g.arc(w*0.3,h*0.125,w*0.085,0,Math.PI*2);g.fill();
    g.beginPath();g.arc(w*0.7,h*0.125,w*0.085,0,Math.PI*2);g.fill();
    g.fillStyle='#101008';g.beginPath();g.ellipse(w*0.31,h*0.13,w*0.035,h*0.03,0,0,Math.PI*2);g.fill();
    g.beginPath();g.ellipse(w*0.69,h*0.13,w*0.035,h*0.03,0,0,Math.PI*2);g.fill();
    g.strokeStyle='#1a3008';g.lineWidth=w*0.035;g.beginPath();g.moveTo(w*0.25,h*0.33);g.quadraticCurveTo(cx,h*0.41,w*0.75,h*0.33);g.stroke();
    g.fillStyle='#2a5a18';g.beginPath();g.arc(w*0.42,h*0.27,w*0.018,0,Math.PI*2);g.fill();g.beginPath();g.arc(w*0.58,h*0.27,w*0.018,0,Math.PI*2);g.fill();
    // cheeks
    g.fillStyle='rgba(230,90,70,.35)';g.beginPath();g.arc(w*0.24,h*0.31,w*0.06,0,Math.PI*2);g.fill();g.beginPath();g.arc(w*0.76,h*0.31,w*0.06,0,Math.PI*2);g.fill();
  }
  g.restore();
};

/* ---------- outfits ---------- */
T.OUTFITS = ['esmoquin','bata','bebe','pollo','chocolate','clasico'];
T.OUTFIT_NAMES = {esmoquin:'Esmoquin', bata:'Bata', bebe:'Bebé', pollo:'Pollo', chocolate:'Chocolate', clasico:'Sin traje'};
T.OUTFIT_DESC = {esmoquin:'Esmoquin · Vestido para su propio funeral (con estilo)',
  bata:'Bata · Para llorar cómodo viendo el amanecer',
  bebe:'Bebé · Pañal incluido: lo vas a necesitar',
  pollo:'Pollo · El destino final de todo pollo es el horno',
  chocolate:'Chocolate · Medio envuelto, medio derretido por dentro',
  clasico:'Sin traje · Como vino al mundo: desnudo y astillado'};
T.ROBE_COLORS = [['rojo','#d8302a'],['naranja','#f08a1e'],['amarillo','#f2cf2a'],['verde','#3fae45'],['azul','#2f6fe0'],['morado','#8a3fd0']];
T.robeHex = function(id){ const f=T.ROBE_COLORS.find(c=>c[0]===id); return f?f[1]:'#2f6fe0'; };
function shade(hex, k){ const n=parseInt(hex.slice(1),16); let r=(n>>16)&255, g=(n>>8)&255, b=n&255; r=Math.max(0,Math.min(255,Math.round(r*k))); g=Math.max(0,Math.min(255,Math.round(g*k))); b=Math.max(0,Math.min(255,Math.round(b*k))); return 'rgb('+r+','+g+','+b+')'; }

/* draw any outfit on the plank. view: 'front' | 'side' | 'back'. color: robe color id */
T.drawOutfit = function(g, w, h, outfit, view, color){
  if(!outfit || outfit==='clasico') return;
  if(outfit==='esmoquin'){ T.drawTux(g, w, h, view); return; }
  const front = view==='front';
  g.save();
  if(outfit==='bata'){
    const col=T.robeHex(color), top=h*0.50;
    g.fillStyle=col; g.fillRect(0,top,w,h-top);
    g.fillStyle=shade(col,0.75); g.fillRect(w*0.88,top,w*0.12,h-top);
    g.fillStyle=shade(col,1.2); g.fillRect(0,top,w*0.1,h-top);
    // fluffy collar
    g.fillStyle='#f4efe4'; g.fillRect(0,top,w,h*0.035);
    if(front){
      // lapel opening V
      g.fillStyle=shade(col,0.7);
      g.beginPath(); g.moveTo(w*0.3,top); g.lineTo(w*0.7,top); g.lineTo(w*0.5,h*0.7); g.closePath(); g.fill();
      g.fillStyle='#f4efe4';
      g.beginPath(); g.moveTo(w*0.32,top); g.lineTo(w*0.46,top); g.lineTo(w*0.5,h*0.66); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(w*0.68,top); g.lineTo(w*0.54,top); g.lineTo(w*0.5,h*0.66); g.closePath(); g.fill();
      // belt
      g.fillStyle=shade(col,0.6); g.fillRect(0,h*0.72,w,h*0.05);
      g.fillStyle=shade(col,1.3); g.fillRect(w*0.44,h*0.715,w*0.12,h*0.06);
      // pocket
      g.fillStyle=shade(col,0.85); g.fillRect(w*0.62,h*0.81,w*0.22,h*0.09);
    } else if(view==='back'){
      g.fillStyle=shade(col,0.6); g.fillRect(0,h*0.72,w,h*0.05);
    }
    g.fillStyle=shade(col,0.55); g.fillRect(0,h*0.975,w,h*0.025);
  } else if(outfit==='bebe'){
    // diaper
    const top=h*0.70;
    g.fillStyle='#fbfaf4'; g.fillRect(0,top,w,h-top);
    g.fillStyle='#e2e6ee'; g.fillRect(w*0.86,top,w*0.14,h-top);
    g.fillStyle='#c9d6ee'; g.fillRect(0,top,w,h*0.03); // waistband
    g.fillStyle='#fbfaf4';
    g.beginPath(); g.moveTo(0,h); g.lineTo(0,h*0.86); g.lineTo(w*0.3,h); g.closePath(); g.fill();
    if(front){
      // pastel bib just under the face
      g.fillStyle='#a8e0f0';
      g.beginPath(); g.moveTo(w*0.28,h*0.47); g.lineTo(w*0.72,h*0.47); g.lineTo(w*0.66,h*0.64); g.lineTo(w*0.34,h*0.64); g.closePath(); g.fill();
      g.fillStyle='#f7b8d0'; g.fillRect(w*0.28,h*0.47,w*0.44,h*0.025);
      g.fillStyle='#ffffff'; g.fillRect(w*0.46,h*0.53,w*0.08,h*0.05); // little heart-ish dot
      // safety pins on diaper
      g.fillStyle='#f2cf2a'; g.fillRect(w*0.1,h*0.735,w*0.06,h*0.025); g.fillRect(w*0.84,h*0.735,w*0.06,h*0.025);
      // diaper print
      g.fillStyle='#f7b8d0'; g.fillRect(w*0.46,h*0.84,w*0.08,h*0.04);
    }
  } else if(outfit==='pollo'){
    // feather body
    const top=h*0.50;
    g.fillStyle='#f6c531'; g.fillRect(0,top,w,h-top);
    g.fillStyle='#ffe27a'; g.fillRect(0,top,w*0.14,h-top);
    g.fillStyle='#d9a21c'; g.fillRect(w*0.86,top,w*0.12,h-top);
    // feather scallops
    g.fillStyle='#e8b322';
    for(let r=0;r<5;r++){ const y=top+h*0.07+r*h*0.085; for(let cix=0;cix<4;cix++){ const x=w*(0.08+cix*0.24)+(r%2)*w*0.1; if(x<w*0.95) g.fillRect(x,y,w*0.1,h*0.018); } }
    // feather collar
    g.fillStyle='#fff4c8';
    for(let i=0;i<6;i++){ g.fillRect(w*(i/6), top-h*0.015, w*0.1, h*0.04); }
    if(front){
      // wings on the sides
      g.fillStyle='#e0a81a'; g.fillRect(0,h*0.58,w*0.16,h*0.24); g.fillRect(w*0.84,h*0.58,w*0.16,h*0.24);
      g.fillStyle='#f6c531'; g.fillRect(w*0.02,h*0.6,w*0.1,h*0.18); g.fillRect(w*0.88,h*0.6,w*0.1,h*0.18);
      // belly patch
      g.fillStyle='#fff1b8'; g.beginPath(); g.ellipse(w*0.5,h*0.76,w*0.2,h*0.13,0,0,Math.PI*2); g.fill();
    }
    // red comb on top of the head
    g.fillStyle='#d8201a';
    g.fillRect(w*0.30,0,w*0.12,h*0.05); g.fillRect(w*0.44,0,w*0.12,h*0.035); g.fillRect(w*0.58,0,w*0.12,h*0.05);
    g.fillRect(w*0.36,h*0.03,w*0.28,h*0.025);
    if(front){
      // little beak under the face
      g.fillStyle='#f08a1e';
      g.beginPath(); g.moveTo(w*0.42,h*0.44); g.lineTo(w*0.58,h*0.44); g.lineTo(w*0.5,h*0.49); g.closePath(); g.fill();
      g.fillStyle='#c9650c'; g.fillRect(w*0.42,h*0.462,w*0.16,h*0.008);
    }
  } else if(outfit==='chocolate'){
    // chocolate bar peeking: brown chocolate body from ~45% down
    const ct=h*0.46;
    g.fillStyle='#5a3218'; g.fillRect(0,ct,w,h-ct);
    g.fillStyle='#74431f'; g.fillRect(0,ct,w*0.12,h-ct);
    // chocolate segments grid
    g.strokeStyle='#3a1e0c'; g.lineWidth=Math.max(1,w*0.025);
    for(let r=0;r<3;r++) for(let cix=0;cix<2;cix++){ g.strokeRect(w*(0.08+cix*0.44), ct+h*0.03+r*h*0.17, w*0.38, h*0.14); }
    g.fillStyle='#8a5428';
    for(let r=0;r<3;r++) for(let cix=0;cix<2;cix++){ g.fillRect(w*(0.1+cix*0.44), ct+h*0.04+r*h*0.17, w*0.14, h*0.025); }
    // foil wrapper peeled halfway down (starts ~72%)
    const wt=h*0.72;
    g.fillStyle='#f0c43a'; g.fillRect(0,wt,w,h-wt);            // gold foil
    g.fillStyle='#c8901c'; g.fillRect(w*0.86,wt,w*0.14,h-wt);
    g.fillStyle='#2a4fb8'; g.fillRect(0,h*0.86,w,h*0.14);      // blue band
    g.fillStyle='#f4f6ff'; g.fillRect(0,h*0.9,w,h*0.025);      // white stripe
    g.fillStyle='#d8201a'; g.fillRect(w*0.3,h*0.925,w*0.4,h*0.035); // red logo bar
    // jagged peeled foil edge
    g.fillStyle='#f0c43a';
    for(let i=0;i<8;i++){ const x=w*i/8; g.beginPath(); g.moveTo(x,wt); g.lineTo(x+w/16, wt-h*0.035-(i%2)*h*0.015); g.lineTo(x+w/8, wt); g.closePath(); g.fill(); }
    g.fillStyle='#fff2a8'; g.fillRect(w*0.06,wt+h*0.02,w*0.08,h*0.1); // foil shine
  }
  g.restore();
};

/* pixelated black tuxedo: drawn on lower ~half of the plank. view: 'front' | 'back' | 'side' */
T.drawTux = function(g, w, h, view){
  const top=h*0.52;
  g.save();
  // jacket base
  g.fillStyle='#17171c'; g.fillRect(0,top,w,h-top);
  // pixel shading bands
  g.fillStyle='#23232b'; g.fillRect(0,top,w*0.12,h-top);
  g.fillStyle='#0e0e12'; g.fillRect(w*0.9,top,w*0.1,h-top);
  g.fillStyle='#2c2c36'; g.fillRect(0,top,w,h*0.015); // shoulder highlight line
  if(view==='front'){
    // white shirt V
    g.fillStyle='#f6f4ee';
    g.beginPath();g.moveTo(w*0.34,top);g.lineTo(w*0.66,top);g.lineTo(w*0.5,h*0.86);g.closePath();g.fill();
    // shirt buttons
    g.fillStyle='#b8b4a8';
    g.fillRect(w*0.47,h*0.72,w*0.06,h*0.018); g.fillRect(w*0.47,h*0.79,w*0.06,h*0.018);
    // lapels
    g.fillStyle='#26262e'; g.strokeStyle='#050507'; g.lineWidth=Math.max(1,w*0.02);
    g.beginPath();g.moveTo(w*0.2,top);g.lineTo(w*0.4,top);g.lineTo(w*0.5,h*0.74);g.lineTo(w*0.3,h*0.66);g.closePath();g.fill();g.stroke();
    g.beginPath();g.moveTo(w*0.8,top);g.lineTo(w*0.6,top);g.lineTo(w*0.5,h*0.74);g.lineTo(w*0.7,h*0.66);g.closePath();g.fill();g.stroke();
    // satin lapel sheen
    g.fillStyle='#34343f';
    g.beginPath();g.moveTo(w*0.24,top+h*0.01);g.lineTo(w*0.36,top+h*0.01);g.lineTo(w*0.44,h*0.68);g.lineTo(w*0.34,h*0.64);g.closePath();g.fill();
    // bow tie
    g.fillStyle='#0a0a0d'; g.strokeStyle='#000';
    g.beginPath();g.moveTo(w*0.5,h*0.565);g.lineTo(w*0.34,h*0.535);g.lineTo(w*0.34,h*0.6);g.closePath();g.fill();
    g.beginPath();g.moveTo(w*0.5,h*0.565);g.lineTo(w*0.66,h*0.535);g.lineTo(w*0.66,h*0.6);g.closePath();g.fill();
    g.fillStyle='#3a3a46'; g.fillRect(w*0.465,h*0.545,w*0.07,h*0.04);
    // jacket buttons
    g.fillStyle='#4a4a56'; g.fillRect(w*0.47,h*0.9,w*0.06,h*0.02);
    // pocket square
    g.fillStyle='#f6f4ee'; g.fillRect(w*0.7,h*0.7,w*0.1,h*0.025);
  } else if(view==='back'){
    // back seam + collar
    g.fillStyle='#0e0e12'; g.fillRect(w*0.48,h*0.62,w*0.04,h*0.38);
    g.fillStyle='#26262e'; g.fillRect(w*0.3,top,w*0.4,h*0.05);
    g.fillStyle='#f6f4ee'; g.fillRect(w*0.4,top,w*0.2,h*0.02); // shirt collar peeking
  } else {
    // side: sleeve edge / jacket side, shirt collar hint at top
    g.fillStyle='#0e0e12'; g.fillRect(w*0.45,top,w*0.06,h-top);
  }
  // bottom hem outline
  g.fillStyle='#050507'; g.fillRect(0,h*0.985,w,h*0.015);
  g.restore();
};

/* front face texture = material + face (preset or custom image) */
T.frontCanvas = function(mat, face, customImg, seed, outfit, color){
  const w=128,h=256;
  const c=T.materialCanvas(mat,w,h,seed);
  const g=c.getContext('2d');
  if(face==='custom' && customImg){
    // paper/photo plate with the user's image, cover-fit
    const px=w*0.1, py=h*0.05, pw=w*0.8, ph=h*0.42;
    g.fillStyle='rgba(245,232,200,.92)';g.fillRect(px-3,py-3,pw+6,ph+6);
    g.save();g.beginPath();g.rect(px,py,pw,ph);g.clip();
    const iw=customImg.width, ih=customImg.height;
    const s=Math.max(pw/iw, ph/ih);
    const dw=iw*s, dh=ih*s;
    g.drawImage(customImg, px+(pw-dw)/2, py+(ph-dh)/2, dw, dh);
    g.restore();
    g.strokeStyle='rgba(30,16,6,.8)';g.lineWidth=3;g.strokeRect(px-3,py-3,pw+6,ph+6);
    // little tape corners
    g.fillStyle='rgba(230,210,150,.7)';g.fillRect(px-8,py-6,16,7);g.fillRect(px+pw-8,py+ph-1,16,7);
} else {
    T.drawFace(g, face||'clasico', w, h);
  }
  T.drawOutfit(g, w, h, outfit, 'front', arguments[5]);
  return c;
};

/* side/back of the torso (material + optional tuxedo). view: 'side' | 'back' */
T.bodyCanvas = function(mat, outfit, view, seed, color){
  const c=T.materialCanvas(mat,128,256,seed);
  T.drawOutfit(c.getContext('2d'), 128, 256, outfit, view||'side', color);
  return c;
};

/* ---------- environment textures ---------- */
T.groundCanvas = function(){
  const w=256,h=256,c=mk(w,h),g=c.getContext('2d'),R=rnd(42);
  g.fillStyle='#5e7a2e';g.fillRect(0,0,w,h);
  for(let i=0;i<2600;i++){
    const r=R();
    if(r<0.62) g.fillStyle='rgba('+(80+R()*50|0)+','+(130+R()*60|0)+','+(35+R()*25|0)+','+(0.3+R()*0.4)+')'; // grass
    else if(r<0.8) g.fillStyle='rgba('+(90+R()*50|0)+','+(60+R()*30|0)+','+(30+R()*20|0)+','+(0.3+R()*0.4)+')'; // dirt
    else g.fillStyle='rgba('+(30+R()*20|0)+','+(22+R()*14|0)+','+(10+R()*10|0)+','+(0.3+R()*0.4)+')';
    g.fillRect(R()*w,R()*h,1+R()*4,1+R()*3);
  }
  // grass tufts
  for(let i=0;i<160;i++){const x=R()*w,y=R()*h;g.strokeStyle='rgba('+(110+R()*50|0)+','+(170+R()*60|0)+',50,.75)';g.lineWidth=1;
    g.beginPath();g.moveTo(x,y);g.lineTo(x-2,y-4-R()*3);g.moveTo(x,y);g.lineTo(x+2,y-5-R()*3);g.stroke();}
  // pebbles
  for(let i=0;i<40;i++){g.fillStyle='rgba(140,130,115,.6)';g.beginPath();g.ellipse(R()*w,R()*h,1.5+R()*2,1+R()*1.5,0,0,Math.PI*2);g.fill();}
  return c;
};
T.dirtCanvas = function(){
  const w=256,h=256,c=mk(w,h),g=c.getContext('2d'),R=rnd(9);
  g.fillStyle='#6b4a2a';g.fillRect(0,0,w,h);
  for(let i=0;i<2200;i++){const v=R();g.fillStyle=v<0.5?'rgba('+(110+R()*50|0)+','+(75+R()*35|0)+','+(40+R()*20|0)+',.45)':'rgba('+(50+R()*30|0)+','+(32+R()*20|0)+','+(15+R()*10|0)+',.45)';g.fillRect(R()*w,R()*h,1+R()*5,1+R()*3);}
  // tire marks
  g.strokeStyle='rgba(30,18,8,.28)';g.lineWidth=6;
  for(let k=0;k<3;k++){g.beginPath();const y=40+k*80;g.moveTo(0,y);for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x*0.05+k)*8);g.stroke();}
  return c;
};
T.woodPlankCanvas = function(base, dark){
  const w=128,h=128,c=mk(w,h),g=c.getContext('2d'),R=rnd(17);
  g.fillStyle=base||'#7a4e26';g.fillRect(0,0,w,h);
  for(let p=0;p<4;p++){
    const y0=p*32; g.fillStyle=p%2?'rgba(0,0,0,.08)':'rgba(255,220,160,.06)';g.fillRect(0,y0,w,32);
    for(let i=0;i<8;i++){g.strokeStyle='rgba(40,20,6,'+(0.15+R()*0.25)+')';g.lineWidth=0.7+R()*1.5;g.beginPath();const y=y0+3+R()*26;g.moveTo(0,y);for(let x=0;x<=w;x+=12)g.lineTo(x,y+Math.sin(x*0.08+i)*1.5);g.stroke();}
    g.fillStyle=dark||'rgba(25,12,4,.7)';g.fillRect(0,y0,w,2);
  }
  return c;
};
T.stoneCanvas = function(){
  const w=128,h=128,c=mk(w,h),g=c.getContext('2d'),R=rnd(5);
  g.fillStyle='#5e5a54';g.fillRect(0,0,w,h);
  const rows=4,bh=h/rows;
  for(let r=0;r<rows;r++){
    const off=(r%2)*16;
    for(let x=-16;x<w;x+=32){
      const v=95+R()*35|0;g.fillStyle='rgb('+v+','+(v-4)+','+(v-10)+')';
      g.fillRect(x+off+2,r*bh+2,28,bh-4);
    }
  }
  for(let i=0;i<300;i++){g.fillStyle='rgba(0,0,0,'+(R()*0.15)+')';g.fillRect(R()*w,R()*h,2,2);}
  return c;
};
T.skyCanvas = function(){
  const w=512,h=256,c=mk(w,h),g=c.getContext('2d'),R=rnd(3);
  const grd=g.createLinearGradient(0,0,0,h);
  grd.addColorStop(0,'#2f7fe0');grd.addColorStop(.35,'#5fb0f2');grd.addColorStop(.6,'#a8d8f8');grd.addColorStop(.8,'#ffd2a0');grd.addColorStop(1,'#ffb36b');
  g.fillStyle=grd;g.fillRect(0,0,w,h);
  // friendly cartoon sun
  g.fillStyle='rgba(255,240,170,.55)';g.beginPath();g.arc(w*0.78,h*0.62,40,0,Math.PI*2);g.fill();
  g.fillStyle='#fff3b0';g.beginPath();g.arc(w*0.78,h*0.62,22,0,Math.PI*2);g.fill();
  // puffy cheerful clouds
  for(let i=0;i<16;i++){const x=R()*w,y=h*(0.12+R()*0.45);
    for(let k=0;k<4;k++){g.fillStyle='rgba(255,255,255,'+(0.55+R()*0.35)+')';g.beginPath();g.ellipse(x+k*22-30,y+(k%2)*5,22+R()*14,10+R()*6,0,0,Math.PI*2);g.fill();}}
  return c;
};
T.glowCanvas = function(inner, outer){
  const c=mk(64,64),g=c.getContext('2d');
  const grd=g.createRadialGradient(32,32,0,32,32,32);
  grd.addColorStop(0,inner||'rgba(255,220,140,1)');grd.addColorStop(.35,outer||'rgba(255,140,40,.6)');grd.addColorStop(1,'rgba(255,80,0,0)');
  g.fillStyle=grd;g.fillRect(0,0,64,64);return c;
};
T.flameCanvas = function(){
  const c=mk(64,64),g=c.getContext('2d');
  const grd=g.createRadialGradient(32,38,2,32,34,30);
  grd.addColorStop(0,'rgba(255,250,200,1)');grd.addColorStop(.3,'rgba(255,200,60,.95)');grd.addColorStop(.65,'rgba(255,100,20,.6)');grd.addColorStop(1,'rgba(200,40,0,0)');
  g.fillStyle=grd;g.beginPath();g.moveTo(32,2);g.bezierCurveTo(52,24,58,40,32,62);g.bezierCurveTo(6,40,12,24,32,2);g.fill();
  return c;
};
T.shadowCanvas = function(){
  const c=mk(64,64),g=c.getContext('2d');
  const grd=g.createRadialGradient(32,32,0,32,32,32);
  grd.addColorStop(0,'rgba(0,0,0,.55)');grd.addColorStop(.7,'rgba(0,0,0,.25)');grd.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=grd;g.fillRect(0,0,64,64);return c;
};

/* banners: hanging cloth with drawn "god" icons */
T.bannerCanvas = function(kind, color){
  const w=96,h=160,c=mk(w,h),g=c.getContext('2d'),R=rnd(kind.length*31+7);
  g.fillStyle=color||'#5a2a8a';g.fillRect(0,0,w,h);
  for(let i=0;i<200;i++){g.fillStyle='rgba(0,0,0,'+(R()*0.12)+')';g.fillRect(R()*w,R()*h,2,2);}
  // torn bottom
  g.globalCompositeOperation='destination-out';
  g.beginPath();g.moveTo(0,h);g.lineTo(0,h-14);for(let x=0;x<=w;x+=12)g.lineTo(x,h-6-R()*14);g.lineTo(w,h);g.closePath();g.fill();
  g.globalCompositeOperation='source-over';
  // border
  g.strokeStyle='rgba(240,200,90,.85)';g.lineWidth=4;g.strokeRect(6,6,w-12,h-26);
  // icon (parchment patch)
  g.fillStyle='rgba(232,214,170,.9)';g.fillRect(16,26,64,84);
  g.strokeStyle='#2a1a0a';g.fillStyle='#2a1a0a';g.lineWidth=3;g.lineCap='round';
  const cx=48;
  if(kind==='corona'){
    g.fillStyle='#d8a020';g.beginPath();g.moveTo(26,78);g.lineTo(26,50);g.lineTo(37,62);g.lineTo(48,42);g.lineTo(59,62);g.lineTo(70,50);g.lineTo(70,78);g.closePath();g.fill();g.stroke();
    g.fillStyle='#2a1a0a';g.beginPath();g.arc(40,90,3,0,Math.PI*2);g.fill();g.beginPath();g.arc(56,90,3,0,Math.PI*2);g.fill();
    g.beginPath();g.moveTo(40,99);g.lineTo(56,99);g.stroke();
  } else if(kind==='calavera'){
    g.fillStyle='#f2ead6';g.beginPath();g.arc(cx,64,20,0,Math.PI*2);g.fill();g.stroke();
    g.fillRect(38,80,20,14);g.strokeRect(38,80,20,14);
    g.fillStyle='#1a1008';g.beginPath();g.arc(40,63,6,0,Math.PI*2);g.fill();g.beginPath();g.arc(56,63,6,0,Math.PI*2);g.fill();
    g.beginPath();g.moveTo(48,70);g.lineTo(44,77);g.lineTo(52,77);g.fill();
  } else if(kind==='alien'){
    g.fillStyle='#6cc46a';g.beginPath();g.ellipse(cx,66,19,24,0,0,Math.PI*2);g.fill();g.stroke();
    g.fillStyle='#0a0a0a';g.beginPath();g.ellipse(40,64,6,10,-0.4,0,Math.PI*2);g.fill();g.beginPath();g.ellipse(56,64,6,10,0.4,0,Math.PI*2);g.fill();
    g.strokeStyle='#0a0a0a';g.lineWidth=2;g.beginPath();g.moveTo(43,80);g.lineTo(53,80);g.stroke();
  } else if(kind==='sol'){
    g.fillStyle='#e8a020';g.beginPath();g.arc(cx,66,15,0,Math.PI*2);g.fill();g.stroke();
    g.strokeStyle='#7a4a08';for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(cx+Math.cos(a)*18,66+Math.sin(a)*18);g.lineTo(cx+Math.cos(a)*27,66+Math.sin(a)*27);g.stroke();}
    g.fillStyle='#2a1a0a';g.beginPath();g.arc(43,64,2.5,0,Math.PI*2);g.fill();g.beginPath();g.arc(53,64,2.5,0,Math.PI*2);g.fill();
  } else if(kind==='gato'){
    g.fillStyle='#3a3a3a';g.beginPath();g.arc(cx,68,19,0,Math.PI*2);g.fill();g.stroke();
    g.beginPath();g.moveTo(31,56);g.lineTo(34,40);g.lineTo(44,52);g.fill();g.beginPath();g.moveTo(65,56);g.lineTo(62,40);g.lineTo(52,52);g.fill();
    g.fillStyle='#d8e040';g.beginPath();g.ellipse(41,66,4,5,0,0,Math.PI*2);g.fill();g.beginPath();g.ellipse(55,66,4,5,0,0,Math.PI*2);g.fill();
  }
  // runes
  g.strokeStyle='rgba(240,210,120,.7)';g.lineWidth=2;
  for(let i=0;i<4;i++){const x=24+i*16;g.beginPath();g.moveTo(x,120);g.lineTo(x,132);g.moveTo(x,124);g.lineTo(x+5,120);g.stroke();}
  return c;
};

/* N64 pixel look: downscale to a small texel grid, snap to 5 bits/channel (RGBA5551-ish), optional ordered dither */
const BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
T.pixelize = function(src, tw, th, levels, dither){
  tw=Math.max(1,Math.round(tw)); th=Math.max(1,Math.round(th));
  const c=mk(tw,th), g=c.getContext('2d');
  g.imageSmoothingEnabled=true; g.imageSmoothingQuality='high';
  g.drawImage(src,0,0,tw,th);
  const img=g.getImageData(0,0,tw,th), d=img.data;
  levels=levels||32; const step=255/(levels-1);
  for(let y=0;y<th;y++) for(let x=0;x<tw;x++){
    const i=(y*tw+x)*4;
    const off=dither? ((BAYER[y&3][x&3]/16)-0.5)*step*0.9 : 0;
    for(let k=0;k<3;k++){ let v=d[i+k]+off; v=Math.round(v/step)*step; d[i+k]=v<0?0:v>255?255:v; }
  }
  g.putImageData(img,0,0);
  return c;
};
/* smooth=true keeps soft sprites (glows, flames, shadows, floating text) */
/* blocky pixel leaves for forest trees */
T.leafCanvas = function(base){
  const w=32,h=32,c=mk(w,h),g=c.getContext('2d'),R=rnd(23);
  g.fillStyle=base||'#3f9a2e'; g.fillRect(0,0,w,h);
  const cols=['#2f7d22','#56b83a','#7ad14a','#266b1c','#8fe05a'];
  for(let y=0;y<h;y+=2) for(let x=0;x<w;x+=2){ if(R()<0.55){ g.fillStyle=cols[Math.floor(R()*cols.length)]; g.fillRect(x,y,2,2);} }
  return c;
};
/* dirt path */
T.pathCanvas = function(){
  const w=32,h=64,c=mk(w,h),g=c.getContext('2d'),R=rnd(31);
  g.fillStyle='#b9854c'; g.fillRect(0,0,w,h);
  const cols=['#a3723c','#cf9c5e','#8f6230','#dcae70'];
  for(let y=0;y<h;y+=2) for(let x=0;x<w;x+=2){ if(R()<0.5){ g.fillStyle=cols[Math.floor(R()*cols.length)]; g.fillRect(x,y,2,2);} }
  // edge grass blades
  for(let i=0;i<14;i++){ g.fillStyle='#6fae3a'; const y=Math.floor(R()*h/2)*2; g.fillRect(R()<0.5?0:w-2,y,2,2); }
  return c;
};

T.tex = function(canvas, repeat, smooth){
  const t=new THREE.CanvasTexture(canvas);
  if(smooth){ t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true; }
  else { t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false; }
  if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);}
  if(THREE.sRGBEncoding) t.encoding=THREE.sRGBEncoding;
  return t;
};
T.mk = mk;
window.PT = T;
})();
