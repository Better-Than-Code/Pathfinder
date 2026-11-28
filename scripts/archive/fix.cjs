const fs = require('fs');
let code = fs.readFileSync('src/components/HomeTab.tsx', 'utf8');
code = code.replace('setShowFocusMenu(false);', '');
fs.writeFileSync('src/components/HomeTab.tsx', code);
