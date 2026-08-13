# Foundation Sprint Roadmap

**Objective:** Restore functionality and polish to the Foundation "Identity Vault" UI.

## Phase 1: Infrastructure & Data Synchronization (✅ COMPLETE)
- [x] Re-implement data parsing logic in `useEffect`. (Implemented `parseProfileMemory` for robust, scalable parsing)
- [x] Ensure `handleSave` correctly syncs with `memoryService` and `socialService`.

## Phase 2: Tab-by-Tab UI Restoration (✅ COMPLETE)
- [x] **Individual:** Demographics, editing toggles, narrative components.
- [x] **Social:** Partner, Children, Social circle management (CRUD + Importance filtering).
- [x] **Vision:** Short-term and Long-term goal layout.

## Phase 3: Polish (✅ COMPLETE)
- [x] Refine typography (serifs for narrative, mono for metadata), spacing, and hover states.
- [x] Implement tab transitions and success feedback.

## Phase 4: Architecture & Refactoring (✅ COMPLETE)
**Objective:** De-clutter massive monolithic files to improve maintainability and strictly enforce Clean Code principles.

- [x] **UserProfile.tsx Restructuring**: Break down the ~2,000 line monolith into cohesive sub-components corresponding to the tab structures:
  - `CoreIdentityTab` (Demographics, Origin Story, Biological Anchors, Habits)
  - `RolesTab` (User Roles array management)
  - `SocialTab` (Family & Relationship Matrix, Connections CRUD)
  - `ChronicleTab` (Early Life, History and Milestones)
  - `MissionTab` (Mission Statement, Short/Long-term Vision, Core Values)
- [x] **MemoryVault.tsx Streamlining**: Extract memory filtering logic and individual memory card views into dedicated modular components (`MemoryFilterBar.tsx`, `MemoryCard.tsx`).
- [x] **Data Management**: Extract custom Hooks (e.g. `useProfileData.ts`) from UserProfile to untangle state management from UI rendering.

## Phase 5: MentorChat & Sub-Tab Refactoring (✅ COMPLETE)
**Objective:** Break down the complex `MentorChat.tsx` file into smaller, modular components corresponding to its sub-tabs.

- [x] **MentorChat.tsx Restructuring**: Create a `MentorChatTabs` directory and extract individual sub-tab components:
  - `DialogueTab` (Chat interface with messages and input)
  - `WisdomTab` (Wisdom Path view)
  - `FoundationTab` (Foundation Laboratory view)
  - `HistoryTab` (History view)

## Phase 6: MentorChat Modals & Logic Refactoring (✅ COMPLETE)
**Objective:** Extract remaining monolithic logic and inline modals from `MentorChat.tsx`.

- [x] Extract "Global Confirmation Modal" into `MentorChatModals/ConfirmationModal.tsx`
- [x] Extract "Wisdom Extracted from Dialogue Modal" into `MentorChatModals/AutoExtractModal.tsx`
- [x] Refactor `parseMentorResponse` into a shared utility file (e.g., `src/utils/mentorParsing.ts`) to avoid duplicate logic passing down through props.

## Phase 7: HomeTab Restructuring (✅ COMPLETE)
**Objective:** De-clutter `HomeTab.tsx` (~800 lines) by breaking it up into specialized functional widgets.

- [x] Extract News & Briefings into `HomeWidgets/DailyBriefing.tsx`
- [x] Extract Mood Tracking into `HomeWidgets/MoodTracker.tsx`
- [x] Extract Focus & Goal Management into `HomeWidgets/FocusManager.tsx`
- [x] Extract Meditation Flow UI into `HomeWidgets/MeditationFlow.tsx`

## Phase 8: MemoryVault Deep Streamlining (✅ COMPLETE)
**Objective:** Further streamline `MemoryVault.tsx` (~1,000 lines) by moving heavy state and side-effects out of the main view component.

