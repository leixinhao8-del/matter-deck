const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

test('published examples keep their original links, downloads and drawing scripts', () => {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  const entries = ['docs/images/banner.png', 'references/matter.jpg'];
  for (const key of ['transit', 'paper']) {
    entries.push('docs/images/' + key + '.png', 'scripts/' + (key === 'paper' ? 'example' : key) + '.cjs');
    for (const ext of ['html', 'pdf', 'pptx']) entries.push('examples/' + key + '.' + ext);
  }
  for (const entry of entries) {
    assert.ok(fs.statSync(path.join(root, entry)).size > 0, entry);
    assert.ok(readme.includes(entry + ')'), 'Missing README link to ' + entry);
  }
});
