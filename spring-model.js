(function(root){
'use strict';
const C={m:1,k:16,l:1,g:9.81};
function rhs(y){const [x,a,v,w]=y,r=C.l+x;return [v,w,r*w*w-(C.k/C.m)*x+C.g*Math.cos(a),(-2*v*w-C.g*Math.sin(a))/r];}
function step(y,h){const a=rhs(y),b=rhs(y.map((v,i)=>v+h*a[i]/2)),c=rhs(y.map((v,i)=>v+h*b[i]/2)),d=rhs(y.map((v,i)=>v+h*c[i]));return y.map((v,i)=>v+h*(a[i]+2*b[i]+2*c[i]+d[i])/6);}
function energy(y){const [x,a,v,w]=y,r=C.l+x;return .5*C.m*(v*v+r*r*w*w)+.5*C.k*x*x-C.m*C.g*r*Math.cos(a);}
function trajectory(initial,duration=8){let y=initial.slice();const points=[{t:0,y:y.slice()}],h=1/600;let valid=true;for(let i=1;i<=Math.round(duration/h);i++){y=step(y,h);if(y.some(v=>!Number.isFinite(v))||1+y[0]<.12){valid=false;break;}if(i%4===0)points.push({t:i*h,y:y.slice()});}return {points,valid,duration:points.at(-1).t};}
const api={C,rhs,step,energy,trajectory};if(typeof module!=='undefined')module.exports=api;else root.SpringModel=api;
})(typeof self!=='undefined'?self:globalThis);