- [x] Extract Add/Edit Memory form into `MemoryVault/MemoryEditorModal.tsx`
- [x] Extract Book Search side-effects into custom hooks (`useMemorySearch.ts`) and streamline category badges
- [x] Move `parseProfileMemory` and `parseHabitText` from `MemoryVault.tsx` into `src/utils/memoryParsing.ts`

## Phase 9: Onboarding Refactoring (✅ COMPLETE)
**Objective:** Simplify the `Onboarding.tsx` component (~670 lines) by extracting each onboarding step into sub-components.

- [x] Extract Identity Setup step into `OnboardingSteps/IdentityStep.tsx`
- [x] Extract Rhythms Setup step into `OnboardingSteps/RhythmsStep.tsx`
- [x] Extract Relationships Setup step into `OnboardingSteps/RelationshipsStep.tsx`
- [x] Extract Vision Setup step into `OnboardingSteps/VisionStep.tsx`
- [x] Extract Wisdom Setup step into `OnboardingSteps/WisdomStep.tsx`

## Phase 10: MentorChat Core Logic & State Extraction (✅ COMPLETE)
**Objective:** Simplify `MentorChat.tsx` (~700 lines) by decoupling the heavy state and side-effects from the main view component.

- [x] Extract URL Fetching & Summary logic into `src/hooks/useMentorUrl.ts`
- [x] Extract File Upload and Attachments processing into `src/hooks/useMentorAttachments.ts`
- [x] Extract Archive/Auto-extraction side-effects into `src/hooks/useMentorArchive.ts`
- [x] Extract Chat API messaging, Resonance, and Session Start logic into `src/hooks/useMentorEngine.ts`

## Phase 11: Route Component Stabilization (✅ COMPLETE)
**Objective:** Evaluate mid-sized top-level views (`GrowthTab.tsx`, `DecisionLab.tsx`) and extract out reusable chart rendering, milestone mapping, and option-generating logic.


## Phase 12: UX Overhaul Sprint Backlog (The Daily Check-in & Visual Refinement) (✅ COMPLETE)
**Objective:** Create a unique, immersive, elegant journal experience for the user on startup, leaning heavily into minimal, airy, borderless design.

- [x] **The Visual Tone (App-Wide Theme Refinement):**
  - Lean into minimalism: stripping away card borders, using more negative space.
  - Fade out metrics/data until hovered.
  - Overall aesthetic should feel like an elegant journal, not a standard software dashboard.
- [x] **The Daily Check-in (Day-Mapping Overlay):**
  - Create a lightweight journal/day-mapping overlay to seamlessly "intercept" the user when they first open the app.
  - Include a visually recessive "Skip to Dashboard" button.
  - **Skip Logic:** Track skips. If skipped > 3 times in a row, permanently skip (but check on startup and offer a tiny option to re-enable).
  - **Widget Fallback:** Alternatively, provide an option (or fallback) to display this as a permanent widget sitting on the Home screen.
- [x] **Silent vs. Acknowledged State:**
  - Upon logging focus/input, provide a single, elegant, dynamically changing sentence of acknowledgement matching the overarching aesthetic tone (e.g., *"Focus logged. I'm here if you hit any roadblocks today."*).

## Phase 13: Growth & Decision Lab Aesthetic Polish (UX Overhaul) (✅ COMPLETE)
**Objective:** Soften GrowthTab and DecisionLab interfaces to embrace borderless design and hover states instead of fixed borders.

- [x] Clean up `GrowthTab.tsx` and its widgets (`StatsGrid`, `ActiveJournal`, `MoodChart`, `StrategicMilestones`).
- [x] Remove card borders in `DecisionLab.tsx` and clean up `DecisionOptionsList` inputs to feel lighter and "floatier".

## Phase 14: Memory Vault & Dialogue Minimalist Conversion (UX Overhaul) (✅ COMPLETE)
**Objective:** Transition the Memory Vault to look more like scattered journal pages or a clean list without heavy cards, and soften the conversational AI tabs (`MentorChatTabs`).

