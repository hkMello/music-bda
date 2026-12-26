// ensaio
const au=$('au');let A=null,B=null,url=null,peaks=[];
const NOFILE='Escolha o áudio da música (MP3, WAV...). Ele fica salvo só neste navegador.';
function idb(op,key,val){return new Promise(res=>{try{const r=indexedDB.open('palco-audio',1);r.onupgradeneeded=()=>r.result.createObjectStore('a');r.onerror=()=>res();r.onsuccess=()=>{const s=r.result.transaction('a',op==='get'?'readonly':'readwrite').objectStore('a'),q=op==='put'?s.put(val,key):s[op](key);q.onsuccess=()=>res(q.result);q.onerror=()=>res()}}catch(e){res()}})}
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function wave(){
  const c=$('wave'),w=c.width=c.clientWidth*2,h=c.height=192;if(!w||!au.duration)return;
  const x=c.getContext('2d'),css=getComputedStyle(document.documentElement),col=v=>css.getPropertyValue(v),px=t=>t/au.duration*w;
  if(A!==null&&B!==null){x.fillStyle=col('--soft');x.fillRect(px(A),0,px(B)-px(A),h)}
  for(let i=0;i<w;i+=6){const p=peaks.length?peaks[Math.floor(i/w*peaks.length)]:.08;x.fillStyle=col(i<px(au.currentTime)?'--ac':'--mu');x.fillRect(i,h/2-p*h/2,4,Math.max(2,p*h))}
  x.fillStyle=col('--ac');for(const t of[A,B])if(t!==null)x.fillRect(px(t),0,3,h);
}
async function readPeaks(blob,u){peaks=[];try{const d=await new OfflineAudioContext(1,1,22050).decodeAudioData(await blob.arrayBuffer()),ch=d.getChannelData(0),step=Math.floor(ch.length/600)||1,p=[];for(let i=0;i<600;i++){let m=0;for(let j=i*step;j<(i+1)*step&&j<ch.length;j+=16)m=Math.max(m,Math.abs(ch[j]));p.push(m)}const top=Math.max(...p)||1;if(u===url){peaks=p.map(v=>v/top*.95);wave()}}catch(e){}}
function setAudio(f){
  au.pause();if(url)URL.revokeObjectURL(url);url=null;A=B=null;peaks=[];drawLoop();
  $('player').hidden=!f;$('fname').textContent=f?f.name:NOFILE;
  if(!f){au.removeAttribute('src');au.load();return}
  url=URL.createObjectURL(f.blob);au.src=url;au.preservesPitch=au.webkitPreservesPitch=true;speed($('rate').value);readPeaks(f.blob,url);
}
async function loadAudio(){const id=cur.id;$('file').value='';setAudio(null);drawLoops();const f=await idb('get',id);if(f&&cur?.id===id)setAudio(f)}
$('file').onchange=e=>{const f=e.target.files[0];if(!f)return;const v={name:f.name,blob:f};idb('put',cur.id,v);setAudio(v)};
function speed(v){v=Math.min(120,Math.max(40,Number(v)));$('rate').value=v;$('rv').textContent=v+'%';au.playbackRate=au.defaultPlaybackRate=v/100}
$('pp').onclick=()=>au.paused?au.play().catch(()=>{$('fname').textContent='Não consegui tocar esse arquivo. Tente um MP3 ou WAV.'}):au.pause();
au.onplay=()=>$('pp').textContent='Pausar';au.onpause=()=>$('pp').textContent='Tocar';
au.onloadedmetadata=au.onseeked=()=>tick();
function again(){au.currentTime=A;if($('step').checked)speed(+$('rate').value+5)}
au.onended=()=>{if(A!==null){again();au.play()}};
function tick(){if(!au.duration)return;$('time').textContent=fmt(au.currentTime)+' / '+fmt(au.duration);wave()}
setInterval(()=>{if(au.paused)return;if(B!==null&&au.currentTime>=B)again();tick()},60);
const seek=t=>{au.currentTime=Math.min(au.duration||0,Math.max(0,t))};
$('rw').onclick=()=>seek(au.currentTime-5);$('fw').onclick=()=>seek(au.currentTime+5);
$('rate').oninput=()=>speed($('rate').value);
$$('[data-rate]').forEach(b=>b.onclick=()=>speed(b.dataset.rate));
let down=null;const at=e=>{const r=$('wave').getBoundingClientRect();return Math.min(1,Math.max(0,(e.clientX-r.left)/r.width))*au.duration};
$('wave').onpointerdown=e=>{down={t:at(e),x:e.clientX};$('wave').setPointerCapture(e.pointerId)};
$('wave').onpointerup=e=>{if(!down||!au.duration)return;const t=at(e);if(Math.abs(e.clientX-down.x)>8){A=Math.min(down.t,t);B=Math.max(down.t,t);seek(A)}else seek(t);down=null;drawLoop();tick()};
function drawLoop(){$('loop').textContent=A===null?'Sem loop. Arraste na onda para marcar um.':'Loop: '+fmt(A)+' → '+(B===null?'marque o fim (B)':fmt(B));wave()}
$('a').onclick=()=>{A=au.currentTime;if(B!==null&&B<=A)B=null;drawLoop()};
$('b').onclick=()=>{if(au.currentTime<=(A??0))return;A??=0;B=au.currentTime;au.currentTime=A;drawLoop()};
$('clr').onclick=()=>{A=B=null;drawLoop()};
$('keep').onclick=()=>{if(B===null)return;cur.loops.push([A,B,$('ln').value.trim()]);$('ln').value='';save();drawLoops()};
function drawLoops(){$('loops').innerHTML=(cur.loops||[]).map((l,i)=>`<span class="chip"><button data-l="${i}">↻ ${esc(l[2]||'Trecho')} ${fmt(l[0])}–${fmt(l[1])}</button><button data-x="${i}" aria-label="Apagar trecho">✕</button></span>`).join('')}
$('loops').onclick=e=>{const{l,x}=e.target.dataset;if(l!==undefined){[A,B]=cur.loops[l];seek(A);drawLoop()}if(x!==undefined){cur.loops.splice(+x,1);save();drawLoops()}};
