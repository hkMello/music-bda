// backup
$('exp').onclick=()=>{$('json').value=JSON.stringify(db);navigator.clipboard.writeText($('json').value).then(()=>$('msg').textContent='Backup copiado.').catch(()=>{$('json').select();$('msg').textContent='Selecione o texto e copie.'})};
$('imp').onclick=()=>{try{
  const d=JSON.parse($('json').value);
  for(const s of d.songs)if(typeof s.id!=='string'||typeof s.t!=='string'||typeof s.body!=='string')throw 0;
  d.songs.forEach(s=>{for(const k of['tr','capo','bpm','spd'])s[k]=Number(s[k])||0;s.ar=String(s.ar||'');s.key=String(s.key||'');s.loops=(s.loops||[]).map(l=>[Number(l[0]),Number(l[1]),String(l[2]||'')]);const i=db.songs.findIndex(x=>x.id===s.id);i<0?db.songs.push(s):db.songs[i]=s});
  for(const x of d.sets||[]){const i=db.sets.findIndex(y=>y.n===x.n),v={n:String(x.n),ids:x.ids.filter(song)};i<0?db.sets.push(v):db.sets[i]=v}
  cur=null;save();drawList();show('none');$('msg').textContent='Backup importado.';
}catch(e){$('msg').textContent='Esse texto não é um backup válido. Cole o backup inteiro.'}};

addEventListener('keydown',e=>{
  if(!$('stage').hidden){
    if(e.key==='Escape')leave();if(e.key==='ArrowRight'||e.key==='PageDown')$('next').click();if(e.key==='ArrowLeft'||e.key==='PageUp')$('prev').click();
    if(e.key===' '){e.preventDefault();$('roll').click()}return;
  }
  if($('songv').hidden||$('vreh').hidden||$('player').hidden||/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName))return;
  const k={' ':'pp',a:'a',b:'b',ArrowLeft:'rw',ArrowRight:'fw'}[e.key];if(k){e.preventDefault();$(k).click()}
});
addEventListener('resize',wave);
