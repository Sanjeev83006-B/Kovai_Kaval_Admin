const fs = require('fs');

let f = fs.readFileSync('src/screens/AdminDashboardScreen.js', 'utf8');
f = f.replace(/Dashboard\.svg/g, 'CasesDashboard.svg');
f = f.replace(/AdminDashboardScreen/g, 'CasesDashboardScreen');
fs.writeFileSync('src/screens/CasesDashboardScreen.js', f);

console.log('Created CasesDashboardScreen.js');
