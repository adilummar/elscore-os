const fs = require('fs');
const path = require('path');

const files = [
  'lead.schema.txt',
  'parent.schema.txt',
  'LeadRepository.txt',
  'ParentRepository.txt',
  'LeadListClient.txt',
  'LeadDetailsDrawer.txt',
  'actions.txt'
];

files.forEach(file => {
  const filePath = path.join(__dirname, '..', file);
  if (fs.existsSync(filePath)) {
    try {
      const content = fs.readFileSync(filePath, 'utf16le');
      const outPath = path.join(__dirname, file.replace('.txt', '.utf8.txt'));
      fs.writeFileSync(outPath, content, 'utf8');
      console.log(`Converted ${file} to UTF-8 at ${outPath}`);
    } catch (err) {
      console.error(`Error converting ${file}:`, err);
    }
  } else {
    console.log(`File not found: ${file}`);
  }
});
