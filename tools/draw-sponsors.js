#!/usr/bin/env node
/* tools/draw-sponsors.js: draws the eleven sponsor emblems in sponsors/ in code (1.76.168.0). Each emblem is built here
   from plain shapes (polygons, circles, smoothed outlines) in the brand's own colours (SP_BRANDS, src/app/career.js) and
   rendered to a transparent PNG, 256 px on its long side, cropped to the drawing, as spLogoCanvas (src/vis/scn.js) reads.
   Kelbo, 9 December 2026: these replace the AI-generated emblems of 1.76.92.0, so no picture in the game comes from an
   image generator. Needs Playwright (as tools/make-icons.js); run by hand, the PNGs are committed.
     node tools/draw-sponsors.js            write sponsors/<id>.png
     node tools/draw-sponsors.js --sheet f  also write a preview sheet of all eleven on the logo's cream badge to f
   Drawings are on a 512 square, y down. A shape is [d, fill] or [d, fill, "evenodd"] (an even-odd path cuts holes). */
const fs=require("fs"),path=require("path"),out=path.join(__dirname,"..","sponsors");
const r1=v=>Math.round(v*10)/10,f=p=>r1(p[0])+" "+r1(p[1]);
const P=pts=>"M"+pts.map(f).join("L")+"Z";
/* a closed outline through pts, smoothed (Catmull-Rom as cubic Béziers); a point with a third value 1 is a sharp corner */
function S(pts){const n=pts.length;let d="M"+f(pts[0]);
  for(let i=0;i<n;i++){const p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n],t=0.18;
    const c1=p1[2]?p1:[p1[0]+(p2[0]-p0[0])*t,p1[1]+(p2[1]-p0[1])*t],c2=p2[2]?p2:[p2[0]-(p3[0]-p1[0])*t,p2[1]-(p3[1]-p1[1])*t];
    d+="C"+f(c1)+" "+f(c2)+" "+f(p2);}
  return d+"Z";}
const C=(cx,cy,r)=>`M${r1(cx-r)} ${r1(cy)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2*r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2*r)} 0Z`;
const E=(cx,cy,rx,ry,rot=0,n=40)=>{const o=[],c=Math.cos(rot),s=Math.sin(rot);for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=Math.cos(a)*rx,y=Math.sin(a)*ry;o.push([cx+x*c-y*s,cy+x*s+y*c]);}return P(o);};
function bar(a,b,w){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=-dy/l*w/2,ny=dx/l*w/2;return P([[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]]);}
function arcBand(cx,cy,r,w,a0,a1,n=40){const o=[],i=[];for(let k=0;k<=n;k++){const a=a0+(a1-a0)*k/n;o.push([cx+Math.cos(a)*(r+w/2),cy+Math.sin(a)*(r+w/2)]);i.push([cx+Math.cos(a)*(r-w/2),cy+Math.sin(a)*(r-w/2)]);}return P(o.concat(i.reverse()));}
function star(cx,cy,n,ro,ri,a0=-Math.PI/2){const o=[];for(let k=0;k<n*2;k++){const r=k%2?ri:ro,a=a0+k*Math.PI/n;o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]);}return o;}
function gear(cx,cy,n,ro,ri,a0=-Math.PI/2){const o=[],st=Math.PI*2/n;for(let k=0;k<n;k++){const a=a0+k*st;for(const [da,r] of [[-0.3,ri],[-0.18,ro],[0.18,ro],[0.3,ri]])o.push([cx+Math.cos(a+da*st)*r,cy+Math.sin(a+da*st)*r]);}return o;}
function RR(x,y,w,h,r){return`M${r1(x+r)} ${r1(y)}H${r1(x+w-r)}A${r} ${r} 0 0 1 ${r1(x+w)} ${r1(y+r)}V${r1(y+h-r)}A${r} ${r} 0 0 1 ${r1(x+w-r)} ${r1(y+h)}H${r1(x+r)}A${r} ${r} 0 0 1 ${r1(x)} ${r1(y+h-r)}V${r1(y+r)}A${r} ${r} 0 0 1 ${r1(x+r)} ${r1(y)}Z`;}
/* mirror a left half about x = 256 */
function M(half){const right=half.slice().reverse().filter(p=>Math.abs(p[0]-256)>0.5).map(p=>[512-p[0],p[1],p[2]]);return half.concat(right);}
const mx=pts=>pts.map(p=>[512-p[0],p[1],p[2]]);
const J=(...d)=>d.join("");

