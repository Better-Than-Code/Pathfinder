# Pathfinder Native Android (Jetpack Compose & Kotlin) Migration Blueprint

> **Deep-Dive Technical Architecture, Room Database Schemas, ViewModel Mapping, & 1:1 Parity Blueprint**  
> *Target Stack: Kotlin 2.x • Jetpack Compose • Material 3 • Room DB • Coroutines/Flow • Retrofit • Gemini Kotlin SDK*

---

## 1. High-Level Architecture & Tech Stack Translation

This document provides a 1:1 technical blueprint to port the Pathfinder React/Vite/TypeScript web application into a native Android application built with Kotlin and Jetpack Compose. Every visual layout, data structure, business logic flow, and AI interaction has an exact Kotlin/Compose counterpart.

### 1.1 Technology Mapping Matrix

| Web Architecture (Current) | Native Android Target Stack | Purpose & Scope |
|---|---|---|
| **Language**: TypeScript 5.x | **Language**: Kotlin 2.x | Type safety, concurrency, null-safety |
| **UI Framework**: React 18 + Tailwind | **UI Framework**: Jetpack Compose + Material 3 | Declarative UI matching "Natural Modernism" theme |
| **State Management**: React Hooks (`useState`, `useEffect`) | **Architecture**: MVI / MVVM + `StateFlow` + `ViewModel` | Single source of truth, reactive UI updates |
| **Local Persistence**: `localStorage` | **Local Storage**: Room SQLite DB + DataStore | Local-first data ownership & multi-table querying |
| **Navigation**: Tab switching in `App.tsx` | **Navigation**: Jetpack Navigation Compose | Native transitions, deep-linking, backstack handling |
| **Animations**: Framer Motion (`motion/react`) | **Animations**: Compose Animation APIs (`AnimatedVisibility`) | Page transitions, breathing circle loops |
| **Network & AI**: Express API + Fetch | **Networking**: Retrofit 2 + OkHttp 3 + Gemini Kotlin SDK | AI Socratic dialogue & structured memory parsing |
| **Markdown**: `react-markdown` | **Markdown**: Compose Markdown (`richtext-compose` / `Markwon`) | Formatted AI responses, code blocks, lists |
| **Graphics**: HTML5 Canvas / Custom SVG | **Graphics**: Jetpack Compose `Canvas` API | Organic "Mood Ink Line" chart rendering |

---

## 2. 1:1 Room Database & DataStore Schemas

To ensure 100% data compatibility, all local state currently in `localStorage` translates directly into Room SQLite entities and Proto DataStore preferences.

### 2.1 `MemoryEntity` (Table: `memories`)
```kotlin
@Entity(tableName = "memories")
data class MemoryEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val content: String,
    val category: String, // "personal", "lesson", "goal", "anchor", "wisdom", "habit", "book", "session"
    val subCategory: String? = null,
    val imageUrl: String? = null,
    val isForgotten: Boolean = false,
    val timestamp: Long = System.currentTimeMillis(),
    val tags: List<String> = emptyList(), // TypeConverter (JSON string)
    val relatedEntityIds: List<String> = emptyList() // TypeConverter (JSON string)
)
```

### 2.2 `PersonEntity` (Table: `social_matrix`)
```kotlin
@Entity(tableName = "social_matrix")
data class PersonEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val name: String,
    val tag: String, // "family", "partner", "friend", "colleague", "mentor"
    val yearsKnown: Double = 0.0,
    val frequency: Double = 1.0,
    val importance: Double = 5.0,
    val context: String = "",
    val roleInLife: String = "",
    val relationshipGoals: String = "",
    val mentionCount: Int = 0,
    val lastMentionContext: String = ""
)
```

### 2.3 `FocusEntity` (Table: `focus_items`)
```kotlin
@Entity(tableName = "focus_items")
data class FocusEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val text: String,
    val completed: Boolean = false,
    val category: String = "daily",
    val streak: Int = 0
)
```

### 2.4 `ChatMessageEntity` (Table: `chat_messages`)
```kotlin
@Entity(tableName = "chat_messages")
data class ChatMessageEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val sessionId: String,
    val role: String, // "user" or "mentor"
    val content: String,
    val timestamp: Long = System.currentTimeMillis(),
    val isComplete: Boolean = true,
    val resonanceCount: Int = 0,
    val searchUsed: Boolean = false
)
```

