const fs = require('node:fs');
const path = require('node:path');

// Use the production Metro graph, not every development package in the lockfile.
const map = JSON.parse(fs.readFileSync('android/app/build/generated/sourcemaps/react/release/index.android.bundle.map'));
const dirs = new Set(map.sources.map(source =>
  source.replaceAll('\\', '/').match(/^\/(.*node_modules\/(?:@[^/]+\/)?[^/]+)/)?.[1]
).filter(Boolean));
if (!dirs.has('node_modules/react-native')) throw Error('Missing production Metro sources');
const grouped = new Map();
for (const dir of [...dirs].sort()) {
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json')));
  const local = fs.readdirSync(dir).find(file => /^licen[cs]e(?:\.md|\.txt)?$/i.test(file));
  const family = pkg.name.startsWith('@react-native/') ? 'react-native-0.88.0'
    : pkg.name === 'expo-router' ? 'expo-58.0.19' : pkg.name + '-' + pkg.version;
  const file = local ? path.join(dir, local) : 'LICENSES/runtime/' + family + '-LICENSE';
  const text = fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n').trim();
  if (!text) throw Error('Empty license for ' + dir);
  if (!grouped.has(text)) grouped.set(text, []);
  grouped.get(text).push(pkg.name + ' ' + pkg.version);
}
for (const name of fs.readdirSync('LICENSES/android').sort()) {
  if (!name.endsWith('.txt')) continue;
  const text = fs.readFileSync(path.join('LICENSES/android', name), 'utf8').replaceAll('\r\n', '\n').trim();
  if (!grouped.has(text)) grouped.set(text, []);
  grouped.get(text).push(name.slice(0, -4));
}
const notices = Object.fromEntries([...grouped].map(([text, names]) => [names.join(', '), text]));
const output = 'src/content/metroNotices.json';
const json = JSON.stringify(notices, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (fs.readFileSync(output, 'utf8') !== json) throw Error('Regenerate Metro notices and rebuild');
} else {
  fs.writeFileSync(output, json);
}
console.log(dirs.size, 'packages,', grouped.size, 'distinct license texts');
