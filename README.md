# Pathfinder: Local-First Emotional Intelligence & Strategic Life Vault

> **A privacy-focused, local-first AI mentor and personal knowledge graph built on Natural Modernism design principles.**

---

## 🎨 Visual UI Walkthrough & Screen Gallery

Pathfinder features a unified **Natural Modernism** interface built with soft organic canvas tones (`#FDFBF7`), serene typography, and high-contrast serif headings. Below is the visual layout map for each core screen in the application:

### 1. Reflect Screen (`home`) — Daily Dashboard & Check-in
```
+-------------------------------------------------------------------------------+
|  PATHFINDER                                    [CMD+K Search] (A) Profile  |
+-------------------------------------------------------------------------------+
|  DAILY BRIEFING                                                               |
|  "Good morning. Based on your recent focus, here is your strategic signal..." |
|  [Daily News Briefing & AI Synthesis]                                         |
+-------------------------------------------------------------------------------+
|  MOOD TRACKER                                                                 |
|  ( Drained )  ( Focused )  ( Inspired )  ( Anxious )  ( Pensive )  ( Serene )   |
+-------------------------------------------------------------------------------+
|  FOCUS MANAGER                                  BREATHING MEDITATION GUIDANCE |
|  [✓] Complete strategic reflection          +-----------------------------+   |
|  [ ] Draft weekly priorities                |      ( Breathe In )         |   |
|  Streak: 🔥 5 Days                          |     Animated Canvas Loop    |   |
|                                             +-----------------------------+   |
+-------------------------------------------------------------------------------+
```

---

### 2. Mentor Chat Screen (`chat`) — Socratic AI Coaching Engine
```
+-------------------------------------------------------------------------------+
|  NAV: [ Dialogue ]  [ Wisdom Path ]  [ Foundation Context ]  [ Session History] |
+-------------------------------------------------------------------------------+
|  AI MENTOR DIALOGUE                                | INJECTED CONTEXT         |
|  User: "How do I balance immediate output with     | • Primary Role: Parent   |
|  long-term strategic vision?"                     | • Core Value: Clarity    |
|                                                    | • Recent Memory:         |
|  Mentor (Gemini 2.5 Flash):                        |   "Launched Q3 roadmap"  |
|  "To harmonize output with vision, let's examine   | • Related Person: Partner|
|  your Core Anchor: 'Deep Work Before Noon'..."    +--------------------------+
|  [Tag: Wisdom] [Grounding Web Search: OFF]         | ATTACHMENTS & MEDIA      |
|  [Input: Ask Mentor...] [📎 Attach File/URL] [Send]| [📄 Doc.pdf] [🌐 Link]   |
+-------------------------------------------------------------------------------+
```

---

### 3. Memory Vault Screen (`vault`) — Local Knowledge Graph & Memory Cards
```
+-------------------------------------------------------------------------------+
|  SEARCH: [ Search memories...        ]  FILTERS: [All] [Wisdom] [Goals] [Habits] |
+-------------------------------------------------------------------------------+
|  STAGGERED MASONRY MEMORY GRID                                                |
|  +---------------------------+  +---------------------------+                 |
|  | 💡 WISDOM                 |  | 🎯 LONG-TERM GOAL         |                 |
|  | "Clarity comes from       |  | "Publish complete         |                 |
|  | action, not thought."     |  | architectural spec."      |                 |
|  | Tags: #clarity #strategy  |  | Tags: #growth #android    |                 |
|  | Connected: 👤 Alex        |  | Image: [AI Generated]     |                 |
|  +---------------------------+  +---------------------------+                 |
+-------------------------------------------------------------------------------+
```

---

### 4. Foundation Screen (`profile`) — Identity Vault & Living Chronicle
```
+-------------------------------------------------------------------------------+
|  TABS: [ Core Identity ]  [ Life Roles ]  [ Social Matrix ]  [ Living Chronicle ]|
+-------------------------------------------------------------------------------+
|  LIVING CHRONICLE TIMELINE                                                    |
|  2026 ----------------------------------------------------------------------- |
|    ● [FOUNDATION] "Established Pathfinder Architecture"                        |
|    |                                                                          |
|    ● [MEMORY ECHO] "Completed 1:1 Android Porting Specification"              |
|    |                                                                          |
|  2025 ----------------------------------------------------------------------- |
|    ● [MILESTONE] "Pivoted focus toward local-first privacy tools"             |
+-------------------------------------------------------------------------------+
|  DATA PORTABILITY:  [ 📤 Export JSON ]  [ 📥 Import JSON ]  [ ⚠️ Reset ]     |
+-------------------------------------------------------------------------------+
```

