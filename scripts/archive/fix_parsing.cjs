const fs = require('fs');
let code = fs.readFileSync('src/utils/memoryParsing.ts', 'utf8');
code = code.replace(/export const parseHabitText\(content: string\) \{/, "export const parseHabitText = (content: string) => {");
fs.writeFileSync('src/utils/memoryParsing.ts', code);
