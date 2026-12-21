// Node.js 18 or newer. Only copy the PWA assets; never serve the repository root.
import {mkdir, copyFile} from 'node:fs/promises';
import {readFile, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const here = new URL('./', import.meta.url);
const base = new URL('dist/backstage/', here);
const sourceFiles = [
  "app.js",
  "apple-touch-icon.png",
  "editor.css",
  "icon-192.png",
  "icon-512.png",
  "index.html",
  "licenses.txt",
  "manifest.webmanifest",
  "maskable-512.png",
  "pdf-vendor.js",
  "pdf.js",
  "pdf.min.mjs",
  "pdf.worker.min.mjs",
  "privacy/index.html",
  "stage.ttf",
  "style.css",
  "sw.js"
];
const pickerKey = process.env.GOOGLE_PICKER_API_KEY || '';
if (pickerKey && !/^AIza[0-9A-Za-z_-]{35}$/.test(pickerKey)) throw new Error('Invalid Google Picker browser key format');
await mkdir(new URL('privacy/',base),{recursive:true});
for (const name of sourceFiles) {
  const src = new URL(name === 'privacy/index.html' ? 'privacy.html' : name,here);
  const dest = new URL(name,base);
  if(name === 'app.js'){
    const js = await readFile(src,'utf8');
    assert.equal(js.split("pickerKey: ''").length,2,'Expected one empty Picker key');
    await writeFile(dest,js.replace("pickerKey: ''","pickerKey: '" + pickerKey + "'"));
  } else await copyFile(src,dest);
}
await copyFile(new URL('_headers',here),new URL('../_headers',base));
if (!pickerKey) console.log('No Picker key configured. Use demo or local editing only.');
const sw = new URL('sw.js', base);
const source = await readFile(sw, 'utf8');
const version = source.match(/const release='(v\d+)'/)[1];
const fileList = source.match(/const groups=\{([^}]+)\}/)[1];
const names = Array.from(fileList.matchAll(/'([^']*)'/g), match => match[1]).filter(Boolean);
assert(names.includes('app.js') && names.includes('stage.ttf') && names.includes('privacy/'));
const fingerprints = {};
for (const name of names) {
  const asset = name === 'privacy/' ? 'privacy/index.html' : name;
  if (name !== 'privacy/') assert.match(name, /^[\w.-]+$/);
  fingerprints[name] = createHash('sha256').update(await readFile(new URL(asset,base))).digest('hex');
}
for (const name of ['index.html', 'app.js', 'pdf.js']) {
  const text = await readFile(new URL(name,base),'utf8');
  if (name === 'index.html') assert(text.includes('id="app-version">舞台裏セトリ ' + version + '<'));
  if (name === 'app.js') {
    assert(text.includes("const release='" + version + "'"));
    // Revisit the public disclosures before changing Google access or transport.
    assert(text.includes("const scope = 'https://www.googleapis.com/auth/drive.file';"));
    assert(text.includes("const googleBase = 'https://sheets.googleapis.com/v4/spreadsheets';"));
  }
  if (name === 'index.html') {
    const policy = await readFile(new URL('privacy/index.html',base),'utf8');
    assert(text.includes('href="./privacy/"') && text.includes('href="./privacy/#muse"'));
    assert(policy.includes('id="muse"') && policy.includes('drive.file'));
    assert(!/<script\b/i.test(policy), 'Policy should open without JavaScript');
  }
  for (const pin of text.matchAll(/\?release=(v\d+)/g)) assert.equal(pin[1],version,name);
}
const pattern = /const fingerprints=\{[^}]+\};/;
assert.match(source, pattern);
const updated = source.replace(pattern, 'const fingerprints=' + JSON.stringify(fingerprints,null,2) + ';');
await writeFile(sw,updated);
const written=await readFile(sw,'utf8');
const expected=JSON.parse(written.match(/const fingerprints=({[^}]+});/)[1]);
for(const name of names){
  const file=new URL(name==='privacy/'?'privacy/index.html':name,base);
  assert.equal(createHash('sha256').update(await readFile(file)).digest('hex'),expected[name],name);
}
console.log('Backstage', version, names.length, 'offline assets verified in dist/backstage/');
