// Drawing styles (comic, pencil, glitch) done by the phone's graphics chip. Fetched only when one is chosen.
const VERT = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const HEAD = `precision highp float;varying vec2 v;uniform sampler2D u;uniform vec2 size,off,span;uniform float s,t,flip,mode;uniform vec2 mid;
vec3 at(vec2 p){p=clamp(p,vec2(0.),size);if(flip>.5)p.x=size.x-p.x;return texture2D(u,(p-off)/span).rgb;}
vec3 re(vec2 p){p=abs(p);p=mod(p,2.*size);return at(size-abs(size-p));}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
const FRAG = {
  comic: `void main(){vec2 p=v*size;float e=1.35*s;
vec3 c=at(p)*.28+(at(p+vec2(e,0.))+at(p-vec2(e,0.))+at(p+vec2(0.,e))+at(p-vec2(0.,e)))*.18;float l=lum(c);
float a=lum(at(p+vec2(-e,-e))),b=lum(at(p+vec2(0.,-e))),d=lum(at(p+vec2(e,-e))),f=lum(at(p+vec2(-e,0.))),g=lum(at(p+vec2(e,0.))),h=lum(at(p+vec2(-e,e))),i=lum(at(p+vec2(0.,e))),j=lum(at(p+vec2(e,e)));
float ink=length(vec2(d+2.*g+j-a-2.*f-h,h+2.*i+j-a-2.*b-d));ink=smoothstep(.26,.62,ink/(.35+l));
float q=pow(l,.86)*5.;float n=(floor(q)+smoothstep(.38,.62,fract(q)))/5.;
vec3 k=mix(vec3(l),c,1.5)/max(l,.05)*mix(n,l,.12);k=clamp(k*1.1+.03,0.,1.);
vec2 r=mat2(.7071,-.7071,.7071,.7071)*p/(5.2*s);float dot0=length(fract(r)-.5);float dark=smoothstep(.62,.16,l);
k=mix(k,k*vec3(.66,.52,.56),smoothstep(.09,-.09,dot0-.52*dark)*step(.03,dark));
gl_FragColor=vec4(mix(k,vec3(.17,.09,.07),ink),1.);}`,
  sketch: `void main(){vec2 p=v*size;float l=lum(at(p));float m=0.,w=0.;
for(int i=0;i<12;i++){float a=float(i)*.5236;float r=(mod(float(i),2.)<.5?3.2:6.)*s;m+=lum(at(p+vec2(cos(a),sin(a))*r));w+=1.;}m/=w;
float line=smoothstep(.80,.985,(l+.02)/(m+.02));
float e=1.3*s;vec2 gr=vec2(lum(at(p+vec2(e,0.)))-lum(at(p-vec2(e,0.))),lum(at(p+vec2(0.,e)))-lum(at(p-vec2(0.,e))));line*=1.-.8*smoothstep(.035,.16,length(gr)/(.3+m));float g=hash(floor(p/(1.1*s)));
float x=p.x+p.y,y=p.x-p.y*.6;float h1=smoothstep(.55,.95,abs(sin(x*.62/s)))*smoothstep(.66,.36,m);float h2=smoothstep(.5,.95,abs(sin(y*.66/s)))*smoothstep(.42,.14,m);
float tone=line*(1.-.42*h1*(.6+.6*g))*(1.-.5*h2*(.6+.6*g))*mix(.62,1.,smoothstep(.05,.85,m));tone=mix(tone,1.,.14*g);
vec3 paper=vec3(.985,.957,.90)-.025*g;vec3 c=at(p);vec3 tint=mix(vec3(1.),c/max(lum(c),.12),.16);
gl_FragColor=vec4(mix(vec3(.21,.18,.17),paper*clamp(tint,.8,1.1),clamp(tone,0.,1.)),1.);}`,
  glitch: `void main(){vec2 p=v*size;float k=floor(t*7.);float burst=smoothstep(.55,.95,sin(t*1.7)*.5+.5)*.85+.15;
float row=floor(v.y*22.+hash(vec2(k,3.))*4.);float on=step(.80,hash(vec2(row,k)));float dx=on*(hash(vec2(row+7.,k))-.5)*.16*size.x*burst;
float sp=(2.5+7.*burst)*s;vec2 q=p+vec2(dx,0.);vec3 c=vec3(at(q+vec2(sp,0.)).r,at(q).g,at(q-vec2(sp,0.)).b);
c=mix(c,c*vec3(.72,1.12,1.10),.35*on);c*=.93+.07*sin(p.y*3.1416/(1.6*s));gl_FragColor=vec4(c,1.);}`,
  // fairground mirror: bends the whole picture in bands, or stirs it round the middle
  mirror: `void main(){vec2 p=v*size;vec2 n=v;float w=t*.9;
if(mode<.5){float k=1.+.62*sin(n.y*9.4+w);p.x=mid.x+(p.x-mid.x)*k+sin(n.y*5.+w*.7)*.05*size.x;p.y+=sin(n.y*12.5-w)*.022*size.y;}
else if(mode<1.5){p.x+=sin(n.y*15.+w*2.)*.085*size.x;p.y+=sin(n.x*11.+w*1.6)*.05*size.y;}
else{vec2 d=p-mid;float r=length(d)/(.62*min(size.x,size.y));float a=(2.1+.5*sin(w*1.3))*exp(-r*r*2.6);d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;p=mid+d;}
gl_FragColor=vec4(re(p)*(1.+.05*sin(n.y*9.4+w)),1.);}`,
  // the ground curls into a small round world with you standing on it
  planet: `void main(){vec2 p=v*size-size*vec2(.5,.5);float m=min(size.x,size.y);float r=length(p)/(.74*m);float a=atan(p.x,-p.y)/6.28319+t*.012;float n=4.;a=fract(a*n);a=abs(a*2.-1.);
vec2 q=vec2(mid.x+(a-.02)*size.x*.62,size.y*(1.-.98*pow(clamp(r,0.,1.3),.72)));vec3 c=re(q);float edge=smoothstep(1.02,1.3,length(p)/(.5*length(size)));gl_FragColor=vec4(c*(1.-.35*edge),1.);}`,
  pixel: `void main(){vec2 p=v*size;float k=min(size.x,size.y)/(mode<.5?44.:mode<1.5?64.:30.);vec2 g=(floor(p/k)+.5)*k;vec3 c=(at(g)*2.+at(g+vec2(k*.25))+at(g-vec2(k*.25)))*.25;
if(mode>.5&&mode<1.5){float l=floor(clamp(pow(lum(c),.85)*1.08,0.,.99)*4.);c=l<.5?vec3(.09,.20,.15):l<1.5?vec3(.21,.42,.30):l<2.5?vec3(.52,.68,.36):vec3(.84,.89,.60);}
else{float l=max(lum(c),.04);c=mix(vec3(l),c,1.35);c=floor(clamp(c,0.,1.)*5.+.5)/5.;}
vec2 f=fract(p/k);float e=smoothstep(0.,.09,f.x)*smoothstep(0.,.09,f.y);gl_FragColor=vec4(c*(.86+.14*e),1.);}`,
  // four small prints in two inks each, with printed dots in the half tones
  popart: `void main(){vec2 w=v*2.;vec2 i=floor(w);vec2 f=fract(w);float g=.012;vec2 e=vec2(g)*min(size.x,size.y)/size;if(f.x<e.x||f.y<e.y||f.x>1.-e.x||f.y>1.-e.y){gl_FragColor=vec4(1.,.98,.94,1.);return;}
float d=1.6*s;vec2 p=f*size;float l=(lum(at(p))*2.+lum(at(p+vec2(d,0.)))+lum(at(p-vec2(d,0.)))+lum(at(p+vec2(0.,d)))+lum(at(p-vec2(0.,d))))/6.;
float k=i.x+i.y*2.;vec3 a=k<.5?vec3(1.,.87,.33):k<1.5?vec3(.48,.88,.82):k<2.5?vec3(1.,.62,.72):vec3(1.,.70,.34);vec3 b=k<.5?vec3(.82,.19,.16):k<1.5?vec3(.35,.16,.53):k<2.5?vec3(.10,.30,.63):vec3(.07,.39,.35);
vec2 r=mat2(.7071,-.7071,.7071,.7071)*(v*size)/(5.*s);float dot0=length(fract(r)-.5);float t0=smoothstep(.70,.34,l);float ink=max(smoothstep(.40,.33,l),smoothstep(.08,-.08,dot0-.66*t0)*step(.02,t0));
vec3 c=mix(mix(a,vec3(1.),smoothstep(.74,.9,l)*.75),b,ink);gl_FragColor=vec4(c,1.);}`,
  // through the little lens in a front door
  peep: `void main(){vec2 p=v*size-vec2(size.x*.5,size.y*.47);float R=.45*min(size.x,size.y);float r=min(length(p)/R,1.);vec2 d=p/max(length(p),.001);float k=tan(r*1.27)/3.224;
gl_FragColor=vec4(re(mid+d*k*R*1.8),1.);}`,
  kaleido: `void main(){vec2 p=v*size-size*vec2(.5,.47);float n=mode<.5?6.:mode<1.5?8.:12.;float seg=6.28319/n;float a=atan(p.y,p.x)+t*.12;float r=length(p);a=mod(a,seg);a=abs(a-seg*.5);
float b=a+1.57+.35*sin(t*.3);vec2 q=mid-vec2(0.,.34*min(size.x,size.y))+vec2(cos(b),sin(b))*r*.95;vec3 c=re(q);float e=min(a,seg*.5-a)*r;gl_FragColor=vec4(c*(.86+.14*smoothstep(0.,3.*s,e)),1.);}`,
};

export class Shade {
  constructor() {
    this.canvas = document.createElement('canvas'); this.programs = {};
    this.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; });
    this.canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.programs = {}; this.setup(); });
    this.gl = this.canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
    if (!this.gl) throw new Error('no webgl'); this.setup();
  }
  setup() {
    const g = this.gl; g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
  }
  program(name) {
    if (this.programs[name]) return this.programs[name]; const g = this.gl; const p = g.createProgram();
    for (const [type, code] of [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, HEAD + FRAG[name]]]) { const sh = g.createShader(type); g.shaderSource(sh, code); g.compileShader(sh); if (!g.getShaderParameter(sh, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(sh)); g.attachShader(p, sh); }
    g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(g.getProgramInfoLog(p));
    const at = {}; for (const n of ['size', 'off', 'span', 's', 't', 'flip', 'mode', 'mid']) at[n] = g.getUniformLocation(p, n); return (this.programs[name] = { p, at });
  }
  /** src: element with its fitted place {k, dx, dy}; W, H: picture size; px: pixels per picture unit */
  draw(name, src, { k, dx, dy }, W, H, px, t, { mode = 0, mid = [W / 2, H / 2] } = {}) {
    if (this.lost) return null; const g = this.gl; const w = Math.round(W * px); const h = Math.round(H * px);
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    const { p, at } = this.program(name); g.viewport(0, 0, w, h); g.useProgram(p);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src.el);
    g.uniform2f(at.size, W, H); g.uniform2f(at.off, dx, dy); g.uniform2f(at.span, src.w * k, src.h * k); g.uniform1f(at.s, Math.min(W, H) / 480); g.uniform1f(at.t, t % 600); g.uniform1f(at.flip, src.mirror ? 1 : 0); g.uniform1f(at.mode, mode); g.uniform2f(at.mid, mid[0], mid[1]);
    g.drawArrays(g.TRIANGLES, 0, 3); return this.canvas;
  }
}
