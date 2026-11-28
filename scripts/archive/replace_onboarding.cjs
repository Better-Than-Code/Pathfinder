const fs = require('fs');

let code = fs.readFileSync('src/components/Onboarding.tsx', 'utf8');

const imports = `import { IdentityStep } from "./OnboardingSteps/IdentityStep";
import { RhythmsStep } from "./OnboardingSteps/RhythmsStep";
import { RelationshipsStep } from "./OnboardingSteps/RelationshipsStep";
import { VisionStep } from "./OnboardingSteps/VisionStep";
import { WisdomStep } from "./OnboardingSteps/WisdomStep";`;

code = code.replace("import { Child, Role } from \"../types\";", "import { Child, Role } from \"../types\";\n" + imports);

// removing child functions
const addChildRowMatch = /const addChildRow = \(\) => \{[\s\S]*?\n  \};\n/;
const removeChildRowMatch = /const removeChildRow = \(index: number\) => \{[\s\S]*?\n  \};\n/;
const updateChildFieldMatch = /const updateChildField = \(index: number, field: "name" \| "age", value: string\) => \{[\s\S]*?\n  \};\n/;

code = code.replace(addChildRowMatch, "");
code = code.replace(removeChildRowMatch, "");
code = code.replace(updateChildFieldMatch, "");

// replacing phase 1
const phase1Match = /\{step.id === "identity" && \([\s\S]*?\}\)/;
code = code.replace(phase1Match, `{step.id === "identity" && (
                <IdentityStep 
                  age={age} setAge={setAge}
                  profession={profession} setProfession={setProfession}
                  location={location} setLocation={setLocation}
                  personalityType={personalityType} setPersonalityType={setPersonalityType}
                />
              )}`);

// replacing phase 2
const phase2Match = /\{step.id === "rhythms" && \([\s\S]*?\}\)/;
code = code.replace(phase2Match, `{step.id === "rhythms" && (
                <RhythmsStep 
                  coreValues={coreValues} setCoreValues={setCoreValues}
                  energyCycles={energyCycles} setEnergyCycles={setEnergyCycles}
                  sleepHabits={sleepHabits} setSleepHabits={setSleepHabits}
                  dietaryPreferences={dietaryPreferences} setDietaryPreferences={setDietaryPreferences}
                />
              )}`);

// replacing phase 3
const phase3Match = /\{step.id === "relationships" && \([\s\S]*?\}\)/;
code = code.replace(phase3Match, `{step.id === "relationships" && (
                <RelationshipsStep 
                  relationship={relationship} setRelationship={setRelationship}
                  spouseName={spouseName} setSpouseName={setSpouseName}
                  spouseRole={spouseRole} setSpouseRole={setSpouseRole}
                  hasChildren={hasChildren} setHasChildren={setHasChildren}
                  childrenList={childrenList} setChildrenList={setChildrenList}
                  childrenCount={childrenCount} setChildrenCount={setChildrenCount}
                />
              )}`);

// replacing phase 4
const phase4Match = /\{step.id === "vision" && \([\s\S]*?\}\)/;
code = code.replace(phase4Match, `{step.id === "vision" && (
                <VisionStep 
                  missionStatement={missionStatement} setMissionStatement={setMissionStatement}
                  visionShort={visionShort} setVisionShort={setVisionShort}
                  visionLong={visionLong} setVisionLong={setVisionLong}
                />
              )}`);

// replacing phase 5
const phase5Match = /\{step.id === "wisdom" && \([\s\S]*?\}\)/;
code = code.replace(phase5Match, `{step.id === "wisdom" && (
                <WisdomStep 
                  influences={influences} setInfluences={setInfluences}
                />
              )}`);

fs.writeFileSync('src/components/Onboarding.tsx', code);
