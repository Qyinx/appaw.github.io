import fs from 'node:fs';
const s = fs.readFileSync('d:/Projects/appaw-store/src/components/flat-cats/_extracted-script.txt', 'utf8');
console.log('getElementById(id)', s.includes('document.getElementById(id)'));
console.log(s.match(/function bindCat[\s\S]{0,180}/)?.[0]);
