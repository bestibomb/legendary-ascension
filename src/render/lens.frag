precision highp float;
uniform sampler2D uMainSampler;
varying vec2 outTexCoord;
uniform vec2 viewport;
uniform vec4 lens;
uniform float time;
uniform float detail;
void main(){
 vec2 uv=outTexCoord;
 vec2 p=(uv*viewport-lens.xy)/lens.z;
 float d=dot(p,p);
 float rim=0.;
 if(d<1.){
   float r=sqrt(d);
   float fall=(1.-d)*(1.-d);
   float wave=sin(35.*r-5.*time);
   vec2 drift;
   if(lens.w>1.5){
     drift=vec2(sin(p.y*24.+time*9.),cos(p.x*26.+time*11.))*.65;
   }else if(lens.w>.5){
     drift=p*wave;
     rim=smoothstep(.86,1.,wave)*.04;
   }else{
     drift=(p*4.+vec2(-p.y,p.x)*wave)*1.6;
     rim=smoothstep(.68,1.,wave)*.085;
   }
   uv+=drift*fall*detail/viewport;
   rim*=fall;
 }
 vec4 col=texture2D(uMainSampler,uv);
 gl_FragColor=vec4(col.rgb+vec3(.45,.32,1.)*rim,col.a);
}
