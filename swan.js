(() => {
  const canvas = document.querySelector('#swan');
  const pause = document.querySelector('#motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2;
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const T = window.THREE;

  const context = T && canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true});
  if (!context) {
    canvas.style.background = 'url("assets/swan.png?v=2") center / contain no-repeat';
    pause.hidden = true;
    return;
  }
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true,premultipliedAlpha:true});
  renderer.setClearColor(0x000000,0);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-4,4,2.6,-2.6,.1,40);
  camera.position.z = 12;
  const swan = new T.Group(), head = new T.Group();
  scene.add(swan);
  swan.add(head);
  const clock = {value:0};
  function silver(tone) {
    return new T.ShaderMaterial({
      uniforms:{tone:{value:tone},time:clock},
      vertexShader:`
        varying vec3 N;
        varying vec3 P;
        void main(){
          N = normalMatrix * normal;
          P = (modelViewMatrix * vec4(position,1.)).xyz;
          gl_Position = projectionMatrix * vec4(P,1.);
        }`,
      fragmentShader:`
        uniform float tone, time;
        varying vec3 N;
        varying vec3 P;
        void main(){
          vec3 n=normalize(N+.032*sin(P.yzx*23.+P.zxy*4.)+.055*sin(P.zxy*9.));
          vec3 r=reflect(vec3(0.,0.,-1.),n);
          float edge=pow(1.-abs(n.z),3.);
          float horizon=r.y+.22*sin(5.*r.x+P.y+.5*time);
          float sky=smoothstep(.11,.24,horizon);
          float band=sin(atan(r.x,r.z)*3.+r.y*2.+.47*sin(time*.61+P.y));
          float strip=smoothstep(.5,.67,band);
          float light=clamp(n.y+.25,0.,1.);
          float value=.125+.2*light+.48*sky+.48*strip+.52*edge+.165*abs(r.x);
          vec3 color=mix(vec3(.77,.82,.94),vec3(1.,.99,.98),sky)*value*tone;
          gl_FragColor=vec4(color,1.);
        }`
    });
  }
  const pearl=silver(1.06), graphite=silver(.27), bill=silver(.92);
  const eye=new T.MeshBasicMaterial({color:0x050606});
  const glint=new T.MeshBasicMaterial({color:0xffffff});

  // Sweep elliptical sections along a spline. The last two coordinates are
  // the radii in profile and depth; optional z offsets give the wings volume.
  function loft(parent, data, material, sides=32, steps=6) {
    const rings = (data.length-1)*steps;
    const points = data.map(([x,y,r,d,z=0])=>new T.Vector3(x,y,z));
    const spine = new T.CatmullRomCurve3(points,false,'catmullrom');
    const radii = new T.CatmullRomCurve3(data.map(a=>new T.Vector3(a[2],a[3],0)),false,'catmullrom');
    const vertices=[], indices=[];
    for (let i=0; i<=rings; i++) {
      const t=i/rings, p=spine.getPoint(t), v=spine.getTangent(t), size=radii.getPoint(t);
      const normal = new T.Vector3(v.y,-v.x,0).normalize();
      const depth = new T.Vector3().crossVectors(normal,v);
      for (let j=0;j<sides;j++) {
        const a=tau*j/sides;
        const q=p.clone().addScaledVector(normal,Math.cos(a)*size.x).addScaledVector(depth,Math.sin(a)*size.y);
        vertices.push(q.x,q.y,q.z);
        if (i===rings) continue;
        const k=i*sides+j, next=i*sides+(j+1)%sides;
        indices.push(k,k+sides,next,next,k+sides,next+sides);
      }
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices,3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const mesh = new T.Mesh(geometry,material);
    parent.add(mesh);
    return mesh;
  }
  const body = loft(swan,[
    [3.03,-.64,0,0],[2.28,-1.09,.47,.44],[1.5,-1.1,.81,.97],
    [.5,-1.19,.99,1.16],[-.43,-1.2,1.,1.04],[-1.23,-1.35,.74,.81],
    [-1.67,-1.16,.52,.59],[-1.79,-.64,.38,.38],[-1.6,-.09,.312,.32],
    [-1.33,.42,.296,.286],[-1.19,.94,.285,.277],[-1.29,1.4,.27,.264],
    [-1.5,1.65,.27,.245],[-1.75,1.71,.326,.3],[-2.03,1.61,.282,.24],
    [-2.21,1.49,.155,.15],[-2.28,1.43,0,0]
  ],pearl,44,8);
  const faceOrigin = new T.Vector3(-1.63,1.7,0);
  const skin = body.geometry.attributes.position;
  const restPose = skin.array.slice();
  const point = new T.Vector3();
  const joint = new T.Quaternion();
  function flexNeck(x,y,bend,yaw,nod) {
    head.position.copy(faceOrigin).add(new T.Vector3(x,y,.12*Math.sin(yaw)));
    head.rotation.set(0,yaw,nod,'YXZ');
    for (let ring=7*8; ring<=16*8; ring++) {
      const t=ring/8;
      const w=T.MathUtils.smoothstep(t,7,12.6);
      joint.identity().slerp(head.quaternion,T.MathUtils.smoothstep(t,10.6,13));
      for (let j=0;j<44;j++) {
        const k=ring*44+j;
        point.fromArray(restPose,k*3).sub(faceOrigin).applyQuaternion(joint).add(faceOrigin);
        skin.setXYZ(k,point.x+x*w+bend*w*(1-w),point.y+y*w,point.z+head.position.z*w);
      }
    }
    skin.needsUpdate=true;
    body.geometry.computeVertexNormals();
  }
  function oval(parent,mat,center,size,tilt=0) {
    const mesh=new T.Mesh(new T.SphereGeometry(1,24,16),mat);
    mesh.position.set(...center);
    mesh.scale.set(...size);
    mesh.rotation.z=tilt;
    parent.add(mesh);
  }
  loft(head,[[-.49,-.14,.12,.14],[-.63,-.22,.143,.148],[-.83,-.41,.112,.132],
    [-1.03,-.6,.085,.105],[-1.13,-.68,.065,.074],[-1.18,-.7,0,0]],bill);
  oval(head,graphite,[-.59,-.155,0],[.124,.155,.158],.62);
  oval(head,graphite,[-1.123,-.68,0],[.074,.055,.082],.45);
  for (const side of [-1,1]) {
    oval(head,graphite,[-.466,-.104,.173*side],[.196,.073,.053],.51);
    oval(head,eye,[-.34,-.027,.241*side],[.061,.055,.039]);
    oval(head,glint,[-.354,-.009,.275*side],[.019,.018,.012]);
    oval(head,graphite,[-.794,-.315,.128*side],[.045,.015,.014],.54);
  }
  const wings=[];
  for (const side of [-1,1]) {
    const shoulder = new T.Group();
    shoulder.position.set(-.66,-.94,.58*side);
    swan.add(shoulder);
    const wing = new T.Group();
    wing.position.copy(shoulder.position).negate();
    shoulder.add(wing);
    wings.push({shoulder,side});
    loft(wing,[[2.35,.12,0,0,.42*side],[1.69,-.36,.45,.4,.69*side],
      [1.06,-.59,.62,.52,.81*side],[.18,-.79,.67,.61,.63*side],
      [-.56,-1.05,.54,.46,.55*side],[-1.37,-1.38,0,0,.28*side]],pearl);
    for (let k=0;k<5;k++) {
      const f=k/4, z=side*(.68+.49*Math.sin(f*2.55));
      loft(wing,[
        [1.8+1.17*f,.36-1.18*f,0,0,z*.82],
        [1.6+1.04*f,.18-1.38*f,.134,.118,z],
        [1.2+.77*f,-.19-1.19*f,.269,.25,z*1.05],
        [.38+.71*f,-.55-1.02*f,.38,.29,z],
        [-.32+.42*f,-.92-.65*f,.35,.17,z*.9],
        [-.99+.14*f,-1.22-.28*f,0,0,z*.64]
      ],pearl,18,5);
    }
  }

  // Sample one reflected colour per screen cell. The individual phosphors stay
  // registered to the screen while the underlying silver surface moves.
  const model = new T.WebGLRenderTarget(1,1);
  const screen = new T.Scene();
  const uniforms = {
    image:{value:model.texture}, time:clock,
    size:{value:new T.Vector2()}, pitch:{value:3}
  };
  const print = new T.ShaderMaterial({
    uniforms,
    vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      uniform sampler2D image;
      uniform float time, pitch;
      uniform vec2 size;
      void main(){
        vec2 uv=gl_FragCoord.xy/size;
        vec2 grid=gl_FragCoord.xy/pitch;
        vec2 q=fract(grid)-.5;
        vec2 p=uv-q*pitch/size;
        vec2 shift=vec2(.38*pitch/size.x,0.);
        vec4 source=texture2D(image,p);
        vec3 rgb=vec3(texture2D(image,p+shift).r,source.g,texture2D(image,p-shift).b);
        vec3 dist=vec3(length(q+vec2(.11,0.)),length(q),length(q-vec2(.11,0.)));
        vec3 dots=1.-smoothstep(vec3(.29),vec3(.57),dist);
        float scan=.96+.04*sin(grid.y*.42-time*2.);
        rgb=rgb*(.43+.79*dots)*scan;
        // Premultiply within the silhouette, including the channel offsets.
        float alpha=source.a*smoothstep(.04,.36,uv.y);
        gl_FragColor=vec4(min(rgb,vec3(1.))*alpha,alpha);
      }`
  });
  const plane = new T.Mesh(new T.PlaneGeometry(2,2), print);
  plane.frustumCulled=false;
  screen.add(plane);
  const target = {x:0,y:0};
  let x=0, y=0, bend=0, last=0, raf=0;
  let paused=reduced.matches, visible=true;
  let nextFlap=3.5;
  function moveWings(t) {
    const elapsed=t-nextFlap;
    if (elapsed>2.8) nextFlap=t+9+Math.random()*7;
    const open=T.MathUtils.smoothstep(elapsed,0,.74)*(1-T.MathUtils.smoothstep(elapsed,2.05,2.8));
    // Two downstrokes between a slower lift and fold.
    const phase=clamp((elapsed-.74)/1.31,0,1);
    const stroke=open*Math.sin(tau*phase)**2;
    for (const {shoulder,side} of wings) {
      const spread=(side < 0 ? .64 : .9)*open+.28*stroke;
      const lift=(side < 0 ? .58 : .69)*open-.72*stroke+.016*Math.sin(t*1.38);
      shoulder.rotation.set(-side*.1*open,-side*spread,lift,'YZX');
    }
    swan.position.y=.03*Math.sin(t*1.4)+.1*stroke;
  }
  function render() {
    const t=clock.value;
    swan.rotation.y=.48+.055*Math.sin(.67*t)+bend*.065;
    moveWings(t);
    flexNeck(.28*x+.05*Math.sin(.74*t),-.21*y+.06*Math.sin(1.1*t),
      .7*(bend-x),.28+.73*x+.08*Math.sin(t*.87),.16+.24*y+.06*Math.sin(t*.99));
    renderer.setRenderTarget(model);
    renderer.render(scene,camera);
    renderer.setRenderTarget(null);
    renderer.render(screen,camera);
  }
  function resize() {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    const dpr=2;
    const scale=Math.min(w/6.9,h/4.84);
    camera.right=w/(2*scale);
    camera.top=h/(2*scale);
    camera.left=-camera.right;
    camera.bottom=-camera.top;
    camera.updateProjectionMatrix();
    renderer.setSize(Math.round(w*dpr),Math.round(h*dpr),false);
    model.setSize(canvas.width,canvas.height);
    uniforms.size.value.set(canvas.width,canvas.height);
    uniforms.pitch.value=w<240 ? 3 : 5;
    render();
  }
  function frame(now) {
    raf=requestAnimationFrame(frame);
    if (now-last<1000/48) return;
    const dt=Math.min(.09,(now-last)/1000);
    last=now;
    clock.value+=dt;
    x+=(target.x-x)*(1-Math.exp(-dt*3.45));
    y+=(target.y-y)*(1-Math.exp(-dt*3.45));
    bend+=(x-bend)*(1-Math.exp(-dt*4.5));
    render();
  }
  function sync() {
    cancelAnimationFrame(raf);
    if (!paused && visible && !document.hidden) raf=requestAnimationFrame(frame);
    pause.querySelector('use').setAttribute('href',paused?'#Play':'#Pause');
    const en=document.documentElement.lang==='en';
    pause.title=paused?(en?'Play animation':'播放动画'):(en?'Pause animation':'暂停动画');
    pause.setAttribute('aria-label',pause.title);
  }
  function follow(e) {
    if (paused || !visible) return;
    const r=canvas.getBoundingClientRect();
    target.x=clamp(((e.clientX-r.left)/r.width-.35)/.57,-1,1);
    target.y=clamp(((e.clientY-r.top)/r.height-.29)/.86,-1,1);
  }
  function rest(){target.x=target.y=0}
  window.addEventListener('pointermove',follow,{passive:true});
  window.addEventListener('pointerdown',follow,{passive:true});
  window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')rest()});
  window.addEventListener('pointercancel',rest);
  document.documentElement.addEventListener('pointerleave',rest);
  window.addEventListener('blur',rest);
  document.addEventListener('visibilitychange',sync);
  pause.onclick=()=>{paused=!paused;sync()};
  reduced.onchange=()=>{paused=reduced.matches;sync()};
  document.querySelector('#lang').addEventListener('click',sync);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  resize();sync();
})();
