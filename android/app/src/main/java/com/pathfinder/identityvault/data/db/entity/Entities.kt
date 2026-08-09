package com.pathfinder.identityvault.data.db.entity

import androidx.room.Entity
import androidx.room.PrimaryKey
import java.util.UUID

@Entity(tableName = "memories")
data class MemoryEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val content: String,
    val category: String,
    val subCategory: String? = null,
    val imageUrl: String? = null,
    val isForgotten: Boolean = false,
    val timestamp: Long = System.currentTimeMillis(),
    val tags: String = "[]", // Stored as JSON array string
    val relatedEntityIds: String = "[]" // Stored as JSON array string
)

@Entity(tableName = "social_matrix")
data class PersonEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val name: String,
    val tag: String,
    val yearsKnown: Double = 0.0,
    val frequency: Double = 1.0,
    val importance: Double = 5.0,
    val context: String = "",
    val roleInLife: String = "",
    val relationshipGoals: String = "",
    val mentionCount: Int = 0,
    val lastMentionContext: String = ""
)

@Entity(tableName = "focus_items")
data class FocusEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val text: String,
    val completed: Boolean = false,
    val category: String = "daily",
    val streak: Int = 0
)

@Entity(tableName = "chat_messages")
data class ChatMessageEntity(
    @PrimaryKey val id: String = UUID.randomUUID().toString(),
    val sessionId: String,
    val role: String,
    val content: String,
    val timestamp: Long = System.currentTimeMillis(),
    val isComplete: Boolean = true,
    val resonanceCount: Int = 0,
    val searchUsed: Boolean = false
)
