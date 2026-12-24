import * as THREE from 'three';

export function makeStationAtmosphere(depth, lights, type, lightweight=false) {
 const ambientSteps=lightweight?8:12;
 const lampSteps=lightweight?16:24;
 const resolutionScale=lightweight?.42:.5;
 const lightCount=Math.max(1,lights.length);
 const volume=new THREE.WebGLRenderTarget(1,1,{type,depthBuffer:false});
 const uniforms={
  depthMap:{value:depth},airStrength:{value:1},inverseProjection:{value:new THREE.Matrix4()},
  cameraToWorld:{value:new THREE.Matrix4()},
  lightPos:{value:Array.from({length:lightCount},()=>new THREE.Vector4())},
  lightAxis:{value:Array.from({length:lightCount},()=>new THREE.Vector4())},
  lightColor:{value:Array.from({length:lightCount},()=>new THREE.Vector3())}
 };
 const material=new THREE.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,toneMapped:false,
  vertexShader:`varying vec2 screenUV;
    void main(){screenUV=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 screenUV;
    uniform sampler2D depthMap;
    uniform float airStrength;
    uniform mat4 inverseProjection;
    uniform mat4 cameraToWorld;
    uniform vec4 lightPos[${lightCount}];
    uniform vec4 lightAxis[${lightCount}];
    uniform vec3 lightColor[${lightCount}];
    const float groundDensity=.015;
    const float worldDensity=.0042;
    float density(vec3 point){
     return airStrength*(groundDensity*exp(-max(point.y-3.,0.)*.039)
          +worldDensity*exp(-max(point.y-26.,0.)*.006));
    }
    float layerDepth(float startHeight,float rise,float distance,float falloff){
     // Integrate exponential height falloff, splitting where density becomes constant.
     if(abs(rise)<.0001)return exp(-max(startHeight,0.)*falloff)*distance;
     float endHeight=startHeight+rise*distance;
     float low=max(min(startHeight,endHeight),0.);
     float high=max(max(startHeight,endHeight),0.);
     float h=(high-low)*falloff;
     float above=min(distance,(high-low)/abs(rise));
     float average=exp(-low*falloff)*(h<.001?1.-h*.5:(1.-exp(-h))/h);
     return distance-above+above*average;
    }
    float opticalDepth(vec3 eye,vec3 ray,float distance){
     return airStrength*(groundDensity*layerDepth(eye.y-3.,ray.y,distance,.039)
          +worldDensity*layerDepth(eye.y-26.,ray.y,distance,.006));
    }
    void main(){
     float depth=texture2D(depthMap,screenUV).r;
     vec4 cameraPoint=inverseProjection*vec4(screenUV*2.-1.,depth*2.-1.,1.);
     vec3 viewPoint=cameraPoint.xyz/cameraPoint.w;
     vec3 ray=normalize(mat3(cameraToWorld)*viewPoint);
     vec3 eye=cameraToWorld[3].xyz;
     float rayEnd=length(viewPoint);
     float transmittance=mix(.14,1.,exp(-opticalDepth(eye,ray,rayEnd)));
     vec3 ambientScatter=vec3(0.);
     float previousTransmission=1.;
     for(int j=0;j<${ambientSteps};j++){
      float a=float(j)/${ambientSteps}.;
      float b=float(j+1)/${ambientSteps}.;
      float from=rayEnd*a*a;
      float to=rayEnd*b*b;
      vec3 position=eye+ray*((from+to)*.5);
      // Deep blue skylight opens out over the valley, independently of the pendant.
      float openAir=smoothstep(25.,160.,length(position.xz-vec2(6.,19.)));
      float elevation=smoothstep(8.,70.,position.y);
      vec3 airLight=mix(vec3(.010,.015,.026),vec3(.032,.045,.071),
                        openAir*(.77+.23*elevation));
      float transmission=mix(.14,1.,exp(-opticalDepth(eye,ray,to)));
      ambientScatter+=airLight*(previousTransmission-transmission);
      previousTransmission=transmission;
     }
     vec3 lampScatter=vec3(0.);
     // Integrate each light only where its range intersects the visible ray.
     for(int i=0;i<${lightCount};i++){
      vec3 offset=lightPos[i].xyz-eye;
      float center=dot(offset,ray);
      vec3 perpendicular=offset-center*ray;
      float halfSpan2=lightPos[i].w*lightPos[i].w-dot(perpendicular,perpendicular);
      if(halfSpan2<=0.)continue;
      float halfSpan=sqrt(halfSpan2);
      float from=max(0.,center-halfSpan);
      float to=min(rayEnd,center+halfSpan);
      if(to<=from)continue;
      float stepSize=(to-from)/${lampSteps}.;
      for(int j=0;j<${lampSteps};j++){
       float distanceAlongRay=from+(float(j)+.5)*stepSize;
       vec3 samplePoint=eye+ray*distanceAlongRay;
       vec3 delta=lightPos[i].xyz-samplePoint;
       float distance2=dot(delta,delta);
       vec3 toLight=delta*inversesqrt(max(distance2,.001));
       float aim=dot(-toLight,lightAxis[i].xyz);
       float lit=lightAxis[i].w<0.?1.:smoothstep(lightAxis[i].w-.045,min(1.,lightAxis[i].w+.11),aim);
       if(lit<=0.)continue;
       float along=1.-smoothstep(lightPos[i].w*.24,lightPos[i].w,sqrt(distance2));
       float phase=.42+.85*pow(max(dot(ray,toLight),0.),3.);
       float weight=exp(-opticalDepth(eye,ray,distanceAlongRay))*density(samplePoint)*stepSize;
       lampScatter+=lightColor[i]*(weight*lit*along*phase/(distance2+10.));
      }
     }
     // Compress accumulated highlights while retaining the lamp color.
     float peak=max(max(lampScatter.r,lampScatter.g),lampScatter.b);
     lampScatter/=1.+peak/.075;
     gl_FragColor=vec4(ambientScatter+lampScatter,transmittance);
    }`
 });
 const pass=new THREE.Scene();
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);
 mesh.frustumCulled=false;
 pass.add(mesh);
 const passCamera=new THREE.Camera();
 const axis=new THREE.Vector3();
 const position=new THREE.Vector3();
 return {
  texture:volume.texture,
  resize(width,height){
   volume.setSize(Math.max(1,Math.ceil(width*resolutionScale)),Math.max(1,Math.ceil(height*resolutionScale)));
  },
  render(renderer,camera,strength){
   uniforms.airStrength.value=strength;
   camera.updateMatrixWorld();
   uniforms.inverseProjection.value.copy(camera.projectionMatrixInverse);
   uniforms.cameraToWorld.value.copy(camera.matrixWorld);
   for(let i=0;i<lightCount;i++){
    const light=lights[i];
    if(!light){uniforms.lightPos.value[i].set(0,0,0,0);continue;}
    light.getWorldPosition(position);
    uniforms.lightPos.value[i].set(position.x,position.y,position.z,light.isSpotLight?light.distance:18);
    if(light.isSpotLight){
     light.target.getWorldPosition(axis).sub(position).normalize();
     uniforms.lightAxis.value[i].set(axis.x,axis.y,axis.z,Math.cos(light.angle));
    }else{
     uniforms.lightAxis.value[i].set(0,0,0,-1);
    }
    uniforms.lightColor.value[i].set(light.color.r,light.color.g,light.color.b).multiplyScalar(light.intensity*.33);
   }
   renderer.setRenderTarget(volume);
   renderer.render(pass,passCamera);
  }
 };
}
