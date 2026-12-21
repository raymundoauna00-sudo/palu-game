/* PALU — mundo 3D: palos, fortaleza, fogata, circuito */
(function(){
"use strict";
const W = {};
const texCache = {};
/* Palo side textures: 32x64 texels -> crisp N64 pixel blocks */
function matTex(mat){ if(!texCache[mat]) texCache[mat]=PT.tex(PT.pixelize(PT.materialCanvas(mat,128,256, mat.length*13+3), 32, 64, 32, true)); return texCache[mat]; }
/* front (material + face / user image): 64x128 texels */
function frontTexFor(mat, face, img, seed, outfit, color){
  const px=PT.pixelize(PT.frontCanvas(mat, face, img, seed, outfit, color), 64, 128, 32, true);
  // finger drawing: composite 1:1 onto the 64x128 texel grid AFTER pixelizing, so strokes stay crisp on any material
  if(face==='dibujo' && img){ const g=px.getContext('2d'); g.imageSmoothingEnabled=false; g.drawImage(img, 0, 0, 64, 128); }
  return PT.tex(px);
}
const bodyTexCache={};
function bodyTexFor(mat, outfit, view, color){
  if(!outfit || outfit==='clasico') return matTex(mat);
  const k=mat+'|'+outfit+'|'+(outfit==='bata'?color:'')+'|'+view; if(!bodyTexCache[k]) bodyTexCache[k]=PT.tex(PT.pixelize(PT.bodyCanvas(mat, outfit, view, mat.length*13+3, color), 32, 64, 32, true));
  return bodyTexCache[k];
}
W.matTex = matTex;

const shadowTex = PT.tex(PT.shadowCanvas(), null, true);
W.shadowTex = shadowTex;

/* Build a Palo character.
   opts: {mat, face, customImg, scale, seed, outfit} */
W.createPalo = function(opts){
  opts = opts||{};
  const mat = opts.mat||'madera', face = opts.face||'clasico', outfit = opts.outfit||'clasico', robe = opts.robe||'azul';
  const M = PT.MATERIALS[mat]||PT.MATERIALS.madera;
  const root = new THREE.Group();
  const body = new THREE.Group(); // bobbing group
  root.add(body);

  const side = new THREE.MeshLambertMaterial({map: matTex(mat)});
  const frontTex = frontTexFor(mat, face, opts.customImg, (opts.seed||5), outfit, robe);
  const front = new THREE.MeshLambertMaterial({map: frontTex});
  // torso has its own side/back materials so the tuxedo doesn't spill onto the twig limbs
  const tSide = new THREE.MeshLambertMaterial({map: bodyTexFor(mat, outfit, 'side', robe)});
  const back = new THREE.MeshLambertMaterial({map: frontTex});
  const mats = [tSide, tSide, tSide, tSide, front, back];

  const crystal = mat==='cristal';
  if(crystal){ [side, front, tSide, back].forEach(m=>{m.transparent=true;m.opacity=0.86;}); }
  if(mat==='oro'){ [side, front, tSide, back].forEach(m=>m.emissive=new THREE.Color(0x3a2800)); }
  if(crystal){ [side, front, tSide, back].forEach(m=>m.emissive=new THREE.Color(0x143a5a)); }

  const torsoGeo = new THREE.BoxGeometry(0.78, 1.45, 0.30);
  const torso = new THREE.Mesh(torsoGeo, mats);
  torso.position.y = 1.22;
  body.add(torso);
  // outline-ish darker edge: skip

  const limbSide = side;
  // arms: pivot at shoulder
  function limb(w,h,d){
    const pivot = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), limbSide);
    m.position.y = -h/2 + 0.05;
    pivot.add(m);
    pivot.userData.mesh = m;
    return pivot;
  }
  const armL = limb(0.11, 0.8, 0.11); armL.position.set(-0.46, 1.78, 0); armL.rotation.z = 0.12;
  const armR = limb(0.11, 0.8, 0.11); armR.position.set( 0.46, 1.78, 0); armR.rotation.z = -0.12;
  body.add(armL); body.add(armR);
  // hands (little blocks)
  const handGeo = new THREE.BoxGeometry(0.17,0.16,0.17);
  const hL = new THREE.Mesh(handGeo, limbSide); hL.position.y=-0.72; armL.add(hL);
  const hR = new THREE.Mesh(handGeo, limbSide); hR.position.y=-0.72; armR.add(hR);

  const legL = limb(0.12, 0.62, 0.12); legL.position.set(-0.2, 0.62, 0);
  const legR = limb(0.12, 0.62, 0.12); legR.position.set( 0.2, 0.62, 0);
  body.add(legL); body.add(legR);
  const footGeo = new THREE.BoxGeometry(0.2,0.12,0.36);
  const fL = new THREE.Mesh(footGeo, limbSide); fL.position.set(0,-0.58,0.07); legL.add(fL);
  const fR = new THREE.Mesh(footGeo, limbSide); fR.position.set(0,-0.58,0.07); legR.add(fR);
  // shiny black tuxedo shoes (toggle with outfit)
  const shoeMat = new THREE.MeshLambertMaterial({color:0x0c0c10});
  const shoeGeo = new THREE.BoxGeometry(0.23,0.13,0.4);
  const shL = new THREE.Mesh(shoeGeo, shoeMat); shL.position.set(0,-0.585,0.08); legL.add(shL);
  const shR = new THREE.Mesh(shoeGeo, shoeMat); shR.position.set(0,-0.585,0.08); legR.add(shR);
  shL.visible = shR.visible = outfit==='esmoquin';
  // outfit extras: chicken feet + comb, baby bonnet
  const chickFootMat = new THREE.MeshLambertMaterial({color:0xf08a1e});
  const cfL = new THREE.Mesh(new THREE.BoxGeometry(0.26,0.07,0.42), chickFootMat); cfL.position.set(0,-0.60,0.1); legL.add(cfL);
  const cfR = new THREE.Mesh(new THREE.BoxGeometry(0.26,0.07,0.42), chickFootMat); cfR.position.set(0,-0.60,0.1); legR.add(cfR);
  cfL.visible = cfR.visible = outfit==='pollo';
  const extras = new THREE.Group(); body.add(extras);
  const combMat = new THREE.MeshLambertMaterial({color:0xd8201a});
  const comb = new THREE.Group();
  [[-0.2,0.12],[0,0.18],[0.2,0.12]].forEach(([x,hh])=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(0.16,hh,0.1), combMat); m.position.set(x,1.945+hh/2,0); comb.add(m); });
  comb.visible = outfit==='pollo'; extras.add(comb);
  const bonnetMat = new THREE.MeshLambertMaterial({color:0xf7c6dc});
  const bonnet = new THREE.Group();
  const bTop = new THREE.Mesh(new THREE.BoxGeometry(0.86,0.12,0.38), bonnetMat); bTop.position.set(0,1.99,0); bonnet.add(bTop);
  const bL = new THREE.Mesh(new THREE.BoxGeometry(0.07,0.5,0.38), bonnetMat); bL.position.set(-0.42,1.72,0); bonnet.add(bL);
  const bR = bL.clone(); bR.position.x=0.42; bonnet.add(bR);
  const puff = new THREE.Mesh(new THREE.BoxGeometry(0.14,0.12,0.14), new THREE.MeshLambertMaterial({color:0xffffff})); puff.position.set(0,2.1,0); bonnet.add(puff);
  bonnet.visible = outfit==='bebe'; extras.add(bonnet);

  // weapon: a small club in right hand for fighters
  let club=null;
  if(opts.club){
    club = new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.11,0.9,6), new THREE.MeshLambertMaterial({map: matTex(opts.clubMat||'madera')}));
    club.position.set(0,-0.75,0.35); club.rotation.x = Math.PI/2.3;
    armR.add(club);
  }

  // crown for oro? no.

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5), new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2; shadow.position.y=0.03; root.add(shadow);

  const sc = opts.scale||1;
  root.scale.setScalar(sc);

  const palo = {root, body, torso, armL, armR, legL, legR, mats:[side,front,tSide,back], frontMat:front, sideMat:side, torsoSideMat:tSide, backMat:back, shoes:[shL,shR], chickFeet:[cfL,cfR], comb:comb, bonnet:bonnet, robe, shadow, club,
    anim:{t:Math.random()*10, walk:0, attack:0, hit:0, dead:0, jump:0}, mat, face, outfit, scale:sc};
  return palo;
};

