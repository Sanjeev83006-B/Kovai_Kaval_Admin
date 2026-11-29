const fs = require('fs');

let f = fs.readFileSync('src/screens/MenuScreen.js', 'utf8');

// Update drawer styles
f = f.replace(/width: width, \/\/ Full width overlay for now based on SVG dimensions/, "width: width * (100 / 414), // Cropped drawer width\n    overflow: 'hidden',");
f = f.replace(/backgroundColor: 'white',/, "backgroundColor: '#F8F9FF',");

// Update MenuSvg dimensions
f = f.replace(/height=\{width \* \(896 \/ 414\)\}/g, "height={width * (1759 / 426)}");
f = f.replace(/viewBox="0 0 414 896"/g, 'viewBox="0 0 426 1759"');
f = f.replace(/<MenuSvg([^>]+)\/>/g, '<MenuSvg$1/>\n            {/* Hide the dashboard contents below the menu items */}\n            <View style={{ position: "absolute", left: 0, right: 0, top: width * (480 / 414), bottom: 0, backgroundColor: "#F8F9FF" }} />');

// Update overlay touch area layout
f = f.replace(/left: s\(0\), width: width \* 0\.8/g, 'left: 0, width: width * (100/414)');

fs.writeFileSync('src/screens/MenuScreen.js', f);
console.log('Updated MenuScreen.js');
