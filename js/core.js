const $=i=>document.getElementById(i),$$=s=>document.querySelectorAll(s);
const demo={id:'demo',t:'Luz da Manhã (exemplo)',ar:'Música de demonstração',key:'C',bpm:90,tr:0,loops:[],body:'[Verso]\nC              G\nAbro a janela devagar\nAm             F\nO dia vem me acordar\nC                 G\nO cheiro de café no ar\nF              G\nJá dá vontade de cantar\n\n[Refrão]\nF       G      C\nLuz da manhã, fica aqui\nF       G        Am\nQue hoje eu quero sorrir'};
let db={songs:[demo],sets:[]};
try{db=JSON.parse(localStorage.getItem('palco'))||db}catch(e){}
db.prefs=Object.assign({size:18},db.prefs);
const save=()=>{try{localStorage.setItem('palco',JSON.stringify(db))}catch(e){}window.onMusicBSave?.()};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const song=id=>db.songs.find(s=>s.id===id);
let cur=null,editing=null,queue=[],qi=0;
// bemóis, tom e marcações de parte
const flats=(t,s)=>s.flat?t.replace(/(<b>[^<]*<\/b>)/g,m=>m.replace(/([A-G])#/g,(x,n)=>FL[SH.indexOf(n+'#')]||x)):t;
const chart=s=>flats(render(s.body,s.tr-(s.capo||0)),s).replace(/^\[([^\]<]+)\]$/gm,(m,x)=>CH.test(x)?m:'<i>'+m+'</i>');
function baseKey(s){if(s.key)return s.key;for(const l of clean(s.body).split('\n')){const tk=l.trim().split(/\s+/);if(l.trim()&&tk.every(x=>CH.test(x)))return tk[0].match(/^\(?([A-G][#b]?m?)(?!aj)/)?.[1]||'?';const m=l.match(/\[([A-G][#b]?m?)\]/);if(m)return m[1]}return '?'}
function keyOf(s){const k=baseKey(s);if(k==='?')return k;let r=tc(k,s.tr);if(s.flat)r=r.replace(/^([A-G])#/,(x,n)=>FL[SH.indexOf(n+'#')]||x);return r}

// navegação
let view='chart';
function tab(t){for(const i of['rep','set','tun','bk'])$(i).hidden=i!==t;$('aside').hidden=t!=='rep';$('app').classList.toggle('lib',t==='rep');$$('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));if(t==='set')drawSets();if(t!=='rep'){$('au').pause();metroOff()}if(t!=='tun')micOff();$('large').textContent={rep:'Músicas',set:'Setlists',tun:'Afinador',bk:'Backup'}[t]}
function show(v){$('editv').hidden=v!=='editv';$('songv').hidden=v!=='songv';$('empty').hidden=v!=='empty';$('app').classList.toggle('detail',v==='editv'||v==='songv');if(v!=='songv'){$('au').pause();metroOff()}}
function sub(v){view=v;$('vchart').hidden=v!=='chart';$('vreh').hidden=v!=='reh';$$('[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===v));if(v==='reh')wave()}
function drawList(){
  const q=$('q').value.toLowerCase(),l=db.songs.filter(s=>(s.t+' '+(s.ar||'')).toLowerCase().includes(q)).sort((a,b)=>a.t.localeCompare(b.t));
  $('count').textContent=l.length+(l.length===1?' música':' músicas');
  $('songs').innerHTML=l.map(s=>`<button class="song${s===cur?' on':''}" data-open="${esc(s.id)}"><i class="key" style="font-style:normal">${esc(keyOf(s))}</i><span>${esc(s.t)}<small>${esc(s.ar||'')}${s.bpm?' · '+s.bpm+' BPM':''}</small></span></button>`).join('');
}
function drawSong(){
  $('name').textContent=cur.t;$('artist').textContent=cur.ar||'';$('kbig').textContent=keyOf(cur);
  $('chart').innerHTML=chart(cur);$('capo').value=cur.capo||0;$('bpm').value=cur.bpm||90;$('flat').textContent=cur.flat?'♭':'♯';drawList();
}
function open(id){const s=song(id);if(!s)return;const changed=cur!==s;cur=s;show('songv');drawSong();resetDel();if(changed){metroOff();sub('chart');loadAudio()}}
function editor(s){editing=s;$('etitle').textContent=s?'Editar música':'Nova música';for(const[i,k]of[['t','t'],['ar','ar'],['ky','key'],['bp','bpm'],['body','body']])$(i).value=s?.[k]||'';show('editv')}
$('q').oninput=drawList;
$('songs').onclick=e=>{const b=e.target.closest('[data-open]');if(b){open(b.dataset.open);scrollTo(0,0)}};
$('new').onclick=()=>editor(null);
$('edit').onclick=()=>editor(cur);
$('cancel').onclick=()=>editing?open(editing.id):cur?open(cur.id):show('empty');
$('back').onclick=()=>{show('none')};
$('save').onclick=()=>{
  const t=$('t').value.trim();if(!t){$('t').focus();return}
  let s=editing;if(!s){s={id:uid(),tr:0,loops:[]};db.songs.push(s)}
  s.t=t;s.ar=$('ar').value.trim();s.key=$('ky').value.trim();s.bpm=Number($('bp').value)||0;s.body=$('body').value;save();open(s.id);
};
$$('[data-tab]').forEach(b=>b.onclick=()=>tab(b.closest("[data-tab]").dataset.tab));
$$('[data-v]').forEach(b=>b.onclick=()=>sub(b.dataset.v));
$$('[data-tr]').forEach(b=>b.onclick=()=>{cur.tr=(cur.tr+ +b.dataset.tr)%12;save();drawSong()});
$('rst').onclick=()=>{cur.tr=0;save();drawSong()};
$('flat').onclick=()=>{cur.flat=!cur.flat;save();drawSong()};
$('capo').innerHTML=Array.from({length:8},(_,i)=>`<option value="${i}">${i?i+'ª':'sem capo'}</option>`).join('');
$('capo').onchange=()=>{cur.capo=Number($('capo').value);save();drawSong()};

// excluir com desfazer
let undoFn=null,tt;
function toast(msg,fn){$('tmsg').textContent=msg;undoFn=fn;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,8000)}
$('undo').onclick=()=>{undoFn?.();$('toast').hidden=true};
const resetDel=()=>{};
$('del').onclick=()=>{
  const s=cur,before=db.sets.map(x=>[...x.ids]);
  db.songs=db.songs.filter(x=>x!==s);db.sets.forEach(x=>x.ids=x.ids.filter(i=>i!==s.id));cur=null;save();drawList();show('none');
  toast('Música excluída.',()=>{db.songs.push(s);db.sets.forEach((x,i)=>x.ids=before[i]||x.ids);save();open(s.id)});
};
