# Pathfinder UI Architecture & Complete Screen/Function Catalog

> **Comprehensive Technical Reference for Developers, Product Managers, and AI Agents**  
> *Pathfinder MVP Architecture — Updated August 2026*

---

## 1. High-Level Architecture & Layout Structure

Pathfinder is built as a **modular, single-page application (SPA)** powered by **React 18**, **Vite**, **Tailwind CSS**, **Framer Motion**, and an **Express API backend**.

### Component Hierarchy Overview

```
src/
├── App.tsx                     # Top-Level Container, Bottom Nav, Omnibox, Global Ack State
├── components/
│   ├── HomeTab.tsx             # "Reflect" Dashboard
│   │   └── HomeWidgets/        # DailyBriefing, MoodTracker, FocusManager, MeditationFlow, DailyCheckInOverlay
│   ├── MentorChat.tsx          # "Mentor" AI Dialogue Hub
│   │   ├── MentorChatTabs/     # DialogueTab, WisdomTab, FoundationTab, HistoryTab
│   │   └── MentorChatModals/   # ConfirmationModal, AutoExtractModal
│   ├── MemoryVault.tsx         # "Vault" Memory & Wisdom Storage
│   │   └── MemoryVault/        # MemoryFilterBar, MemoryCard, MemoryEditorModal
│   ├── UserProfile.tsx         # "Foundation" Identity Vault
│   │   └── UserProfileTabs/    # CoreIdentityTab, RolesTab, SocialTab, ChronicleTab, MissionTab
│   ├── GrowthTab.tsx           # "Path" Growth & Life Journal
│   │   └── GrowthWidgets/      # StatsGrid, ActiveJournal, MoodChart, StrategicMilestones
│   ├── DecisionLab.tsx         # "Decision Lab" Dilemma Matrix
│   │   └── DecisionWidgets/    # DecisionOptionsList
│   ├── Onboarding.tsx          # 5-Step First-Time Setup
│   │   └── OnboardingSteps/    # IdentityStep, RhythmsStep, RelationshipsStep, VisionStep, WisdomStep
│   ├── GlobalOmnibox.tsx       # Cmd+K Global Search Modal
│   ├── UpdateNotifier.tsx      # Native Android Release Banner & Update Notification
│   └── Tooltip.tsx             # Reusable Tooltip Wrapper
├── hooks/                      # Decoupled React State & Side-Effect Controllers
├── services/                   # Mentor Engine, Memory Service, Social Matrix
└── utils/                      # Parsing, Formatting, Acknowledgements
```

---

## 2. Core Application Shell (`App.tsx`)

### State & Contexts
- **`activeTab`**: `"home" | "chat" | "growth" | "vault" | "profile"`
- **`messages`**: Global chat session array (`Message[]`) synced to `mentorService`.
- **`AckContext`**: Provides a global function `triggerAck(activity, tone)` to display floating acknowledgement banners app-wide.
- **`isOmniboxOpen`**: Toggled via `Cmd+K` or header search button.

### Functions
- **`handleSendMessage(input, attachments, overrideMessage, mood, webSearch)`**: Calls `mentorService.getAdvice()` with dynamic context injection, handling loading states, AbortControllers, timeout retries, and quota errors.
- **`handleCheckInComplete(skipped)`**: Handles daily focus check-in completion and tracks skip thresholds.

---

## 3. Screen Catalog & Function Specifications

### 3.1 Screen 1: Reflect / Home Tab (`HomeTab.tsx`)

Acts as the daily pulse and strategic briefing center for the user.

#### Sub-Widgets (`src/components/HomeWidgets/`):
1. **`DailyBriefing.tsx`**:
   - *Function:* Fetches personalized news and strategic signals based on user goals using `mentorService.getAlignedNews()`.
   - *Actions:* `onAnalyzeRelevance(item)` imports the news item into Mentor Chat for personalized commentary.
2. **`MoodTracker.tsx`**:
   - *Function:* Provides emotional state selectors (Calm, Focused, Seeking Clarity, Challenged).
   - *Actions:* Updates current mood and triggers dynamic acknowledgement text via `AckContext`.
3. **`FocusManager.tsx`**:
   - *Function:* Captures the user's primary focus for the day and increments focus streaks.
   - *Actions:* Saves focus statement into memory vault under `#focus` tag.
4. **`MeditationFlow.tsx`**:
   - *Function:* Displays an interactive breathing circle synchronized with diaphragmatic timing.
5. **`DailyCheckInOverlay.tsx`**:
   - *Function:* A modal overlay on app launch requesting focus logging, with a "Skip to Dashboard" control.

---

### 3.2 Screen 2: Mentor AI Chat (`MentorChat.tsx`)

The conversational intelligence core of Pathfinder.

#### Sub-Tabs (`src/components/MentorChatTabs/`):
1. **`DialogueTab.tsx`**:
   - *Function:* Main chat interface. Renders messages using `MessageBubble.tsx` with full Markdown rendering.
   - *Actions:* Text input, file attachment upload, web search toggle, "Request Deep Reflection" trigger, session clear/archive.
2. **`WisdomTab.tsx`**:
   - *Function:* Displays extracted core insights, wisdom paths, and allows generating a comprehensive "Strategic Life Report".
3. **`FoundationTab.tsx`**:
   - *Function:* Previews the exact identity context (Demographics, Goals, Social Circle) injected into AI prompts.
4. **`HistoryTab.tsx`**:
   - *Function:* Archive browser allowing users to inspect and reload previous chat sessions.

