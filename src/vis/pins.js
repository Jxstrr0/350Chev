/* ===========================================================================
   PINS: where the engine's parts are on the screen, for the labels Build hangs on them (app/tray.js, 1.76.226.0).
   Every vertex of the engine already carries its zone (setZone, core.js: 1 bottom end, 2 cylinders, 3 heads, 4 exhaust, 5 turbo or blower,
   6 sump, 7 front drive, 8 intake). pinScan averages them once per engine, the two sides apart, so a label can hang on the bank that faces
   the camera; partPins projects the averages, and pinTell calls the app after a garage draw in which the camera or the engine moved.
   ==========================================================================*/
var PINS={G:null, z:{}, c:new THREE.Vector3(), r:1, cb:null, sig:""};
var _pnV=new THREE.Vector3(), _pnD=new THREE.Vector3();
function pinScan(){
  var G=engineRoot&&engineRoot.children[0]; if(!G) return false;
  if(PINS.G===G) return true;
  PINS.G=G; PINS.z={};
  engineRoot.traverse(function(o){
    var g=o.geometry, za=g&&g.attributes&&g.attributes.zone, pa=g&&g.attributes&&g.attributes.position; if(!za || !pa || o.isInstancedMesh) return;
    for(var i=0, n=za.count, st=Math.max(1, Math.floor(n/2500)); i<n; i+=st){
      var z=Math.round(za.getX(i)); if(!z) continue;
      _pnV.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld);
      var S=PINS.z[z]||(PINS.z[z]=[[0,0,0,0],[0,0,0,0]]), s=S[_pnV.z<0?0:1];
      s[0]+=_pnV.x*st; s[1]+=_pnV.y*st; s[2]+=_pnV.z*st; s[3]+=st;
    }
  });
  var b=new THREE.Box3().setFromObject(engineRoot); b.getCenter(PINS.c); PINS.r=b.getSize(_pnV).length()/2||1;
  return true;
}
/* {w, h, zone: [x, y, facing]} in canvas CSS px; facing: 1 straight at the camera, -1 round the back */
function partPins(){
  if(!renderer || !pinScan()) return null;
  var w=canvasEl.clientWidth, h=canvasEl.clientHeight, out={w:w, h:h}, cd=_pnD.copy(camera.position).sub(PINS.c).normalize(), z, S, a, b, T, i;
  for(z in PINS.z){
    S=PINS.z[z]; a=S[0]; b=S[1]; T=a[3]+b[3]; i=cd.z<0?0:1;
    if(Math.min(a[3], b[3])>T*0.2) _pnV.set(S[i][0], S[i][1], S[i][2]).multiplyScalar(1/S[i][3]);   /* it has two sides: the near one */
    else _pnV.set(a[0]+b[0], a[1]+b[1], a[2]+b[2]).multiplyScalar(1/T);
    var f=(_pnV.x-PINS.c.x)*cd.x+(_pnV.y-PINS.c.y)*cd.y+(_pnV.z-PINS.c.z)*cd.z;
    _pnV.project(camera); out[z]=[(_pnV.x+1)/2*w, (1-_pnV.y)/2*h, f/PINS.r];
  }
  return out;
}
function pinTell(){
  if(!PINS.cb) return;
  var p=camera.position, g=engineRoot&&engineRoot.children[0], s=p.x.toFixed(2)+p.y.toFixed(2)+p.z.toFixed(2)+(g?g.id:"")+canvasEl.clientWidth+"x"+canvasEl.clientHeight;
  if(s!==PINS.sig){ PINS.sig=s; PINS.cb(); }
}
