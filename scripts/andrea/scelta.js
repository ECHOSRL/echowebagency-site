#!/usr/bin/env node
// Genera andrea/scelta.js: le regole di api/_andrea (catalogo + router) per la pagina.
// La scelta del film avviene nel browser: la domanda non lascia il computer di chi scrive.
// Rilanciare dopo ogni modifica al catalogo o alle regole:  node scripts/andrea/scelta.js
const fs = require('node:fs'), path = require('node:path');
const R = path.resolve(__dirname, '../..');
const catalogo = JSON.parse(fs.readFileSync(path.join(R, 'api/_andrea/catalog.json'), 'utf8'));
const regole = fs.readFileSync(path.join(R, 'api/_andrea/router.js'), 'utf8');
if (!regole.includes("require('./catalog.json')")) throw new Error('router.js e cambiato: controlla scelta.js');
const pubblici = catalogo.films.map(({ id, title, transcript, durationSeconds }) => ({ id, titolo: title, testo: transcript, secondi: durationSeconds }));
// Alla pagina servono solo i campi usati dalle regole.
const scarno = { ...catalogo, films: catalogo.films.map(({ source, ...f }) => f) };
fs.writeFileSync(path.join(R, 'andrea/scelta.js'), `// File generato da scripts/andrea/scelta.js: non modificare a mano.
window.AndreaFilm = ${JSON.stringify(pubblici, null, 1)};
window.AndreaScelta = (() => { const module = { exports: {} };
${regole.replace("require('./catalog.json')", JSON.stringify(scarno))}
return module.exports.creaRouter(); })();
`);
console.log('andrea/scelta.js aggiornato,', pubblici.length, 'film');
