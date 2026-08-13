# Pathfinder: Local-First Emotional Intelligence & Strategic Life Vault

> **A privacy-focused, local-first AI mentor and personal knowledge graph built on Natural Modernism design principles.**

---

## 🧠 System Dynamics & Continuous Intuition Loop

Pathfinder does not treat human issues as isolated variables. It operates on a **System Dynamics** philosophy where physical energy, professional goals, family legacy, and internal values are continuously cross-analyzed. The Socratic Mentor is designed to find the single leverage point today that triggers positive downstream ripple effects across the entire life web.

```
                  +-----------------------------------+
                  |         User Message Input        |
                  +-----------------+-----------------+
                                    |
                                    v
                  +-----------------------------------+
                  |      1. Local TF-IDF Vector RAG   | <--- Surfaced Semantic Echoes
                  +-----------------+-----------------+
                                    |
                                    v
                  +-----------------------------------+
                  |    2. Temporal Decay Filtering    | <--- Fades transient noise,
                  +-----------------+-----------------+      protects Core Anchors
                                    |
                                    v
                  +-----------------------------------+
                  |    3. Prompt Synthesis Engine     | <--- Ingests demographics, goals,
                  +-----------------+-----------------+      values, and family matrix
                                    |
                                    v
                  +-----------------------------------+
                  |   4. Socratic Generation (LLM)   |
                  +-----------------+-----------------+
                                    |
                  +─────────────────┴─────────────────+
                  |  Emergent Extraction (Auto-Save)  | ---> Composes New Semantic Nodes
                  +-----------------------------------+
```

### The 4-Stage Intuition Pipeline

1. **Conceptual Vector Retrieval (Local RAG):** When a user inputs a message, Pathfinder runs a local **Cosine Similarity TF-IDF Retrieval Engine** across their entire history of memories, goals, and values. It automatically surfaces background contexts matching the *underlying concepts* (e.g. matching "exhaustion" with "overwork" or "burnout") rather than relying on strict keyword overlap.
2. **Temporal Decay vs. Foundational Anchors:** To balance active focus states with core values, Pathfinder applies an **Exponential Time-Decay Curve** ($e^{-0.023 \times \text{ageDays}}$) to transient thoughts and daily logs. Meanwhile, foundational parameters (Core Values, spouse/children names, profession) are locked at **100% permanent weight**, ensuring the Mentor never suffers from core identity amnesia.
3. **Cross-Functional Co-Occurrence (Cognitive Graph):** During dialogue, the system dynamically discovers entities across distinct domains. If a user discusses work stress affecting family relationships, the extractor links the **Professional Role**, **Somatic Energy State**, and **Social Circle member** together in a unified semantic matrix, supporting multi-dimensional traversals.
4. **Resonance and Behavioral Tuning:** The Mentor adjusts its tone, vocabulary, and metaphorical framework to align with the user's **Lifework** and **Circadian Baselines**. It also tracks conversational friction: if direct coaching creates pushback, the engine calibrates dynamically to a highly reflective, Socratic-only feedback loop.

---

## 🏛️ Identity Vault Architecture

The **Identity Vault** serves as the sovereign digital blueprint of the user's life. Formatted as local-first structured data, it is divided into five cohesive modules:

*   **Core Identity (Baselines & Rhythms):** Captures physical demographics (Name, Age, Location, Profession) and **Biological Anchors** (Dietary standards, Sleep cycles, and Circadian energy states) to provide a biological baseline for mental performance.
*   **Moral Compass (Deep Declarations):** Centered as the visual gravity of the Vault, this high-contrast container acts as the user's philosophical engine, storing deep truths and absolute moral boundaries that govern all Socratic coaching alignment.
*   **Life Roles (Priority Allocation):** Maps active roles (e.g., Parent, Founder, Athlete) with strategic weights, allowing the Mentor to flag focus gaps and attention imbalances.
*   **Social Circle (Relationship Matrix):** Registers key relationships (Partner, Children, Core Connections) to provide rich biographical context for relationship coaching.
*   **Living Chronicle (Unified Timeline):** Integrates foundational historical roots and epochs with actual Vault memories, forming a continuous, scrolling timeline of developmental history.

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

