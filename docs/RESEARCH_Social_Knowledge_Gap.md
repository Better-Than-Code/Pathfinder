# Research & Plan: Social Knowledge Gaps & AI Awareness

## Objective
Enable the AI mentor to acknowledge its knowledge gaps regarding people in the user's social circle, and proactively ask questions to build a deeper, more helpful understanding of these relationships.

## Current System Observations (Research)

1. **Context Stripping in Payload (`src/services/mentorService.ts`)**:
   Currently, when a user mentions someone from their social circle, `mentorService` detects it but only forwards the following string to the AI:
   \`\`\`typescript
   .map(p => \`\${p.name} (\${p.tag}, importance: \${p.importance})\`)
   \`\`\`
   The actual `Person` interface has far more depth: `context`, `roleInLife`, and `relationshipGoals`. Because these are not sent to the AI, the AI operates under the illusion that it understands the "importance", but lacks the actual nuance.

2. **System Prompt Limitations (`server.ts`)**:
   The current `systemInstruction` instructs the AI to use social relevance ("Only mention specific people from their social landscape when they are relevant..."), but it does not instruct the AI on what to do when asked about someone it doesn't have nuance for.

## Proposed Plan

### Step 1: Enhance the Social Context Injection
Modify `mentorService.ts` to transmit the full picture of what is (and isn't) known about a mentioned person:
\`\`\`typescript
const socialSummary = relevantPeople
  .sort((a, b) => b.importance - a.importance)
  .map(p => {
    const knownDetails = [];
    if (p.context) knownDetails.push(\`Context: \${p.context}\`);
    if (p.roleInLife) knownDetails.push(\`Role: \${p.roleInLife}\`);
    if (p.relationshipGoals) knownDetails.push(\`Goals: \${p.relationshipGoals}\`);
    
    const detailsStr = knownDetails.length > 0 ? knownDetails.join(', ') : 'No nuanced context/role information provided yet.';
    
    return \`Name: \${p.name} (Tag: \${p.tag}, Importance: \${p.importance}/10) - \${detailsStr}\`;
  })
  .join("\\n");
\`\`\`

### Step 2: Update System Instruction in `server.ts`
Inject a new principle into the `CORE PHILOSOPHY` or `INTEGRATING THE FOUNDATION` sections of the system prompt:
**KNOWLEDGE AWARENESS & CURIOSITY:**
- *When discussing people in the user's life, be acutely aware of what you know and what you don't.*
- *If asked for a summary, advice, or reflection involving someone, and the provided systemic context for them lacks nuance (e.g., missing relationship goals or deep context), provide the best insight you can, but explicitly acknowledge the gap.*
- *Gently suggest the user fill in this information (e.g. "To give you better advice on navigating this dynamic with [Name], tell me a bit more about the role they play in your life right now.")*

### Step 3: Implement & QA
- Apply the code changes.
- Ensure the AI naturally queries the user rather than interrogating them.

## Conclusion
This plan ensures the data flows correctly from the local store to the AI, and empowers the AI to recognize its own context window limitations, aligning perfectly with the user's intent.