W.setPaloLook = function(palo, mat, face, customImg, outfit, robe){
  robe = robe || palo.robe || 'azul';
  outfit = outfit || palo.outfit || 'clasico';
  const M = PT.MATERIALS[mat]||PT.MATERIALS.madera;
  palo.sideMat.map = matTex(mat); palo.sideMat.needsUpdate=true;
  palo.torsoSideMat.map = bodyTexFor(mat, outfit, 'side', robe); palo.torsoSideMat.needsUpdate=true;
  if(palo.frontMat.map) palo.frontMat.map.dispose();
  palo.frontMat.map = frontTexFor(mat, face, customImg, 5, outfit, robe); palo.frontMat.needsUpdate=true;
  palo.backMat.map = palo.frontMat.map;
  palo.backMat.needsUpdate=true;
  palo.shoes.forEach(sh=>sh.visible = outfit==='esmoquin');
  palo.chickFeet.forEach(f=>f.visible = outfit==='pollo');
  palo.comb.visible = outfit==='pollo';
  palo.bonnet.visible = outfit==='bebe';
  palo.robe = robe;
  const crystal = mat==='cristal';
  palo.mats.forEach(m=>{m.transparent=crystal;m.opacity=crystal?0.86:1;m.needsUpdate=true;});
  const em = mat==='oro'?0x3a2800: mat==='cristal'?0x143a5a:0x000000;
  palo.mats.forEach(m=>m.emissive=new THREE.Color(em));
  palo.mat=mat; palo.face=face; palo.outfit=outfit;
};

W.flashPalo = function(palo, on){
  const c = on? new THREE.Color(0xffffff) : (palo.mat==='oro'? new THREE.Color(0x3a2800): palo.mat==='cristal'? new THREE.Color(0x143a5a): new THREE.Color(0x000000));
  palo.mats.forEach(m=>m.emissive = c);
};

