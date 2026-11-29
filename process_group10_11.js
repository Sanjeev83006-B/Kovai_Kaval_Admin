const fs = require('fs');
const path = require('path');

// 1. Extract Base64 Image from Group 10
const g10 = fs.readFileSync('Group 10.svg', 'utf8');
const imageMatch = g10.match(/<image[^>]*xlink:href="([^"]+)"/);

if (imageMatch && imageMatch[1]) {
  const base64Data = imageMatch[1];
  const jsContent = `export const logoBase64 = "${base64Data}";\n`;
  const assetsDir = path.join('src', 'assets');
  if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });
  fs.writeFileSync(path.join(assetsDir, 'logoBase64.js'), jsContent);
  console.log('Extracted logo to src/assets/logoBase64.js');
}

// 2. Safely Process Group 10 -> Dashboard.svg and Group 11 -> Menu.svg
const processSvg = (inputFile, outputFile) => {
  try {
    let svg = fs.readFileSync(inputFile, 'utf8');

    // Remove all filters and filter attributes
    svg = svg.replace(/<filter[\s\S]*?<\/filter>/g, '');
    svg = svg.replace(/filter="[^"]*"/g, '');

    // Remove all masks and mask attributes
    svg = svg.replace(/<mask[\s\S]*?<\/mask>/g, '');
    svg = svg.replace(/mask="[^"]*"/g, '');
    
    // Remove foreign objects
    svg = svg.replace(/<foreignObject[\s\S]*?<\/foreignObject>/g, '');

    // Remove all pattern fills completely so it just renders the background color of the parent or transparent
    svg = svg.replace(/fill="url\(#pattern[^"]+\)"/g, 'fill="transparent"');

    // Remove all pattern definitions
    svg = svg.replace(/<pattern[\s\S]*?<\/pattern>/g, '');
    
    // Remove all original image definitions
    svg = svg.replace(/<image id="[^"]+"[\s\S]*?<\/image>/g, '');
    svg = svg.replace(/<image id="[^"]+"[^>]*\/>/g, '');

    fs.writeFileSync(path.join('assets', outputFile), svg);
    console.log(`Successfully processed ${inputFile} -> assets/${outputFile}`);
  } catch (error) {
    console.error(`Error processing ${inputFile}:`, error);
  }
};

processSvg('Group 10.svg', 'Dashboard.svg');
processSvg('Group 11.svg', 'Menu.svg');
