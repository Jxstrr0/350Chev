/* ===========================================================================
   CLOUDSPLITTER PEAK, LITE AND ULTRA: CULLING AND LOD
   The course is 20 km of road on an 11 × 7 km mountain, and Full draws it as a
   handful of whole-map meshes (one terrain grid, one road ribbon, one verge
   strip, one instanced forest), so every frame draws and shadows all of it.
   On Lite and Ultra the same geometry is cut into pieces the camera can cull:
   terrain tiles, road / verge / rail runs along the course. Rocks (and the
   forest, hillTrees in hill-land.js) stand in ground cells on every tier (Full
   and Ultra keep the rocks in smaller ones: most of them are under a metre and
   stand together by the summit), and rocks past 1 km, 0.9 on Lite, are too
   small to see. Lite also drops road runs past 1.6 km and trees past 1.1 km,
   inside the haze.
   ==========================================================================*/
var HILL_LOD={ full:{cell:850, rcell:300, rock:1000, road:0}, lite:{chunks:20, tile:37, cell:1500, road:1600, tree:1100, rock:900}, ultra:{chunks:40, tile:35, cell:850, rcell:300, rock:1000, road:0} };
var _hlA=new THREE.Vector3();
function hillLodCfg(){ return HILL_LOD[GFX]; }
/* a bounding sphere round the vertices an index list uses */
function hillIdxSphere(P, idx){
  var x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9, i, v;
  for(i=0;i<idx.length;i++){ v=idx[i]*3; var x=P[v], y=P[v+1], z=P[v+2]; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; if(z<z0)z0=z; if(z>z1)z1=z; }
  var c=new THREE.Vector3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2), r=0;
  for(i=0;i<idx.length;i++){ v=idx[i]*3; var dx=P[v]-c.x, dy=P[v+1]-c.y, dz=P[v+2]-c.z, d=dx*dx+dy*dy+dz*dz; if(d>r) r=d; }
  return new THREE.Sphere(c, Math.sqrt(r));
}
function hillPiece(S, src, idx, kind, W){
  var g=src.geometry, gg=new THREE.BufferGeometry();
  for(var k in g.attributes) gg.setAttribute(k, g.attributes[k]);
  gg.setIndex(new THREE.BufferAttribute(idx, 1)); gg.boundingSphere=hillIdxSphere(g.attributes.position.array, idx);
  var m=new THREE.Mesh(gg, src.material); m.castShadow=src.castShadow; m.receiveShadow=src.receiveShadow; m.renderOrder=src.renderOrder;
  S.add(m); W.lod.pieces.push({m:m, kind:kind}); return m;
}
function hillLodInit(W){ if(!W.lod) W.lod={pieces:[], cells:[], cfg:hillLodCfg()}; return W.lod; }
/* road, verges, rails: the triangles run along the course, so consecutive index runs are runs of road */
function hillSplit(W, S, mesh, kind){
  var L=hillLodInit(W), g=mesh.geometry; if(!g.index) return;
  var I=g.index.array, n=I.length/3, per=Math.max(64, Math.ceil(n/L.cfg.chunks))*3;
  for(var a=0;a<I.length;a+=per) hillPiece(S, mesh, I.slice(a, Math.min(I.length, a+per)), kind, W);
  S.remove(mesh);
}
/* the terrain grid in square tiles */
function hillTiles(W, S, tm, G){
  var L=hillLodInit(W), R=G+1, t=L.cfg.tile, Arr=(R*R>65535)?Uint32Array:Uint16Array;
  for(var ty=0;ty<G;ty+=t) for(var tx=0;tx<G;tx+=t){ var ny=Math.min(t,G-ty), nx=Math.min(t,G-tx), idx=new Arr(nx*ny*6), o=0;
    for(var yy=ty;yy<ty+ny;yy++) for(var xx=tx;xx<tx+nx;xx++){ var a=yy*R+xx, b=a+1, c=a+R, d=c+1; idx[o++]=a; idx[o++]=b; idx[o++]=c; idx[o++]=b; idx[o++]=d; idx[o++]=c; }
    hillPiece(S, tm, idx, "terr", W); }
  S.remove(tm); W.terr=null;
}
/* rocks into ground cells */
function hillRockCells(W, S, rp, rocks){
  var L=hillLodInit(W), cs=L.cfg.rcell||L.cfg.cell, B={}, mm=new THREE.Matrix4(), cc=new THREE.Color();
  rp.forEach(function(p, j){ var k=Math.floor(p[0]/cs)+"|"+Math.floor(p[2]/cs); (B[k]||(B[k]=[])).push(j); });
  for(var k in B){ var ids=B[k], a=new THREE.Vector3(1e9,1e9,1e9), b=new THREE.Vector3(-1e9,-1e9,-1e9); ids.forEach(function(j){ var p=rp[j]; a.min(_hlA.set(p[0],p[1],p[2])); b.max(_hlA); });
    a.subScalar(6); b.addScalar(6); var c=a.clone().add(b).multiplyScalar(0.5), sph=new THREE.Sphere(c, c.distanceTo(b)), m=new THREE.InstancedMesh(instGeo(rocks.geometry, sph), rocks.material, ids.length);
    ids.forEach(function(j, q){ rocks.getMatrixAt(j, mm); m.setMatrixAt(q, mm); rocks.getColorAt(j, cc); m.setColorAt(q, cc); });
    m.castShadow=rocks.castShadow; instCull(m, 0, rocks.geometry); S.add(m); L.cells.push({sph:sph, lo:m}); }
  S.remove(rocks);
}
/* per frame, before the render: what is too far to see (Lite) */
function hillLodUpdate(W, cam){
  var L=W.lod; if(!L) return; var C=L.cfg, p=cam.position, i;
  for(i=0;i<L.cells.length;i++){ var c=L.cells[i]; c.lo.visible=c.sph.center.distanceTo(p)-c.sph.radius<C.rock; }
  if(!C.road) return;
  for(i=0;i<L.pieces.length;i++){ var P=L.pieces[i]; if(P.kind==="terr") continue; var s=P.m.geometry.boundingSphere; P.m.visible=s.center.distanceTo(p)-s.radius<C.road; }
  W.wood.forEach(function(m){ var b=m.geometry.boundingSphere; m.visible=b.center.distanceTo(p)-b.radius<C.tree; });
}