---

### 5. Growth & Decision Lab Screen (`growth` / `decision`) — Socratic Decision Engine
```
+-------------------------------------------------------------------------------+
|  NARRATIVE JOURNAL SUMMARY                                                    |
|  "Over the past 14 days, your emotional trajectory has leaned 68% towards     |
|  Focused & Serene states, with heightened clarity during morning sessions."    |
+-------------------------------------------------------------------------------+
|  MOOD INK CHART                                 STRATEGIC MILESTONES          |
|  ~~~ Organic Canvas Pulse Line ~~~              [✓] Modularize Mentor Engine  |
|  [Mon]   [Wed]   [Fri]   [Sun]                  [✓] Android Porting Spec      |
+-------------------------------------------------------------------------------+
|  DECISION LAB (5-PART SOCRATIC ANALYSIS)                                      |
|  Dilemma: "Shall we port Pathfinder natively to Android Jetpack Compose?"     |
|  1. 10/10/10 Rule: Short-term effort vs Long-term mobile reach.              |
|  2. Pre-Mortem Analysis: Surface hidden technical roadblocks early.           |
|  [ ⚡ Run AI Decision Analysis ]                                               |
+-------------------------------------------------------------------------------+
```

---

## 📚 Repository Documentation Catalog

- **[User Manual](./USER_MANUAL.md)**: Comprehensive end-user guide.
- **[Project Almanac](./PROJECT_ALMANAC.md)**: Agile charter, Architecture Decision Records (ADRs), and sprint history.
- **[UI Architecture Catalog](./docs/PATHFINDER_UI_ARCHITECTURE.md)**: Complete catalog of screens, sub-tabs, widgets, services, and custom hooks.
- **[Mentor Engine Specification](./docs/MENTOR_ENGINE_SPECIFICATION.md)**: AI reasoning core, RAG synthesis rules, 6 Psychological Pillars, and cognitive modules.
- **[Android Porting Specification](./docs/ANDROID_PORTING_SPECIFICATION.md)**: Kotlin/Jetpack Compose architecture translation, Room DB schemas, ViewModel specs, and master prompt for GitHub import.

---

## 🚀 Architecture Overview

Pathfinder is a local-first emotional intelligence and strategic coaching application. It utilizes a **Reflective-Responsive** architecture where user data is stored locally in the "Memory Vault" and used to enrich real-time AI interactions.

### Core Systems

#### 1. Mentor Engine (`/src/services/mentorService.ts`)
The intelligence layer. Uses **Dynamic Context Injection** to pull relevant memories before sending prompts to the Gemini API.
- **Intent Detection:** Analyzes user input to route across Socratic modules.
- **Context Synthesis:** Merges Social Matrix and Memory Vault data into prompts.
- **6 Psychological Pillars:** Contextually tags responses with Pillar badges (Wisdom, Purpose, Alignment, Resilience, Rest, Connection).

#### 2. Memory Vault (`/src/services/memoryService.ts`)
The local persistence layer using LocalStorage and relational entity indexing.
- **Categorization:** (Wisdom, Lessons, Goals, Anchors, Values, Habits).
- **Intelligent Retrieval:** Ranks memories by keyword relevance, recency, and cosine term overlap.

#### 3. Decision Lab (`/src/components/DecisionLab.tsx`)
A specialized UI component for weighing complex dilemmas.
- **Tooling:** Uses Gemini AI as a logic-checker to surface cognitive biases.
- **Integration:** Results can be "Archived" directly into the Memory Vault.

---

## 🛠️ Environment Configuration

Requires `GEMINI_API_KEY` in the server environment. The key remains 100% server-side and is never exposed to the browser.

