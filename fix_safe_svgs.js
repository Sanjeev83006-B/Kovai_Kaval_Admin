const fs = require('fs');
const path = require('path');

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

    // Safely replace pattern fills with a fallback color (to avoid image tag XML corruption)
    svg = svg.replace(/fill="url\(#pattern[^"]+\)"/g, 'fill="#E5EEFF"');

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

processSvg('Group 7.svg', 'Dashboard.svg');
processSvg('Group 8.svg', 'Menu.svg');
