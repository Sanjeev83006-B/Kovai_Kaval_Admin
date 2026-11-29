const fs = require('fs');

// 1. ResetPasswordScreen.js
let f1 = fs.readFileSync('src/screens/ResetPasswordScreen.js', 'utf8');
f1 = f1.replace(/\{isLoading \? <ActivityIndicator size="small" color="#FFFFFF" \/> : <Text style=\{\{ color: 'transparent' \}\}>RESET PASSWORD<\/Text>\}/, "{isLoading && <ActivityIndicator size=\"small\" color=\"#FFFFFF\" />}");
f1 = f1.replace(/actionButton: \{.*justifyContent: 'center', alignItems: 'center' \},/, "actionButton: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },");
fs.writeFileSync('src/screens/ResetPasswordScreen.js', f1);

// 2. PasswordResetSuccessScreen.js
let f2 = fs.readFileSync('src/screens/PasswordResetSuccessScreen.js', 'utf8');
f2 = f2.replace(/<Text style=\{\{ color: 'transparent' \}\}>BACK TO LOGIN<\/Text>\s*/, "");
f2 = f2.replace(/top: s\(804\), left: s\(42\), width: s\(306\), height: s\(48\)/, "top: s(591), left: s(57), width: s(276), height: s(48)");
f2 = f2.replace(/actionButton: \{\s*flex: 1,\s*justifyContent: 'center',\s*alignItems: 'center',\s*\}/, "actionButton: {\n    width: '100%',\n    height: '100%',\n    justifyContent: 'center',\n    alignItems: 'center',\n  }");
fs.writeFileSync('src/screens/PasswordResetSuccessScreen.js', f2);

console.log("Done");
