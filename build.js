// Assembles index.html from src/. Usage: node build.js
const fs = require('fs');
const t = fs.readFileSync('src/template.html', 'utf8');
const out = t.replace('/*__ENGINE__*/', () => fs.readFileSync('src/engine.js', 'utf8'))
             .replace('/*__MAP__*/', () => fs.readFileSync('src/map.json', 'utf8').trim());
fs.writeFileSync('index.html', out);
console.log('index.html written (' + out.length + ' bytes)');
