// The sculpture and its morph cloud share one local coordinate system. Weights
// are uploaded as uniforms, so interrupting a morph needs no buffer readback.
export const surfaceVertex = /* glsl */`
  attribute float aTone;
  varying vec3 vLocal, vNormal, vEye;
  varying float vTone;
  void main(){
    vLocal=position;
    vTone=aTone;
    vNormal=normalMatrix*normal;
    vec4 eye=modelViewMatrix*vec4(position,1.);
    vEye=-eye.xyz;
    gl_Position=projectionMatrix*eye;
  }
`;

export const surfaceFragment = /* glsl */`
  uniform float uClock,uSolid,uGlass,uLogo,uPulse;
  uniform vec3 uTint;
  varying vec3 vLocal,vNormal,vEye;
  varying float vTone;
  void main(){
    vec3 V=normalize(vEye);
    vec3 N=normalize(vNormal);
    if(dot(V,N)<0.)N=-N;
    vec3 R=reflect(-V,N);
    float rim=pow(clamp(1.-dot(V,N),0.,1.),2.1);
    vec3 light=normalize(vec3(-.65,.72,.29+.18*sin(uClock*.65)));
    float sky=max(0.,dot(N,light));
    float side=max(0.,dot(N,normalize(vec3(.86,.36,.08))));
    float stripe=(vLocal.y+.07*vLocal.x+.07*vLocal.z+.026*sin(9.*vLocal.x+uClock*.6))*97.-uClock*.9;
    float aa=fwidth(stripe);
    float line=(1.-smoothstep(.023,.05+aa*.58,abs(fract(stripe)-.5)))*(1.-smoothstep(.42,1.6,aa));
    float band=R.y+.145*sin(R.x*4.+vLocal.y*5.+uClock*.54);
    float strip=exp(-abs(band-.24)*13.)+.44*exp(-abs(band+.68)*17.);
    float spec=pow(sky,14.)+.58*pow(side,11.);
    float shine=pow(max(0.,cos(vLocal.y*4.-uClock*1.14+vLocal.x*2.5)),42.);
    vec3 ice=mix(uTint,vec3(.96,1.,1.),.65);
    vec3 color=vec3(.009,.018,.048)+uTint*(.042+.53*sky+.36*side+rim*.9);
    color+=ice*(line*(.16+.36*sky+.27*side+rim)+spec*.82+rim*.81);
    color+=ice*(strip*(.38+rim)+shine*(.09+.1*line));
    color+=uLogo*(.31+.1*shine)*ice;
    // Optical mode shifts the three color channels across the grazing angle.
    vec3 film=.5+.5*cos(vec3(.1,2.3,4.5)+8.*R.y+sin(uClock*.8)+vLocal.x*4.);
    vec3 glass=vec3(.018,.028,.07)+uTint*(.3*sky+.15*side)+film*(.13+rim+.39*strip);
    glass+=ice*(rim+.74*strip+.85*spec+.34*shine);
    color=mix(color,glass,uGlass)*vTone;
    color+=ice*uPulse*(.36+rim);
    if(vTone>2.5)color=vec3(1.);
    float opacity=mix(1.,clamp(.45+rim+.5*strip,.4,1.),uGlass);
    gl_FragColor=vec4(color,opacity*uSolid);
  }
`;

export const dustVertex = /* glsl */`
  attribute vec3 aTrefoil,aHarmonic,aHelix,aGalaxy,aLogo,aWings;
  uniform float uWeights[7],uClock,uEnergy,uDensity,uPixel,uPulse,uGlass;
  uniform vec3 uTint;
  varying vec3 vColor;
  varying float vOpacity;
  mat2 spin(float a){
    float s=sin(a),c=cos(a);
    return mat2(c,s,-s,c);
  }
  void main(){
    float k=float(gl_VertexID);
    float seed=fract(k*.618034);
    float phase=k*2.398;
    vec3 helix=aHelix;
    helix.xz=spin(uClock*1.05)*helix.xz;
    helix.xy=spin(-.52)*helix.xy;
    vec3 galaxy=aGalaxy;
    float radius=length(galaxy.xz);
    galaxy.xz=spin(uClock*(.21+.05/(.18+radius)))*galaxy.xz;
    galaxy.yz=spin(-.53-.1*sin(uClock*.59))*galaxy.yz;
    galaxy.xy=spin(.37)*galaxy.xy;
    vec3 v=position*uWeights[0]+aTrefoil*uWeights[1]+aHarmonic*uWeights[2]
      +helix*uWeights[3]+galaxy*uWeights[4]+aLogo*uWeights[5]+aWings*uWeights[6];
    float wave=sin(9.*v.y+uClock*1.6);
    v.xz=spin(uEnergy*(1.7+v.y*4.+wave*.45))*v.xz;
    vec3 jitter=vec3(sin(phase),cos(k*1.08),cos(phase));
    v+=uEnergy*(.028+.15*fract(k*.4123))*jitter;
    v+=uPulse*normalize(v+vec3(.0001))*(.04+.25*seed);
    if(seed>.965){
      float drift=pow((seed-.965)/.035,2.);
      v+=vec3(sin(k+uClock*.39),sin(k*2.+uClock*.64),cos(k))*drift*.139;
    }
    float flare=pow(max(0.,sin(helix.y*10.-uClock*2.)),5.)*uWeights[3];
    float star=pow(seed,26.);
    float light=.73+.27*sin(uClock*2.+k);
    float depth=clamp(.85+v.z,0.,1.);
    vOpacity=clamp((.23+.75*seed)*light*uDensity*depth+.33*flare,0.,1.);
    vColor=mix(uTint,vec3(.9,.97,1.),clamp(seed*.59+star+flare,0.,1.));
    vColor+=uGlass*vec3(.26*cos(phase),.18,.28*sin(phase));
    gl_PointSize=clamp(uPixel*(.8+seed*seed*1.56+max(0.,uDensity-.55)*1.5+star+flare),1.,8.);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
  }
`;
export const dustFragment = /* glsl */`
  varying vec3 vColor;
  varying float vOpacity;
  void main(){
    float r=length(gl_PointCoord-.5);
    if(r>=.5)discard;
    gl_FragColor=vec4(vColor,vOpacity*(1.-smoothstep(.07,.5,r)));
  }
`;

// A comet and its tail lie exactly on each orbit. Depth testing hides the
// far side as it crosses behind the knight.
export const trailVertex = /* glsl */`
  uniform float uPixel;
  varying float vFade,vHead;
  void main(){
    float id=float(gl_VertexID);
    vFade=1.-id/96.;
    vHead=1.-step(.5,id);
    gl_PointSize=mix(1.+3.*vFade,48.,vHead)*uPixel;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`;
export const trailFragment = /* glsl */`
  varying float vFade,vHead;
  uniform vec3 uTint;
  void main(){
    vec2 p=abs(gl_PointCoord-.5);
    float d=length(p);
    if(d>.5)discard;
    float flare=exp(-d*12.)+exp(-d*60.)*2.;
    flare+=exp(-min(p.x,p.y)*220.)*exp(-d*7.);
    float a=mix((1.-smoothstep(.07,.5,d))*vFade*vFade*.75,flare,vHead);
    gl_FragColor=vec4(mix(uTint,vec3(1.),min(1.,.3+a)),min(1.,a));
  }
`;
