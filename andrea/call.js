// Prepara la call: raccolta, riepilogo, conferma. Finche' il collegamento con Echo Hub non e' attivo
// compare solo negli ambienti di prova, e accetta solo dati inventati.
{
const $=s=>document.querySelector(s),prova=/^(localhost|127\.0\.0\.1)$|\.vercel\.app$/.test(location.hostname)||window.EchoProva;
if(prova){
const C=AndreaClient.creaConferma({}),F=$('#raccolta'),R=$('#riepilogo'),esito=$('#ricevuta'),ok=$('#conferma'),letta=$('#letta'),revoca=$('#revoca');
let dati=null,salvata=false,occupato=false;$('#prepara').hidden=false;
const nomi=()=>[...F.elements].filter(e=>e.name);
const blocca=b=>{occupato=b;ok.disabled=b||!letta.checked;$('#modifica').disabled=revoca.disabled=b};
const mostra=v=>{F.hidden=v;R.hidden=!v};
letta.onchange=()=>blocca(false);
F.onsubmit=e=>{e.preventDefault();dati=Object.fromEntries(nomi().map(x=>[x.name,x.value.trim()]));esito.replaceChildren();letta.checked=false;ok.hidden=false;blocca(false);
 $('#righe').replaceChildren(...nomi().filter(x=>x.value.trim()).map(x=>{const d=document.createElement('div'),a=document.createElement('dt'),b=document.createElement('dd');a.textContent=x.labels[0].firstChild.textContent;b.textContent=x.value.trim();d.append(a,b);return d}));
 $('#stima').textContent=AndreaClient.stimaOrientativa(dati).stato+': il team verifica il perimetro prima di indicare un importo.';mostra(true);R.scrollIntoView({block:'nearest'})};
$('#modifica').onclick=()=>{esito.replaceChildren();mostra(false)};
ok.onclick=async()=>{if(occupato||!letta.checked)return;blocca(true);esito.textContent='Salvataggio in corso…';const dto={...dati,privacyVersion:'test-v1',marketing:false},r=await(salvata?C.rettifica(dto):C.conferma(dto));blocca(false);
 if(r.esito==='salvata'){salvata=true;revoca.hidden=false;ok.hidden=true;esito.textContent='Ricevuta '+r.receiptId+'. Prova completata: non prenotare. ';const a=document.createElement('a');a.className='testo';a.href=r.calendario;a.target='_blank';a.rel='noreferrer noopener';a.textContent='Scegli un orario';esito.append(a)}
 else esito.textContent={correggi:Object.values(r.campi||{})[0]||'Controlla i dati.',conflitto:'Richiesta già presente. Ricarica la pagina per riprenderla.',attendi:'Aspetta qualche minuto e riprova.'}[r.esito]||'Non siamo riusciti a salvare. Riprova.'};
revoca.onclick=async()=>{if(occupato)return;blocca(true);const f=await C.revoca();blocca(false);if(f){salvata=false;F.reset();mostra(false);revoca.hidden=true;esito.textContent='Dati cancellati.'}else esito.textContent='Cancellazione non riuscita. Riprova.'};
(async()=>{const prima=C.risposte();if(!prima)return;const riga=await C.riprendi();salvata=!!riga?.receiptId;nomi().forEach(x=>{const v=(riga?.dto||prima)[x.name];if(v)x.value=v});revoca.hidden=!salvata;esito.textContent=salvata?'Richiesta recuperata. Puoi correggerla o revocarla.':'Bozza recuperata.'})();
}
}
