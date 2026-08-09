# Pathfinder Mentor Engine Specification & Architecture Guide

> **Comprehensive Technical & Cognitive Reference for Pathfinder's AI Core**  
> *Version 2.0 — Updated August 2026 (Phase 23 Modularization)*

---

## 1. Engine Overview

The **Mentor Engine** is the conversational intelligence and cognitive reasoning framework powering Pathfinder. It transforms raw LLM capabilities into a personal, context-aware life coach capable of remembering past conversations, understanding personal history, recognizing social relationships, and applying grounded psychological principles.

### Key Architectural Principles
- **Decoupled & Modular Design**: Logic is divided into single-responsibility sub-modules under `src/services/mentor/`.
- **Memory-Grounded Reasoning**: Every prompt is dynamically enriched with relevant entries from the local Memory Vault.
- **Resilient Multi-Model Failover**: Server-side model rotation across `gemini-3.6-flash`, `gemini-3.1-flash-lite`, and `gemini-flash-latest` guarantees continuous service during API traffic spikes.
- **6 Psychological Pillars**: Dynamic prompt style adaptation based on user state (Drained, Focused, Inspired, Anxious, Bored, Pensive, Serene).

---

## 2. Modular Architecture (`src/services/mentor/`)

```
src/services/
├── mentorService.ts              # Primary Facade & Backward-Compatible Export
└── mentor/
    ├── types.ts                  # Interfaces (Attachment, MentorResponse, ParsedMemories)
    ├── contextBuilder.ts         # RAG, Persona, Mood Pillars & Intent Detection
    ├── sessionManager.ts         # Active Session & Session History Persistence
    ├── entityExtractor.ts        # Memory Vault Entity Parsing, Deduplication & Commit
    ├── cognitiveModules.ts       # Socratic Greetings, Decision Lab & Foundation Gap Analysis
    └── adviceApi.ts              # Express API Client Gateway
```

---

## 3. Sub-Module Deep Dive

### 3.1 `contextBuilder.ts` (Context Assembly & RAG)
Responsible for synthesizing the prompt context before forwarding requests to Gemini:
1. **Relevant Context Retrieval**: Queries `memoryService.getRelevantContext(prompt)` to pull matching personal values, goals, and history.
2. **Social Landscape Matching**: Scans `socialService.getPeople()` for referenced names or contacts with an importance rating > 8.5/10.
3. **Mood & Style Adaptation**: Modifies tone according to Pathfinder's 6 Psychological Pillars:
   - **Drained**: Applies Pillar 6 (Somatic Regulation) & Pillar 4 (Non-Attachment). Gentle, brief guidance.
   - **Focused**: Applies Pillar 5 (Systems & Flow) & Pillar 1 (CBT/ACT). Sharp strategic leverage points.
   - **Inspired**: Applies Pillar 3 (Agency) & Pillar 5 (Habit Architecture). Momentum amplification.
   - **Anxious**: Applies Pillar 6 (Polyvagal Grounding) & Pillar 4 (Stoicism). Micro-action breakdown.
   - **Bored**: Applies Pillar 2 (Depth & Shadow) & Pillar 5 (Flow). Creative intellectual inquiry.
   - **Pensive**: Applies Pillar 2 (Jungian Integration). Deep, unhurried reflective insights.
   - **Serene**: Applies Pillar 4 (Mindful Presence). Quiet, appreciative presence.
4. **Intent Classification**: Injects `[INTENT: ...]` hints (`Strategic Decision Making`, `Emotional Processing`, `Vision Casting`, or `General Growth Dialogue`).

---

### 3.2 `sessionManager.ts` (State Persistence)
Manages local-first session storage in `localStorage`:
- **`saveActiveSession(messages)` / `getActiveSession()` / `clearActiveSession()`**: Persists current active chat buffer so context is preserved across tab reloads.
- **`saveSessionToHistory(messages)` / `getSessionHistory()` / `setSessionHistory(history)`**: Archives completed sessions for history browsing and background insight extraction.

---

