import fs from 'node:fs';

const outDir = 'd:/Projects/appaw-store/src/components/flat-cats';
const svgRaw = fs.readFileSync(`${outDir}/_extracted-svg.txt`, 'utf8');

// SVG for React dangerouslySetInnerHTML — drop outer svg attrs we control in JSX
const innerMatch = svgRaw.match(/^<svg[^>]*>([\s\S]*)<\/svg>$/);
if (!innerMatch) throw new Error('bad svg');
const svgInner = innerMatch[1]
  .replace(/\sstyle="pointer-events:none;"/g, ' style="pointer-events:none"')
  .trim();

const svgModule = `/* Auto-extracted from gemini flat-cats demo. Do not hand-edit paths. */
export const FLAT_CATS_SVG_INNER = ${JSON.stringify(svgInner)};
`;

fs.writeFileSync(`${outDir}/flatCatsSvgInner.ts`, svgModule);
console.log('wrote flatCatsSvgInner.ts', svgInner.length);