/* brand colours, as SP_BRANDS */
const B={heron:["#16325c","#f2b630"],coldwater:["#0d5c63","#9fe3e0"],ironhorn:["#26282c","#e8462b"],corvid:["#3b1f5c","#c9b3f2"],gopher:["#2f6b2a","#f2d04a"],
  coulee:["#8c1d18","#f4f1e8"],gripline:["#111214","#f2c230"],hollow:["#16181c","#1e4fa3"],moose:["#1a1a1a","#7cf03a"],wildoat:["#e2541c","#fff3b0"],northlight:["#0e1f3d","#ff7a1a"]};
const D={};
/* Blue Heron, motor oil: a gold heron standing in a navy drop of oil */
D.heron=k=>[[S([[256,24,1],[330,140],[400,250],[430,340],[410,420],[350,476],[256,496],[162,476],[102,420],[82,340],[112,250],[182,140]]),k[0]],
  [S([[300,130],[322,120],[336,132],[400,150,1],[338,150],[328,170],[300,220],[280,262],[300,300],[322,350],[300,390],[262,408],[250,440],[262,470,1],[244,470,1],[236,412],[222,406],[214,470,1],[198,470,1],[204,400],[170,384],[150,350,1],[196,358],[240,330],[270,300],[262,260],[282,210],[300,170],[294,148]]),k[1]],
  [C(318,138,5),k[0]]];
/* Coldwater, lubricants: three waves in a teal ring */
D.coldwater=k=>[[J(C(256,256,236),C(256,256,196)),k[0],"evenodd"],
  [J(C(256,256,176)),k[0]],
  ...[0,1,2].map(i=>{const y=250+i*58,o=[];for(let t=0;t<=24;t++){const x=80+t*352/24;o.push([x,y+Math.sin(t/24*Math.PI*2.4+i*0.7)*16]);}for(let t=24;t>=0;t--){const x=80+t*352/24;o.push([x,y+24+Math.sin(t/24*Math.PI*2.4+i*0.7)*16]);}return[P(o),k[1]];}),
  [S([[150,190],[200,130],[270,112],[340,130],[380,170,1],[320,160],[260,170],[200,200]]),k[1]]];
/* Ironhorn, performance parts: a red horn curled in a dark gear */
D.ironhorn=k=>[[J(P(gear(256,256,12,250,206)),C(256,256,170)),k[0],"evenodd"],
  [S(M([[256,350,1],[196,346],[142,316],[104,262],[96,196],[118,128,1],[134,200],[156,248],[200,282],[256,290,1]])),k[1]],
  [E(256,330,46,40),k[1]]];
/* Corvid, pistons and rods: a raven on a lilac diamond edged in purple */
D.corvid=k=>[[P([[256,8],[504,256],[256,504],[8,256]]),k[0]],[P([[256,44],[468,256],[256,468],[44,256]]),k[1]],
  [S([[150,300],[176,250],[214,210],[248,176],[262,150],[290,136],[322,142],[372,150,1],[330,164],[320,192],[318,232],[300,280],[262,320],[300,370,1],[262,352],[262,392,1],[244,350],[208,340],[150,368,1],[180,330]]),k[0]],
  [C(300,158,7),k[1]]];
/* Gopher Valley, feed and seed: a gold gopher sitting up in a green leaf */
D.gopher=k=>[[S([[256,20,1],[330,80],[410,90,1],[420,170],[480,230,1],[430,290],[440,370,1],[350,380],[290,440],[270,500,1],[242,500,1],[222,440],[162,380],[72,370,1],[82,290],[32,230,1],[92,170],[102,90,1],[182,80]]),k[0]],
  [S([[256,132],[290,128],[314,150],[318,182],[304,206],[326,244],[336,300],[322,350],[346,374,1],[300,374],[270,362],[242,374,1],[196,374,1],[208,350],[192,300],[198,244],[214,206],[204,180],[214,148]]),k[1]],
  [C(220,146,13),k[1]],[C(298,142,13),k[1]],[C(284,170,7),k[0]],[C(236,172,7),k[0]],
  [E(232,262,20,13,0.5),k[1]],[E(286,262,20,13,-0.5),k[1]],[P([[252,196],[266,196],[264,212],[254,212]]),"#fffbe8"]];
/* Red Butte, farmers' co-op: a cream butte on a red shield */
D.coulee=k=>[[S([[60,40,1],[452,40,1],[452,250],[420,370],[340,450],[256,496,1],[172,450],[92,370],[60,250]]),k[0]],
  [S([[84,64,1],[428,64,1],[428,250],[398,360],[326,432],[256,470,1],[186,432],[114,360],[84,250]]),k[1]],
  [S([[100,380,1],[146,360],[178,320],[198,272],[212,206,1],[300,206,1],[314,272],[334,320],[366,360],[412,380,1],[380,410],[326,440],[256,470,1],[186,440],[132,410]]),k[0]],
  [C(380,130,34),k[0]]];
