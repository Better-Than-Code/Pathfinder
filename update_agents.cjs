const fs = require('fs');
let code = fs.readFileSync('AGENTS.md', 'utf8');

code = code.replace("## Phase 7: HomeTab Restructuring (CURRENT)", "## Phase 7: HomeTab Restructuring (✅ COMPLETE)");
code = code.replace("- [ ] Extract News & Briefings into `HomeWidgets/DailyBriefing.tsx`", "- [x] Extract News & Briefings into `HomeWidgets/DailyBriefing.tsx`");
code = code.replace("- [ ] Extract Mood Tracking into `HomeWidgets/MoodTracker.tsx`", "- [x] Extract Mood Tracking into `HomeWidgets/MoodTracker.tsx`");
code = code.replace("- [ ] Extract Focus & Goal Management into `HomeWidgets/FocusManager.tsx`", "- [x] Extract Focus & Goal Management into `HomeWidgets/FocusManager.tsx`");
code = code.replace("- [ ] Extract Meditation Flow UI into `HomeWidgets/MeditationFlow.tsx`", "- [x] Extract Meditation Flow UI into `HomeWidgets/MeditationFlow.tsx`");
code = code.replace("## Phase 8: MemoryVault Deep Streamlining (PENDING)", "## Phase 8: MemoryVault Deep Streamlining (CURRENT)");

fs.writeFileSync('AGENTS.md', code);
console.log("Updated");
