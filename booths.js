/* booth setups carousel: to-scale top views (mm), our own outline drawings */
(function(){
const NS='http://www.w3.org/2000/svg', ST='#5a5a62', F='#141416';
const r=(x,y,w,h,rx=3,ex='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${ex}/>`;
const c=(x,y,R,ex='')=>`<circle cx="${x}" cy="${y}" r="${R}" ${ex}/>`;
function cdj(x,y,X){ // CDJ-3000 329 x 453 ; CDJ-3000X 344.6 x 490.4
  const W=X?344.6:329, D=X?490.4:453, sw=X?223:199, sh=X?126:112, s=[];
  s.push(r(0,0,W,D,14,`fill="${F}"`));
  const sx=(W-sw)/2+12, sy=20; s.push(r(sx,sy,sw,sh,4,'fill="#1d1d21"'));
  for(let i=0;i<4;i++) s.push(r(16,sy+6+i*26,22,16,3));                       // source / browse keys
  const hy=sy+sh+16, pw=(sw-7*6)/8; for(let i=0;i<8;i++) s.push(r(sx+i*(pw+6),hy,pw,11,2)); // hot cues
  const jy=hy+30+(X?112:104), jx=W/2-8, R=X?104:100;
  s.push(c(jx,jy,R),c(jx,jy,R*.7),c(jx,jy,R*.32),c(jx,jy,4));
  s.push(r(W-36,hy+28,12,(X?236:216),3), r(W-40,hy+28+(X?110:100),20,10,2,'fill="#2a2a30"')); // tempo
  s.push(c(32,D-82,15),c(32,D-38,15,'stroke="#ff8a10"'));                      // cue, play
  s.push(r(18,hy+30,26,12,2),r(18,hy+48,26,12,2));                             // loop
  return `<g transform="translate(${x} ${y})">${s.join('')}</g>`;
}
function a9(x,y){ // DJM-A9 407.4 x 458.3
  const W=407.4,D=458.3,s=[r(0,0,W,D,14,`fill="${F}"`)];
  for(let i=0;i<4;i++){const cx=78+i*54; [40,84,120,156,192,232].forEach((ky,k)=>s.push(c(cx,ky,k?13:11))); s.push(r(cx-6,275,12,110,3), r(cx-12,316,24,10,2,'fill="#2a2a30"'));}
  s.push(r(18,30,30,90,3)); [150,190,230].forEach(ky=>s.push(c(33,ky,10)));       // mic / phones
  s.push(r(305,26,86,58,4,'fill="#1d1d21"'), c(348,128,26), c(348,128,10));        // beat FX screen + jog
  [178,206,234].forEach(ky=>s.push(r(306,ky,84,18,3)));
  s.push(r(305,270,10,110,3), r(330,270,10,110,3));                                // master meters
  s.push(r(130,412,150,14,3), r(194,408,22,22,3,'fill="#2a2a30"'));                // crossfader
  return `<g transform="translate(${x} ${y})">${s.join('')}</g>`;
}
function v10(x,y){ // DJM-V10 437.6 x 467
  const W=437.6,D=467,s=[r(0,0,W,D,14,`fill="${F}"`)];
  for(let i=0;i<6;i++){const cx=68+i*46; [34,70,100,130,160,192,228].forEach((ky,k)=>s.push(c(cx,ky,k?11.5:10))); s.push(r(cx-5,278,10,112,3), r(cx-11,320,22,9,2,'fill="#2a2a30"'));}
  s.push(r(14,30,30,88,3)); [148,184,220].forEach(ky=>s.push(c(29,ky,9.5)));
  s.push(r(345,26,80,56,4,'fill="#1d1d21"'), c(385,124,24), c(385,124,9));
  [168,194,220].forEach(ky=>s.push(r(346,ky,78,17,3)));
  s.push(r(350,276,10,112,3), r(372,276,10,112,3));
  s.push(r(150,420,150,14,3), r(214,416,22,22,3,'fill="#2a2a30"'));
  return `<g transform="translate(${x} ${y})">${s.join('')}</g>`;
}
function xone(x,y){ // Xone:96 336 x 410
  const W=336,D=410,s=[r(0,0,W,D,14,`fill="${F}"`)];
  s.push(c(70,34,12),c(70,34,4),c(250,34,12),c(250,34,4));                          // dual filters
  for(let i=0;i<6;i++){const cx=34+i*42,m=i>3; (m?[70,104]:[66,98,128,158,188,218]).forEach(ky=>s.push(c(cx,ky,m?11:11))); s.push(r(cx-5,250,10,(m?70:110),3), r(cx-11,290,22,9,2,'fill="#2a2a30"'));}
  s.push(r(285,60,34,140,4), r(292,70,7,110,2), r(305,70,7,110,2));                // master meters
  s.push(c(302,232,11),c(302,262,11));
  s.push(r(100,374,140,12,3), r(160,370,20,20,3,'fill="#2a2a30"'));                // crossfader
  return `<g transform="translate(${x} ${y})">${s.join('')}</g>`;
}
const SIZE={v10:[437.6,467],cdj:[329,453],cdjx:[344.6,490.4],a9:[407.4,458.3],xone:[336,410],dulu:[40,425]};
const NAME={v10:'DJM-V10',cdj:'CDJ-3000',cdjx:'CDJ-3000X',a9:'DJM-A9',xone:'XONE:96',dulu:'DULU'};
function build(svg,items){
  const G=14, Dmax=Math.max(...items.map(k=>SIZE[k][1]));
  let x=0,out=[],units=[];
  items.forEach(k=>{const [W,D]=SIZE[k], y=Dmax-D;
    if(k==='dulu') units.push([x,y]);
    else out.push(k==='cdj'?cdj(x,y,0):k==='cdjx'?cdj(x,y,1):k==='a9'?a9(x,y):k==='v10'?v10(x,y):xone(x,y));
    out.push(k==='dulu'?`<image href="/dulu-one.png" x="${x+W/2-30}" y="${Dmax+24}" width="60" height="14.6"/>`:`<text x="${x+W/2}" y="${Dmax+44}" stroke="none" fill="#86817a">${NAME[k]}</text>`);
    x+=W+G+(k==='dulu'?14:0);});  // the strip's drawn side adds 14, so both gaps look equal
  x-=G;
  svg.setAttribute('preserveAspectRatio','xMidYMax meet');
  svg.setAttribute('viewBox',`-10 -10 ${x+20} ${Dmax+70}`);
  svg.innerHTML=`<g fill="none" stroke="${ST}" stroke-width="2.4" font-family="Michroma,sans-serif" font-size="${x>1500?22:19}" letter-spacing="2" text-anchor="middle">${out.join('')}</g>`;
  units.forEach(([ux,uy])=>{const u=document.createElementNS(NS,'svg');u.setAttribute('x',ux-4);u.setAttribute('y',uy-2-24);u.setAttribute('width',68);u.setAttribute('height',460);svg.appendChild(u);
    const U=DULU.draw(u);U.apply({...DULU.base,d1:1,d2:1,era:2,dyn1:3,dyn2:2.5,warm:350});});
}
window.BOOTHS={build};
})();
