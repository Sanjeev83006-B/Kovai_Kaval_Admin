const fs = require('fs');

let f = fs.readFileSync('assets/Dashboard.svg', 'utf8');

// Replace any instance of `/> />` or `/ />` or `" /> />` with just `/>`
f = f.replace(/\/\s*\/>/g, '/>');
f = f.replace(/\/>\s*\/>/g, '/>');
f = f.replace(/\"\s*\/>\s*\/>/g, '"/>');
f = f.replace(/\"\/\s*\/>/g, '"/>');

// Ensure image tags end properly
f = f.replace(/<image([^>]+)\/?>\s*\/>/g, '<image$1/>');

fs.writeFileSync('assets/Dashboard.svg', f);
console.log('Fixed XML');
