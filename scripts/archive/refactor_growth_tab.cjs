const fs = require('fs');
let code = fs.readFileSync('src/components/GrowthTab.tsx', 'utf8');

const importsToAdd = `import { MoodChart } from "./GrowthWidgets/MoodChart";
import { StrategicMilestones } from "./GrowthWidgets/StrategicMilestones";
import { ActiveJournal } from "./GrowthWidgets/ActiveJournal";
import { StatsGrid, GrowthStatsData } from "./GrowthWidgets/StatsGrid";`;

// replace interface GrowthStats
code = code.replace(/interface GrowthStats \{[\s\S]*?\n\}/, '');

code = code.replace("import { getMoodById } from \"../constants\";", `import { getMoodById } from "../constants";\n${importsToAdd}`);

code = code.replace(/GrowthStats/g, 'GrowthStatsData');

// Replace Stats Grid block
const statsGridRegex = /\{\/\* Stats Grid \*\/\}.*?(<div className="grid grid-cols-1 lg:grid-cols-12 gap-8">)/s;
const statsGridReplacement = `<StatsGrid stats={stats} />\n\n      $1`;
code = code.replace(statsGridRegex, statsGridReplacement);

// Replace Mood Rhythm block
const moodRhythmRegex = /\{\/\* Mood Rhythm \*\/\}.*?(?=\{\/\* Recent Wisdom \*\/\})/s;
const moodRhythmReplacement = `<MoodChart chartData={chartData} moodTrend={moodTrend} />\n\n        `;
code = code.replace(moodRhythmRegex, moodRhythmReplacement);

// Replace Strategic Milestones block
const strategicMilestoneRegex = /\{\/\* Strategic Milestones Section \*\/\}.*?(?=\{\/\* Dynamic Focus \*\/\})/s;
const strategicMilestoneReplacement = `<StrategicMilestones strategicMoves={strategicMoves} />\n\n        </div>\n\n        `;
code = code.replace(strategicMilestoneRegex, strategicMilestoneReplacement);

// Replace Dynamic Focus block
const dynamicFocusRegex = /\{\/\* Dynamic Focus \*\/\}.*?(?=<\/div>\n    <\/motion\.div>)/s;
const dynamicFocusReplacement = `<ActiveJournal activeFocus={activeFocus} />\n      `;
code = code.replace(dynamicFocusRegex, dynamicFocusReplacement);

fs.writeFileSync('src/components/GrowthTab.tsx', code);
