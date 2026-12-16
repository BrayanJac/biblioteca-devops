const { spawnSync } = require('node:child_process');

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

const result = spawnSync('npx', ['vitest', 'run', ...filtered], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
process.exit(result.status ?? 1);