/* animate limbs. state: {speed (0..1), dt, attack (trigger), sitting} */
W.animatePalo = function(p, dt, speed, o){
  o=o||{};
  const a=p.anim;
  a.t += dt*(4 + speed*9);
  const sw = Math.sin(a.t)*Math.min(1,speed*1.4);
  if(o.sitting){
    p.legL.rotation.x = -1.35; p.legR.rotation.x = -1.35;
    p.armL.rotation.x = -1.1; p.armR.rotation.x = -1.1;
    p.armL.rotation.z = 0.25; p.armR.rotation.z = -0.25;
    p.body.position.y = Math.sin(a.t*1.3)*0.02;
    return;
  }
  p.legL.rotation.x = sw*0.8; p.legR.rotation.x = -sw*0.8;
  p.armL.rotation.x = -sw*0.6;
  if(a.attack>0){
    a.attack -= dt* (o.atkSpeed||1) * 4.2;
    const k = 1-Math.max(0,a.attack); // 0..1
    // swing: raise back then chop forward
    p.armR.rotation.x = k<0.35 ? (k/0.35)*1.6 : 1.6 - ((k-0.35)/0.65)*4.0;
    if(a.attack<=0){a.attack=0;}
  } else {
    p.armR.rotation.x = sw*0.6;
  }
  p.body.position.y = Math.abs(Math.sin(a.t))*0.06*speed;
  if(o.airborne){ p.legL.rotation.x=-0.6; p.legR.rotation.x=0.3; p.armL.rotation.z=0.9; p.armR.rotation.z=-0.9; }
  else { p.armL.rotation.z=0.12; if(a.attack<=0) p.armR.rotation.z=-0.12; }
};

