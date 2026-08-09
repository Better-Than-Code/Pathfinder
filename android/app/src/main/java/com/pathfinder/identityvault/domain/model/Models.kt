package com.pathfinder.identityvault.domain.model

import java.util.UUID

data class MemoryItem(
    val id: String = UUID.randomUUID().toString(),
    val content: String,
    val category: String, // "personal", "lesson", "goal", "anchor", "wisdom", "habit", "book", "session"
    val subCategory: String? = null,
    val imageUrl: String? = null,
    val isForgotten: Boolean = false,
    val timestamp: Long = System.currentTimeMillis(),
    val tags: List<String> = emptyList(),
    val relatedEntityIds: List<String> = emptyList()
)

data class PersonItem(
    val id: String = UUID.randomUUID().toString(),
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

data class FocusItem(
    val id: String = UUID.randomUUID().toString(),
    val text: String,
    val completed: Boolean = false,
    val category: String = "daily",
    val streak: Int = 0
)

data class ChatMessage(
    val id: String = UUID.randomUUID().toString(),
    val sessionId: String,
    val role: String, // "user" or "mentor"
    val content: String,
    val timestamp: Long = System.currentTimeMillis(),
    val isComplete: Boolean = true,
    val resonanceCount: Int = 0,
    val searchUsed: Boolean = false
)

data class RoleItem(
    val id: String = UUID.randomUUID().toString(),
    val title: String,
    val priority: Int,
    val description: String = "",
    val commitments: String = ""
)

data class ChildItem(
    val id: String = UUID.randomUUID().toString(),
    val name: String,
    val age: String = "",
    val context: String = ""
)

data class UserProfile(
    val name: String = "Pathfinder Member",
    val title: String = "Architect of Life",
    val bio: String = "Navigating existence with Socratic rigor, intentionality, and local-first memory preservation.",
    val coreValues: List<String> = listOf("Clarity", "Resilience", "Authenticity", "Sovereignty", "Wisdom"),
    val originStory: String = "",
    val chronotype: String = "Morning Lark",
    val sleepGoal: Int = 8,
    val exerciseGoal: String = "30 mins daily",
    val coffeeLimit: String = "2 cups max before 12 PM",
    val screenTimeLimit: String = "Under 3 hours",
    val partnerName: String = "",
    val partnerContext: String = "",
    val children: List<ChildItem> = emptyList(),
    val roles: List<RoleItem> = listOf(
        RoleItem("1", "Individual / Sovereign Self", 1, "Personal mental clarity and growth"),
        RoleItem("2", "Partner / Primary Relationship", 2, "Mutual growth and deep connection"),
        RoleItem("3", "Strategist & Professional", 3, "Meaningful contributions and creative labor")
    ),
    val shortTermVision: String = "Establish routine clarity, complete memory inventory, and automate focus mapping.",
    val longTermVision: String = "Build an enduring personal legacy, sustain deep relationships, and live in alignment with sovereign principles.",
    val missionStatement: String = "To cultivate clarity, preserve personal wisdom, and navigate life decisions with Socratic dialogue and unyielding self-authorship."
)

enum class MoodPillar(val label: String, val prompt: String) {
    DRAINED("Drained", "Feeling low energy or exhausted"),
    FOCUSED("Focused", "Sharp, clear-headed, and in deep flow"),
    INSPIRED("Inspired", "Full of vision, creative sparks, and drive"),
    ANXIOUS("Anxious", "Experiencing stress, cognitive noise, or overwhelm"),
    BORED("Bored", "Seeking challenge, meaning, or novelty"),
    PENSIVE("Pensive", "Reflective, contemplative, and looking inward"),
    SERENE("Serene", "At peace, grounded, and balanced")
}
