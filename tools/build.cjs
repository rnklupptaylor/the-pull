'use strict';
// Build: expands @@INCLUDE:path@@ slots in src/app-shell.html into one offline HTML file.
// Writes build/<Name>_v<version>.html and build/deploy/index.html (what Cloudflare serves).
// Usage (from the project root): node tools/build.cjs
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const label = version.replace(/^(\d+\.\d+)\.0(?=$|-)/, '$1'); // 4.0.0-dev → 4.0-dev
function read(name) {
  const p = path.resolve(ROOT, name);
  if (!p.startsWith(ROOT + path.sep)) throw Error('Build input outside project: ' + name);
  return fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
}
const guard = text => text.replace(/<\/script/gi, '<\\/script');
const expand = name => read(name).replace(/@@INCLUDE:([^@]+)@@/g, (_, f) => guard(expand(f)));
// name and favicon come from src/ui/brand.js
const box = {}; vm.runInNewContext(read('src/ui/brand.js'), { globalThis: box, encodeURIComponent });
const { NAME, favicon } = box.TpBrand;
const html = expand('src/app-shell.html').replace(/@@VERSION@@/g, label).replace(/@@NAME@@/g, NAME).replace(/@@FAVICON@@/g, favicon());
if (/@@[A-Z]+[:@]/.test(html)) throw Error('Unexpanded build slot');
const out = path.join(ROOT, 'build');
fs.mkdirSync(path.join(out, 'deploy'), { recursive: true });
const file = NAME.replace(/\s+/g, '-') + '_v' + label + '.html';
fs.writeFileSync(path.join(out, file), html);
fs.writeFileSync(path.join(out, 'deploy/index.html'), html);
console.log(JSON.stringify({ version: label, file: 'build/' + file, bytes: Buffer.byteLength(html) }));
