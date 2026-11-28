const fs = require('fs');
let code = fs.readFileSync('src/components/UserProfileTabs/CoreIdentityTab.tsx', 'utf8');
code = code.replace(/import \{ parseHabitText \} from "\.\.\/MemoryVault";/, "import { parseHabitText } from '../../utils/memoryParsing';");
fs.writeFileSync('src/components/UserProfileTabs/CoreIdentityTab.tsx', code);