- [x] Strip static borders off `<MemoryCard />`, relying primarily on whitespace, typography, and subtle box-shadows.
- [x] Soothe tab navigation aesthetics and input boxes within `MentorChat.tsx` and sub-tabs (`DialogueTab`, `WisdomTab`).

## Phase 15: Identity Vault Minimalist Conversion (UX Overhaul) (✅ COMPLETE)
**Objective:** Bring the Profile/Identity tab into alignment with the new minimalist, borderless aesthetic.

- [x] Strip heavy borders and cards from `UserProfileTabs` (`CoreIdentityTab`, `RolesTab`, `MissionTab`, `ChronicleTab`, `SocialTab`).
- [x] Use soft background opacities (`bg-white/40`, `bg-natural-sub/30`), elegant typography pairings, and hover states instead of static borders.

## Phase 16: The Global Omnibox & Data Portability (Search & Export) (✅ COMPLETE)
**Objective:** Empower the user with robust data management and global navigation.

- [x] Implement a `CMD+K` Global Omnibox to search memories, habits, and dialogue history.
- [x] Add a "Data Portability" panel in the Identity tab (Export to JSON, Import from JSON, Factory Reset) to secure local-first data ownership.

## Phase 17: Growth & Wisdom Interface Refinement (✅ COMPLETE)
**Objective:** Evolve the Growth Tab to reflect a minimalist journal aesthetic rather than a data dashboard.

- [x] **The "Narrative" Metrics Engine:** Replace StatsGrid with a dynamic, typographic sentence translating stats into a journal summary.
- [x] **Organic, Axis-less Charting:** Strip structural charting elements from MoodChart for an "ink wash" or pulse line look.
- [x] **The Emergent Wisdom "Focus Room":** Transition the masonry grid of insight cards into a centered "Daily Insight" view with subtle pagination.

## Phase 18: The "Living Chronicle" Redesign (✅ COMPLETE)
**Objective:** Evolve the static Chronicle history tab into a dynamic, "Living" timeline that interconnects structural milestones with actual Vault memories.

- [x] Fetch and interleave `MemoryVault` entries seamlessly into the Chronicle timeline.
- [x] Render a unified, aesthetic vertical timeline combining "Foundational Roots", "Epochs & Milestones", and "Memory Echoes".
- [x] Reconfigure the UI layout to feel like an endless scroll of life history rather than segmented input boxes.

## Phase 19: Cognitive Association Graph & Unified Semantic Memory (✅ COMPLETE)
**Objective:** Bridge local entity-extraction with enterprise-grade connection models, transitioning point-to-point entries into a multi-dimensional associative graph database.

- [x] **Dynamic Adjacency Map Structure:** Extended the core memory schema with `relatedEntityIds` connection map to model intertwined dependencies across social matrix members, memories, goals, and values.
- [x] **Cross-Functional Co-Occurrence Trigger:** Upgraded `entityExtractor.ts` and `memoryService.ts` to automatically discover and link social matrix members and related memory nodes upon memory extraction/creation.
- [x] **Associative Navigational Rails:** Integrated Connected Cognitive Links and an interactive "Radial Context Inspection" modal in `ChronicleTab.tsx` and `MemoryVault.tsx`, supporting click-through radial context traversal.

## Phase 20: Cross-Platform Native Mobile & Android APK Pipeline (✅ COMPLETE)
**Objective:** Deliver an installable Android APK build artifact stored in the `/apk` root directory, auto-updating on build.

