(function(root){
'use strict';
const C=(typeof module!=='undefined'?require('./spring-model.js'):root.SpringModel).C;
const sigmoid=z=>z>=0?1/(1+Math.exp(-z)):Math.exp(z)/(1+Math.exp(z));
// Two hidden layers; exact initial conditions; finite-difference physics residuals.
class PINN {
 constructor({initial,horizon=2,neurons=16,activation='tanh',seed=12345}){
 this.initial=initial.slice();this.T=horizon;this.n=neurons;this.activation=activation;this.scale=[1,2,3,4];this.sizes=[1,neurons,neurons,4];this.layers=[];this.iteration=0;
 const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 for(let j=0;j<3;j++){const ni=this.sizes[j],no=this.sizes[j+1],lim=Math.sqrt(6/(ni+no));this.layers.push({ni,no,w:Float64Array.from({length:ni*no},()=> (rand()*2-1)*lim),b:new Float64Array(no)});}
 for(const l of this.layers)for(const p of ['w','b']){l['g'+p]=new Float64Array(l[p].length);l['m'+p]=new Float64Array(l[p].length);l['v'+p]=new Float64Array(l[p].length);}
 }
 act(z){switch(this.activation){case 'sigmoid':return sigmoid(z);case 'sin':return Math.sin(z);case 'relu':return Math.max(0,z);case 'softplus':return Math.max(0,z)+Math.log1p(Math.exp(-Math.abs(z)));case 'swish':return z*sigmoid(z);default:return Math.tanh(z);}}
 derivative(z,a){switch(this.activation){case 'sigmoid':return a*(1-a);case 'sin':return Math.cos(z);case 'relu':return z>0?1:0;case 'softplus':return sigmoid(z);case 'swish':{const s=sigmoid(z);return s+z*s*(1-s);}default:return 1-a*a;}}
 forward(s){let a=[2*s-1];const caches=[];for(let k=0;k<3;k++){const l=this.layers[k],z=new Float64Array(l.no),out=new Float64Array(l.no);for(let i=0;i<l.no;i++){let q=l.b[i];for(let j=0;j<l.ni;j++)q+=l.w[i*l.ni+j]*a[j];z[i]=q;out[i]=k<2?this.act(q):q;}caches.push({a,z,out});a=out;}return {s,caches,y:this.initial.map((v,i)=>v+s*this.scale[i]*a[i])};}
 backward(cache,gy){let grad=gy.map((g,i)=>g*cache.s*this.scale[i]);for(let k=2;k>=0;k--){const l=this.layers[k],c=cache.caches[k],prev=new Float64Array(l.ni);for(let i=0;i<l.no;i++){const dz=grad[i]*(k<2?this.derivative(c.z[i],c.out[i]):1);l.gb[i]+=dz;for(let j=0;j<l.ni;j++){l.gw[i*l.ni+j]+=dz*c.a[j];prev[j]+=dz*l.w[i*l.ni+j];}}grad=prev;}}
 loss(gradient=true,count=48){if(gradient)for(const l of this.layers){l.gw.fill(0);l.gb.fill(0);}let total=0;const h=.0005,norm=[3,4,20,15];
 for(let i=0;i<count;i++){const s=h+(1-2*h)*i/(count-1),c=this.forward(s),p=this.forward(s+h),m=this.forward(s-h);const [x,a,v,w]=c.y,rawR=C.l+x,r=Math.max(.15,rawR),dr=rawR>.15?1:0;
 const f=[v,w,rawR*w*w-(C.k/C.m)*x+C.g*Math.cos(a),(-2*v*w-C.g*Math.sin(a))/r];
 const jac=[[0,0,1,0],[0,0,0,1],[w*w-C.k/C.m,-C.g*Math.sin(a),0,2*rawR*w],[dr*(2*v*w+C.g*Math.sin(a))/(r*r),-C.g*Math.cos(a)/r,-2*w/r,-2*v/r]];
 const gc=[0,0,0,0],gp=[0,0,0,0],gm=[0,0,0,0];for(let j=0;j<4;j++){const res=((p.y[j]-m.y[j])/(2*h*this.T)-f[j])/norm[j];total+=res*res/(count*4);const g=2*res/(norm[j]*count*4);gp[j]=g/(2*h*this.T);gm[j]=-gp[j];for(let k=0;k<4;k++)gc[k]-=g*jac[j][k];}
 const penalty=Math.max(0,.2-rawR);total+=10*penalty*penalty/count;gc[0]-=20*penalty/count;
 if(gradient){this.backward(c,gc);this.backward(p,gp);this.backward(m,gm);}}
 return total;}
 train(){const loss=this.loss(true);this.iteration++;const t=this.iteration,lr=.002/(1+t/4000);let norm=0;for(const l of this.layers)for(const p of ['w','b'])for(const g of l['g'+p])norm+=g*g;const clip=Math.min(1,5/Math.sqrt(norm||1));for(const l of this.layers)for(const p of ['w','b'])for(let i=0;i<l[p].length;i++){const g=l['g'+p][i]*clip;l['m'+p][i]=.9*l['m'+p][i]+.1*g;l['v'+p][i]=.999*l['v'+p][i]+.001*g*g;l[p][i]-=lr*(l['m'+p][i]/(1-.9**t))/(Math.sqrt(l['v'+p][i]/(1-.999**t))+1e-8);}return loss;}
 predict(count=301){return Array.from({length:count},(_,i)=>({t:this.T*i/(count-1),y:this.forward(i/(count-1)).y}));}
}
if(typeof module!=='undefined')module.exports=PINN;else root.SpringPINN=PINN;
})(typeof self!=='undefined'?self:globalThis);
