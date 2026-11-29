const fs = require('fs');
const path = require('path');

const processSvg = (inputFile, outputFile) => {
  try {
    let svg = fs.readFileSync(inputFile, 'utf8');

    // 1. Remove foreignObject completely (causes crashes on Android)
    svg = svg.replace(/<foreignObject[\s\S]*?<\/foreignObject>/g, '');

    // 2. Remove filters (unsupported or crashy on Android)
    svg = svg.replace(/<filter[\s\S]*?<\/filter>/g, '');
    svg = svg.replace(/filter="[^"]*"/g, '');
    
    // 3. Remove masks (optional, but often problematic if they refer to missing defs)
    svg = svg.replace(/mask="[^"]*"/g, '');

    // 4. Fix Pattern/Image tiling bug
    // Find the base64 image data
    const b64start = svg.indexOf('data:image/png;base64,');
    if (b64start > -1) {
      const b64end = svg.indexOf('"', b64start);
      const b64 = svg.substring(b64start, b64end);

      // Find the rect that uses the pattern
      // Usually looks like: <rect x="43" y="6" width="53" height="53" fill="url(#pattern0_222_369)"/>
      const rectRegex = /<rect([^>]*)fill="url\(#pattern0[^)]*\)"([^>]*)>/;
      const match = svg.match(rectRegex);
      
      if (match) {
        // Replace the rect with an image tag
        const newImageTag = `<image${match[1]}href="${b64}" preserveAspectRatio="xMidYMid meet"${match[2]}>`;
        svg = svg.replace(rectRegex, newImageTag);
      }

      // Remove the pattern definition completely
      svg = svg.replace(/<pattern id="pattern0[\s\S]*?<\/pattern>/g, '');
      
      // Remove the original <image> definition from <defs> to save space and avoid duplicate IDs
      svg = svg.replace(/<image id="image0[\s\S]*?<\/image>/g, '');
      svg = svg.replace(/<image id="image0[^>]*\/>/g, '');
    }

    fs.writeFileSync(path.join('assets', outputFile), svg);
    console.log(`Successfully processed ${inputFile} -> assets/${outputFile}`);
  } catch (error) {
    console.error(`Error processing ${inputFile}:`, error);
  }
};

processSvg('Group 3.svg', 'ForgotPassword.svg');
processSvg('Group 4.svg', 'ResetSuccess.svg');
processSvg('Group 6.svg', 'ResetPassword.svg');
