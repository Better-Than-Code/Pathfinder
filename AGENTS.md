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
- [x] Extract Book Search and Image Generation side-effects into custom hooks (e.g., `useMemorySearch.ts`, `useMemoryImages.ts`)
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
