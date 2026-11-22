# Pathfinder Project Almanac

> **Single Source of Truth & System Memory**  
> *Maintained by the Technical Co-Pilot Suite (PM, Lead Dev, UX QA)*

---

## 1. Agile Charter & Definition of Done

### High-Level Mission
Pathfinder is a local-first, reflective-responsive emotional intelligence and strategic coaching application. It blends human-centric natural modernism UI with deep AI guidance, personal memory grounding, and cross-platform native delivery.

### Definition of Done (DoD)
1. **Modular Architecture:** All screens, tabs, and widgets reside in clean, single-responsibility files adhering to React & TypeScript best practices.
2. **Type Safety & Linting:** 0 TypeScript compile errors (`tsc --noEmit`), strict type definitions in `src/types.ts`.
3. **Performance & UX:** Passing Google Web Vitals benchmarks with sub-100ms UI responsiveness, fluid layout transitions via `motion`, and accessible color contrast.
4. **Resilient AI Pipeline:** Gemini 3.6 Flash integration with server-side model rotation and fallback for 503/429 errors.
5. **Data Ownership:** Local-first storage in `localStorage` with 1-click JSON backup/restore & factory reset.
6. **Cross-Platform Native Distribution:** Automated Android APK compilation pipeline (`scripts/build-apk.mjs`) generating release APKs in `/apk` and served via `/download/apk`.

---

## 2. Architecture Decision Records (ADRs)

### ADR 001: Express + Vite Hybrid Full-Stack Container Architecture
- **Decision:** Use an Express server (`server.ts`) in CommonJS bundle format (`dist/server.cjs`) wrapping Vite middleware in development and serving built static assets in production.
- **Rationale:** Protects `GEMINI_API_KEY` server-side while allowing instant HMR in dev and standalone Cloud Run container deployment.

### ADR 002: Modular UI Directory & Component Structure
- **Decision:** Split monolithic top-level route views into sub-folders:
  - `/src/components/HomeWidgets/`
  - `/src/components/MentorChatTabs/` & `/src/components/MentorChatModals/`
  - `/src/components/MemoryVault/`
  - `/src/components/UserProfileTabs/`
  - `/src/components/GrowthWidgets/`
  - `/src/components/DecisionWidgets/`
  - `/src/components/OnboardingSteps/`
- **Rationale:** Prevents giant >1,000 line component files, prevents token cutoffs, and enables rapid targeted maintenance.

### ADR 003: Model Fallback Engine for Gemini API
- **Decision:** Implement rotation across `gemini-3.6-flash`, `gemini-3.1-flash-lite`, and `gemini-flash-latest` in `server.ts`.
- **Rationale:** Ensures continuous uptime when primary Gemini model tiers experience high demand spikes or 503 service unavailability.

### ADR 004: Native Android Delivery Engine
- **Decision:** Build automated script `scripts/build-apk.mjs` and native PWA manifest configuration for Google WebAPK / Capacitor packaging.
- **Rationale:** Provides 1-click native APK download for mobile users (specifically Android & Motorola devices) directly from the application interface.

### ADR 005: Decoupled & Sub-Modularized Mentor Engine Service
- **Decision:** Refactor `mentorService.ts` from a monolithic file into sub-modules under `src/services/mentor/` (`contextBuilder`, `sessionManager`, `entityExtractor`, `cognitiveModules`, `adviceApi`).
- **Rationale:** Separates RAG context synthesis, local state persistence, structured entity parsing, and Socratic modules into maintainable single-responsibility files while preserving backward-compatible exports.

### ADR 006: Native Android Porting Architecture & Room DB Translation
- **Decision:** Document full Kotlin/Jetpack Compose architecture translation, Room DB schemas (`MemoryEntity`, `PersonEntity`, `ChatMessageEntity`), and Material 3 screen catalog in `/docs/ANDROID_PORTING_SPECIFICATION.md`.
- **Rationale:** Establishes a 1:1 migration roadmap for porting the React/Vite SPA into a native Android app when importing the GitHub repository into an Android AI Studio workspace.

### ADR 007: Native Android Source Code Implementation (`/android`)
- **Decision:** Implement native Kotlin/Jetpack Compose codebase under `/android` with Room DB (`AppDatabase`, DAOs, Entities), ViewModels (`ReflectViewModel`, `MentorChatViewModel`, `MemoryVaultViewModel`, `FoundationViewModel`, `GrowthViewModel`), Gemini Kotlin SDK, and Material 3 screens (`ReflectScreen`, `MentorChatScreen`, `MemoryVaultScreen`, `FoundationScreen`, `GrowthScreen`).
- **Rationale:** Provides 100% 1:1 Kotlin source code directly inside the repository for native compilation, Android Studio development, and seamless native porting.

