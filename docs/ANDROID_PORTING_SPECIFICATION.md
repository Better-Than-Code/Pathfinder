# Pathfinder Native Android (Jetpack Compose & Kotlin) Migration Blueprint

> **Complete Android Porting Specification, Database Schema Mapping, & Master Prompt**  
> *Target Stack: Kotlin 2.x • Jetpack Compose • Material 3 • Room DB • Coroutines/Flow • Retrofit • Gemini SDK*

---

## 1. High-Level Architecture & Tech Stack Translation

This specification defines the complete mapping from Pathfinder's React/Vite/TypeScript web application to a native Android application built with Kotlin and Jetpack Compose.

### Technology Mapping Matrix

| Layer / Feature | Web Implementation (Current) | Native Android Target Architecture |
|---|---|---|
| **Language** | TypeScript 5.x | Kotlin 2.x |
| **UI Framework** | React 18 + Tailwind CSS | Jetpack Compose + Material 3 (Custom Theme) |
| **State Management** | React Hooks (`useState`, custom hooks) | MVI / MVVM + `StateFlow` + `ViewModel` |
| **Local Persistence** | `localStorage` (`memoryService`, `socialService`) | Room Database + DataStore Preferences |
| **Navigation** | App State Tab Switching (`App.tsx`) | Navigation Compose (`NavHost`, `BottomNavigation`) |
| **Animations** | Framer Motion (`motion/react`) | Jetpack Compose Animations (`AnimatedVisibility`, `Crossfade`) |
| **Network & AI** | Express API (`server.ts`) + Fetch API | Retrofit 2 + OkHttp 3 + Coroutines or Google AI Kotlin SDK |
| **Markdown Rendering**| `react-markdown` | Compose Markdown (e.g. `richtext-compose` or `Markwon`) |
| **Graphics & Charts** | Canvas / Recharts | Jetpack Compose `Canvas` API |

---

## 2. Room Database Schema (Local-First Data Ownership)

To mirror Pathfinder's local-first architecture, all memories, social contacts, and chat sessions must be stored in a local SQLite database via Room.

### 2.1 `MemoryEntity`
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
    val tags: List<String> = emptyList(), // Converter for JSON array
    val relatedEntityIds: List<String> = emptyList() // Converter for JSON array
)
```

### 2.2 `PersonEntity` (Social Matrix)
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

### 2.3 `ChatMessageEntity`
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

---

## 3. Jetpack Compose UI & Screen Catalog

### 3.1 Screen Structure & Navigation Destinations
The app will feature a bottom navigation bar with 5 primary destinations matching Pathfinder's web tabs:

1. **`ReflectScreen` (`home`)**:
   - `DailyBriefingCard`: Displays personalized news and strategic signals.
   - `MoodTrackerSelector`: Horizontal scrollable row of emotional states (Calm, Focused, Inspired, Anxious, Bored, Pensive, Serene).
   - `FocusManagerCard`: Daily focus statement input with streak counter.
   - `MeditationCircle`: Animated breathing guide using Compose `infiniteTransition`.
   - `DailyCheckInBottomSheet`: Modal bottom sheet intercepting user on startup.

2. **`MentorChatScreen` (`chat`)**:
   - `DialogueView`: `LazyColumn` rendering chat bubbles with Markdown formatting, file attachments, and web search toggle.
   - `WisdomView`: Extracted insights and Strategic Life Report generator.
   - `FoundationView`: Identity context inspector showing injected memories.
   - `HistoryView`: Previous session archive browser.

3. **`MemoryVaultScreen` (`vault`)**:
   - `MemoryFilterBar`: Category chips (`All`, `Wisdom`, `Lessons`, `Goals`, `Anchors`, `Values`, `Habits`) and search text field.
   - `MemoryGrid`: `LazyVerticalStaggeredGrid` displaying memory cards with tag pills and entity links.
   - `MemoryEditorDialog`: Full-screen dialog for memory creation/editing.

4. **`FoundationScreen` (`profile`)**:
   - `CoreIdentitySection`: Demographics, Origin Story, and Biological Anchors.
   - `RolesSection`: Life roles priority manager.
   - `SocialMatrixSection`: Social circle CRUD with importance sliders.
   - `LivingChronicleTimeline`: Combined milestone and memory timeline.
   - `MissionSection`: Core mission, vision, and values.

5. **`GrowthScreen` (`growth`)**:
   - `NarrativeJournalSummary`: Dynamic journal summary paragraph.
   - `ActiveJournalInput`: Reflective text logger.
   - `MoodInkChart`: Custom `Canvas` drawing emotional pulse line over time.
   - `StrategicMilestonesList`: Milestone progress cards.

6. **`DecisionLabScreen`**:
   - Options input list and 5-part Socratic decision analyzer.

7. **`OnboardingWizard`**:
   - 5-step `HorizontalPager` collecting identity, rhythms, relationships, vision, and wisdom.

---

## 4. Master Prompt for GitHub Import to Android Migration

When you import your GitHub repository into your new Android workspace, copy and paste the prompt below to initiate the complete native Android Jetpack Compose build.

***

### 📋 COPY & PASTE THIS PROMPT INTO YOUR NEW AI AGENT / WORKSPACE:

```text
You are an expert Android Lead Engineer and UI Architect specializing in Kotlin, Jetpack Compose, Material 3, Room DB, and Coroutines/Flow.

