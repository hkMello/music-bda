// modo palco
let rolling=false,last=0,pos=0,lock=null;
function stageSong(){const s=song(queue[qi]);$('sname').textContent=s.t;$('sinfo').textContent=[s.ar,'Tom '+keyOf(s),s.capo?'capo na '+s.capo+'ª':'',s.bpm?s.bpm+' BPM':'',queue.length>1?(qi+1)+' de '+queue.length:''].filter(Boolean).join(' · ');
  $('schart').innerHTML=chart(s);$('schart').style.fontSize=db.prefs.size+'px';$('spd').value=s.spd||18;$('snext').textContent=queue[qi+1]?'A seguir: '+song(queue[qi+1]).t:'';$('prev').hidden=$('next').hidden=queue.length<2;$('stage').scrollTop=0;pos=0;stop()}
const stop=()=>{rolling=false;$('roll').textContent='Rolar'};
function stage(ids,i){queue=ids.filter(song);qi=i;$('au').pause();$('stage').hidden=false;document.body.style.overflow='hidden';stageSong();$('stage').requestFullscreen?.().catch(()=>{});navigator.wakeLock?.request('screen').then(l=>lock=l).catch(()=>{})}
function leave(){stop();lock?.release();lock=null;$('stage').hidden=true;document.body.style.overflow='';if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
function roll(t){if(!rolling)return;pos+=(t-last)/1000*$('spd').value;last=t;$('stage').scrollTop=pos;requestAnimationFrame(roll)}
$('roll').onclick=()=>{if(rolling)return stop();rolling=true;$('roll').textContent='Pausar';pos=$('stage').scrollTop;last=performance.now();requestAnimationFrame(roll)};
$('spd').onchange=()=>{song(queue[qi]).spd=Number($('spd').value);save()};
$('schart').onclick=()=>$('roll').click();
$('play').onclick=()=>stage([cur.id],0);
$('exit').onclick=leave;
const zoom=d=>{db.prefs.size=Math.min(40,Math.max(12,db.prefs.size+d));$('schart').style.fontSize=db.prefs.size+'px';save()};
$('fm').onclick=()=>zoom(-2);$('fp').onclick=()=>zoom(2);
$('hide').onclick=()=>{$('hide').classList.toggle('on',$('schart').classList.toggle('nochords'))};
$('prev').onclick=()=>{if(qi){qi--;stageSong()}};
$('next').onclick=()=>{if(qi<queue.length-1){qi++;stageSong()}};