- [x] **Automated Android APK Build Pipeline (`scripts/build-apk.mjs`):** Compile Vite web distribution and package an installable release artifact (`pathfinder-release.apk` & `app-release.apk`) directly inside the project root `/apk` directory.
- [x] **Express Artifact Distribution API (`/apk` & `/download/apk`):** Mount static APK hosting and download handlers in `server.ts` to allow direct mobile installation and release manifest inspection (`/apk/manifest.json`).
- [x] **Automated Build Lifecycle Integration:** Integrated `node scripts/build-apk.mjs` into `package.json` build scripts so every application update automatically refreshes the release APK.

## Phase 21: Continuous Update System & Client Delivery Engine (✅ COMPLETE)
**Objective:** Check for newer builds via `/apk/manifest.json` and empower users to download/install fresh Android release APK updates seamlessly.

- [x] **Update Checker Hook (`useUpdateChecker.ts`):** Fetches release manifest (`/apk/manifest.json`), compares server `buildTime` / `sha256` checksums against local installed versions, and manages update state & dismissal logic.
- [x] **Global Update Toast & Notification Banner (`UpdateNotifier.tsx`):** Displays a floating banner with new release features, version details, and a 1-click "Install Update (APK)" action.
- [x] **Foundation Identity Tab Integration:** Built an interactive "Android App & Continuous Release System" management panel in `UserProfile.tsx` for manual update checks and direct APK downloads.

## Phase 22: Wise Philosophical Mentor Voice & Persona Alignment (⬜ TABLED IN BACKLOG)
**Objective:** Fine-tune system prompts across `server.ts` and `cognitiveModules.ts` to embody a wise, authoritative yet warm and trusted partner persona drawing from classic psychologists and foundational philosophers.

- [ ] **Prompt Tuning & System Persona:** Align system prompt directives to strike the balance between deep psychological insight, philosophical weight, and approachable, friendly authority.
- [ ] **Tone Auditing:** Verify dialogue responses across Socratic, Direct Advice, and Socratic Reflection modes to ensure consistent, warm partner tone.

## Phase 23: Server & Mentor Engine Backend Modularization (✅ COMPLETE)
**Objective:** De-clutter monolithic `server.ts` into a dedicated `/server/` directory architecture to improve maintainability, separation of concerns, and clean backend code execution.

- [x] **Gemini Client Utilities (`/server/geminiClient.ts`):** Extracted Gemini API client initialization, error parsing, and multi-model fallback execution.
- [x] **Types & Models (`/server/mentor/types.ts`):** Consolidated all server-side interfaces for chat messages, profile context, attachments, and extraction requests.
- [x] **Prompt Composition Engine (`/server/mentor/promptBuilder.ts`):** Extracted the 6 Psychological Pillars, Grounding Rubrics, and persona prompt formulation.
- [x] **Knowledge Extraction Module (`/server/mentor/knowledgeExtractor.ts`):** Modularized dialogue memory parsing, foundation gap resolution, document/resume parsing, and strategic news scout APIs.
- [x] **Thought Reasoning Engine (`/server/mentor/thoughtEngine.ts`):** Modularized web search query refinement, Cheerio web scraping, AI generation calls, and image generation.
- [x] **Express Router Integration (`/server/mentor/routes.ts`):** Mounted all `/api/*` mentor endpoints inside an Express `Router()`, streamlining `server.ts` into a lightweight server entry point.

## Phase 26: Token Savings Sprint (Algorithmic & Zero-Token Replacements) (✅ COMPLETE)
**Objective:** Eliminate redundant API token consumption by replacing non-generative utility LLM calls with fast deterministic algorithms, date-seeded quote banks, and extractive summarizers.

- [x] **Daily Socratic Reflection (`src/services/mentor/cognitiveModules.ts`):** Replaced daily reflection prompt LLM generation with a date-seeded Stoic/Socratic quote bank.
- [x] **Search Query Refinement (`server/mentor/thoughtEngine.ts`):** Replaced LLM query generator with an algorithmic NLP keyword extraction pipeline.
- [x] **Extractive Text Summarization (`server/mentor/thoughtEngine.ts`):** Replaced intermediate LLM summarization with lead-paragraph and word frequency scoring algorithm.
- [x] **Opening Reflection Greeting (`server/mentor/thoughtEngine.ts`):** Replaced LLM greeting generation with a context-aware template engine.

