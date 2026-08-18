const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const logFile = path.join(__dirname, 'tsc_output.log');
fs.writeFileSync(logFile, 'Starting tsc...\n');

const child = spawn('npx', ['tsc', '--noEmit'], {
  cwd: path.join(__dirname, '..'),
  shell: true
});

child.stdout.on('data', (data) => {
  fs.appendFileSync(logFile, data);
});

child.stderr.on('data', (data) => {
  fs.appendFileSync(logFile, data);
});

child.on('close', (code) => {
  fs.appendFileSync(logFile, `\nProcess exited with code ${code}\n`);
});
