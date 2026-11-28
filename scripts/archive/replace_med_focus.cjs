const fs = require('fs');
let code = fs.readFileSync('src/components/HomeTab.tsx', 'utf8');

// Replace Meditation Flow
const medMatch = code.match(/\{\/\* Daily Insight Section \*\/\}[\s\S]*?<\/section>/);
if (medMatch) {
  code = code.replace(medMatch[0], "{/* Daily Insight Section */}\n        <div className=\"lg:col-span-4 space-y-6\">\n          <MeditationFlow \n            reflection={reflection}\n            activeFocusId={activeFocusId}\n            onStartChat={onStartChat}\n            handleSetFocus={handleSetFocus}\n          />");
}

code = code.replace(/  const \[meditationInput, setMeditationInput\] = useState<string>\(\"\"\);\n/, "");
code = code.replace(/  const \[isMeditating, setIsMeditating\] = useState\(false\);\n/, "");
code = code.replace(/  const \[showFocusMenu, setShowFocusMenu\] = useState\(false\);\n/, "");

// Remove handleMeditationSend inside HomeTab
code = code.replace(/  const handleMeditationSend = \([\s\S]*?};\n/, "");

// For Focus Manager
const focusMatch = code.match(/\{\/\* Mood Logging & History \*\/\}[\s\S]*?<\/div>\n\n        \{\/\* Reflection Card \*\/\}/);

if (focusMatch) {
  code = code.replace(focusMatch[0], "{/* Mood Logging & History */}\n          <MoodTracker />\n\n          <FocusManager \n            focusItems={focusItems}\n            activeFocusId={activeFocusId}\n            toggleFocusStatus={toggleFocusStatus}\n            handleDeleteFocus={handleDeleteFocus}\n          />\n        </div>\n\n        {/* Reflection Card */}");
} else {
  console.error("Could not find Focus section");
}

code = "import MeditationFlow from './HomeWidgets/MeditationFlow';\nimport FocusManager from './HomeWidgets/FocusManager';\n" + code;

fs.writeFileSync('src/components/HomeTab.tsx', code);
console.log("Meditation and Focus replaced");
