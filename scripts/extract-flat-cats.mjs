import fs from 'node:fs';

const html = fs.readFileSync('C:/Users/User/Downloads/gemini-code-1797525659915.html', 'utf8');
const outDir = 'd:/Projects/appaw-store/src/components/flat-cats';
fs.mkdirSync(outDir, { recursive: true });

const svgStart = html.indexOf('<svg id="catSvg"');
const svgEnd = html.indexOf('</svg>', svgStart) + 6;
const svg = html.slice(svgStart, svgEnd);

const scriptStart = html.indexOf('<script>') + '<script>'.length;
const scriptEnd = html.indexOf('</script>', scriptStart);
const script = html.slice(scriptStart, scriptEnd);

fs.writeFileSync(`${outDir}/_extracted-svg.txt`, svg);
fs.writeFileSync(`${outDir}/_extracted-script.txt`, script);
console.log('svg', svg.length, 'script', script.length);
