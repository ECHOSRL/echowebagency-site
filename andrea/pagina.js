{
// In copertina c'e' solo la domanda. Andrea compare con la prima risposta e poi resta.
const D=window.AndreaFilm,$=s=>document.querySelector(s),V=$('#v'),P=$('.palco-in'),F=$('.schermo'),largo=matchMedia('(min-width:901px)'),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const PRONTE=['Cosa fate?','Come si svolge l’analisi in azienda?','Cosa possiamo automatizzare?','Quanto costa?','Vorrei un appuntamento'];
let film=null,giro=0,traccia=null,cc=true;
// Computer: Andrea su grigio con le slide accanto. Telefono: il film verticale in reparto con i sottotitoli.
const sorgente=id=>(largo.matches?'/andrea/film/grigio-':'/andrea/film/')+id+'.mp4';
function adatta(){const t=$('#tela');if(!t.hidden){const k=Math.min(t.clientWidth/1040,t.clientHeight/620);$('#s').style.transform=`scale(${k})`;$('#s').style.top=Math.max(0,(t.clientHeight-620*k)/2)+'px'}}
new ResizeObserver(adatta).observe($('#tela'));
const copertina=()=>V.poster=largo.matches?'/foto/andrea-grigio.webp':'/foto/andrea.webp';
function attesa(){giro++;film=null;F.classList.remove('va');if(P.classList.contains('iniziale'))return;copertina();V.loop=true;V.muted=true;if(traccia)traccia.mode='hidden';
 if(largo.matches&&!calmo){V.src='/andrea/film/grigio-attesa.mp4';F.dataset.f='';V.play().catch(()=>{})}else V.pause()}
function ferma(){V.pause();pulisciSlide();$('#tela').hidden=$('#comandi').hidden=$('#tras').hidden=true;$('#testo').setAttribute('aria-expanded','false');P.classList.remove('parla');$('#esito').replaceChildren()}
let ultima=null;
function azzera(){ferma();if(film)attesa()}
function parla(x){const n=++giro;film=x;if(P.classList.contains('iniziale')){P.classList.remove('iniziale');copertina()}P.classList.add('parla');F.classList.add('va');F.dataset.f=x.id;$('#tela').hidden=$('#comandi').hidden=false;$('#tras').textContent=x.testo;
 if(traccia)traccia.mode='disabled';V.querySelector('track')?.remove();V.loop=false;V.muted=$('#audio').dataset.muto==='1';V.src=sorgente(x.id);
 const k=document.createElement('track');k.kind='captions';k.srclang='it';k.label='Italiano';k.src='/andrea/film/'+x.id+'.vtt';k.onload=()=>[...k.track.cues].forEach(c=>{if(c.line==='auto'){c.snapToLines=false;c.line=84}});V.append(k);traccia=k.track;traccia.mode=!largo.matches&&cc?'showing':'hidden';
 adatta();V.play().catch(()=>{if(n===giro)$('#esito').textContent='Premi Riprendi per ascoltare Andrea.'});
 if(!largo.matches)F.scrollIntoView({block:'center',behavior:calmo?'auto':'smooth'});else if(scrollY)scrollTo({top:0,behavior:calmo?'auto':'smooth'});requestAnimationFrame(function passo(){if(n!==giro)return;if(largo.matches)disegna(x.id,V.currentTime);requestAnimationFrame(passo)})
 if(x.id==='E09'){const a=document.createElement('a');a.className='testo';const pronta=!$('#prepara').hidden;a.href=pronta?'#prepara':'#contatti';a.textContent=pronta?'Prepara la call':'Vai alla prenotazione';$('#esito').replaceChildren(a)}}
function scegli(testo,xs){const e=$('#esito');e.textContent=testo;xs.forEach(x=>{const b=document.createElement('button');b.type='button';b.textContent=x.titolo;b.onclick=()=>chiedi(null,x.id);e.append(document.createElement('br'),b)});e.querySelectorAll('br+button~br').forEach(b=>b.remove())}
function chiedi(q,id){azzera();if(!id)ultima=q.slice(0,300);const r=window.AndreaScelta.scegli(ultima,id||null);const xs=r.ids.map(i=>D.find(x=>x.id===i));
 if(r.kind==='video'&&xs[0])parla(xs[0]);else if(r.kind==='clarify')scegli('Quale risposta vuoi ascoltare?',xs);else scegli('Non ho una risposta registrata su questo. Scegli un argomento qui sotto oppure scrivi a info@echo.srl.',[])}
$('#f').onsubmit=e=>{e.preventDefault();const q=$('#q').value.trim();if(q)chiedi(q)};$('#q').oninput=()=>{if(film)azzera()};
const voce=(r,t,f)=>{const l=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=f;l.append(b);$(r).append(l)};
PRONTE.forEach(t=>voce('#pronte',t,()=>{$('#q').value=t;chiedi(t)}));D.forEach(x=>voce('#tutti',x.titolo,()=>{azzera();$('#q').value='';parla(x);$('.domande details').open=false}));
$('#pausa').onclick=()=>{if(!film)return parla(ultimo);V.paused?V.play():V.pause()};
let ultimo=D[0];V.onplaying=()=>{if(film){ultimo=film;$('#pausa').textContent='Pausa';if($('#esito').textContent.startsWith('Premi'))$('#esito').replaceChildren()}};V.onpause=()=>{if(film)$('#pausa').textContent=V.ended?'Riascolta':'Riprendi'};
// Se il film non si carica, la risposta c'e' comunque: scritta.
V.onerror=()=>{if(!film)return;const x=film;P.classList.add('iniziale');azzera();$('#tras').textContent=x.testo;$('#tras').hidden=false;$('#esito').textContent='Il video non è disponibile. Ecco la risposta di Andrea.'};
$('#audio').onclick=e=>{const m=V.muted=!V.muted;e.target.dataset.muto=m?'1':'';e.target.textContent=m?'Attiva audio':'Togli audio'};
$('#cc').onclick=e=>{cc=!cc;if(traccia)traccia.mode=cc?'showing':'hidden';e.target.textContent=cc?'Nascondi sottotitoli':'Mostra sottotitoli'};
$('#testo').onclick=e=>{const a=$('#tras').hidden;$('#tras').hidden=!a;e.target.setAttribute('aria-expanded',a);e.target.textContent=a?'Nascondi il testo':'Leggi il testo'};
$('#menu').onclick=e=>{const a=$('#voci').classList.toggle('su');e.target.setAttribute('aria-expanded',a);e.target.textContent=a?'Chiudi':'Menu'};$('#voci').onclick=e=>{if(e.target.closest('a')&&$('#voci').classList.contains('su'))$('#menu').click()};
// Uscendo dal palco il film va in pausa. Si aspetta un attimo: quando l'elenco si chiude la pagina si accorcia e scorre da sola.
let fuori=0;const vista=new IntersectionObserver(es=>{const d=es.at(-1).isIntersecting;$('#torna').hidden=d;clearTimeout(fuori);if(!d)fuori=setTimeout(()=>{if(film&&!V.paused)V.pause()},900)});vista.observe($('.palco'));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&film)V.pause()});largo.addEventListener('change',()=>{ferma();attesa();if(!largo.matches){V.removeAttribute('src');V.load()}});
document.querySelectorAll('a[href^="http"]').forEach(a=>{a.target='_blank';a.rel='noopener'});
attesa();
}
