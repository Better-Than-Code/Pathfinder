const fs = require('fs');

let vault = fs.readFileSync('src/components/MemoryVault.tsx', 'utf8');
const habitMatch = vault.match(/export function parseHabitText\(content: string\) \{[\s\S]*?^\}\n/m);

if (habitMatch) {
  let utils = fs.readFileSync('src/utils/memoryParsing.ts', 'utf8');
  utils += "\n" + habitMatch[0].replace('export function', 'export const');
  fs.writeFileSync('src/utils/memoryParsing.ts', utils);
  vault = vault.replace(habitMatch[0], "");
  fs.writeFileSync('src/components/MemoryVault.tsx', vault);
  console.log("Extracted habit");
} else {
  console.log("Could not find parseHabitText");
}
