const fs = require('fs');
let code = fs.readFileSync('src/components/HomeTab.tsx', 'utf8');

// remove MOODS states
code = code.replace(/  const \[currentMood, setCurrentMood] = useState[\s\S]*?const \[moodHistory, setMoodHistory\] = useState<Memory\[\]>\(\[\]\);\n/, "");

// remove mood functions and hook logic
code = code.replace(/    setMoodHistory.*?;\n/g, "");
code = code.replace(/  const handleMoodSelect = \([\s\S]*?};\n/, "");
code = code.replace(/  const toggleMoodShare = \([\s\S]*?};\n/, "");
code = code.replace(/  const deleteMood = \([\s\S]*?};\n/, "");

// replace section with MoodTracker
const sectionMatch = code.match(/\{\/\* Mood Logging & History \*\/\}[\s\S]*?<\/section>/);
if (sectionMatch) {
  code = code.replace(sectionMatch[0], "{/* Mood Logging & History */}\n          <MoodTracker />");
} else {
  console.error("Could not find mood section");
}

code = "import MoodTracker from './HomeWidgets/MoodTracker';\n" + code;

fs.writeFileSync('src/components/HomeTab.tsx', code);
console.log("Replaced");
