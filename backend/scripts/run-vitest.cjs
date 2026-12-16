const { spawnSync } = require('node:child_process');
const path = require('node:path');

const args = process.argv.slice(2);
const filtered = [];
for (const element of args) {
  const arg = element;
  if (arg === '--runInBand') continue;
  if (arg === '--runTestsByPath') continue;
  if (arg.startsWith('--coverage.include=')) {
    filtered.push(
      '--coverage.include=' + arg.slice('--coverage.include='.length),
    );
    continue;
  }
  if (arg.startsWith('--coverage.reportsDirectory=')) {
    filtered.push(
      '--coverage.reportsDirectory=' +
        arg.slice('--coverage.reportsDirectory='.length),
    );
    continue;
  }
  filtered.push(arg);
}

const vitestBin = path.resolve(__dirname, '..', 'node_modules', 'vitest', 'vitest.mjs');
const result = spawnSync(process.execPath, [vitestBin, 'run', ...filtered], {
  stdio: 'inherit',
  shell: false,
});
process.exit(result.status ?? 1);