I have imported the Pathfinder web repository into this workspace. Pathfinder is a local-first emotional intelligence and strategic coaching application.

TASK OBJECTIVE:
Re-architect and port the Pathfinder Web application into a production-ready, native Android application using Kotlin and Jetpack Compose, adhering strictly to Clean Architecture (MVI/MVVM).

KEY SPECIFICATIONS TO FOLLOW:
1. Refer to `/docs/ANDROID_PORTING_SPECIFICATION.md` and `/docs/PATHFINDER_UI_ARCHITECTURE.md` in the repository for full functional details, schemas, and screen requirements.
2. Refer to `/docs/MENTOR_ENGINE_SPECIFICATION.md` for the exact AI reasoning logic, 6 Psychological Pillars, and RAG context synthesis rules.

ARCHITECTURE & DEPENDENCIES:
- UI Layer: Jetpack Compose with Material 3 design system, matching the "Natural Modernism" aesthetic (warm neutral palette, generous spacing, soft borders).
- Architecture Pattern: MVI/MVVM with ViewModels, StateFlow, and Jetpack Navigation Compose.
- Database: Room DB for local-first storage (`MemoryEntity`, `PersonEntity`, `ChatMessageEntity`).
- Asynchronous Engine: Kotlin Coroutines & Flow.
- Networking & AI: Retrofit 2 / OkHttp 3 for API endpoints and Gemini AI SDK for Socratic mentor dialogue.
- Markdown: Render chat responses with Compose Markdown support.

PRIMARY DESTINATIONS TO BUILD:
1. Reflect Screen (Home Dashboard with Daily Briefing, Mood Tracker, Focus Manager, Breathing Meditation, Daily Check-in Overlay).
2. Mentor Chat Screen (Dialogue with Markdown & attachments, Wisdom Tab, Foundation Context Inspector, History Archive).
3. Memory Vault Screen (Filter bar, Staggered Grid of memory cards, Memory Editor Dialog).
4. Foundation Screen (Profile Demographics, Biological Anchors, Roles, Social Matrix CRUD, Living Chronicle Timeline, Mission & Vision).
5. Path / Growth Screen (Narrative Journal Summary, Active Journal Input, Mood Ink Chart via Canvas, Strategic Milestones).
6. Decision Lab Screen (Option list, 5-part Socratic analysis).
7. Onboarding Flow (5-step HorizontalPager for initial setup).

Begin by reviewing the repository documentation, then initialize the Android project structure and Room database schemas. Let's build the native Android version step-by-step!
```

***

*Blueprint maintained for Pathfinder Android Porting Sprint*
