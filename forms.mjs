// Cross sections are [x, y, radial x, radial y, depth, lateral offset].
// The knight, trefoil and surface of revolution share one indexed mesh format.
const { sin, cos, PI, exp, pow, hypot } = Math;
const TAU = 2 * PI;
export const projectionScale = 1.72;

function section(keys, t) {
  const p = t * (keys.length - 1);
  const i = Math.min(keys.length - 2, Math.floor(p));
  const f = p - i;
  const a = keys[Math.max(i-1, 0)], b = keys[i], c = keys[i+1], d = keys[Math.min(i+2, keys.length-1)];
  return b.map((v, k) => v + .5*f * (c[k]-a[k] + f * (2*a[k]-5*v+4*c[k]-d[k] + f * (3*(v-c[k])+d[k]-a[k]))));
}
function unit(x,y,z) {
  const k = 1 / (hypot(x,y,z) || 1);
  return [x*k,y*k,z*k];
}
function normal(a, b, c, d) {
  const x=b[0]-a[0], y=b[1]-a[1], z=b[2]-a[2];
  const i=d[0]-c[0], j=d[1]-c[1], k=d[2]-c[2];
  return unit(y*k-z*j, z*i-x*k, x*j-y*i);
}

export function buildForm(shape=0) {
  const vertices = [], triangles = [];
  function surface(rows, cols, fn, tone=1, wrap=false) {
    const start = vertices.length / 7;
    const points = [];
    for(let j=0;j<=rows;j++){
      const row = [];
      for(let i=0;i<cols;i++) row.push(fn(j/rows,i*TAU/cols));
      points.push(row);
    }
    for(let j=0;j<=rows;j++){
      const before = points[j-1] || points[wrap ? rows-1 : 0];
      const after = points[j+1] || points[wrap ? 1 : rows];
      for(let i=0;i<cols;i++){
        const ii = (i+1)%cols;
        const n = normal(before[i],after[i],points[j][(i+cols-1)%cols],points[j][ii]);
        vertices.push(...points[j][i], ...n, tone);
        if(j<rows) {
          const p = start+j*cols+i, q = start+j*cols+ii;
          triangles.push(p,p+cols,q,q,p+cols,q+cols);
        }
      }
    }
  }
  function lathe(profile, segments=3) {
    surface((profile.length-1)*segments,100,(t,a)=>{
      const [y,r] = section(profile,t);
      return [r*cos(a),y,r*sin(a)];
    });
  }
  function loft(keys, rows, cols, tone, style) {
    surface(rows,cols,(t,a)=>{
      const [x,y,rx,ry,rz,z=0]=section(keys,t);
      const ca=cos(a), sa=sin(a);
      const p = [x+rx*ca,y+ry*ca,z+rz*sa];
      return style ? style(p,t,ca,sa) : p;
    },tone);
  }
  function oval(x,y,z,rx,ry,rz,lean,tone=1) {
    surface(16,24,(t,a)=>{
      const b=(t-.5)*3.135, u=rx*cos(a)*cos(b),v=ry*sin(b);
      return [x+u*cos(lean)-v*sin(lean),y+u*sin(lean)+v*cos(lean),z+rz*sin(a)*cos(b)];
    },tone);
  }

  if(shape===0) {
    // The base is turned as a single profile, including the small bevels.
    lathe([[.018,.01],[.018,.26],[.019,.306],[.027,.32],[.04,.324],[.051,.321],
      [.061,.31],[.065,.309],[.07,.313],[.078,.312],[.082,.305],[.083,.298],
      [.09,.299],[.11,.292],[.131,.274],[.146,.25],[.152,.234],[.155,.232],
      [.163,.24],[.173,.238],[.179,.228],[.183,.22],[.188,.221],[.192,.238],
      [.201,.249],[.215,.25],[.225,.241],[.229,.22],[.23,.01]]);
    // Neck, arched crest and chest. Shallow flutes catch the rim light.
    loft([[0,.208,.215,0,.2],[.002,.236,.217,0,.194],[.012,.288,.207,.012,.162],
      [.048,.352,.187,.028,.14],[.081,.429,.166,.032,.119],[.098,.507,.153,.032,.106],
      [.093,.577,.142,.028,.101],[.066,.65,.148,.034,.106],[.018,.719,.138,.06,.101],
      [-.036,.775,.114,.071,.097],[-.085,.82,.078,.067,.083],[-.132,.846,.044,.046,.057],
      [-.164,.858,.003,.005,.007]],108,88,1,(p,t,c,s)=>{
        const groove=exp(-pow((c - .18 + .43*sin(5*t))/.2,2));
        p[2]*=1+(.10*groove-.048*sin(9*c-4*t))*sin(t*PI);
        return p;
      });
    // The carved mane follows the outside edge of the neck.
    const crest=[[-.14,.888,.007,.022],[-.075,.884,.036,.047],[.012,.855,.068,.077],
      [.09,.802,.087,.09],[.158,.725,.091,.097],[.211,.63,.082,.098],
      [.24,.524,.072,.097],[.255,.414,.061,.09],[.25,.32,.041,.066],[.227,.235,.006,.018]];
    for(let k=0;k<16;k++){
      const u=k/16, v=(k+1)/16;
      const [x,y,h,w]=section(crest,u),[X,Y,H,W]=section(crest,v);
      const dx=X-x,dy=Y-y, scale=1/hypot(dx,dy),nx=-dy*scale,ny=dx*scale;
      const r=(h+H)/2, z=(w+W)/2;
      loft([ [x-nx*.044+dx*1.5,y-ny*.044+dy*1.5,dx*.72,dy*.72,z*.72],
             [x+dx*.83,y+dy*.83,dx*.71,dy*.71,z],
             [x+nx*r*.42+dx*.37,y+ny*r*.42+dy*.37,dx*.65,dy*.65,z*.84],
             [x+nx*r*.82+dx*.23,y+ny*r*.82+dy*.23,dx*.53,dy*.53,z*.55],
             [x+nx*r,y+ny*r,dx*.4,dy*.4,z*.24],
             [x+nx*r*1.03,y+ny*r*1.03,dx*.08,dy*.08,z*.05] ],12,20,1.05);
    }
    // Face. The axis of the rings runs from the poll towards the muzzle.
    loft([[-.053,.769,-.008,.009,.016],[-.078,.761,-.072,.096,.088],
      [-.115,.754,-.102,.121,.116],[-.155,.737,-.094,.102,.115],
      [-.194,.707,-.074,.080,.093],[-.227,.671,-.058,.066,.079],
      [-.263,.636,-.052,.054,.068],[-.298,.605,-.052,.049,.066],
      [-.326,.577,-.059,.044,.074],[-.349,.552,-.054,.035,.077],
      [-.366,.534,-.038,.026,.065],[-.374,.523,-.011,.008,.024]],84,80,1,(p,t,c,s)=>{
        p[2]*=1-.18*exp(-pow((t-.315)/.08,2)-pow((c-.27)/.32,2))
                 -.39*exp(-pow((t-.80)/.06,2)-pow((c-.44)/.26,2));
        return p;
      });
    oval(-.111,.704,0,.105,.123,.118,-.54,.95);
    oval(-.279,.565,0,.038,.096,.051,-.86,.88);
    for(const s of [-1,1]){
      // Ears and sculpted details on both sides.
      loft([[-.105,.82,.057,0,.048,s*.056],[-.111,.858,.049,.005,.042,s*.069],
        [-.131,.899,.035,.01,.033,s*.081],[-.155,.948,.022,.009,.022,s*.092],
        [-.176,.97,.002,.001,.003,s*.097]],32,28,1.05,(p,t,c,a)=>{
          p[0]+= .025*sin(PI*t)*exp(-pow((c+1)/.42,2));return p;
        });
      oval(-.18,.774,s*.083,.049,.012,.023,-.23,1.14);
      oval(-.192,.75,s*.086,.022,.014,.014,.18,.32);
      oval(-.195,.753,s*.099,.007,.006,.005,.18,3.8);
      oval(-.348,.586,s*.057,.014,.023,.009,-.61,.3);
      oval(-.337,.592,s*.061,.006,.025,.011,-.61,1.16);
      oval(-.274,.61,s*.061,.082,.009,.008,.71,.87);
    }
    loft([[-.111,.869,-.003,.035,.044],[-.15,.872,.004,.034,.056],[-.196,.866,.01,.03,.052],
      [-.239,.827,.013,.02,.04],[-.275,.795,.002,.003,.007]],24,28,1.09);
  } else if(shape===1) {
    // Parallel tubes on a (2,3) torus knot.
    function curve(t) {
      const r = .31+.11*cos(3*t);
      return [r*cos(2*t),.5+r*sin(2*t),.20*sin(3*t)];
    }
    surface(380,60,(t,a)=>{
      const k=t*TAU,p=curve(k),q=curve(k+.001),r=curve(k-.001);
      const u=unit(q[1]-r[1],r[0]-q[0],0);
      const v=normal(r,q,[0,0,0],u);
      const rad=.088+.002*cos(12*a+6*k);
      return p.map((x,i)=>x+rad*(u[i]*cos(a)+v[i]*sin(a)));
    },1,true);
  } else {
    // A rippled, spinning spherical harmonic.
    surface(144,224,(t,a)=>{
      const b=(t-.5)*3.141, amp=cos(b);
      const wave=.088*sin(6*a+4*b)*amp*amp+.026*cos(18*b+2*sin(a*4)*amp);
      const r=.395+wave;
      return [r*amp*cos(a),.5+r*sin(b),r*amp*sin(a)];
    });
  }
  return { points:new Float32Array(vertices), faces:new Uint16Array(triangles) };
}
