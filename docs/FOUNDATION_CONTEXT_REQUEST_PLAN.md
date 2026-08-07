# Grounding Plan: Foundation Gap Detection & Proactive Self-Grounding

## Objective
Implement an advanced "proactive self-grounding" feature in the Pathfinder lifecycle. When a user is in dialogue with their AI mentor and mentions something/someone related to their fundamental self (demographics, habits, goals, backstory, or social landscape) but the corresponding data is missing or incomplete in their local database, the system will gracefully detect this gap. If the user then provides the info, the app will dynamically parse, self-ground, and auto-provision the entries into the client-side services, notifying the user.

## Virtual Team Consensus (The Three Lenses)
- **The PM (Agile/PMI):** This must be implemented reliably with zero disruption to the steady, poetic quality of mentor sessions. It needs clear feedback boundaries, visual grace, and self-evident status mappings so users don't feel "tracked" but rather supported.
- **The Lead Developer:** We will maintain strict ES module boundaries. The server handles intensive LLM parsing via a robust end-to-end `/api/resolve-foundation-gap` endpoint, returning clean structured objects that the client-side services (which operate via simple localStorage caches) can consume instantly.
- **The QA/Focus Group Lead:** Usability is paramount. We should not show heavy forms. A single, borderless, airy input box in the Dialogue tab is perfect, leading to high-contrast but silent-recessive visual feedback notifications.

---

## Technical Architecture

### 1. Identify Context Gaps with Structure (`src/services/mentorService.ts` & `server.ts`)
- Enhance `/api/mentor` and `/api/identify-gaps` (or the `identifyMissingContext` helper) to parse missing foundation elements.
- The prompt for context gap identification is upgraded to explicitly look for:
  1. **Unregistered Social Members** (Mentions of Mom, Father, Siblings, Boss, Partner, Friends, etc. compared against `allPeople`).
  2. **Unregistered Habits** (Practices/Routines mentioned but missing from existing lists with tag `habit`).
  3. **Unregistered Goals/Vision** (Ambitions or milestones without equivalent in `goal` category).
  4. **Missing Profile/Backstory Elements** (Hometown, childhood background, former careers, significant hardships).
- Upgrade `identifyMissingContext` to output a JSON-wrapped string structure when a discrete action is needed, which the client can parse. It defaults to a raw text string if it's general.

### 2. Client-Side Parsing & Custom Trigger (`src/components/MentorChatTabs/DialogueTab.tsx`)
- Detect when a `contextGapQuestion` is active.
- Create an intelligent parser in `DialogueTab.tsx` that determines if the context question contains a special actionable gap signature (such as a tag `[GAP_TYPE: ...]`).
- Customize the input UI placeholder accordingly (e.g. *"Provide her details (Susan, 65, she is my support system)..."*).
- When the user types the response and submits:
  1. If it's a context answer, we send it to the main dialogue stream so the Mentor can respond.
  2. In parallel (or sequentially), we trigger an API call to `/api/resolve-foundation-gap` with the original question, context type, and user's answer.
  3. The API uses `gemini-3.5-flash` to extract structured parameters (e.g. name, age, tags, category) in JSON.
  4. The client consumes the JSON and registers the entity automatically in `socialService` or `memoryService`.
  5. Renders a beautiful visual floaty notification indicating the new entity has been saved and grounded in their permanent Foundation Vault.

### 3. Server Endpoints to Support Resolution (`server.ts`)
Add a new CJS/ESM compliant route:
- `POST /api/resolve-foundation-gap`
- Prompt is designed to receive:
  - `question`: "Who is your mom? I don't see her in the social circle..."
  - `userAnswer`: "Her name is Susan, she's 65, and she is my principal resource/friend."
- Schema output format:
  ```json
  {
    "type": "social" | "habit" | "goal" | "backstory",
    "socialEntity": {
      "name": "Susan",
      "tag": "family",
      "yearsKnown": 65,
      "frequency": 8,
      "familyRole": "Mother",
      "roleInLife": "principal resource/friend",
      "context": "Supportive parent"
    },
    "habitEntity": {
      "habitName": "...",
      "status": "practicing" | "trying to build" | "trying to break",
      "frequency": "..."
    },
    "goalEntity": {
      "goalText": "...",
      "timeframe": "shortTerm" | "longTerm"
    },
    "backstoryEntity": {
      "detail": "...",
      "categoryType": "personal" | "constraint" | "value"
    }
  }
  ```

---

## Deliverables
1. `/docs/FOUNDATION_CONTEXT_REQUEST_PLAN.md` (Grounding Plan - THIS file)
2. `server.ts` updates to include `/api/resolve-foundation-gap` and improve the context gap identifier.
3. `src/services/mentorService.ts` additions to call the resolver and manage the gap response format.
4. `src/components/MentorChatTabs/DialogueTab.tsx` visual and state enhancements to support seamless context capturing, automatic entity provisioning, and elegant typographic acknowledgment.
