import {buildFins} from './form.js'

const vertex = `#version 300 es
layout(location=0) in vec3 vertex;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 detail;
out vec3 world;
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
  axis = orient(normal);
  material = detail;
  float w = 6.0-world.z;
  gl_Position = vec4(world.xy*scale, -world.z*1.92, w);
}`

// Studio strip lights and a satin finish. Use screen derivatives to avoid
// turning thin highlights into an unstable pattern at smaller resolutions.
const fragment = `#version 300 es
precision highp float;
in vec3 world;
in vec3 axis;
in vec2 material;
out vec4 color;
float strip(vec3 r, vec3 n, float width, float amount){
  float d=dot(r,normalize(n));
  float w=width+min(.065,fwidth(d)*.26);
  return amount*exp(-d*d/(w*w));
}
void main(){
  vec3 n=normalize(axis);
  vec3 view=normalize(vec3(0,0,6)-world);
  if (dot(n,view)<0.0) n=-n;
  vec3 r=reflect(-view,n);
  float light= .006 + .017*max(0.,n.y+.46) + .033*max(0.,-n.x);
  light+=strip(r,vec3(.75,.65,-.18),.17,.55)*smoothstep(-.63,.0,r.y);
  light+=strip(r,vec3(.9,.49,.45),.076,2.8)*smoothstep(-.4,.33,r.y);
  light+=strip(r,vec3(.36,-1.,.3),.061,1.26)*smoothstep(.05,.45,r.x);
  light+=strip(r,vec3(.6,-.33,.36),.19,.31)*smoothstep(-.2,.5,-r.y);
  light+=strip(r,vec3(-.05,.8,.15),.03,.8)*smoothstep(.05,.5,-r.x);
  light+=strip(r,vec3(.45,.0,-.87),.185,.62)*smoothstep(-.12,.3,-r.x);
  light+=.31*pow(1.-max(0.,dot(n,view)),3.);
  float shade=smoothstep(-1.54,1.2,world.z);
  float ao=(.16+.88*shade) * (.68+.32*max(0.,n.y));
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
  float lit=light*ao*material.x*(.97+.06*material.y);
  float lum=pow(lit,.57);
  lum=clamp(lum+.024*grain,0.,1.);
  color=vec4(lum*vec3(.973,.985,1.),1.);
}`

export function renderer(canvas, model=2, count=162){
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
  const pose=gl.getUniformLocation(program,'pose')
  const scale=gl.getUniformLocation(program,'scale')
  let mesh=buildFins(model,count)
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
  function draw(yaw,pitch,roll,zoom=3.35){
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform3f(pose,yaw,pitch,roll)
    gl.uniform1f(scale,zoom)
    gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0)
  }
  function change(shape,n){
    mesh=buildFins(shape,n)
    gl.bindBuffer(gl.ARRAY_BUFFER,buffers[0])
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffers[1])
    gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW)
  }
  return {draw,change}
}
