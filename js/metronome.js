// metrônomo
let ac,mt,next=0,n=0,taps=[];
function click(){while(next<ac.currentTime+.1){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=n%4?900:1400;g.gain.setValueAtTime(.3,next);g.gain.exponentialRampToValueAtTime(.001,next+.05);o.connect(g).connect(ac.destination);o.start(next);o.stop(next+.05);
  setTimeout(()=>{$('beat').classList.add('hit');setTimeout(()=>$('beat').classList.remove('hit'),90)},(next-ac.currentTime)*1000);next+=60/Math.min(260,Math.max(30,$('bpm').value||90));n++}}
function metroOff(){clearInterval(mt);mt=null;$('metro').textContent='Ligar';$('metro').classList.remove('on')}
$('metro').onclick=()=>{if(mt)return metroOff();ac=ac||new AudioContext();ac.resume();next=ac.currentTime+.05;n=0;mt=setInterval(click,25);$('metro').textContent='Parar';$('metro').classList.add('on')};
$('bpm').onchange=()=>{cur.bpm=Number($('bpm').value)||0;save();drawList()};
$('tap').onclick=()=>{const t=performance.now();if(t-taps.at(-1)>2000)taps=[];taps.push(t);taps=taps.slice(-6);if(taps.length>1){$('bpm').value=Math.round(60000/((t-taps[0])/(taps.length-1)));$('bpm').onchange()}};
