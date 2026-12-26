// sincronização da banda: o app salva no aparelho primeiro e envia quando dá
(()=>{
const cfg=window.MUSICB_CONFIG||{};
const box=document.createElement('div');box.className='card stack';box.id='banda';$('bk').before(box);
document.querySelector('[data-tab=bk] span').textContent='Banda';
const place=()=>box.hidden=$('bk').hidden;new MutationObserver(()=>{place();if(!box.hidden)$('large').textContent='Banda'}).observe($('bk'),{attributes:true});place();
if(!cfg.url||!cfg.key||!window.supabase){box.innerHTML='<h2>Banda</h2><div class="mu">Para sincronizar, preencha o arquivo config.js (veja o README). Sem internet na primeira abertura, a sincronização também fica desligada.</div>';return}
const sb=window.supabase.createClient(cfg.url,cfg.key,{auth:{flowType:'pkce'}});
let user=null,channel=null,running=false,again=false,timer,status='',mine=[];
db.synced=db.synced||{};

// só estes campos são da banda; capo, ♯/♭, rolagem e loops são de cada um
const shared=(kind,x)=>kind==='song'
  ?{t:String(x.t||''),ar:String(x.ar||''),key:String(x.key||''),bpm:Number(x.bpm)||0,tr:Number(x.tr)||0,body:String(x.body||'')}
  :{n:String(x.n||''),ids:(x.ids||[]).map(String)};
const list=kind=>kind==='song'?db.songs:db.sets;
function locals(){
  db.sets.forEach(s=>s.id=s.id||uid());
  const m=new Map();
  for(const kind of['song','set'])for(const x of list(kind))if(x.id!=='demo'){const d=shared(kind,x);if(kind==='set')d.ids=d.ids.filter(i=>i!=='demo');m.set(kind+':'+x.id,{kind,id:x.id,data:d,hash:JSON.stringify(d)})}
  return m;
}
async function push(band){
  const now=locals(),rows=[];
  for(const[k,v]of now)if(db.synced[k]!==v.hash)rows.push({k,hash:v.hash,row:{band_id:band,kind:v.kind,id:v.id,data:v.data,deleted:false}});
  for(const k in db.synced)if(!now.has(k)){const i=k.indexOf(':');rows.push({k,row:{band_id:band,kind:k.slice(0,i),id:k.slice(i+1),data:{},deleted:true}})}
  if(!rows.length)return;
  const{error}=await sb.from('items').upsert(rows.map(r=>({...r.row,updated_at:new Date().toISOString()})));
  if(error)throw error;
  if(db.band?.id!==band)return;
  for(const r of rows)r.hash?db.synced[r.k]=r.hash:delete db.synced[r.k];
}
async function pull(band){
  const rows=[];
  for(let from=0;;from+=1000){const{data,error}=await sb.from('items').select('kind,id,data,deleted').eq('band_id',band).order('kind',{ascending:false}).order('id').range(from,from+999);if(error)throw error;rows.push(...data);if(data.length<1000)break}
  if(db.band?.id!==band)return false;
  const now=locals();let changed=false;
  for(const r of rows){
    const k=r.kind+':'+r.id,mine=now.get(k),l=list(r.kind),i=l.findIndex(x=>x.id===r.id);
    // mudança local ainda não enviada ganha; sobe na próxima rodada
    if(mine?mine.hash!==db.synced[k]:k in db.synced){again=true;continue}
    if(r.deleted){if(i>=0){l.splice(i,1);changed=true}delete db.synced[k];continue}
    const d=shared(r.kind,r.data),hash=JSON.stringify(d);
    if(mine?.hash!==hash){changed=true;if(i>=0)Object.assign(l[i],d);else l.push({id:r.id,...d,...(r.kind==='song'?{loops:[]}:{})})}
    db.synced[k]=hash;
  }
  return changed;
}
function redraw(){
  if(cur&&!db.songs.includes(cur)){cur=null;show('none')}
  drawList();if(cur&&!$('songv').hidden)drawSong();if(!$('set').hidden)drawSets();
  if(!$('stage').hidden){const s=song(queue[qi]);if(s){$('schart').innerHTML=chart(s);$('sinfo').textContent='Tom '+keyOf(s)}}
}
async function sync(){
  if(!user||!db.band)return;
  if(running){again=true;return}
  running=true;const band=db.band.id;
  try{await push(band);if(await pull(band))redraw();setStatus('Sincronizado.')}
  catch(e){again=false;setStatus(navigator.onLine?'Não sincronizou: '+e.message:'Offline. As mudanças sobem quando a internet voltar.')}
  persist();running=false;
  if(again){again=false;later()}
}
const later=()=>{clearTimeout(timer);timer=setTimeout(sync,600)};
const persist=()=>{try{localStorage.setItem('palco',JSON.stringify(db))}catch(e){}};
window.onMusicBSave=later;
addEventListener('online',later);document.addEventListener('visibilitychange',()=>document.hidden||later());setInterval(sync,30000);

function listen(){
  if(channel)sb.removeChannel(channel);channel=null;
  if(!user||!db.band)return;
  channel=sb.channel('items-'+db.band.id).on('postgres_changes',{event:'*',schema:'public',table:'items',filter:'band_id=eq.'+db.band.id},later).subscribe(s=>s==='SUBSCRIBED'&&later());
}
function setStatus(t){status=t;const el=$('bstatus');if(el)el.textContent=t}
function setBand(b){db.band=b?{id:b.id,name:b.name,code:b.code}:null;db.synced={};persist();draw();listen();later()}
// a banda vem da conta, então vale em qualquer aparelho
async function findBand(){
  const u=user;if(!u)return;
  const{data,error}=await sb.from('bands').select('id,name,code');
  if(u!==user)return;
  if(error)return setStatus('Não consegui buscar sua banda: '+error.message);
  mine=data;
  if(db.band&&!data.some(b=>b.id===db.band.id))setBand(null);
  if(!db.band&&data.length===1)setBand(data[0]);else draw();
}
function draw(){
  if(!user)box.innerHTML=`<h2>Entrar</h2><button data-act="google" style="background:#fff;color:#1f1f1f;border:1px solid #dadce0;font-weight:600">Continuar com Google</button><div class="mu" style="text-align:center">ou com e-mail</div><input id="em" type="email" placeholder="E-mail" autocomplete="username"><input id="pw" type="password" placeholder="Senha (mínimo 6 caracteres)" autocomplete="current-password"><div class="row"><button class="p" data-act="in">Entrar</button><button data-act="up">Criar conta</button></div><div class="mu" id="bstatus"></div>`;
  else if(!db.band)box.innerHTML=`<h2>Sua banda</h2><div class="mu">As músicas deste aparelho entram no repertório da banda.</div>${mine.map((b,i)=>`<button class="p" data-act="pick" data-i="${i}">Voltar para ${esc(b.name)} (${esc(b.code)})</button>`).join('')}<input id="bn" placeholder="Nome da banda" maxlength="60"><button class="p" data-act="new">Criar banda</button><input id="bc" placeholder="Código de convite"><button data-act="join">Entrar com código</button><button data-act="out">Sair da conta</button><div class="mu" id="bstatus"></div>`;
  else box.innerHTML=`<h2>${esc(db.band.name)}</h2><div>Código de convite: <b style="font-family:var(--mono)">${esc(db.band.code)}</b></div><div class="row"><button class="p" data-act="copy">Copiar código</button><button data-act="leave">Sair da banda</button><button data-act="out">Sair da conta</button></div><div class="mu" id="bstatus"></div>`;
  setStatus(status);
}
const acts={
  google:()=>sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}}),
  in:()=>sb.auth.signInWithPassword({email:$('em').value.trim(),password:$('pw').value}),
  up:async()=>{const r=await sb.auth.signUp({email:$('em').value.trim(),password:$('pw').value});if(!r.error&&!r.data.session)setStatus('Conta criada. Confirme pelo e-mail e depois entre.');return r},
  new:async()=>{const n=$('bn').value.trim();if(!n)return{error:{message:'dê um nome para a banda'}};const r=await sb.rpc('create_band',{band_name:n});if(!r.error)setBand(r.data);return r},
  join:async()=>{const r=await sb.rpc('join_band',{invite:$('bc').value});if(!r.error)setBand(r.data);return r},
  pick:el=>setBand(mine[el.dataset.i]),
  copy:()=>navigator.clipboard.writeText(db.band.code).then(()=>setStatus('Código copiado.')),
  leave:async()=>{const r=await sb.from('members').delete().eq('band_id',db.band.id).eq('user_id',user.id);if(!r.error)setBand(null);return r},
  out:()=>sb.auth.signOut()
};
box.onclick=async e=>{const a=e.target.dataset.act;if(!a)return;status='';setStatus('');try{const r=await acts[a](e.target);if(r?.error)setStatus(r.error.message)}catch(x){setStatus('Sem conexão. Tente de novo.')}};
sb.auth.onAuthStateChange((ev,session)=>{const u=session?.user||null;if(u?.id===user?.id&&ev!=='INITIAL_SESSION')return;user=u;mine=[];setTimeout(()=>{draw();listen();later();findBand().catch(()=>{})})});
draw();
// erro devolvido pelo Google ou pelo Supabase na volta do login
const back=new URLSearchParams(location.search.slice(1)||location.hash.slice(1)).get('error_description');
if(back){tab('bk');setStatus('Não entrou com o Google: '+back)}
})();