/* ---------------- world ---------------- */
W.buildWorld = function(scene){
  const env = {};
  // sky dome
  const skyTex = PT.tex(PT.skyCanvas(), null, true);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(220, 20, 12), new THREE.MeshBasicMaterial({map:skyTex, side:THREE.BackSide, fog:false, depthWrite:false}));
  scene.add(sky); env.sky=sky;

  // ground
  const gTex = PT.tex(PT.pixelize(PT.groundCanvas(), 64, 64, 32, true), [26,26]);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(150, 40), new THREE.MeshLambertMaterial({map:gTex}));
  ground.rotation.x=-Math.PI/2; scene.add(ground); env.ground=ground;

  const woodTex = PT.tex(PT.pixelize(PT.woodPlankCanvas('#9a6430'), 64, 64, 32, true), [1,1]);
  const woodMat = new THREE.MeshLambertMaterial({map:woodTex});
  const darkWoodMat = new THREE.MeshLambertMaterial({map:PT.tex(PT.pixelize(PT.woodPlankCanvas('#7a4a22'), 64, 64, 32, true))});
  const stoneMat = new THREE.MeshLambertMaterial({map:PT.tex(PT.pixelize(PT.stoneCanvas(), 64, 64, 32, true))});
  env.woodMat=woodMat; env.darkWoodMat=darkWoodMat; env.stoneMat=stoneMat;

  const fortress = new THREE.Group(); scene.add(fortress); env.fortress=fortress;
  env.colliders = []; // {x,z,r}

  // palisade ring
  const PR = 30;
  const logGeo = new THREE.CylinderGeometry(0.42, 0.48, 4.2, 6);
  const tipGeo = new THREE.ConeGeometry(0.44, 0.9, 6);
  const nLogs = 110;
  const logs = new THREE.InstancedMesh(logGeo, darkWoodMat, nLogs);
  const tips = new THREE.InstancedMesh(tipGeo, darkWoodMat, nLogs);
  const dummy = new THREE.Object3D();
  for(let i=0;i<nLogs;i++){
    const a = i/nLogs*Math.PI*2;
    const x=Math.cos(a)*PR, z=Math.sin(a)*PR;
    const hvar = 0.9+((i*7)%5)*0.05;
    dummy.position.set(x, 2.1*hvar, z); dummy.rotation.set(0, a, 0); dummy.scale.set(1,hvar,1); dummy.updateMatrix();
    logs.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, 4.2*hvar+0.45, z); dummy.scale.set(1,1,1); dummy.updateMatrix();
    tips.setMatrixAt(i, dummy.matrix);
  }
  fortress.add(logs); fortress.add(tips);
  // horizontal beams
  for(const yy of [1.4, 3.0]){
    const beam = new THREE.Mesh(new THREE.TorusGeometry(PR-0.45, 0.13, 5, 80), woodMat);
    beam.rotation.x=Math.PI/2; beam.position.y=yy; fortress.add(beam);
  }

  // watchtowers
  function tower(x,z,h){
    const t=new THREE.Group(); t.position.set(x,0,z);
    const legGeo = new THREE.BoxGeometry(0.38,h,0.38);
    for(const [lx,lz] of [[-1.3,-1.3],[1.3,-1.3],[-1.3,1.3],[1.3,1.3]]){
      const l=new THREE.Mesh(legGeo, darkWoodMat); l.position.set(lx,h/2,lz); l.rotation.z=lx*0.03; l.rotation.x=-lz*0.03; t.add(l);
    }
    // cross braces
    const br = new THREE.Mesh(new THREE.BoxGeometry(3.2,0.2,0.2), woodMat); br.position.set(0,h*0.45,1.35); t.add(br);
    const br2 = br.clone(); br2.position.z=-1.35; t.add(br2);
    const br3 = new THREE.Mesh(new THREE.BoxGeometry(0.2,0.2,3.2), woodMat); br3.position.set(1.35,h*0.45,0); t.add(br3);
    const br4 = br3.clone(); br4.position.x=-1.35; t.add(br4);
    const plat = new THREE.Mesh(new THREE.BoxGeometry(3.8,0.35,3.8), woodMat); plat.position.y=h; t.add(plat);
    // railing
    for(const [rx,rz,rw,rd] of [[0,1.8,3.8,0.15],[0,-1.8,3.8,0.15],[1.8,0,0.15,3.8],[-1.8,0,0.15,3.8]]){
      const r=new THREE.Mesh(new THREE.BoxGeometry(rw,0.8,rd), darkWoodMat); r.position.set(rx,h+0.55,rz); t.add(r);
    }
    // roof posts + roof
    for(const [lx,lz] of [[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]]){
      const p=new THREE.Mesh(new THREE.BoxGeometry(0.22,2.0,0.22), darkWoodMat); p.position.set(lx,h+1.1,lz); t.add(p);
    }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.2,1.9,4), new THREE.MeshLambertMaterial({map:PT.tex(PT.pixelize(PT.woodPlankCanvas('#6a4020'), 64, 64, 32, true)), }));
    roof.position.y=h+3.0; roof.rotation.y=Math.PI/4; t.add(roof);
    // ladder
    const lad = new THREE.Mesh(new THREE.BoxGeometry(0.7,h,0.1), woodMat); lad.position.set(0,h/2,1.45); t.add(lad);
    fortress.add(t);
    env.colliders.push({x,z,r:2.2});
    return t;
  }
  env.towers=[tower(-20,-20,7), tower(20,-20,7.5), tower(-20,20,7.2), tower(20,20,6.8)];

  // banners on poles
  const bannerKinds=[['corona','#5a2a8a'],['calavera','#2a4a8a'],['alien','#2f6a3a'],['sol','#8a2a22'],['gato','#7a4a1a'],['corona','#8a2a22']];
  env.banners=[];
  for(let i=0;i<6;i++){
    const a = i/6*Math.PI*2 + 0.5;
    const x=Math.cos(a)*26.5, z=Math.sin(a)*26.5;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.15,7.5,6), darkWoodMat); pole.position.set(x,3.75,z); fortress.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.4,0.12,0.12), darkWoodMat); arm.position.set(0,7.2,0);
    const bTex = PT.tex(PT.pixelize(PT.bannerCanvas(bannerKinds[i][0], bannerKinds[i][1]), 48, 80, 32, true));
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(1.9,3.1,3,4), new THREE.MeshLambertMaterial({map:bTex, side:THREE.DoubleSide}));
    banner.position.set(0.95,-1.6,0);
    const bg = new THREE.Group(); bg.position.set(x,0,z); bg.rotation.y = -a + Math.PI/2; bg.add(arm); bg.add(banner);
    arm.position.set(0.9,7.2,0);
    fortress.add(bg);
    env.banners.push(banner);
    env.colliders.push({x,z,r:0.5});
  }

  // big god-drawing boards (like concept panel 2/3) near the back
  function godBoard(x,z,ry,kind){
    const b=new THREE.Group(); b.position.set(x,0,z); b.rotation.y=ry;
    const board = new THREE.Mesh(new THREE.BoxGeometry(5.5,3.6,0.3), new THREE.MeshLambertMaterial({map: PT.tex(PT.pixelize(godCanvas(kind), 64, 42, 32, false))}));
    board.position.y=4.2; b.add(board);
    for(const sx of [-2.2,2.2]){const p=new THREE.Mesh(new THREE.BoxGeometry(0.35,4.5,0.35), darkWoodMat); p.position.set(sx,2.25,-0.2); b.add(p);}
    fortress.add(b); env.colliders.push({x,z,r:2.6});
  }
  function godCanvas(kind){
    const c=PT.mk(256,168), g=c.getContext('2d');
    g.fillStyle='#c9b892'; g.fillRect(0,0,256,168);
    for(let i=0;i<300;i++){g.fillStyle='rgba(90,60,20,'+(Math.random()*0.12)+')';g.fillRect(Math.random()*256,Math.random()*168,3,2);}
    g.strokeStyle='#2a1c0c'; g.fillStyle='#2a1c0c'; g.lineWidth=4; g.lineCap='round';
    // child-like drawing of a palo god
    g.strokeRect(112,40,32,80);
    g.beginPath();g.moveTo(112,60);g.lineTo(90,90);g.moveTo(144,60);g.lineTo(168,84);g.stroke();
    g.beginPath();g.moveTo(120,120);g.lineTo(116,146);g.moveTo(136,120);g.lineTo(140,146);g.stroke();
    g.beginPath();g.arc(121,62,3,0,7);g.fill();g.beginPath();g.arc(135,62,3,0,7);g.fill();
    g.beginPath();g.moveTo(120,78);g.lineTo(136,78);g.stroke();
    if(kind==='corona'){g.fillStyle='#b8860b';g.beginPath();g.moveTo(108,40);g.lineTo(108,20);g.lineTo(118,30);g.lineTo(128,14);g.lineTo(138,30);g.lineTo(148,20);g.lineTo(148,40);g.closePath();g.fill();g.stroke();}
    // doodles
    g.lineWidth=2; g.strokeRect(30,30,40,50); g.beginPath();g.arc(50,50,10,0,7);g.stroke();
    g.beginPath();g.moveTo(200,40);g.lineTo(220,70);g.lineTo(185,70);g.closePath();g.stroke();
    g.font='bold 16px serif'; g.fillText('☠', 196, 120); g.fillText('✦', 40, 130);
    return c;
  }
  godBoard(-8,-25,0.15,'corona'); godBoard(9,-25.5,-0.2,'');

  // crates, barrels, rocks
  const crateGeo = new THREE.BoxGeometry(1.2,1.2,1.2);
  [[-12,8],[13,9],[-15,-6],[15,-4],[6,15],[-5,16]].forEach(([x,z],i)=>{
    const c=new THREE.Mesh(crateGeo, woodMat); c.position.set(x,0.6,z); c.rotation.y=i*0.7; fortress.add(c);
    if(i%2===0){const c2=new THREE.Mesh(crateGeo, woodMat); c2.position.set(x+0.2,1.8,z); c2.rotation.y=i*0.7+0.4; c2.scale.setScalar(0.85); fortress.add(c2);}
    env.colliders.push({x,z,r:0.95});
  });
  [[-9,-13],[10,-13],[18,3],[-18,2]].forEach(([x,z])=>{
    const b=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.55,1.3,8), darkWoodMat); b.position.set(x,0.65,z); fortress.add(b);
    env.colliders.push({x,z,r:0.7});
  });

  // torches
  env.torches=[];
  const flameTex = PT.tex(PT.flameCanvas(), null, true);
  const glowTex = PT.tex(PT.glowCanvas(), null, true);
  env.flameTex=flameTex; env.glowTex=glowTex;
  function torch(x,z,light){
    const t=new THREE.Group(); t.position.set(x,0,z);
    const p=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.13,2.4,5), darkWoodMat); p.position.y=1.2; t.add(p);
    const bowl=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.16,0.3,6), new THREE.MeshLambertMaterial({color:0x333333})); bowl.position.y=2.45; t.add(bowl);
    const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false}));
    fl.position.y=2.95; fl.scale.set(0.9,1.3,1); t.add(fl);
    let L=null;
    if(light){ L=new THREE.PointLight(0xff8a30, 1.1, 14, 1.6); L.position.y=3.0; t.add(L);} 
    fortress.add(t); env.torches.push({fl, L, ph:Math.random()*10});
    env.colliders.push({x,z,r:0.35});
  }
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2+0.2; torch(Math.cos(a)*11, Math.sin(a)*11, i%2===0);}

  // campfire
  const fire = new THREE.Group(); fortress.add(fire); env.fire=fire;
  const stoneGeo = new THREE.DodecahedronGeometry(0.42,0);
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2; const s=new THREE.Mesh(stoneGeo, stoneMat); s.position.set(Math.cos(a)*1.7,0.25,Math.sin(a)*1.7); s.rotation.set(a,a*2,0); s.scale.setScalar(0.8+((i*3)%4)*0.1); fire.add(s);}
  for(let i=0;i<5;i++){const lg=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.18,2.2,5), darkWoodMat); lg.rotation.z=Math.PI/2; lg.rotation.y=i/5*Math.PI; lg.position.y=0.2+i*0.08; fire.add(lg);}
  env.flames=[];
  for(let i=0;i<5;i++){
    const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false}));
    const a=i/5*Math.PI*2; fl.position.set(Math.cos(a)*0.35, 1.0+(i%2)*0.3, Math.sin(a)*0.35); fl.scale.set(1.6,2.4,1); fire.add(fl); env.flames.push(fl);
  }
  const fireGlow = new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, opacity:0.8}));
  fireGlow.position.y=1.2; fireGlow.scale.set(9,7,1); fire.add(fireGlow); env.fireGlow=fireGlow;
  const groundGlow = new THREE.Mesh(new THREE.CircleGeometry(7,24), new THREE.MeshBasicMaterial({map:glowTex, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, opacity:0.45, color:0xff9040}));
  groundGlow.rotation.x=-Math.PI/2; groundGlow.position.y=0.04; fire.add(groundGlow);
  env.fireLight = new THREE.PointLight(0xff8a30, 2.2, 34, 1.4); env.fireLight.position.set(0,2.2,0); fire.add(env.fireLight);
  env.colliders.push({x:0,z:0,r:2.1});

  // embers
  const N=140; const pos=new Float32Array(N*3); env.emberData=[];
  for(let i=0;i<N;i++){ const d={a:Math.random()*6.28, r:Math.random()*1.2, y:Math.random()*7, sp:0.8+Math.random()*1.4, sw:Math.random()*6.28}; env.emberData.push(d);
    pos[i*3]=Math.cos(d.a)*d.r; pos[i*3+1]=d.y; pos[i*3+2]=Math.sin(d.a)*d.r; }
  const eg=new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(pos,3));
  const embers=new THREE.Points(eg, new THREE.PointsMaterial({map:glowTex, color:0xffa040, size:0.32, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, sizeAttenuation:true}));
  fire.add(embers); env.embers=embers;

  // distant ruined city silhouette
  const ruins=new THREE.Group(); scene.add(ruins);
  const ruinMat=new THREE.MeshBasicMaterial({color:0x6d7fb0, fog:true});
  let seed=11; const rr=()=>{seed=(seed*16807)%2147483647; return seed/2147483647;};
  for(let i=0;i<70;i++){
    const a=rr()*Math.PI*2, d=70+rr()*60;
    const w=4+rr()*9, h=6+rr()*26, dp=4+rr()*8;
    const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,dp), ruinMat); b.position.set(Math.cos(a)*d, h/2-1, Math.sin(a)*d); b.rotation.y=rr()*3; ruins.add(b);
    if(rr()<0.3){ const t=new THREE.Mesh(new THREE.BoxGeometry(w*0.4,h*0.3,dp*0.4), ruinMat); t.position.set(b.position.x+w*0.3, h+h*0.12, b.position.z); ruins.add(t);}    
  }
  // a couple of broken towers / bridge
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2+0.3; const t=new THREE.Mesh(new THREE.CylinderGeometry(2,3,30+i*3,6), ruinMat); t.position.set(Math.cos(a)*95, 14, Math.sin(a)*95); ruins.add(t);}
  env.ruins=ruins;

  // blocky pixelated forest ring beyond the kart circuit + dirt paths (sunlit forest vibe)
  const forest=new THREE.Group(); scene.add(forest); env.forest=forest;
  const trunkMat=new THREE.MeshLambertMaterial({map:PT.tex(PT.pixelize(PT.woodPlankCanvas('#7a4a22'), 32, 32, 32, true))});
  const leafMats=[PT.leafCanvas('#3f9a2e'), PT.leafCanvas('#4fae32'), PT.leafCanvas('#358a28')].map(c=>new THREE.MeshLambertMaterial({map:PT.tex(c)}));
  let fs=77; const fr=()=>{fs=(fs*16807)%2147483647; return fs/2147483647;};
  for(let i=0;i<46;i++){
    const a=fr()*Math.PI*2, d=84+fr()*40;
    const x=Math.cos(a)*d, z=Math.sin(a)*d;
    const th=4+fr()*3, tw=1.1+fr()*0.6;
    const trunk=new THREE.Mesh(new THREE.BoxGeometry(tw,th,tw), trunkMat); trunk.position.set(x,th/2,z); forest.add(trunk);
    const lm=leafMats[i%3];
    const s1=5+fr()*2.5;
    const c1=new THREE.Mesh(new THREE.BoxGeometry(s1,s1*0.7,s1), lm); c1.position.set(x,th+s1*0.3,z); c1.rotation.y=fr()*1.5; forest.add(c1);
    const s2=s1*0.65;
    const c2=new THREE.Mesh(new THREE.BoxGeometry(s2,s2*0.8,s2), lm); c2.position.set(x+(fr()-0.5),th+s1*0.75+s2*0.3,z+(fr()-0.5)); c2.rotation.y=fr()*1.5; forest.add(c2);
  }
  const pathMat=new THREE.MeshLambertMaterial({map:PT.tex(PT.pathCanvas(),[1,6])});
  for(const a of [0.4, 2.6, 4.4]){
    const path=new THREE.Mesh(new THREE.PlaneGeometry(3.2,30), pathMat);
    path.rotation.x=-Math.PI/2; path.rotation.z=-a;
    const rr0=99; path.position.set(Math.cos(a)*rr0, 0.05, Math.sin(a)*rr0); forest.add(path);
  }

  // lights
  env.hemi = new THREE.HemisphereLight(0xcfe6ff, 0x6a5a30, 0.95); scene.add(env.hemi);
  env.sun = new THREE.DirectionalLight(0xfff0d0, 0.75); env.sun.position.set(-30,40,-20); scene.add(env.sun);
  env.moon = new THREE.DirectionalLight(0xa8c8ff, 0.25); env.moon.position.set(20,30,30); scene.add(env.moon);

  scene.fog = new THREE.FogExp2(0xd8c4dc, 0.0075);
  scene.background = new THREE.Color(0xa8d8f8);

  // ---------- kart track ----------
  const track = new THREE.Group(); track.visible=false; scene.add(track); env.track=track;
  const A=66, B=47; env.trackA=A; env.trackB=B;
  // centerline param: point(t) with t in [0,1)
  W.trackPoint = function(t, off){
    t = t - Math.floor(t);
    const a = t*Math.PI*2;
    // slight twist: radial modulation
    const mod = 1 + 0.06*Math.sin(a*3);
    const x = Math.cos(a)*A*mod, z = Math.sin(a)*B*mod;
    if(!off) return new THREE.Vector3(x,0,z);
    // normal (approx) from derivative
    const e=0.001; const a2=(t+e)*Math.PI*2; const mod2=1+0.06*Math.sin(a2*3);
    const x2=Math.cos(a2)*A*mod2, z2=Math.sin(a2)*B*mod2;
    let tx=x2-x, tz=z2-z; const l=Math.hypot(tx,tz)||1; tx/=l; tz/=l;
    return new THREE.Vector3(x + tz*off, 0, z - tx*off);
  };
  W.trackTangent = function(t){
    const p1=W.trackPoint(t-0.001), p2=W.trackPoint(t+0.001); return Math.atan2(p2.x-p1.x, p2.z-p1.z);
  };
  const HW = 6.5; env.trackHalfW = HW;
  // road ribbon
  const SEG=220; const verts=[], uvs=[], idx=[];
  for(let i=0;i<=SEG;i++){
    const t=i/SEG; const pl=W.trackPoint(t,-HW), pr=W.trackPoint(t,HW);
    verts.push(pl.x,0.05,pl.z, pr.x,0.05,pr.z); uvs.push(0,t*30, 1,t*30);
    if(i<SEG){const k=i*2; idx.push(k,k+1,k+2, k+1,k+3,k+2);}
  }
  const rg=new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(verts,3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs,2)); rg.setIndex(idx); rg.computeVertexNormals();
  const road=new THREE.Mesh(rg, new THREE.MeshLambertMaterial({map:PT.tex(PT.pixelize(PT.dirtCanvas(), 64, 64, 32, true),[1,1]), side:THREE.DoubleSide})); track.add(road);
  // wooden plank borders
  const plankMat = new THREE.MeshLambertMaterial({map:PT.tex(PT.pixelize(PT.woodPlankCanvas('#a8703a'), 64, 64, 32, true))});
  const nb=150;
  const borderL=new THREE.InstancedMesh(new THREE.BoxGeometry(0.5,0.5,2.4), plankMat, nb);
  const borderR=new THREE.InstancedMesh(new THREE.BoxGeometry(0.5,0.5,2.4), plankMat, nb);
  for(let i=0;i<nb;i++){
    const t=i/nb; const h=W.trackTangent(t);
    for(const [mesh,off] of [[borderL,-HW-0.3],[borderR,HW+0.3]]){
      const p=W.trackPoint(t,off); dummy.position.set(p.x,0.25,p.z); dummy.rotation.set(0,h,0); dummy.scale.set(1,1,1); dummy.updateMatrix(); mesh.setMatrixAt(i,dummy.matrix);
    }
  }
  track.add(borderL); track.add(borderR);
  // fence posts outside
  const postMat = darkWoodMat;
  const np=70; const posts=new THREE.InstancedMesh(new THREE.BoxGeometry(0.3,1.8,0.3), postMat, np*2);
  for(let i=0;i<np;i++){const t=i/np; for(let s=0;s<2;s++){const p=W.trackPoint(t, s?HW+2.2:-(HW+2.2)); dummy.position.set(p.x,0.9,p.z); dummy.rotation.set(0,0,0); dummy.updateMatrix(); posts.setMatrixAt(i*2+s,dummy.matrix);} }
  track.add(posts);
  // start line (checkered)
  const chk=PT.mk(64,16), cg=chk.getContext('2d'); for(let i=0;i<8;i++)for(let j=0;j<2;j++){cg.fillStyle=(i+j)%2?'#111':'#eee';cg.fillRect(i*8,j*8,8,8);}
  const startP=W.trackPoint(0); const startH=W.trackTangent(0);
  const startLine=new THREE.Mesh(new THREE.PlaneGeometry(HW*2, 1.6), new THREE.MeshBasicMaterial({map:PT.tex(PT.pixelize(chk, 32, 8, 8, false))}));
  startLine.rotation.x=-Math.PI/2; startLine.rotation.z=-startH; startLine.position.set(startP.x,0.07,startP.z); track.add(startLine);
  // start gate
  const gate=new THREE.Group(); gate.position.copy(startP); gate.rotation.y=startH;
  for(const s of [-1,1]){const p=new THREE.Mesh(new THREE.BoxGeometry(0.5,6,0.5), darkWoodMat); p.position.set(s*(HW+1),3,0); gate.add(p);}
  const gb=PT.mk(256,48), gg=gb.getContext('2d'); gg.fillStyle='#5a3418'; gg.fillRect(0,0,256,48); gg.fillStyle='#ffd86b'; gg.font='bold 32px Arial Black, Arial'; gg.textAlign='center'; gg.fillText('PALU  META',128,35);
  const gbar=new THREE.Mesh(new THREE.BoxGeometry(HW*2+2.5,1.3,0.4), new THREE.MeshLambertMaterial({map:PT.tex(PT.pixelize(gb, 64, 16, 16, false))})); gbar.position.y=5.6; gate.add(gbar);
  track.add(gate);
  // boost pads
  env.boostPads=[];
  const padTex=PT.tex(PT.glowCanvas('rgba(255,245,180,1)','rgba(255,190,40,.8)'), null, true);
  [0.18, 0.43, 0.68, 0.88].forEach((t,i)=>{
    const off = (i%2? 2.5 : -2.5); const p=W.trackPoint(t,off);
    const pad=new THREE.Mesh(new THREE.CircleGeometry(1.9,16), new THREE.MeshBasicMaterial({map:padTex, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false}));
    pad.rotation.x=-Math.PI/2; pad.position.set(p.x,0.08,p.z); track.add(pad);
    const arrow=new THREE.Mesh(new THREE.ConeGeometry(0.7,1.6,3), new THREE.MeshBasicMaterial({color:0xffe070}));
    arrow.rotation.x=Math.PI/2; arrow.rotation.y=0; 
    const ag=new THREE.Group(); ag.position.set(p.x,0.1,p.z); ag.rotation.y=W.trackTangent(t); arrow.rotation.x=Math.PI/2; arrow.position.z=0; ag.add(arrow); // flat arrow
    arrow.rotation.set(Math.PI/2,0,0); arrow.scale.set(1,1,0.15);
    track.add(ag);
    env.boostPads.push({x:p.x,z:p.z,r:2.2,mesh:pad});
  });
  // trackside torches & banners
  for(let i=0;i<10;i++){const t=i/10+0.05; const p=W.trackPoint(t, (i%2?1:-1)*(HW+3.5));
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.13,2.6,5), darkWoodMat); pole.position.set(p.x,1.3,p.z); track.add(pole);
    const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false})); fl.position.set(p.x,3.0,p.z); fl.scale.set(1,1.4,1); track.add(fl); env.torches.push({fl,L:null,ph:Math.random()*10});
  }
  // inner fortress stays; the track rings around palisade (PR=30) — check clearance: inner track edge min radius ~ B*(1-0.06)-HW = 33.8-6.5=27.3 -> might clip. Adjust: B=38? Let's compute later visually.

  // kart builder
  W.createKart = function(palo, color){
    const k=new THREE.Group();
    const wm = woodMat;
    const accent = new THREE.MeshLambertMaterial({color: color||0xb8302a});
    const chassis=new THREE.Mesh(new THREE.BoxGeometry(1.6,0.28,2.6), wm); chassis.position.y=0.46; k.add(chassis);
    const stripe=new THREE.Mesh(new THREE.BoxGeometry(0.36,0.3,2.62), accent); stripe.position.y=0.47; k.add(stripe);
    const nose=new THREE.Mesh(new THREE.BoxGeometry(1.2,0.26,0.7), accent); nose.position.set(0,0.5,1.55); k.add(nose);
    const bumper=new THREE.Mesh(new THREE.BoxGeometry(1.7,0.18,0.18), darkWoodMat); bumper.position.set(0,0.42,1.95); k.add(bumper);
    const seat=new THREE.Mesh(new THREE.BoxGeometry(1.0,0.55,0.16), darkWoodMat); seat.position.set(0,0.85,-0.85); k.add(seat);
    const sideL=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.32,1.6), accent); sideL.position.set(-0.8,0.72,-0.1); k.add(sideL);
    const sideR=sideL.clone(); sideR.position.x=0.8; k.add(sideR);
    const wheelGeo=new THREE.CylinderGeometry(0.44,0.44,0.38,8);
    const wheelMat=new THREE.MeshLambertMaterial({color:0x2a2018});
    const hubMat=new THREE.MeshLambertMaterial({map:PT.tex(PT.pixelize(PT.woodPlankCanvas('#b8804a'), 32, 32, 32, true))});
    const wheels=[];
    for(const [x,z,fr] of [[-0.98,0.9,1],[0.98,0.9,1],[-1.0,-0.9,0],[1.0,-0.9,0]]){
      const wg=new THREE.Group(); wg.position.set(x,0.44,z);
      const wh=new THREE.Mesh(wheelGeo, wheelMat); wh.rotation.z=Math.PI/2; wg.add(wh);
      const hub=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.22,0.4,6), hubMat); hub.rotation.z=Math.PI/2; wg.add(hub);
      k.add(wg); wheels.push({g:wg,w:wh,front:fr});
    }
    const col=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,0.7,5), darkWoodMat); col.position.set(0,0.85,0.62); col.rotation.x=-0.5; k.add(col);
    const sw=new THREE.Mesh(new THREE.TorusGeometry(0.25,0.05,5,10), darkWoodMat); sw.position.set(0,1.15,0.47); sw.rotation.x=-0.5+Math.PI/2; k.add(sw);
    for(const sx of [-0.55,0.55]){ const sp=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.5,0.1), darkWoodMat); sp.position.set(sx,0.85,-1.2); k.add(sp); }
    const wing=new THREE.Mesh(new THREE.BoxGeometry(1.7,0.1,0.45), accent); wing.position.set(0,1.12,-1.2); k.add(wing);
    palo.root.scale.setScalar(0.78*palo.scale);
    palo.root.position.set(0,0.58,-0.3);
    k.add(palo.root);
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(3.2,3.8), new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));
    sh.rotation.x=-Math.PI/2; sh.position.y=0.03; k.add(sh);
    palo.shadow.visible=false;
    return {group:k, wheels, palo, steer:sw};
  };

  return env;
};