### 2.5 `UserProfileDataStore` (Preferences DataStore)
Stores core identity fields:
- `name`, `title`, `bio`, `coreValues`, `originStory`
- `chronotype` ("Morning Lark", "Night Owl", "Balanced", "Fluctuating")
- `sleepGoal`, `exerciseGoal`, `coffeeLimit`, `screenTimeLimit`
- `partnerName`, `partnerContext`
- `childrenListJson` (JSON array of `{ id, name, age, context }`)
- `rolesJson` (JSON array of `{ id, title, priority, description, commitments }`)
- `shortTermVision`, `longTermVision`, `missionStatement`
- `dailyCheckinSkipCount`, `autoCheckinEnabled`

---

## 3. ViewModels & State Management Mapping

| Web Hook / Service | Native Android ViewModel | Responsible State & Logic |
|---|---|---|
| `useMentorEngine.ts` | `MentorChatViewModel` | Active chat messages, streaming response, resonance counter, mood pillar overrides, search grounding toggle. |
| `useMentorArchive.ts` | `SessionArchiveViewModel` | Session archiving, auto-extract modal processing, structured milestone parsing callbacks. |
| `useMentorAttachments.ts` | `AttachmentViewModel` | Document and image URI attachment processing, base64 encoding. |
| `useMentorUrl.ts` | `WebUrlSummaryViewModel` | URL content fetching and Socratic summarization. |
| `useProfileData.ts` | `FoundationProfileViewModel` | Demographics, Biological Anchors, Roles list CRUD, Social Circle management, Chronicle timeline, JSON Data Portability. |
| `useMemorySearch.ts` | `MemoryVaultViewModel` | Category filtering, tag search query, memory CRUD, AI book recommendations, image generation. |
| `focusService.ts` | `ReflectHomeViewModel` | Daily briefing fetching, mood tracker selection history, focus items & streak, meditation timer, daily check-in overlay logic. |
| `GlobalOmnibox.tsx` | `OmniboxViewModel` | Global `CMD+K` search across memories, contacts, habits, and chat sessions. |

---

## 4. Jetpack Compose UI System & Screen Catalog

### 4.1 "Natural Modernism" Theme System
The Android theme must replicate Pathfinder's exact visual palette:

```kotlin
val NaturalCanvas = Color(0xFFFDFBF7)    // Off-White Background Canvas
val NaturalPaper = Color(0xFFF7F4EE)     // Soft Card Fill
val NaturalHeading = Color(0xFF2C2A29)   // High-Contrast Primary Text
val NaturalText = Color(0xFF4A4744)      // Body Text
val NaturalMuted = Color(0xFF8C857B)     // Subtle Secondary Text
val NaturalClay = Color(0xFFC87A5B)      // Terracotta Accent
val NaturalSage = Color(0xFF6B8E7B)      // Muted Sage Accent
val NaturalSub = Color(0xFFEFECE6)       // Sub-Element Background
val NaturalBorder = Color(0xFFE2DDD5)    // Hairline Dividers
```

### 4.2 Complete Screen & Component Catalog

1. **`ReflectScreen` (`home`)**:
   - **`DailyBriefingCard`**: Renders personalized AI news/briefings.
   - **`MoodTrackerRow`**: Horizontal scroll selector for 7 emotional states (`Drained`, `Focused`, `Inspired`, `Anxious`, `Bored`, `Pensive`, `Serene`).
   - **`FocusManagerCard`**: Focus statement input + task checklist + streak counter.
   - **`MeditationCircle`**: Animated breathing guide with expanding/contracting rings using `rememberInfiniteTransition`.
   - **`DailyCheckInBottomSheet`**: Modal bottom sheet for morning day-mapping.

2. **`MentorChatScreen` (`chat`)**:
   - **`DialogueTab`**: `LazyColumn` for message bubbles, Markdown renderer, attachment picker, web search toggle, mood selector.
   - **`WisdomTab`**: Socratic insights cards and Strategic Life Report generator.
   - **`FoundationTab`**: Live inspector showing Memory Vault context injected into current prompt.
   - **`HistoryTab`**: List of archived sessions with preview cards and search.
   - **`AutoExtractModal`**: Dialog showing extracted goals, people, events, habits, media, and backstory for 1-click confirmation.

3. **`MemoryVaultScreen` (`vault`)**:
   - **`MemoryFilterBar`**: Category filter chips and search field.
   - **`MemoryGrid`**: `LazyVerticalStaggeredGrid` showing memory cards with tags, AI generated images, and connected cognitive links.
   - **`MemoryEditorDialog`**: Dialog for creating/editing memories, adding tags, searching books, or generating AI images.

