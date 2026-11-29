const fs = require('fs');

let f1 = fs.readFileSync('src/screens/ResetPasswordScreen.js', 'utf8');
f1 = f1.replace(/backgroundColor: 'transparent'/g, "backgroundColor: '#FFFFFF'");
// Also add inputCover back to the render since I removed it!
f1 = f1.replace(/<TextInput\s+style=\s*{\[styles.textInput, { paddingLeft: s\(45\), paddingRight: s\(40\) }\]}/g, "<View style={[styles.inputCover, { left: 45, right: 40 }]} />\n              <TextInput\n                style={[styles.textInput, { paddingLeft: s(45), paddingRight: s(40) }]}");
fs.writeFileSync('src/screens/ResetPasswordScreen.js', f1);

let f2 = fs.readFileSync('src/screens/ForgotPasswordScreen.js', 'utf8');
f2 = f2.replace(/backgroundColor: 'transparent'/g, "backgroundColor: '#FFFFFF'");
fs.writeFileSync('src/screens/ForgotPasswordScreen.js', f2);

console.log("Done");
