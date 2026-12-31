#!/usr/bin/env node
// Mostra la coda commerciale di prova: node scripts/andrea/coda.js [file-coda]
const os = require('node:os');
const path = require('node:path');
const { apriStore } = require('../../api/_andrea/store');

const store = apriStore(process.argv[2] || path.join(os.tmpdir(), 'andrea-prova.sqlite'));
console.log(JSON.stringify(store.elenco(), null, 2));
store.chiudi();
