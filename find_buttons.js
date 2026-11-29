const fs = require('fs');

const extractRects = (filename) => {
  const svg = fs.readFileSync(filename, 'utf8');
  const rects = svg.match(/<rect[^>]*>/g) || [];
  console.log(`--- ${filename} Rectangles ---`);
  rects.forEach(r => {
    // Only log rects that have some reasonable height/width
    if (r.includes('width=') && r.includes('height=')) {
        console.log(r);
    }
  });
}

const extractTexts = (filename) => {
  const svg = fs.readFileSync(filename, 'utf8');
  // Just find text content near a path or something
  // Or just find all string literals like "Home", "Logout", "Dashboard"
  const strings = ['Home', 'Logout', 'Dashboard', 'Notification'];
  console.log(`--- ${filename} Texts ---`);
  strings.forEach(s => {
    const idx = svg.indexOf(s);
    if (idx > -1) {
      console.log(`Found "${s}" around index ${idx}. Context:`);
      console.log(svg.substring(Math.max(0, idx - 100), idx + 100));
    }
  });
}

extractRects('assets/Dashboard.svg');
extractTexts('assets/Menu.svg');