## Phase 27: Precision Profile Engine (RAG Vector Search, Temporal Recency, & Socratic Verification) (✅ COMPLETE)
**Objective:** Elevate memory retrieval precision and profile responsiveness without adding new form fields, grounding the Mentor in semantically relevant, time-weighted context while maintaining total user control.

- [x] **Semantic Vector Search (RAG Engine)**: Implemented Cosine similarity TF-IDF vector retrieval with conceptual expansion maps so mentor prompts automatically surface semantically matching memories (e.g. matching "overwhelmed" with "burnout" or "career goals") without requiring exact word overlap.
- [x] **Temporal Recency & Anchor Weighting**: Implemented exponential time-decay scoring algorithm (`e^(-0.023 * ageDays)`) for transient daily thoughts while structurally protecting immutable foundational pillars (origin story, core values, family matrix) at 100% permanent relevance.
- [x] **Transparent Socratic Verification**: Integrated granular per-item 1-click review, edit, and deletion controls in the AutoExtract modal and Memory Vault cards so the user maintains absolute sovereignty over their profile data.

## Phase 28: Modular Brain Architecture (Compartmentalized Cognitive Lobes) (🚀 IN PROGRESS)
**Objective:** Modularize the cognitive brain and mentor intelligence engine into pluggable, decoupled cognitive lobes (`/src/brain/`) for enhanced clarity, intuitive reasoning, and extensible growth.

- [ ] **Unified Brain Directory & Facade (`/src/brain/index.ts`)**: Establish a clean central Brain Core orchestrator to coordinate all cognitive sub-systems.
- [ ] **Perception Lobe (`/src/brain/lobes/perception/`)**: Compartmentalize NLP entity extraction, social relationship parsing, and URL/document intake.
- [ ] **Memory & Retrieval Lobe (`/src/brain/lobes/memory/`)**: Compartmentalize RAG vector search, cognitive graph traversal, and temporal recency decay scoring.
- [ ] **Synthesis & Reasoning Lobe (`/src/brain/lobes/synthesis/`)**: Compartmentalize prompt assembly, daily reflection generation, and context formulation.
- [ ] **Metacognition & Verification Lobe (`/src/brain/lobes/metacognition/`)**: Compartmentalize knowledge extraction, profile gap detection, and Socratic verification audits.

## Phase 29: The Sovereign Mentor Core (Proactive Accountability, Socratic Pedagogy, & Persona Calibration) (✅ COMPLETE)
**Objective:** Sharpen the Pathfinder engine from a reactive companion into an active, authoritative, and profoundly wise life mentor that proactively tracks commitments, anchors hard choices in classic mental models, and Socraticly interrogates cognitive loops.

- [x] **Active Gap Analysis & Discrepancy Detection**:
  - Implemented a robust daily discrepancy detector evaluating active high-priority habits and core goals against recent memory logs.
  - Dynamically injected high-relevance "Discrepancy Alerts" directly into the home screen greeting and starting chat prompt.
- [x] **Pedagogical Anchoring (Socratic Decision Frameworks)**:
  - Embedded classic mental models (First Principles, Second-Order Effects, Inversion, Stoic Dichotomy) into the `DecisionLab` workflow.
  - Allowed users to select a specific cognitive lens for their active decision, triggering a guided Socratic analysis orchestrated by the Mentor.
- [x] **Deep Persona Tuning & Cognitive Loop Interrogation**:
  - Calibrated the system persona prompts to strike the optimal balance of a warm, trusted ally and an uncompromising Socratic examiner.
  - Upgraded promptBuilder.ts system prompts to spot cognitive biases, unhelpful mental loops, and rationalizations, Socraticly interrogating them.





