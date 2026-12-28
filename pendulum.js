(() => {
  const model = window.PendulumModel;
  const byId = id => document.getElementById(id);
  const lengthInput = byId('length'), amplitudeInput = byId('amplitude');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let data, time = 0, elapsed = 0, running = false, adjusting = false, previous = null, lastReadout = -1;
  const fmt = (value, digits = 2) => value.toLocaleString('id-ID', {minimumFractionDigits:digits,maximumFractionDigits:digits});
  const charts = [
    {canvas:byId('theta-plot'),type:'theta',xLabel:'t (s)',yLabel:'θ (°)'},
    {canvas:byId('omega-plot'),type:'omega',xLabel:'t (s)',yLabel:'ω (rad/s)'},
    {canvas:byId('phase-plot'),type:'phase',xLabel:'θ (°)',yLabel:'ω (rad/s)'}
  ];
  function setStatus() {
    byId('lab-play').disabled = running;
    byId('lab-pause').disabled = !running;
    byId('lab-status').textContent = data.amplitude === 0 ? 'Setimbang · diam' : (running ? 'Berjalan' : elapsed > 0 ? 'Dijeda' : 'Siap');
  }
  function updateProgress() {
    byId('observation-time').textContent = fmt(elapsed,1) + ' / 10,0 s';
    byId('observation-progress').value = Math.min(elapsed,10);
    byId('observation-help').textContent = elapsed >= 10
      ? 'Pengamatan cukup. Tekan Stop untuk melihat hasil dan mereset simulasi.'
      : 'Tekan Play, amati minimal 10 detik, lalu tekan Stop untuk melihat hasil.';
  }
  function clearResults() {
    byId('period-value').textContent = '—';
    byId('frequency-value').textContent = '—';
    byId('result-context').textContent = 'Hasil percobaan belum tersedia.';
  }
  function drawScene(state) {
    const radius = data.length * 155, theta = state.theta;
    const x = 310 + radius * Math.sin(theta), y = 40 + radius * Math.cos(theta);
    const rope = byId('pendulum-rope'), bob = byId('pendulum-bob');
    rope.setAttribute('x2',x);rope.setAttribute('y2',y);bob.setAttribute('cx',x);bob.setAttribute('cy',y);
    const ax=310+38*Math.sin(theta),ay=40+38*Math.cos(theta);
    byId('angle-arc').setAttribute('d',Math.abs(theta)<1e-8 ? '' : `M310 78 A38 38 0 0 ${theta>0?0:1} ${ax} ${ay}`);
    const a=data.amplitude, left=310-radius*Math.sin(a), right=310+radius*Math.sin(a), base=40+radius*Math.cos(a);
    byId('swing-envelope').setAttribute('d',a===0?'':`M${left} ${base} A${radius} ${radius} 0 0 0 ${right} ${base}`);
    const label=byId('rope-label');label.setAttribute('x',310+(x-310)*.48+10);label.setAttribute('y',40+(y-40)*.48+16);label.textContent=`L = ${fmt(data.length)} m`;
    if (Math.abs(time-lastReadout)>.08 || time===0) {
      byId('read-time').textContent=fmt(elapsed)+' s';byId('read-theta').textContent=fmt(theta*180/Math.PI,1)+'°';byId('read-omega').textContent=fmt(state.omega)+' rad/s';lastReadout=time;
    }
  }
  function buildCharts() {
    const style=getComputedStyle(document.documentElement);
    const text=style.getPropertyValue('--muted').trim(), border=style.getPropertyValue('--border').trim(), blue=style.getPropertyValue('--link').trim();
    const maxTheta=Math.max(5,data.amplitude*180/Math.PI*1.12);
    const maxOmega=Math.max(.25,Math.sqrt(2*model.g/data.length*(1-Math.cos(data.amplitude)))*1.15);
    charts.forEach(chart=>{
      const width=Math.max(240,chart.canvas.getBoundingClientRect().width),height=238,dpr=Math.min(devicePixelRatio||1,2);
      chart.canvas.width=Math.round(width*dpr);chart.canvas.height=height*dpr;
      chart.canvas.style.height=height+'px';
      const bg=document.createElement('canvas');bg.width=chart.canvas.width;bg.height=chart.canvas.height;
      const ctx=bg.getContext('2d');ctx.scale(dpr,dpr);
      const pad={l:56,r:18,t:34,b:40},w=width-pad.l-pad.r,h=height-pad.t-pad.b;
      const xmin=chart.type==='phase'?-maxTheta:0,xmax=chart.type==='phase'?maxTheta:data.duration;
      const ymax=chart.type==='theta'?maxTheta:maxOmega,ymin=-ymax;
      const X=x=>pad.l+(x-xmin)/(xmax-xmin)*w,Y=y=>pad.t+(ymax-y)/(ymax-ymin)*h;
      ctx.font='11px Inter, sans-serif';ctx.lineWidth=1;ctx.fillStyle=text;ctx.strokeStyle=border;
      for(let i=0;i<=4;i++){
        const x=xmin+(xmax-xmin)*i/4,y=ymin+(ymax-ymin)*i/4;
        ctx.beginPath();ctx.moveTo(X(x),pad.t);ctx.lineTo(X(x),pad.t+h);ctx.stroke();
        ctx.textAlign='center';ctx.fillText(fmt(x,chart.type==='phase'?0:1),X(x),height-23);
        ctx.beginPath();ctx.moveTo(pad.l,Y(y));ctx.lineTo(pad.l+w,Y(y));ctx.stroke();
        ctx.textAlign='right';ctx.fillText(fmt(y,chart.type==='theta'?0:1),pad.l-8,Y(y)+4);
      }
      ctx.fillStyle=text;ctx.textAlign='left';ctx.fillText(chart.yLabel,12,16);ctx.textAlign='right';ctx.fillText(chart.xLabel,width-18,height-5);
      ctx.save();ctx.beginPath();ctx.rect(pad.l-1,pad.t-1,w+2,h+2);ctx.clip();ctx.strokeStyle=blue;ctx.lineWidth=1.8;ctx.globalAlpha=.85;ctx.beginPath();
      data.samples.forEach((s,i)=>{if(i%2 && i!==data.samples.length-1)return;const x=chart.type==='phase'?s.theta*180/Math.PI:s.t,y=chart.type==='theta'?s.theta*180/Math.PI:s.omega;i===0?ctx.moveTo(X(x),Y(y)):ctx.lineTo(X(x),Y(y));});ctx.stroke();ctx.restore();
      Object.assign(chart,{bg,dpr,X,Y,pad,w,h,blue});
    });
  }
  function drawCharts(state) {
    charts.forEach(chart=>{
      const ctx=chart.canvas.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,chart.canvas.width,chart.canvas.height);ctx.drawImage(chart.bg,0,0);ctx.setTransform(chart.dpr,0,0,chart.dpr,0,0);
      const x=chart.type==='phase'?state.theta*180/Math.PI:time,y=chart.type==='theta'?state.theta*180/Math.PI:state.omega;
      if(chart.type!=='phase'){ctx.globalAlpha=.3;ctx.strokeStyle=chart.blue;ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(chart.X(x),chart.pad.t);ctx.lineTo(chart.X(x),chart.pad.t+chart.h);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;}
      ctx.beginPath();ctx.arc(chart.X(x),chart.Y(y),5,0,Math.PI*2);ctx.fillStyle=chart.blue;ctx.fill();ctx.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();ctx.lineWidth=2;ctx.stroke();
    });
  }
  function render() {const state=model.stateAt(data,time);drawScene(state);drawCharts(state);}
  function updateParameters() {
    running=false; elapsed=0; adjusting=false; clearResults(); updateProgress();
    data=model.trajectory(Number(lengthInput.value),Number(amplitudeInput.value));time=0;previous=null;lastReadout=-1;
    byId('length-value').textContent=fmt(data.length)+' m';byId('amplitude-value').textContent=amplitudeInput.value+'°';
    lengthInput.setAttribute('aria-valuetext',fmt(data.length)+' meter');amplitudeInput.setAttribute('aria-valuetext',amplitudeInput.value+' derajat');
    
    byId('equilibrium-note').textContent=data.amplitude===0?'Sudut 0°: bandul diam. Tidak ada siklus ayunan; periode dan frekuensi gerak tidak tersedia.':'Dilepas dari keadaan diam; tanpa gesekan. g = 9,81 m/s².';
    byId('theta-plot').setAttribute('aria-label',`Grafik sudut terhadap waktu untuk panjang ${fmt(data.length)} meter dan sudut awal ${amplitudeInput.value} derajat.`);
    setStatus();buildCharts();render();
  }
  [lengthInput,amplitudeInput].forEach(input=>{
    input.addEventListener('input',updateParameters);
    input.addEventListener('pointerdown',()=>{adjusting=true;});
  });
  addEventListener('pointerup',()=>{adjusting=false;previous=null;});addEventListener('pointercancel',()=>{adjusting=false;previous=null;});
  byId('lab-play').addEventListener('click',()=>{clearResults();running=true;previous=null;setStatus();});
  byId('lab-pause').addEventListener('click',()=>{running=false;previous=null;setStatus();});
  byId('lab-stop').addEventListener('click',()=>{
    const result={elapsed,length:data.length,angle:Number(amplitudeInput.value),T:data.T};
    lengthInput.value='1';amplitudeInput.value='30';updateParameters();
    if(result.elapsed >= 10 && result.angle > 0) {
      byId('period-value').textContent=fmt(result.T,3)+' s';
      byId('frequency-value').textContent=fmt(1/result.T,3)+' Hz';
      byId('result-context').textContent=`Hasil terakhir · L = ${fmt(result.length)} m · θ₀ = ${result.angle}° · pengamatan ${fmt(result.elapsed,1)} s. Simulasi telah direset ke 1,00 m dan 30°.`;
    } else {
      byId('result-context').textContent=result.angle===0
        ? 'Percobaan dihentikan: sudut awal 0°, tidak ada ayunan. Simulasi telah direset.'
        : `Pengamatan ${fmt(result.elapsed,1)} s belum mencapai 10 detik. Hasil belum tersedia; simulasi telah direset.`;
    }
  });
  document.addEventListener('visibilitychange',()=>{previous=null;});
  motion.addEventListener('change',()=>{if(motion.matches){running=false;setStatus();}});
  let resizeTimer;addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{buildCharts();render();},100);});
  new MutationObserver(()=>{buildCharts();render();}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  updateParameters();
  function frame(now) {
    if(running&&!adjusting&&!document.hidden&&data.amplitude>0){
      if(previous!==null){const dt=Math.min((now-previous)/1000,.1); elapsed+=dt;time=elapsed%data.duration;updateProgress();}
      render();
    }
    previous=now;requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
