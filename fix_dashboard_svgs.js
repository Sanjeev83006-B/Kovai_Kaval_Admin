const fs = require('fs');
const path = require('path');

const processSvg = (inputFile, outputFile) => {
  try {
    let svg = fs.readFileSync(inputFile, 'utf8');

    // 1. Remove all filters and filter attributes
    svg = svg.replace(/<filter[\s\S]*?<\/filter>/g, '');
    svg = svg.replace(/filter="[^"]*"/g, '');

    // 2. Remove all masks and mask attributes
    svg = svg.replace(/<mask[\s\S]*?<\/mask>/g, '');
    svg = svg.replace(/mask="[^"]*"/g, '');
    
    // 3. Remove foreign objects
    svg = svg.replace(/<foreignObject[\s\S]*?<\/foreignObject>/g, '');

    // 4. Process all images referenced in patterns
    // First extract all <image id="...">
    const imageMap = {};
    const imageRegex = /<image id="([^"]+)"[^>]*xlink:href="([^"]+)"[^>]*\/>|<image id="([^"]+)"[^>]*xlink:href="([^"]+)"[\s\S]*?<\/image>/g;
    
    let imageMatch;
    while ((imageMatch = imageRegex.exec(svg)) !== null) {
      const id = imageMatch[1] || imageMatch[3];
      const href = imageMatch[2] || imageMatch[4];
      imageMap[id] = href;
    }

    // Now find all patterns
    const patternRegex = /<pattern id="([^"]+)"[\s\S]*?<use xlink:href="#([^"]+)"[\s\S]*?<\/pattern>/g;
    let patternMatch;
    
    while ((patternMatch = patternRegex.exec(svg)) !== null) {
      const patternId = patternMatch[1];
      const imageId = patternMatch[2];
      
      if (imageMap[imageId]) {
        const b64 = imageMap[imageId];
        // Find the rect that uses this pattern
        const rectRegex = new RegExp(`<rect([^>]*)fill="url\\(#${patternId}\\)"([^>]*)>`, 'g');
        
        svg = svg.replace(rectRegex, (match, before, after) => {
          return `<image${before}href="${b64}" preserveAspectRatio="xMidYMid slice"${after} />`;
        });
      }
    }

    // Remove all pattern tags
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