/* Gripline, race tyres: a tread band with a gold stripe through it */
D.gripline=k=>[[RR(20,186,472,140,40),k[0]],
  ...Array.from({length:10},(_,i)=>[P([[52+i*44,196],[80+i*44,196],[64+i*44,226],[36+i*44,226]]),"#f4f1e8"]),
  ...Array.from({length:10},(_,i)=>[P([[36+i*44,286],[64+i*44,286],[80+i*44,316],[52+i*44,316]]),"#f4f1e8"]),
  [RR(20,240,472,32,8),k[1]]];
/* Hollow Ridge, rubber: a pair of blue wings on a tyre */
D.hollow=k=>[[J(C(256,256,70),C(256,256,34)),k[0],"evenodd"],
  ...[0,1,2].flatMap(i=>{const y=212+i*30,l=200-i*44,w=[[196,y,1],[196-l,y-22],[196-l+18,y+14],[196,y+24,1]];return[[S(w),k[1]],[S(mx(w)),k[1]]];})];
/* Static Moose, energy drink: a black moose head struck by a green bolt */
D.moose=k=>[[S(M([[256,200,1],[220,196],[190,170],[150,170],[110,130],[100,60,1],[130,90],[150,40,1],[160,100],[190,60,1],[190,120],[210,150],[232,150],[228,190],[176,220],[160,250,1],[200,250],[214,300],[210,380],[230,450],[256,470,1]])),k[0]],
  [P([[300,190],[230,320],[276,320],[206,470],[340,290],[290,290],[340,190]]),k[1]],
  [E(222,270,9,6,0.4),"#f4f1e8"]];
/* Wild Oat, energy soda: a gold oat ear on an orange burst */
D.wildoat=k=>[[P(star(256,256,14,250,196,-Math.PI/2)),k[0]],
  [bar([256,420],[256,120],14),k[1]],
  ...[0,1,2,3].flatMap(i=>{const y=140+i*62,s=1-i*0.06;return[[S([[252,y+40],[210-i*6,y+10],[200-i*6,y-26*s,1],[236,y+4]]),k[1]],[S(mx([[252,y+40],[210-i*6,y+10],[200-i*6,y-26*s,1],[236,y+4]])),k[1]]];}),
  [S([[256,72,1],[276,110],[256,140,1],[236,110]]),k[1]]];
/* Northlight, race fuels: an eight-point star over an orange horizon */
D.northlight=k=>[[P(star(256,236,4,226,36,-Math.PI/2)),k[0]],[P(star(256,236,4,130,26,-Math.PI/4)),k[0]],
  [C(256,236,30),k[1]],[RR(40,440,432,30,6),k[1]]];

const svgOf=(id,box)=>{const k=B[id],sh=D[id](k);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box||"0 0 512 512"}">${sh.map(([d,c,r])=>`<path d="${d}" fill="${c}"${r?' fill-rule="evenodd"':""}/>`).join("")}</svg>`;};
(async()=>{const {chromium}=require("playwright"),b=await chromium.launch(),pg=await b.newPage();
  for(const id of Object.keys(D)){
    await pg.setContent(`<body style="margin:0">${svgOf(id)}</body>`);
    const bb=await pg.evaluate(()=>{const q=document.querySelector("svg").getBBox();return[q.x,q.y,q.width,q.height];});
    const k=256/Math.max(bb[2],bb[3]),w=Math.round(bb[2]*k),h=Math.round(bb[3]*k);
    await pg.setViewportSize({width:w,height:h});
    await pg.setContent(`<body style="margin:0;background:transparent">${svgOf(id,bb.join(" ")).replace("<svg ",`<svg width="${w}" height="${h}" style="display:block" `)}</body>`);
    await pg.screenshot({path:path.join(out,id+".png"),omitBackground:true,clip:{x:0,y:0,width:w,height:h}});
    console.log(id,w+"x"+h);}
  const si=process.argv.indexOf("--sheet");
  if(si>0){await pg.setViewportSize({width:1200,height:400});
    await pg.setContent(`<body style="margin:12px;background:#2a2c30;display:flex;flex-wrap:wrap;gap:12px">${Object.keys(D).map(id=>`<div style="background:#f4f1e8;width:170px;height:170px;display:flex;align-items:center;justify-content:center;border-radius:12px"><img src="data:image/png;base64,${fs.readFileSync(path.join(out,id+".png")).toString("base64")}" style="max-width:140px;max-height:140px"></div>`).join("")}</body>`);
    await pg.screenshot({path:process.argv[si+1],fullPage:true});}
  await b.close();})().catch(e=>{console.error(e.message);process.exit(1);});