### ADR 008: Algorithmic & Zero-Token Optimization Engine
- **Decision:** Replace non-generative AI calls with deterministic algorithms and lightweight heuristics:
  1. **Daily Socratic Reflection (`cognitiveModules.ts`):** Replaced daily reflection prompt LLM generation with a date-seeded Stoic/Socratic quote bank.
  2. **Search Query Refinement (`thoughtEngine.ts`):** Replaced LLM query generator with an algorithmic NLP keyword extraction pipeline.
  3. **Document & Web Summarization (`thoughtEngine.ts`):** Replaced LLM summarization with an Extractive Text Summarization algorithm (frequency + lead-paragraph scoring).
  4. **Opening Greeting (`thoughtEngine.ts`):** Replaced LLM greeting generation with a context-aware template engine.
  5. **Multi-Model Fallback Chain (`geminiClient.ts`):** Expanded model fallback array to include `gemini-2.5-flash-lite` and `gemini-2.0-flash-lite` so rate-limited requests failover into unexhausted Lite quota buckets automatically.
- **Rationale:** Eliminates thousands of redundant API token requests daily, provides 0ms instant response latency for utility tasks, and reserves LLM inference strictly for deep philosophical mentor dialogue.

### ADR 009: Unified Semantic Memory Formatting Engine (Knowledge & Flashbacks)
- **Decision:** Extract and unify memory display formatting out of individual components into a shared semantic renderer (`SharedMemoryRenderer.tsx`) for both the Memory Vault cards and the Home screen Flashback widgets (`VaultEcho.tsx`).
- **Rationale:** Eliminates hardcoded rendering duplication, handles all standard types (demographics, goals, values, habits, books, and dialogues) elegantly with a cohesive, beautiful journal aesthetic, and adapts gracefully between expanded and compact layouts.

---

## 3. Sprint History & Milestones

| Phase | Description | Status |
|---|---|---|
| **Phase 1-3** | Core Infrastructure, Memory Vault Storage, & Natural Modernism Design System | ✅ Complete |
| **Phase 4-11** | Monolithic Component De-cluttering (UserProfile, MemoryVault, MentorChat, HomeTab, Onboarding, GrowthTab) | ✅ Complete |
| **Phase 12-15** | Borderless Journal UX Overhaul, Minimalist Cards & Floating Controls | ✅ Complete |
| **Phase 16** | Global `Cmd+K` Omnibox & Identity Data Portability Engine | ✅ Complete |
| **Phase 17-18** | Narrative Growth Summaries, Organic Charting, & Living Chronicle Timeline | ✅ Complete |
| **Phase 19** | **Cognitive Association Graph:** Multi-dimensional memory linking with radial context traversal | ✅ Complete |
| **Phase 20-21** | Native Android APK Build Pipeline & Automated Release Update System | ✅ Complete |
| **Phase 22** | UI Modularization Sprint & Complete Screen/Function Catalog Documentation | ✅ Complete |
| **Phase 23** | Mentor Engine Modularization Sprint & Comprehensive Engine Specification | ✅ Complete |
| **Phase 24** | Android Porting Specification, Room DB Schemas & Master GitHub Migration Prompt | ✅ Complete |
| **Phase 25** | Native Android Kotlin/Jetpack Compose Source Codebase (`/android`) | ✅ Complete |
| **Phase 26** | **Token Savings Sprint:** Implemented Zero-Token Algorithmic Refinement, Date-Seeded Reflections & Extractive Summarization | ✅ Complete |
| **Phase 27** | **Semantic Memory Formatting Engine:** Unified, beautiful editorial formatting for the Knowledge Vault and Home Flashbacks | ✅ Complete |
| **Phase 28** | **Modular Brain Architecture:** Pluggable, decoupled cognitive lobes (`/src/brain/`) for enhanced reasoning and scalability | 🚀 In Progress |
| **Phase 29** | **The Sovereign Mentor Core:** Active Gap Analysis, Socratic Decision Frameworks (Inversion, Second-Order), and Persona Calibrations | ✅ Complete |
| **Phase 30** | **The Socratic Mirror of Growth:** Narrative Socratic growth synthesis letters and epistolary diary timeline (zero cognitive-overload alternative to metrics charts) | ✅ Complete |

---

## 4. V2 Backlog & Future Vision

1. **Modular Brain Integration (Phase 28):** Complete encapsulation of cognitive lobes (Perception, Memory & Retrieval, Synthesis, Metacognition) to establish clean separation of concerns.
2. **Encrypted Local Backups (Sovereign Portability):** Optional, localized pass-phrase AES encryption handler on the JSON export/import system so users can safely store their Identity backups on public or shared cloud storage without compromising their raw personal diaries.
3. **Encrypted Cloud Sync:** Optional end-to-end encrypted backup to private cloud buckets.
4. **Real-time Voice Mode:** Low-latency conversational audio interface using Web Audio API.

---

*Updated August 2026 by Technical Co-Pilot Suite*
