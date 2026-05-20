# Pathfinder MVP: Internal Documentation

## Documentation
- [User Manual](./USER_MANUAL.md): Comprehensive guide for end-users on how to use Pathfinder AI Mentor.

## Architecture Overview
Pathfinder is a local-first emotional intelligence and strategic coaching application. It utilizes a **Reflective-Responsive** architecture where user data is stored locally in the "Memory Vault" and used to enrich real-time AI interactions.

## Core Systems

### 1. Mentor Engine (`/src/services/mentorService.ts`)
The intelligence layer. It uses **Dynamic Context Injection** to pull relevant memories before sending prompts to the Gemini API.
- **Intent Detection:** Guesses user needs based on input.
- **Context Synthesis:** Merges Social Landscape and Memory Vault data into prompts.
- **Abort Protection:** Implements 15s timeouts for server-side stability.

### 2. Memory Vault (`/src/services/memoryService.ts`)
The persistence layer using LocalStorage.
- **Categorization:** (Wisdom, Lessons, Goals, Anchors, Values).
- **Intelligent Retrieval:** Ranks memories by keyword relevance and recency for injection into chat.

### 3. Decision Lab (`/src/components/DecisionLab.tsx`)
A specialized UI component for complex weighing of dilemmas. 
- **Tooling:** Uses the AI as a logic-checker to surface cognitive biases.
- **Integration:** Results can be "Archived" directly into the Memory Vault.

## UI/UX Design System
- **Theme:** "Natural Modernism" - soft clays, sages, and high-contrast serifs.
- **Interactions:** Powered by `motion` for fluid, organic transitions.
- **Markdown:** All mentor responses support full Remark GFM (tables, bold, lists).

## Environment Configuration
Requires `GEMINI_API_KEY` in the server environment. Key is never exposed to the client.
