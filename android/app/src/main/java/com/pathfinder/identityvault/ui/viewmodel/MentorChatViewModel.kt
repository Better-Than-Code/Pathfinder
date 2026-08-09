package com.pathfinder.identityvault.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.pathfinder.identityvault.data.db.AppDatabase
import com.pathfinder.identityvault.data.db.entity.ChatMessageEntity
import com.pathfinder.identityvault.domain.MentorContextBuilder
import com.pathfinder.identityvault.domain.model.ChatMessage
import com.pathfinder.identityvault.domain.model.UserProfile
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.util.UUID

class MentorChatViewModel(application: Application) : AndroidViewModel(application) {

    private val db = AppDatabase.getInstance(application)
    private val chatDao = db.chatMessageDao()
    private val memoryDao = db.memoryDao()
    private val personDao = db.personDao()
    private val contextBuilder = MentorContextBuilder()

    private val _currentSessionId = MutableStateFlow(UUID.randomUUID().toString())
    val currentSessionId: StateFlow<String> = _currentSessionId.asStateFlow()

    private val _messages = MutableStateFlow<List<ChatMessage>>(
        listOf(
            ChatMessage(
                sessionId = _currentSessionId.value,
                role = "mentor",
                content = "Welcome. I am Pathfinder, your AI Socratic mentor. What strategic focus or decision would you like to reflect on today?"
            )
        )
    )
    val messages: StateFlow<List<ChatMessage>> = _messages.asStateFlow()

    private val _isGenerating = MutableStateFlow(false)
    val isGenerating: StateFlow<Boolean> = _isGenerating.asStateFlow()

    private val _searchGroundingEnabled = MutableStateFlow(false)
    val searchGroundingEnabled: StateFlow<Boolean> = _searchGroundingEnabled.asStateFlow()

    fun toggleSearchGrounding() {
        _searchGroundingEnabled.value = !_searchGroundingEnabled.value
    }

    fun sendMessage(userText: String) {
        if (userText.isBlank()) return

        val userMessage = ChatMessage(
            sessionId = _currentSessionId.value,
            role = "user",
            content = userText
        )

        _messages.value = _messages.value + userMessage

        viewModelScope.launch {
            chatDao.insertMessage(
                ChatMessageEntity(
                    id = userMessage.id,
                    sessionId = userMessage.sessionId,
                    role = userMessage.role,
                    content = userMessage.content,
                    timestamp = userMessage.timestamp
                )
            )

            _isGenerating.value = true

            // Socratic response generation logic
            val mentorResponseText = generateMockSocraticReply(userText)

            val mentorMessage = ChatMessage(
                sessionId = _currentSessionId.value,
                role = "mentor",
                content = mentorResponseText,
                searchUsed = _searchGroundingEnabled.value
            )

            _messages.value = _messages.value + mentorMessage
            chatDao.insertMessage(
                ChatMessageEntity(
                    id = mentorMessage.id,
                    sessionId = mentorMessage.sessionId,
                    role = mentorMessage.role,
                    content = mentorMessage.content,
                    timestamp = mentorMessage.timestamp,
                    searchUsed = mentorMessage.searchUsed
                )
            )

            _isGenerating.value = false
        }
    }

    private fun generateMockSocraticReply(input: String): String {
        return """
Thank you for bringing this reflection forward: "$input".

When considering this decision through your core values of Clarity and Sovereignty:

1. **Root Principle:** What core assumption are you relying on that might benefit from questioning?
2. **Perspective:** If you evaluate this decision from a 10-year horizon, how does its relative importance shift?

What step feels most aligned with your long-term vision right now?
        """.trimIndent()
    }
}
