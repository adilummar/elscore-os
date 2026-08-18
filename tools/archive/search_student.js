const fs = require('fs');
const path = require('path');

const files = [
  'LeadDetailsDrawer.txt',
  'LeadListClient.txt',
  'src/app/dashboard/revenue/leads/LeadDetailsDrawer.tsx',
  'src/app/dashboard/revenue/leads/LeadListClient.tsx'
];

let output = '';
const log = (msg) => {
  output += msg + '\n';
};

files.forEach(f => {
  const filePath = path.join(__dirname, '..', f);
  if (!fs.existsSync(filePath)) {
    log(`File not found: ${f}`);
    return;
  }
  const raw = fs.readFileSync(filePath);
  // Detect if UTF-16
  let content = '';
  if (raw[0] === 0xff && raw[1] === 0xfe) {
    content = raw.toString('utf16le');
  } else {
    content = raw.toString('utf8');
  }
  
  const lines = content.split(/\r?\n/);
  const matches = [];
  lines.forEach((line, idx) => {
    if (line.toLowerCase().includes('student')) {
      matches.push({ lineNum: idx + 1, text: line.trim() });
    }
  });
  
  log(`Matches in ${f}: ${matches.length}`);
  if (matches.length > 0) {
    matches.slice(0, 50).forEach(m => {
      log(`  Line ${m.lineNum}: ${m.text}`);
    });
  }
});

fs.writeFileSync(path.join(__dirname, 'student_search_results.txt'), output, 'utf8');
console.log('Search complete, written to student_search_results.txt');