4. **`FoundationScreen` (`profile`)**:
   - **`CoreIdentitySection`**: Profile fields, Origin Story, Biological Anchors (chronotype, sleep, exercise, coffee, screen time).
   - **`RolesSection`**: Prioritized list of life roles with commitments.
   - **`SocialMatrixSection`**: Social contacts list with importance sliders and mention counters.
   - **`LivingChronicleTimeline`**: Vertical timeline interleaving milestones, origin story, and memory entries by date.
   - **`MissionSection`**: Mission statement, short-term vision, long-term vision, core values.
   - **`DataPortabilityCard`**: Export to JSON, Import from JSON, Factory Reset.

5. **`GrowthScreen` (`growth`)**:
   - **`NarrativeJournalSummary`**: Dynamic typographic journal overview.
   - **`ActiveJournalInput`**: Text logger for quick reflections.
   - **`MoodInkChart`**: Custom `Canvas` rendering organic mood pulse line.
   - **`StrategicMilestonesList`**: Strategic moves list with progress indicators.

6. **`DecisionLabScreen`**:
   - Options input list and 5-part Socratic decision analyzer (10/10/10 Rule, Cognitive Biases, Pre-Mortem, Regret Minimization, Reflection).

7. **`OnboardingWizard`**:
   - 5-step `HorizontalPager` collecting identity, rhythms, relationships, vision, and wisdom.

---

## 5. Master Prompt for GitHub Import to Android Migration

When you import your GitHub repository into your new Android workspace, copy and paste the prompt below to initiate the complete native Android Jetpack Compose build.

***

### 📋 COPY & PASTE THIS PROMPT INTO YOUR NEW AI AGENT / WORKSPACE:

```text
You are an expert Android Lead Engineer and UI Architect specializing in Kotlin, Jetpack Compose, Material 3, Room DB, and Coroutines/Flow.

I have imported the Pathfinder web repository into this workspace. Pathfinder is a local-first emotional intelligence and strategic coaching application.

TASK OBJECTIVE:
Re-architect and port the Pathfinder Web application into a production-ready, native Android application using Kotlin and Jetpack Compose, adhering strictly to Clean Architecture (MVI/MVVM) and achieving 100% feature and visual parity with the web codebase.

KEY SPECIFICATIONS TO FOLLOW:
1. Refer to `/docs/ANDROID_PORTING_SPECIFICATION.md` and `/docs/PATHFINDER_UI_ARCHITECTURE.md` in the repository for complete functional details, Room DB schemas, ViewModel specs, and component mappings.
2. Refer to `/docs/MENTOR_ENGINE_SPECIFICATION.md` for the exact AI reasoning core, 6 Psychological Pillars, RAG context synthesis rules, and Socratic modules.

ARCHITECTURE & TECH STACK:
- UI Layer: Jetpack Compose with Material 3 design system, matching the "Natural Modernism" aesthetic (Canvas #FDFBF7, Paper #F7F4EE, Clay #C87A5B, Sage #6B8E7B, Hairline borders, rounded corners 16dp-24dp).
- Architecture Pattern: MVI/MVVM with ViewModels, StateFlow, and Jetpack Navigation Compose.
- Database: Room DB for local-first storage (`MemoryEntity`, `PersonEntity`, `FocusEntity`, `ChatMessageEntity`) + DataStore for UserProfile.
- Asynchronous Engine: Kotlin Coroutines & Flow.
- Networking & AI: Retrofit 2 / OkHttp 3 for API endpoints and Gemini Kotlin SDK (`com.google.ai.client.generativeai`) for Socratic mentor dialogue.
- Markdown: Render chat responses with Compose Markdown support.

PRIMARY DESTINATIONS TO BUILD:
1. Reflect Screen (Home Dashboard with Daily Briefing, Mood Tracker, Focus Manager, Breathing Meditation, Daily Check-in Overlay).
2. Mentor Chat Screen (Dialogue with Markdown & attachments, Wisdom Tab, Foundation Context Inspector, History Archive, AutoExtract Modal).
3. Memory Vault Screen (Filter bar, Staggered Grid of memory cards, Memory Editor Dialog, Entity links).
4. Foundation Screen (Profile Demographics, Biological Anchors, Roles, Social Matrix CRUD, Living Chronicle Timeline, Mission & Vision, Data Portability JSON Export/Import).
5. Path / Growth Screen (Narrative Journal Summary, Active Journal Input, Mood Ink Chart via Canvas, Strategic Milestones).
6. Decision Lab Screen (Option list, 5-part Socratic decision analysis).
7. Onboarding Flow (5-step HorizontalPager for initial setup).
8. Global Omnibox (CMD+K search modal searching memories, social contacts, and chat history).

Begin by reviewing the repository documentation, then initialize the Android project structure and Room database schemas. Let's build the native Android version step-by-step!
```

***

*Blueprint maintained for Pathfinder Android Porting Sprint*
