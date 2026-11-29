const fs = require('fs');

let f = fs.readFileSync('src/screens/AdminDashboardScreen.js', 'utf8');
f = f.replace("from 'react-native';", "  Image,\n} from 'react-native';");
f = f.replace("import DashboardSvg from '../../assets/Dashboard.svg';", "import DashboardSvg from '../../assets/Dashboard.svg';\nimport { logoBase64 } from '../assets/logoBase64';");

fs.writeFileSync('src/screens/AdminDashboardScreen.js', f);
console.log('Done');
