const fs = require('fs');
let code = fs.readFileSync('src/hooks/useProfileData.ts', 'utf8');
code = code.replace(/import \{ parseProfileMemory \} from "\.\.\/components\/MemoryVault";/, "import { parseProfileMemory } from '../utils/memoryParsing';");
fs.writeFileSync('src/hooks/useProfileData.ts', code);
