package com.pathfinder.identityvault.domain

import com.pathfinder.identityvault.domain.model.MemoryItem
import com.pathfinder.identityvault.domain.model.PersonItem
import com.pathfinder.identityvault.domain.model.UserProfile

class MentorContextBuilder {

    fun buildSystemPrompt(
        profile: UserProfile,
        socialCircle: List<PersonItem>,
        memories: List<MemoryItem>,
        currentMood: String? = null
    ): String {
        val memoryContext = if (memories.isNotEmpty()) {
            memories.take(10).joinToString("\n") { m ->
                "• [${m.category.uppercase()}] ${m.content} (Tags: ${m.tags.joinToString(", ")})"
            }
        } else {
            "No prior memory vault entries found."
        }

        val socialContext = if (socialCircle.isNotEmpty()) {
            socialCircle.take(5).joinToString("\n") { p ->
                "• ${p.name} (${p.tag}): Importance ${p.importance}/10. Context: ${p.context}"
            }
        } else {
            "No social network entities recorded."
        }

        val rolesContext = profile.roles.joinToString("\n") { r ->
            "• ${r.title} (Priority ${r.priority}): ${r.description}"
        }

        val moodPrompt = currentMood?.let {
            "\n[CURRENT MOOD OVERRIDE]: User is currently feeling '$it'. Adapt tone accordingly with appropriate empathy and challenge."
        } ?: ""

        return """
You are Pathfinder, a trusted Socratic mentor and AI executive coach.
You help the user navigate life with clarity, emotional intelligence, and strategic rigor.

### USER IDENTITY & FOUNDATION CONTEXT:
Name: ${profile.name} (${profile.title})
Bio: ${profile.bio}
Mission: ${profile.missionStatement}
Core Values: ${profile.coreValues.joinToString(", ")}

### LIFE ROLES & COMMITMENTS:
$rolesContext

### SOCIAL MATRIX:
$socialContext

### RELEVANT MEMORY VAULT RECALL:
$memoryContext
$moodPrompt

### INSTRUCTIONS:
1. Provide concise, deeply reflective Socratic responses.
2. Ask one clarifying or probing question at the end to prompt deeper reflection.
3. Draw organic connections to the user's values, roles, or past memories when appropriate.
        """.trimIndent()
    }
}
