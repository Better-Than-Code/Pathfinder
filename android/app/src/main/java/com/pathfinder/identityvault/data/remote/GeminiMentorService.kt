package com.pathfinder.identityvault.data.remote

import com.google.ai.client.generativeai.GenerativeModel
import com.google.ai.client.generativeai.type.content
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow

class GeminiMentorService(private val apiKey: String) {

    private val model by lazy {
        GenerativeModel(
            modelName = "gemini-3.6-flash",
            apiKey = apiKey
        )
    }

    fun generateSocraticResponseStream(
        systemPrompt: String,
        userMessage: String
    ): Flow<String> = flow {
        val fullPrompt = "$systemPrompt\n\nUser Query: $userMessage"
        val responseStream = model.generateContentStream(fullPrompt)
        
        responseStream.collect { chunk ->
            chunk.text?.let { emit(it) }
        }
    }

    suspend fun generateSocraticResponse(
        systemPrompt: String,
        userMessage: String
    ): String {
        val fullPrompt = "$systemPrompt\n\nUser Query: $userMessage"
        val response = model.generateContent(fullPrompt)
        return response.text ?: "I am reflecting on your statement. Could you expand on that?"
    }
}
