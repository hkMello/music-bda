// setlists
function drawSets(){
  $('sets').innerHTML=db.sets.map((x,i)=>`<div class="card stack" style="gap:8px"><div class="row"><h3 style="flex:1">${esc(x.n)}</h3><span class="mu">${x.ids.length} ${x.ids.length===1?'música':'músicas'}</span></div>
  <div>${x.ids.map((id,j)=>{const s=song(id);return`<div class="item"><span>${j+1}. ${esc(s?.t||'?')} <small class="mu">${s?esc(keyOf(s)):''}</small></span><button data-up="${i}:${j}" aria-label="Subir">↑</button><button data-down="${i}:${j}" aria-label="Descer">↓</button><button data-rm="${i}:${j}" aria-label="Remover">✕</button></div>`}).join('')}</div>
  <select data-add="${i}" aria-label="Adicionar música"><option value="">+ Adicionar música</option>${db.songs.map(s=>`<option value="${esc(s.id)}">${esc(s.t)}</option>`).join('')}</select>
  <div class="row">${x.ids.length?`<button class="p" data-go="${i}">▶ Modo palco</button><button data-copy="${i}">Copiar lista</button>`:''}<button data-delset="${i}">Apagar</button></div></div>`).join('')||'<div class="mu">Crie um setlist e coloque as músicas na ordem do show.</div>';
}
$('addset').onclick=()=>{const n=$('sn').value.trim();if(!n){$('sn').focus();return}db.sets.push({n,ids:[]});$('sn').value='';save();drawSets()};
$('sets').onchange=e=>{const i=e.target.dataset.add;if(i!==undefined&&e.target.value){db.sets[i].ids.push(e.target.value);save();drawSets()}};
$('sets').onclick=e=>{
  const el=e.target,d=el.dataset,move=(v,by)=>{const[i,j]=v.split(':').map(Number),a=db.sets[i].ids,k=j+by;if(k>=0&&k<a.length){[a[j],a[k]]=[a[k],a[j]];save();drawSets()}};
  if(d.go!==undefined)stage(db.sets[d.go].ids,0);
  if(d.up)move(d.up,-1);if(d.down)move(d.down,1);
  if(d.rm){const[i,j]=d.rm.split(':').map(Number);db.sets[i].ids.splice(j,1);save();drawSets()}
  if(d.copy!==undefined){const x=db.sets[d.copy],txt=x.n+'\n'+x.ids.map((id,j)=>`${j+1}. ${song(id)?.t||'?'}${song(id)?' ('+keyOf(song(id))+')':''}`).join('\n');navigator.clipboard.writeText(txt).then(()=>el.textContent='Copiado').catch(()=>el.textContent='Não deu para copiar')}
  if(d.delset!==undefined){const i=+d.delset,[x]=db.sets.splice(i,1);save();drawSets();toast('Setlist apagado.',()=>{db.sets.splice(i,0,x);save();drawSets()})}
};
