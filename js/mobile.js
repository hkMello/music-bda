// barra encolhe ao rolar para baixo e some com o teclado aberto
const nav=document.querySelector('nav');let lastY=0,acc=0;
const setMin=v=>document.body.classList.toggle('bar-min',v);
addEventListener('scroll',()=>{const y=Math.max(0,scrollY),d=y-lastY;lastY=y;if(y<48){acc=0;return setMin(false)}acc=Math.sign(d)===Math.sign(acc)?acc+d:d;if(acc>28)setMin(true);else if(acc<-14)setMin(false)},{passive:true});
nav.addEventListener('click',e=>{if(document.body.classList.contains('bar-min')&&matchMedia('(max-width:819px)').matches){e.stopPropagation();e.preventDefault()}setMin(false)},true);
const isField=e=>e.target.matches?.('input:not([type=checkbox]):not([type=range]):not([type=file]),textarea,select');
addEventListener('focusin',e=>{if(isField(e))document.body.classList.add('kbd')});
addEventListener('focusout',()=>document.body.classList.remove('kbd'));