#### Modals (`src/components/MentorChatModals/`):
- **`ConfirmationModal.tsx`**: Modal for clearing or archiving chat history.
- **`AutoExtractModal.tsx`**: Modal for saving automatically extracted insights into the Memory Vault.

---

### 3.3 Screen 3: Memory Vault (`MemoryVault.tsx`)

The local-first storage repository for user memories, lessons, goals, values, and habits.

#### Sub-Components (`src/components/MemoryVault/`):
1. **`MemoryFilterBar.tsx`**:
   - *Function:* Filter controls for Memory categories (`All`, `Wisdom`, `Lessons`, `Goals`, `Anchors`, `Values`, `Habits`) and search text.
2. **`MemoryCard.tsx`**:
   - *Function:* Renders individual memory items with category badges, tag pills, creation timestamp, and edit/delete actions.
3. **`MemoryEditorModal.tsx`**:
   - *Function:* Modal form for creating a new memory or editing an existing one with tag support.

---

### 3.4 Screen 4: Foundation / Identity Vault (`UserProfile.tsx`)

The central profile and identity matrix.

#### Sub-Tabs (`src/components/UserProfileTabs/`):
1. **`CoreIdentityTab.tsx`**: Demographics, Origin Story, Biological Anchors (Sleep, Nutrition, Exercise), and Habits.
2. **`RolesTab.tsx`**: Life Roles array (e.g. Founder, Parent, Creator) with priorities and descriptions.
3. **`SocialTab.tsx`**: Family matrix and social connections CRUD with importance rankings.
4. **`ChronicleTab.tsx`**: Unified "Living Chronicle" combining life milestones with Memory Vault entries in a timeline view.
5. **`MissionTab.tsx`**: Core mission statement, short-term goals, long-term vision, and core values.

#### Release & Data Portability Panels:
- **Android App & Release System**: Check for update manifest (`/apk/manifest.json`) and 1-click download release package (`/download/apk`).
- **Data Portability**: Export backup (`.json`), restore backup, and factory reset.

---

### 3.5 Screen 5: Path / Growth Tab (`GrowthTab.tsx`)

Reflective growth dashboard translating data into narrative summaries.

#### Sub-Widgets (`src/components/GrowthWidgets/`):
1. **`StatsGrid.tsx`**: Generates dynamic typographic journal sentences summarizing total memories, active habits, and chat sessions.
2. **`ActiveJournal.tsx`**: Inline reflective entry logger.
3. **`MoodChart.tsx`**: Minimalist ink-wash line visualization of emotional logs over time.
4. **`StrategicMilestones.tsx`**: High-level goal progress and strategic milestone tracking.

---

### 3.6 Screen 6: Decision Lab (`DecisionLab.tsx`)

Structured matrix for evaluating complex life decisions and dilemmas.

#### Sub-Components (`src/components/DecisionWidgets/`):
1. **`DecisionOptionsList.tsx`**: Dynamic array of option inputs with add/remove controls.
2. **Analyzer Engine**: Calls `mentorService.startDecisionAnalysis(dilemma, options)` to identify cognitive biases and weigh risks.
3. **Vault Confirmation Modal**: Save analyzed dilemmas directly into the Memory Vault under `#decision-lab`.

---

### 3.7 Screen 7: Onboarding Flow (`Onboarding.tsx`)

Five-step initial setup sequence:
1. **`IdentityStep.tsx`**: Name and core background.
2. **`RhythmsStep.tsx`**: Daily habits and biological anchors.
3. **`RelationshipsStep.tsx`**: Key relationships and social matrix.
4. **`VisionStep.tsx`**: Primary goals and long-term trajectory.
5. **`WisdomStep.tsx`**: Core values and guiding principles.

---

## 4. Custom Hooks & State Controllers (`src/hooks/`)

- **`useProfileData.ts`**: Manages demographics, roles, social matrix, goals, and chronicle state with local storage synchronization.
- **`useMentorEngine.ts`**: Controls chat API message sending, resonance calculations, and streaming response handling.
- **`useMentorUrl.ts`**: Fetches web page content and generates summaries for chat context.
- **`useMentorAttachments.ts`**: Handles document (PDF, TXT, MD) and image file processing.
- **`useMentorArchive.ts`**: Manages session archiving and automatic insight extraction.
- **`useMemorySearch.ts`**: Book search side-effects for memory grounding.
- **`useMemoryImages.ts`**: Visual artifact image generation triggers.
- **`useUpdateChecker.ts`**: Polling and manifest validation for native release updates (`/apk/manifest.json`).

---

## 5. Services & Utilities Deep Dive

- **`src/services/mentorService.ts`**: Interfaces with Express `/api/chat` and `/api/news` endpoints. Synthesizes memory context dynamically.
- **`src/services/memoryService.ts`**: Manages `localStorage` key `pathfinder_memories`. Performs keyword matching and relevance ranking.
- **`src/services/socialService.ts`**: Manages `localStorage` key `pathfinder_social_circle`.
- **`src/utils/ackMessages.ts`**: Generates single-sentence, non-intrusive acknowledgement messages for user actions.
- **`src/utils/memoryParsing.ts`**: Utility functions for parsing memory categories and tags.
- **`src/utils/mentorParsing.ts`**: Parses structured mentor tags `[CORE_INSIGHT]`, `[GUIDANCE]`, `[STRATEGIC_ACTION]`.

---

*Catalog compiled for Pathfinder UI Architecture Sprint*
