// afinador
const NM=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const INST={'Violão':[40,45,50,55,59,64],'Baixo':[28,33,38,43],'Cavaco':[62,67,71,74],'Ukulele':[67,60,64,69]};
const hz=m=>440*2**((m-69)/12),nn=m=>NM[m%12];
let inst='Violão',stream=null,mctx,timer,hist=[],micGen=0;
// detecção de altura (YIN)
function pitch(buf,rate){
  let rms=0;for(const v of buf)rms+=v*v;if(Math.sqrt(rms/buf.length)<.008)return 0;
  const max=Math.min(Math.floor(rate/35),buf.length>>1),win=buf.length-max,d=new Float32Array(max);let sum=0;
  for(let t=1;t<max;t++){let x=0;for(let i=0;i<win;i++){const y=buf[i]-buf[i+t];x+=y*y}sum+=x;d[t]=sum?x*t/sum:1}
  for(let t=Math.floor(rate/1200);t<max-1;t++)if(d[t]<.15){while(t+1<max-1&&d[t+1]<d[t])t++;const a=d[t-1],b=d[t],c=d[t+1],k=a+c-2*b;return rate/(t+(k?(a-c)/(2*k):0))}
  return 0;
}
function gauge(c){
  const p=(v,r)=>{const g=v*1.4*Math.PI/180;return[110+r*Math.sin(g),110-r*Math.cos(g)]};
  let s='';for(let v=-50;v<=50;v+=5){const[a,b]=p(v,100),[x,y]=p(v,v%25?92:86);s+=`<line x1="${a}" y1="${b}" x2="${x}" y2="${y}" stroke="var(--mu)" stroke-width="${v?1.2:3}"/>`}
  if(c!==null){const[x,y]=p(Math.max(-50,Math.min(50,c)),82);s+=`<line x1="110" y1="110" x2="${x}" y2="${y}" stroke="var(${Math.abs(c)<=5?'--ok':'--ac'})" stroke-width="4" stroke-linecap="round"/>`}
  $('gauge').innerHTML=s+'<circle cx="110" cy="110" r="7" fill="var(--tx)"/>';
}
function reading(f){
  // nota mais próxima entre as cordas do instrumento; no cromático, qualquer nota
  const exact=69+12*Math.log2(f/440),set=INST[inst];
  const m=set?set.reduce((a,b)=>Math.abs(b-exact)<Math.abs(a-exact)?b:a):Math.round(exact);
  const c=Math.round((exact-m)*100),ok=Math.abs(c)<=5;
  $('tnote').textContent=nn(m);$('tnote').className=ok?'tuned':'';$('thz').textContent=f.toFixed(1)+' Hz · alvo '+hz(m).toFixed(1)+' Hz';
  $('thint').textContent=ok?'✓ Afinado':c<0?'Baixo, aperte a corda':'Alto, afrouxe a corda';$('thint').className=ok?'tuned':'';gauge(c);
}
function micOff(){micGen++;clearInterval(timer);stream?.getTracks().forEach(t=>t.stop());stream=null;mctx?.close();mctx=null;hist=[];$('mic').textContent='Ligar microfone';if(!$('mic').hidden)$('thint').textContent='Toque em “Ligar microfone”.';$('thint').className=''}
const noMic=()=>{$('thint').textContent='Microfone indisponível aqui. Abra no navegador ou use as notas abaixo.';$('mic').hidden=true};
$('mic').onclick=async()=>{
  if(stream)return micOff();
  const gen=++micGen;
  try{
    const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    if(gen!==micGen){s.getTracks().forEach(t=>t.stop());return}
    stream=s;mctx=new AudioContext();mctx.resume();const an=mctx.createAnalyser();an.fftSize=4096;mctx.createMediaStreamSource(s).connect(an);
    const buf=new Float32Array(an.fftSize);$('mic').textContent='Desligar microfone';$('thint').textContent='Ouvindo…';
    timer=setInterval(()=>{an.getFloatTimeDomainData(buf);const f=pitch(buf,mctx.sampleRate);if(!f)return;hist.push(f);if(hist.length>5)hist.shift();reading([...hist].sort((a,b)=>a-b)[hist.length>>1])},100);
  }catch(e){noMic()}
};
// nota de referência com som de corda (Karplus-Strong)
function pluck(m){
  ac=ac||new AudioContext();ac.resume();const r=ac.sampleRate,N=Math.round(r/hz(m)),b=ac.createBuffer(1,r*2,r),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=i<N?Math.random()*2-1:(d[i-N]+d[i-N+1])*.498;
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=.5;s.connect(g).connect(ac.destination);s.start();
}
function drawInst(){
  $('inst').innerHTML=[...Object.keys(INST),'Cromático'].map(k=>`<button data-inst="${k}" class="${k===inst?'on':''}">${k}</button>`).join('');
  $('strings').innerHTML=(INST[inst]||[60,61,62,63,64,65,66,67,68,69,70,71]).map(m=>`<button data-note="${m}">${nn(m)}</button>`).join('');
}
$('inst').onclick=e=>{const k=e.target.dataset.inst;if(k){inst=k;hist=[];drawInst()}};
$('strings').onclick=e=>{const m=e.target.dataset.note;if(m){micOff();pluck(+m)}};
$$('[data-tab]').forEach(b=>b.addEventListener('click',()=>{try{history.replaceState(null,'',b.dataset.tab==='tun'?'#afinador':'#inicio')}catch(e){}}));
drawInst();gauge(null);
