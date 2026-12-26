import {buildFins} from './form.js'
import {buildCortex} from './cortex.js'

const vertex = `#version 300 es
layout(location=0) in vec3 vertex;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 detail;
out vec3 world;
out vec3 local;
out vec3 axis;
out vec2 material;
uniform vec3 pose;
uniform float scale;
mat2 spin(float angle) {
  return mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
}
vec3 orient(vec3 p) {
  p.xz = spin(pose.x) * p.xz;
  p.yz = spin(pose.y) * p.yz;
  p.xy = spin(pose.z) * p.xy;
  return p;
}
void main() {
  world = orient(vertex);
  local=vertex;
  axis = orient(normal);
  material = detail;
  float w = 6.0-world.z;
  gl_Position = vec4(world.xy*scale, -world.z*1.92, w);
}`

// Coloured softboxes and tangential caustics on copper and titanium.
const fragment = `#version 300 es
precision highp float;
in vec3 world;
in vec3 local;
in vec3 axis;
in vec2 material;
out vec4 color;
uniform float phase;
float strip(vec3 r,vec3 n,float width,float amount){
  float d=dot(r,normalize(n));
  float w=width+min(.065,fwidth(d)*.26);
  return amount*exp(-d*d/(w*w));
}
void main(){
  vec3 n=normalize(axis);
  vec3 view=normalize(vec3(0,0,6)-world);
  if (dot(n,view)<0.0) n=-n;
  vec3 r=reflect(-view,n);
  float tag=material.x;
  float rim=pow(1.-max(0.,dot(n,view)),3.);
  float ao=.105+.89*smoothstep(-.84,1.14,world.z);
  float cold=1.-smoothstep(-.285,.484,local.z-.245*local.y);
  if(tag>1.5)cold=smoothstep(-.18,.14,local.x-.038*local.y);
  if(tag<1.5)cold=smoothstep(-.65,.61,world.x-world.y*.46);
  vec3 fire=vec3(1.0,.225,.047),sky=vec3(.023,.38,1.);
  vec3 ink=mix(fire,sky,cold);
  vec3 chrome=mix(vec3(1.,.651,.40),vec3(.37,.71,1.),cold);
  float key=max(0.,dot(n,normalize(vec3(-.65,.63,.43))));
  float diffuse=.047+.43*key*key+.125*max(0.,n.y);
  float spec=strip(r,vec3(.75,.65,-.18),.17,.55)*smoothstep(-.63,.0,r.y);
  spec+=strip(r,vec3(.9,.49,.45),.076,2.8)*smoothstep(-.4,.33,r.y);
  spec+=strip(r,vec3(.36,-1.,.3),.061,1.26)*smoothstep(.05,.45,r.x);
  spec+=strip(r,vec3(.6,-.33,.36),.19,.31)*smoothstep(-.2,.5,-r.y);
  spec+=strip(r,vec3(-.05,.8,.15),.03,.8)*smoothstep(.05,.5,-r.x);
  spec+=strip(r,vec3(.45,.0,-.87),.185,.62)*smoothstep(-.12,.3,-r.x);
  vec3 ambient=vec3(.01,.013,.025)+ink*diffuse;
  vec3 highlight=spec*chrome+(rim*1.3)*mix(ink,chrome,.35);
  float pulse=.5+.5*cos(phase*2.0+world.y*5.+world.x*3.);
  vec3 rgb;
  if(tag<1.5){
    rgb=(ambient*.28+highlight*1.06)*ao*material.x*(.97+.06*material.y);
  }else if(tag<2.5){
    float edge=clamp((1.5-material.y)*1.9,0.,1.);
    vec3 satin=mix(vec3(.99,.429,.18),vec3(.057,.27,.57),cold);
    rgb=(mix(satin,ink,.3)*diffuse*1.02+highlight*.415)*(.34+.66*ao);
    rgb*=mix(.94,.04,edge)*(.89+.13*material.y);
    rgb+=edge*vec3(.003,.009,.017);
  }else if(tag<3.5){
    rgb=(highlight*.82+ambient*.123)*ao*material.y;
  }else if(tag>7.5){
    rgb=(vec3(.39,.6,.8)*.46*diffuse+highlight*1.01)*ao*material.y;
  }else if(tag>6.5){
    rgb=(vec3(.003,.014,.041)+.044*ambient+.112*highlight)*ao;
  }else if(tag>5.5){

    float brush=.92+.08*sin(local.y*453.+local.x*121.+.6*sin(236.*local.z));
    float lamella=smoothstep(.82,1.,sin(local.y*214.+local.x*39.+local.z*36.));
    vec3 copper=vec3(1.,.32,.078);
    rgb=(copper*(.082+.66*diffuse)+highlight*.46)*(.26+.74*ao)*(.055+.945*material.y)*brush;
    rgb*=1.-.21*lamella;
  }else{
    vec3 led=tag>4.5?vec3(1.,.207,.025):vec3(.013,.44,1.6);
    rgb=led*material.y*(.58+.97*pulse)*(.26+.74*ao)+.36*highlight;
  }
  rgb=pow(max(vec3(.0),rgb),vec3(.65));
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
  color=vec4(clamp(rgb+.024*grain,0.,1.),1.);
}`

export function renderer(canvas, model=2, count=162,initial=null){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
  if(!gl) return null
  const program=gl.createProgram()
  for (const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const stage=gl.createShader(kind)
    gl.shaderSource(stage,source)
    gl.compileShader(stage)
    if(!gl.getShaderParameter(stage,gl.COMPILE_STATUS)){
      throw new Error(gl.getShaderInfoLog(stage))
    }
    gl.attachShader(program,stage)
    gl.deleteShader(stage)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    throw new Error(gl.getProgramInfoLog(program))
  }
  gl.useProgram(program)
  const phase=gl.getUniformLocation(program,'phase')
  const pose=gl.getUniformLocation(program,'pose')
  const scale=gl.getUniformLocation(program,'scale')
  const create=(m,n)=>m===0?(initial||buildCortex(n<140 ? .5 : 1)):buildFins(m,n)
  let mesh=create(model,count)
  const buffers=[]
  for(const [target,data] of [[gl.ARRAY_BUFFER,mesh.vertices],[gl.ELEMENT_ARRAY_BUFFER,mesh.indices]]){
    const buffer=gl.createBuffer()
    buffers.push(buffer)
    gl.bindBuffer(target,buffer)
    gl.bufferData(target,data,gl.STATIC_DRAW)
  }
  for(const [index,size,offset] of [[0,3,0],[1,3,12],[2,2,24]]){
    gl.enableVertexAttribArray(index)
    gl.vertexAttribPointer(index,size,gl.FLOAT,false,32,offset)
  }
  gl.enable(gl.DEPTH_TEST)
  gl.clearColor(0,0,0,0)
  function draw(yaw,pitch,roll,zoom=3.35,time=0){
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform3f(pose,yaw,pitch,roll)
    gl.uniform1f(scale,zoom)
    gl.uniform1f(phase,time)
    gl.drawElements(gl.TRIANGLES,mesh.indices.length,mesh.indices instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,0)
  }
  function change(shape,n){
    mesh=create(shape,n)
    gl.bindBuffer(gl.ARRAY_BUFFER,buffers[0])
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffers[1])
    gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW)
  }
  return {draw,change}
}
