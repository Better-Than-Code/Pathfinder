const fs = require('fs');
let code = fs.readFileSync('src/components/HomeTab.tsx', 'utf8');

const importsToAdd = `import ReflectionCard from "./HomeWidgets/ReflectionCard";
import VaultEcho from "./HomeWidgets/VaultEcho";
import QuickActions from "./HomeWidgets/QuickActions";`;

code = code.replace("import DailyBriefing from './HomeWidgets/DailyBriefing';", `import DailyBriefing from './HomeWidgets/DailyBriefing';\n${importsToAdd}`);

// Replace ReflectionCard block
const reflectionBoxRegex = /          <div className="card-natural p-5 sm:p-8 md:p-10 flex flex-col gap-4 sm:gap-6 group">[\s\S]*?(?=          \{\/\* Vault Echo \/ Flashback \*\/})/s;

const reflectionBoxReplacement = `          <ReflectionCard
            textareaRef={textareaRef}
            reflectionInput={reflectionInput}
            setReflectionInput={setReflectionInput}
            handleReflectionSend={handleReflectionSend}
            isOpenReflectionSubmitted={isOpenReflectionSubmitted}
          />

`;
code = code.replace(reflectionBoxRegex, reflectionBoxReplacement);


// Replace VaultEcho block
const vaultEchoRegex = /          \{\/\* Vault Echo \/ Flashback \*\/\}\s*\{vaultEcho && \([\s\S]*?(?=        <\/div>\s*<\/div>\s*\{\/\* Global Signals)/s;

const vaultEchoReplacement = `          <VaultEcho 
            vaultEcho={vaultEcho}
            setVaultEcho={setVaultEcho}
            onStartChat={onStartChat}
          />
`;
code = code.replace(vaultEchoRegex, vaultEchoReplacement);

// Replace QuickActions block
const quickActionsRegex = /      \{\/\* Quick Actions \*\/\}\s*<div className="grid grid-cols-1 md:grid-cols-3 gap-6">[\s\S]*?<\/div>\s*<\/motion\.div>/s;
const quickActionsReplacement = `      {/* Quick Actions */}
      <QuickActions onNavigate={onNavigate} />
    </motion.div>`;
code = code.replace(quickActionsRegex, quickActionsReplacement);

fs.writeFileSync('src/components/HomeTab.tsx', code);
