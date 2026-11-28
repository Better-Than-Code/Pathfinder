const fs = require('fs');
let code = fs.readFileSync('src/components/HomeTab.tsx', 'utf8');

// remove interface NewsItem
code = code.replace(/interface NewsItem \{[\s\S]*?\}\n/, "");

// remove News states
code = code.replace(/  const \[news, setNews\] = useState[\s\S]*?setIsNewsVisible\] = useState\(true\);\n/, "");

// remove fetchAlignedNews
code = code.replace(/  const fetchAlignedNews = async \(\) => \{[\s\S]*?  \};\n/g, "");

// replace section with DailyBriefing
const sectionMatch = code.match(/\{\/\* Global Signals Section \(News\) \*\/\}[\s\S]*?<\/section>/);
if (sectionMatch) {
  code = code.replace(sectionMatch[0], "{/* Global Signals Section (News) */}\n      <DailyBriefing onStartChat={onStartChat} />");
} else {
  console.error("Could not find section");
}

code = "import DailyBriefing from './HomeWidgets/DailyBriefing';\n" + code;

fs.writeFileSync('src/components/HomeTab.tsx', code);
console.log("Replaced");