### 3.3 `entityExtractor.ts` (Structured Memory Commit)
Extracts high-signal information from conversations or journal entries and commits them to the Memory Vault:
- **`parseJournalEntry(content)`**: Analyzes journal text for goals, people, events, habits, media, and backstory using `/api/parse-memories`.
- **`commitExtractedMemories(parsed)`**: De-duplicates parsed items against existing memories, builds relational connections (`extractRelatedPersonIds`), and saves them to `memoryService`.
- **`summarizeAndStoreSession(history, onProgress)`**: Summarizes an entire conversation into a concise essence (max 150 words) and extracts structured milestones.

---

### 3.4 `cognitiveModules.ts` (Specialized Socratic Workflows)
- **`getOpeningMessage()`**: Generates a warm, context-aware greeting on app start via `/api/opening`.
- **`identifyMissingContext(history)`**: Analyzes conversation history to find missing foundation elements (e.g., unrecorded family members, habits, or backstory) and generates a gentle question.
- **`resolveFoundationGap(question, userAnswer)`**: Classifies user answers to store missing foundation data into correct profile categories.
- **`startDecisionAnalysis(decision, options)`**: Conducts a 5-part decision analysis (10/10/10 Rule, Cognitive Bias Detection, Pre-Mortem Inversion, Regret Minimization, and Socratic Reflection).
- **`getDailyReflection()`**: Generates and caches a daily reflective prompt (`localStorage` key `pathfinder_daily_insights`).
- **`detectSocialMentions(prompt)`**: Increments mention counters in `socialService` for contacts named in chat.

---

## 4. Backend Express API Integration (`server.ts`)

The frontend Mentor Engine communicates with backend routes protected by server-side `GEMINI_API_KEY`:

| Endpoint | Method | Function |
|---|---|---|
| `/api/mentor` | `POST` | Core chat endpoint. Handles prompt, attachments, RAG context, web search grounding, and server-side model rotation. |
| `/api/opening` | `POST` | Generates personalized greeting on startup. |
| `/api/parse-memories` | `POST` | Uses JSON schema mode to extract structured entities (Goals, People, Events, Habits, Media, Backstory). |
| `/api/resolve-foundation-gap` | `POST` | Classifies foundation gap answers. |
| `/api/news` | `POST` | Generates personalized daily briefings based on user goals and memory context. |

### Model Failover Pipeline
When `/api/mentor` encounters status `503` or `429` on the primary model (`gemini-3.6-flash`), it automatically retries with secondary tiers (`gemini-3.1-flash-lite`, `gemini-flash-latest`), ensuring high availability.

---

## 5. React Hooks Layer (`src/hooks/`)

The React UI interfaces with the Mentor Engine through specialized custom hooks:
- **`useMentorEngine.ts`**: Core hook managing messaging, streaming states, resonance counters, active session sync, and error handling.
- **`useMentorArchive.ts`**: Controls session archiving, auto-extraction modals, and progress state callbacks.
- **`useMentorUrl.ts`**: Web URL fetching and content summarization.
- **`useMentorAttachments.ts`**: Document and image file payload processing.

---

## 6. The 6 Psychological Pillars Matrix

| Pillar # | Name | Theoretical Foundation | Core Focus |
|---|---|---|---|
| **Pillar 1** | CBT & ACT Values Alignment | Cognitive Behavioral Therapy, Acceptance & Commitment Therapy | Identifying cognitive distortions, aligning choices with intrinsic values |
| **Pillar 2** | Depth & Existential Integration | Jungian Psychology, Existentialism | Shadow integration, meaning-making, unhurried reflective inquiry |
| **Pillar 3** | Autonomy & Decision Science | Self-Determination Theory, Mental Models | 10/10/10 framework, pre-mortems, regret minimization, agency |
| **Pillar 4** | Mindful Presence & Non-Attachment | Mindfulness, Stoicism, Alan Watts | Choiceless awareness, de-escalating anxiety, present-moment grounding |
| **Pillar 5** | Systems & Flow Dynamics | Csikszentmihalyi Flow Theory, Habit Architecture | Micro-leverage points, streak momentum, frictionless habits |
| **Pillar 6** | Somatic & Polyvagal Regulation | Polyvagal Theory, Somatic Experiencing | Affective regulation, nervous system grounding, gentle pacing |

---

*Specification maintained by Pathfinder Development Team*
