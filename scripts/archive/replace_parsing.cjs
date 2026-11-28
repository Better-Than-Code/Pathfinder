const fs = require('fs');

let vault = fs.readFileSync('src/components/MemoryVault.tsx', 'utf8');

const profileMatch = vault.match(/export function parseProfileMemory\(content: string\) \{[\s\S]*?return details;\n\}\n/m);
const habitMatch = vault.match(/const parseHabitText = \(content: string\) => \{[\s\S]*?\};\n/);

let newUtils = "";
if (profileMatch) {
  newUtils += "export const parseProfileMemory = (content: string) => {\n" + profileMatch[0].split('\n').slice(1).join('\n') + "\n\n";
  vault = vault.replace(profileMatch[0], "");
}
if (habitMatch) {
  newUtils += "export " + habitMatch[0] + "\n";
  vault = vault.replace(habitMatch[0], "");
}

fs.writeFileSync('src/utils/memoryParsing.ts', newUtils);

vault = "import { parseProfileMemory, parseHabitText } from '../utils/memoryParsing';\n" + vault;
fs.writeFileSync('src/components/MemoryVault.tsx', vault);

console.log("Done");
