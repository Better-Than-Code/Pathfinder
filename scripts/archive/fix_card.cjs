const fs = require('fs');
let code = fs.readFileSync('src/components/MemoryVault/MemoryCard.tsx', 'utf8');
code = code.replace(/import \{ parseHabitText \} from "\.\.\/MemoryVault".*/, "import { parseHabitText } from '../../utils/memoryParsing';");
fs.writeFileSync('src/components/MemoryVault/MemoryCard.tsx', code);
