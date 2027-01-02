// Le parole di Andrea che prendono vita. Tempi in secondi, presi dalle pause della voce.
// p: frasi [inizio, fine, testo]; v: voci [secondo, testo]; d: disegno
const O={
E01:{s:19.2,sc:[
 {a:0,g:1,p:[[0,1.89,'Radici nella|manifattura.'],[2.32,3.67,'Visione digitale.']]},
 {a:3.95,p:[[4.26,6.0,'La nostra esperienza|nasce da']]},
 {a:6.0,g:1,p:[[6.1,9.49,'25 anni di lavoro|nei reparti|produttivi.']]},
 {a:9.75,p:[[9.99,11.6,'Oggi aiutiamo le aziende a']],v:[[11.7,'Digitalizzare i processi'],[13.95,'Ridurre le attività ripetitive'],[16.05,'Integrare l’intelligenza artificiale']]}]},
E02:{s:17.04,sc:[
 {a:0,p:[[0,4.55,'Affianchiamo i titolari|e chi dirige le piccole e medie|imprese manifatturiere.']]},
 {a:4.72,g:1,p:[[4.89,6.98,'Le nostre radici|sono nella moda.']]},
 {a:7.15,d:'reparti',p:[[7.33,8.49,'Entriamo in azienda,'],[8.75,10.78,'ascoltiamo chi lavora nei reparti']]},
 {a:10.78,p:[[10.78,12.1,'e vi aiutiamo a decidere']],v:[[12.1,'Dove investire'],[13.2,'Da dove partire']]}]},
E03:{s:27.05,sc:[
 {a:0,p:[[0,4.29,'Dopo l’analisi preliminare|in azienda, definiamo con voi|cinque priorità:']]},
 {a:4.55,n:1,p:[[11.96,14.64,'Poi affrontiamo la prima,|a piccoli passi,']],v:[[4.75,'Formazione'],[5.6,'Software sartoriale'],[7.27,'Automazione'],[8.35,'Intelligenza artificiale'],[9.9,'Comunicazione B2B']],acc:12.2},
 {a:14.78,g:1,p:[[14.92,17.58,'ogni giorno,|senza fermare|la produzione.']]},
 {a:17.8,p:[[18,20.75,'Formiamo le persone|sui processi che introduciamo,']],v:[[21.02,'Perché possano gestirli in autonomia'],[22.9,'Senza dipendere da noi']]}]},
E04:{s:18.04,sc:[
 {a:0,d:'schede',p:[[0,4.06,'Se cambiate una misura|e in produzione arriva ancora|la vecchia scheda,']]},
 {a:4.25,g:1,p:[[4.39,5.07,'partiamo da lì.']]},
 {a:5.35,d:'rete',p:[[5.53,10.64,'Sviluppiamo per la vostra azienda|un software su misura che collega|gli strumenti che usate già.']]},
 {a:10.85,d:'adatta',p:[[11.01,13.73,'È la tecnologia che deve|adattarsi all’azienda,'],[14.02,15.83,'non l’azienda alla tecnologia.']]}]},
E05:{s:15,sc:[
 {a:0,d:'copia',p:[[0,2.43,'Prendiamo un ordine|che viene ricopiato a mano.']]},
 {a:2.7,d:'ordine',p:[[2.92,7.9,'Possiamo valutare come|estrarre i dati, controllarli|e passarli al gestionale.']]},
 {a:8.15,d:'persona',p:[[8.41,13.4,'Prima di procedere decidiamo|quali eccezioni richiedono|il controllo di una persona.']]}]},
E06:{s:16,sc:[
 {a:0,g:1,p:[[0,2.51,'In aula lavoriamo|su attività|del reparto.']]},
 {a:2.7,p:[[2.91,5.2,'Chi usa l’intelligenza artificiale|impara']],v:[[5.3,'Quali dati proteggere'],[6.9,'Come verificare il risultato']]},
 {a:8.82,p:[[9.04,12,'Adattiamo l’alfabetizzazione|prevista dall’AI Act']],v:[[12.1,'Ai ruoli'],[13.1,'Al contesto']]}]},
E07:{s:16,sc:[
 {a:0,d:'colli',p:[[0,1.34,'Immagina un maglificio:'],[1.72,5.28,'la programmazione deve|suddividere i colli|per la messa in macchina.']]},
 {a:5.45,d:'regola',p:[[5.69,9.17,'Possiamo tradurre|la regola del reparto|in un flusso digitale.']]},
 {a:9.4,p:[[9.64,14.29,'Il punto di partenza|è la competenza di chi|quel lavoro lo fa ogni giorno.']]}]},
E08:{s:16,sc:[
 {a:0,p:[[0,2.2,'Per una prima stima|dobbiamo capire']],v:[[2.3,'Quanti reparti e sedi sono coinvolti'],[4.71,'Quali strumenti usate'],[6.1,'Cosa volete ottenere']]},
 {a:7.7,g:1,p:[[7.94,9.94,'Raccogliamo queste|informazioni|insieme.']]},
 {a:10.13,p:[[10.36,14.03,'Il team verifica il perimetro|prima di indicare un importo.']]}]},
E09:{s:14,sc:[
 {a:0,p:[[0,1,'Raccontaci in breve']],v:[[1.1,'Come lavorate'],[2.1,'Cosa vorresti migliorare']]},
 {a:3.95,p:[[4.18,6.94,'Puoi correggere il riepilogo|prima di confermarlo.']]},
 {a:7.25,d:'ora',p:[[7.5,8.75,'Dopo il salvataggio,'],[8.92,12.04,'scegli l’orario della call|di trenta minuti con Echo.']]}]},
E10:{s:11,sc:[
 {a:0,p:[[0,3.08,'Lavoriamo con le persone|su un’attività del loro reparto.']]},
 {a:3.25,p:[[3.42,6,'Proviamo lo strumento insieme|e verifichiamo che sappiano']],v:[[6.1,'Usarlo'],[7.1,'Controllarne il risultato in autonomia']]}]},
E11:{s:10,sc:[
 {a:0,d:'commessa',p:[[0,2.8,'Seguiamo una commessa|dall’ordine alla consegna.']]},
 {a:3.02,p:[[3.24,5,'Con la direzione scegliamo']],v:[[5.1,'Dove intervenire prima'],[6.6,'Come misurare il risultato']]}]},
E12:{s:15,sc:[
 {a:0,g:1,p:[[0,2.6,'Una manifattura|ha valore|perché sa fare.']]},
 {a:2.83,p:[[3.06,7.97,'Aiutiamo le aziende|a raccontare quel valore|con una comunicazione|B2B coerente,']]},
 {a:8.1,p:[],v:[[8.24,'Posizionamento di marca'],[9.9,'Sito'],[10.6,'Contenuti'],[11.5,'Tono di voce']]}]},
E13:{s:13,sc:[
 {a:0,p:[[0,2.77,'Iniziamo dall’analisi|preliminare in azienda.']]},
 {a:2.95,d:'scomputo',p:[[3.16,11,'Il costo dell’analisi preliminare|è scomputabile dall’investimento|complessivo sostenuto con Echo|nei dodici mesi successivi.']]}]}
};
const cl=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a))),E=x=>1-Math.pow(1-x,3),S=document.querySelector('#s');
// b: riquadro [id, classe, testo, x, y, larghezza, altezza, secondo]
const B=(c,t,x,y,w,h,v,id='')=>`<div class="b ${c}" id="${id}" ${v==null?'':`data-v="${v}"`} style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${t}</div>`,L=(d,a,b)=>`<path d="${d}" data-l="${a},${b}"/>`,G=x=>`<svg>${x}</svg>`;
const DIS={
schede:[G('<path d="M380 130H520" stroke-dasharray="14 10" data-v="1.5"/>')+`<div class="b" data-v=".25" style="left:0;top:0;width:380px;height:260px;place-content:center"><small>Scheda prodotto</small><b id="mis">62</b><span>Misura manica</span></div><div class="b" data-v="1.5" style="left:520px;top:0;width:380px;height:260px;place-content:center"><small>In produzione</small><b>62</b><span>Vecchia scheda</span></div>`,t=>{const m=document.querySelector('#mis'),c=t>.95;m.textContent=c?'64':'62';m.className=c?'hl':''}],
rete:[G(L('M150 90V150H460',8.5,9.1)+L('M790 90V150H460',8.8,9.4)+L('M150 250V190H460',9.1,9.7)+L('M790 250V190H460',9.4,10))+B('','Gestionale',0,0,300,90,8.2)+B('','Fogli Excel',640,0,300,90,8.5)+B('','Schede prodotto',0,250,300,90,8.8)+B('','Produzione',640,250,300,90,9.1)+B('n','Software<br>su misura',310,105,320,130,6.9)],
adatta:[B('o','La vostra azienda',0,60,420,180,11.2)+B('l','La tecnologia',640,10,340,280,null,'te'),t=>{const m=E(cl(t,12.2,13.5)),s=document.querySelector('#te').style;s.opacity=cl(t,11.3,11.6);s.left=640-204*m+'px';s.top=10+50*m+'px';s.width=340+80*m+'px';s.height=280-100*m+'px'}],
reparti:[B('','Ufficio prodotto',0,30,290,110,8.9)+B('','Taglio',320,30,290,110,9.2)+B('','Confezione',640,30,290,110,9.5)+B('','Magazzino',0,170,290,110,9.8)+B('','Programmazione',320,170,290,110,10.1)+B('','Consegna',640,170,290,110,10.4)],
copia:[G(L('M330 130H600',1.1,2.2))+B('','Ordine<br>del cliente',0,40,330,180,.3)+B('o','Gestionale',600,40,330,180,.9)+B('l','A mano',380,80,170,90,1.7)],
ordine:[G(L('M260 130H340',4.9,5.3)+L('M600 130H680',6.2,6.6))+B('','Estrarre<br>i dati',0,40,260,180,4.2)+B('','Controllarli',340,40,260,180,5.3)+B('l','Passarli<br>al gestionale',680,40,260,180,6.5)],
persona:[G(L('M300 130H390V60H600',10,10.9)+L('M300 130H390V215H600',11.3,12.2))+B('n','Ordine',0,70,300,120,8.7)+B('','Passa da solo',600,0,340,120,10.6)+B('l','Lo controlla<br>una persona',600,155,340,120,11.9)],
colli:[Array.from({length:9},(_,i)=>B('l','',0,0,64,64,2.2+i*.06,'c'+i)).join('')+[0,1,2].map(i=>B('o','',i*320,120,290,150,3.1+i*.15)).join('')+[0,1,2].map(i=>`<div class="b" data-v="${3.3+i*.15}" style="background:none;left:${i*320}px;top:276px;width:290px;height:44px;font-size:28px">Macchina ${i+1}</div>`).join(''),t=>{for(let i=0;i<9;i++){const m=E(cl(t,3.5+i*.13,4.1+i*.13)),e=document.querySelector('#c'+i),x0=i*84,x1=(i%3)*320+28+Math.floor(i/3)*85;e.style.left=x0+(x1-x0)*m+'px';e.style.top=20+(163-20)*m+'px'}}],
regola:[G(L('M360 130H570',7.4,8.3))+B('','La regola<br>del reparto',0,40,360,180,6.4)+B('l','Flusso<br>digitale',570,40,360,180,8.1)],
ora:[B('','Riepilogo salvato',0,40,410,120,7.7)+B('l','Scegli l’orario',460,40,410,120,9.3)+B('o','30 minuti con Echo',0,190,870,100,10.6)],
commessa:[G(L('M100 90H830',.9,2.6))+B('n','',76,66,48,48,.7)+B('l','',806,66,48,48,2.2)+`<div class="b" data-v=".8" style="background:none;left:0;top:140px;width:200px;height:50px;font-size:36px">Ordine</div><div class="b" data-v="2.3" style="background:none;left:720px;top:140px;width:220px;height:50px;font-size:36px">Consegna</div>`],
scomputo:[B('o','',0,20,940,250,6,'inv')+`<div class="b" data-v="6.2" style="background:none;left:330px;top:40px;width:590px;height:210px;font-size:34px">Investimento con Echo<br>nei dodici mesi successivi</div>`+B('l','Analisi<br>preliminare',0,45,300,200,3.5,'ana'),t=>{const m=E(cl(t,7.2,8.6));document.querySelector('#ana').style.left=(-0+25*m)+'px';document.querySelector('#ana').style.top=(45)+'px'}]};
function fr([a,b,t]){let n=0;return '<h1>'+t.split('|').map(r=>r.split(' ').map(w=>{const q=a+(b-a)*n/t.length;n+=w.length+1;return `<span data-t="${q.toFixed(3)}">${w} </span>`}).join('')).join('<br>')+'</h1>'}
let scenaAttiva='';
window.disegna=(id,t)=>{const F=O[id],i=F.sc.findLastIndex(x=>t>=x.a),s=F.sc[i],key=id+i;if(key!==scenaAttiva){scenaAttiva=key;S.dataset.t=s.g?'g':!s.v&&!s.d?'m':'';const p=s.p.map(fr).join(''),v=s.v?`<div class="v">${s.v.map((x,j)=>`<div data-v="${x[0]}">${s.n?`<i>${j+1}</i>`:''}${x[1]}</div>`).join('')}</div>`:'';S.innerHTML=(s.n?v+p:p+v)+(s.d&&DIS[s.d][0]?`<div class="d">${DIS[s.d][0]}</div>`:'')}
 const f=F.sc[i+1]?.a;S.style.opacity=f?1-cl(t,f-.15,f):1;
 S.querySelectorAll('[data-t]').forEach(w=>{const q=E(cl(t,+w.dataset.t-.08,+w.dataset.t+.26));w.style.opacity=q;w.style.transform=`translateY(${(1-q)*20}px)`});
 S.querySelectorAll('[data-v]').forEach(w=>{const q=E(cl(t,+w.dataset.v,+w.dataset.v+.4));w.style.opacity=q;w.style.transform=`translateY(${(1-q)*26}px)`});
 S.querySelectorAll('[data-l]').forEach(e=>{const [a,b]=e.dataset.l.split(',').map(Number),n=e.getTotalLength();e.style.strokeDasharray=n;e.style.strokeDashoffset=n*(1-E(cl(t,a,b)))});
 if(s.acc)S.querySelector('.v div').classList.toggle('k',t>=s.acc);if(s.d)DIS[s.d][1]?.(t)};

window.pulisciSlide=()=>{scenaAttiva='';S.replaceChildren()};
