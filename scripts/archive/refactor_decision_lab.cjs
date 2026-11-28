const fs = require('fs');
let code = fs.readFileSync('src/components/DecisionLab.tsx', 'utf8');

const importsToAdd = `import { DecisionOptionsList } from "./DecisionWidgets/DecisionOptionsList";`;

code = code.replace("import remarkGfm from \"remark-gfm\";", `import remarkGfm from "remark-gfm";\n${importsToAdd}`);

const optionsBlockRegex = /<div className="space-y-4">\s*<div className="flex justify-between items-center">\s*<label className="text-\[10px\] uppercase tracking-\[0\.2em\] text-natural-muted font-bold">Options to Weigh<\/label>[\s\S]*?<Plus size=\{16\} \/> Add another path\s*<\/button>\s*<\/div>/;

const replacement = `<DecisionOptionsList options={options} updateOption={updateOption} removeOption={removeOption} addOption={addOption} />`;

code = code.replace(optionsBlockRegex, replacement);

fs.writeFileSync('src/components/DecisionLab.tsx', code);