W.updateWorld = function(env, time, dt){
  // flames flicker
  const f=0.85+Math.sin(time*13)*0.08+Math.sin(time*7.3)*0.07;
  env.fireLight.intensity = 2.0*f + Math.sin(time*23)*0.15;
  env.flames.forEach((fl,i)=>{ const s=1+Math.sin(time*9+i*1.7)*0.12; fl.scale.set(1.6*s, 2.4*(2-s), 1); fl.material.rotation = Math.sin(time*5+i)*0.15; });
  env.fireGlow.material.opacity = 0.65+f*0.2;
  env.torches.forEach(t=>{ const s=1+Math.sin(time*11+t.ph)*0.15; t.fl.scale.set(0.9*s,1.3*(2-s),1); if(t.L) t.L.intensity=1.0+Math.sin(time*12+t.ph)*0.25; });
  // embers
  const p=env.embers.geometry.attributes.position;
  env.emberData.forEach((d,i)=>{ d.y+=dt*d.sp; d.sw+=dt*2; if(d.y>8){d.y=0.3; d.a=Math.random()*6.28; d.r=Math.random()*1.2;}
    p.array[i*3]=Math.cos(d.a)*d.r+Math.sin(d.sw)*0.4; p.array[i*3+1]=d.y; p.array[i*3+2]=Math.sin(d.a)*d.r+Math.cos(d.sw*0.7)*0.4; });
  p.needsUpdate=true;
  env.banners.forEach((b,i)=>{ b.rotation.y=Math.sin(time*1.5+i)*0.12; const pos=b.geometry.attributes.position; });
  env.boostPads.forEach((b,i)=>{ const s=1+Math.sin(time*4+i)*0.08; b.mesh.scale.set(s,s,1); });
};
window.PW = W;
})();
