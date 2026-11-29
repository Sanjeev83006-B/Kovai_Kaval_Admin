const fs = require('fs');

let f1 = fs.readFileSync('src/screens/ResetPasswordScreen.js', 'utf8');
f1 = f1.replace(/backgroundColor: '#FFFFFF'/g, "backgroundColor: 'transparent'");
f1 = f1.replace(/borderBottomWidth: 2/g, "borderBottomWidth: 0");
f1 = f1.replace(/borderTopRightRadius: 7.5,\s*borderBottomRightRadius: 7.5/g, "borderTopRightRadius: 0, borderBottomRightRadius: 0");
fs.writeFileSync('src/screens/ResetPasswordScreen.js', f1);

let f2 = fs.readFileSync('src/screens/ForgotPasswordScreen.js', 'utf8');
f2 = f2.replace(/backgroundColor: '#FFFFFF'/g, "backgroundColor: 'transparent'");
fs.writeFileSync('src/screens/ForgotPasswordScreen.js', f2);

console.log("Done");
