const SH=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],FL=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const CH=/^\(?[A-G][#b]?(?:maj|min|dim|aug|sus|add|m|M|º|°|ø|\+|-|\d|[#b]\d|\([^)\s]*\))*(?:\/(?:[A-G][#b]?|\d+))?\)?$/;
const note=(n,s)=>{let i=SH.indexOf(n);if(i<0)i=FL.indexOf(n);if(i<0)return n;return SH[((i+s)%12+12)%12]};
const tc=(c,s)=>s%12?c.replace(/(^\(?|\/)([A-G][#b]?)/g,(m,p,n)=>p+note(n,s)):c;
// tira o que vem escondido ao copiar de sites
const clean=t=>t.replace(/[\p{Cf}\uFE00-\uFE0F]/gu,'').replace(/\r\n?|\u2028|\u2029/g,'\n').replace(/\t/g,'    ').replace(/[^\S\n]|[\u2800\u3164]/g,' ').replace(/[^\P{Cc}\n]/gu,'').replace(/♯/g,'#').replace(/♭/g,'b').replace(/ +$/gm,'');
const EXTRA=/^(\||-+|\(?x\d+\)?|\(?\d+x\)?|%|\/|N\.?C\.?)$/i;
function chordLine(line,s){
  let out='',len=0;
  line.replace(/\S+/g,(w,pos)=>{const n=CH.test(w)?tc(w,s):w,pad=Math.max(pos-len,len?1:0);out+=' '.repeat(pad)+(CH.test(w)?'<b>'+esc(n)+'</b>':esc(n));len+=pad+n.length});
  return out;
}
function render(text,s){
  return clean(text).split('\n').map(line=>{
    // rótulo no começo da linha, como "[Intro] G D2"
    const label=line.match(/^\s*\[[^\]]*\]/)?.[0]||'';
    const head=label&&!CH.test(label.trim().slice(1,-1))?label:'',rest=line.slice(head.length),tk=rest.trim().split(/\s+/);
    if(rest.trim()&&tk.some(x=>CH.test(x))&&tk.every(x=>CH.test(x)||EXTRA.test(x)))return esc(head)+chordLine(rest,s);
    return line.split(/(\[[^\]]*\])/).map(p=>{const x=p.slice(1,-1);return p[0]==='['&&CH.test(x)?'<b>['+esc(tc(x,s))+']</b>':esc(p)}).join('');
  }).join('\n');
}
