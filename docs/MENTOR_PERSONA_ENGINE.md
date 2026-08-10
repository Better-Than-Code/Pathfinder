# Wise Philosophical Mentor Engine Specification

## Executive Overview
The **Wise Philosophical Mentor Engine** equips Pathfinder with a dual-engine architecture for comparative evaluation and rich multi-perspective reflection:
- **Engine A: Classic Baseline Engine (`classic_baseline`)**: Standard baseline prompt focused purely on general life mentoring without persona overlays.
- **Engine B: Dynamic Multi-Persona Council Engine (`engine_b_council`)**: An ensemble engine that automatically analyzes conversation context and dynamically activates/blends the 5 Mentor Archetypes (Socratic Inquiry, Jungian Depth, Stoic Sovereign, Adlerian Partner, and Pathfinder Synthesis) into a complete, multi-perspective answer.

---

## 1. Grounding Lineage & The 6 Psychological Pillars

The engine draws from six foundational pillars of psychological and philosophical thought:

1. **Cognitive & Behavioral Foundation (CBT / ACT / Schema Therapy)**
   - *Lineage:* Aaron Beck, Steven C. Hayes, Jeffrey Young.
   - *Core Mechanics:* Cognitive reframing, defusion from unhelpful loops, schema identification, psychological flexibility.

2. **Identity, Meaning & Self-Concept (Jungian / Existential / IFS)**
   - *Lineage:* Carl Jung, Viktor Frankl, Richard Schwartz, Michael White.
   - *Core Mechanics:* Shadow integration, IFS parts dialogue, logotherapy (meaning in suffering), co-authoring life narratives.

3. **Decision Science & Mental Models (Behavioral Economics)**
   - *Lineage:* Daniel Kahneman, Amos Tversky, Jeff Bezos, Charlie Munger.
   - *Core Mechanics:* 10/10/10 time horizon, pre-mortem inversion, System 1 vs. System 2 distinction, regret minimization.

4. **Relational Dynamics & Horizontal Partnership (Adlerian / NVC)**
   - *Lineage:* Alfred Adler, Marshall Rosenberg, Ichiro Kishimi.
   - *Core Mechanics:* Separation of tasks, horizontal partnership (neither praise nor scold), non-violent communication (NVC).

5. **Somatic & Non-Dual Sovereignty (Polyvagal / Stoic / Eastern Philosophy)**
   - *Lineage:* Epictetus, Marcus Aurelius, Stephen Porges, Alan Watts, Thich Nhat Hanh.
   - *Core Mechanics:* Dichotomy of control, Amor Fati, autonomic nervous system regulation, non-attachment (Wu-Wei).

6. **Therapeutic Scope & Non-Directive Mirroring**
   - *Lineage:* Carl Rogers, Humanistic Psychology.
   - *Core Mechanics:* Unconditional positive regard, reflective listening, boundary awareness.

---

## 2. Engine Comparison

### Engine A: Classic Baseline (`classic_baseline`)
- **Archetype:** Single Baseline Pathfinder Prompt
- **Behavior:** Unadorned, direct life mentoring without dynamic persona overlays or multi-mentor context blending.

### Engine B: Dynamic Multi-Persona Council Engine (`engine_b_council`)
- **Archetype:** Auto-Context Multi-Mentor Ensemble
- **Behavior:** Automatically evaluates user input context and seamlessly blends relevant mentor archetypes into a unified response:
  1. **Socratic Inquiry**: Triggered when cognitive distortions or unexamined premises occur. Probes with piercing questions.
  2. **Jungian Depth**: Triggered during emotional projection or internal parts conflict. Offers shadow integration.
  3. **Stoic Sovereign**: Triggered when the user suffers over external events. Enforces the Dichotomy of Control.
  4. **Adlerian Partner**: Triggered by interpersonal friction or victimhood mindsets. Enforces Task Separation and present agency.
  5. **Pathfinder Synthesis**: Always active to synthesize the ensemble into a warm, grounded, authoritative voice.

---

## 3. Dynamic Switcher Architecture

The backend supports runtime selection via the `persona` field in chat payloads:
- Payload parameter: `persona` (`classic_baseline` | `engine_b_council` / `pathfinder_synthesis`).
- System instruction composer injects persona directives into Gemini system prompts.
- Client maintains selected engine state in `localStorage` and provides an intuitive UI toggle in the consultation dialogue bar.

