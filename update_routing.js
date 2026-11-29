const fs = require('fs');

let f = fs.readFileSync('src/screens/PasswordResetSuccessScreen.js', 'utf8');
f = f.replace(/routes: \[{ name: 'Login' }\]/g, "routes: [{ name: 'AdminDashboard' }]");
fs.writeFileSync('src/screens/PasswordResetSuccessScreen.js', f);

console.log('Done');
