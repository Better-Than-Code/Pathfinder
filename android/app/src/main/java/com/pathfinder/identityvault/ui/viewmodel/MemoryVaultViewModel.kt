package com.pathfinder.identityvault.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.pathfinder.identityvault.data.db.AppDatabase
import com.pathfinder.identityvault.data.db.entity.MemoryEntity
import com.pathfinder.identityvault.domain.model.MemoryItem
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class MemoryVaultViewModel(application: Application) : AndroidViewModel(application) {

    private val db = AppDatabase.getInstance(application)
    private val memoryDao = db.memoryDao()

    private val _memories = MutableStateFlow<List<MemoryItem>>(emptyList())
    val memories: StateFlow<List<MemoryItem>> = _memories.asStateFlow()

    private val _selectedCategory = MutableStateFlow("All")
    val selectedCategory: StateFlow<String> = _selectedCategory.asStateFlow()

    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery.asStateFlow()

    init {
        loadMemories()
    }

    private fun loadMemories() {
        viewModelScope.launch {
            memoryDao.getAllMemories().collect { entities ->
                if (entities.isEmpty()) {
                    seedDefaultMemories()
                } else {
                    _memories.value = entities.map { e ->
                        MemoryItem(
                            id = e.id,
                            content = e.content,
                            category = e.category,
                            subCategory = e.subCategory,
                            imageUrl = e.imageUrl,
                            isForgotten = e.isForgotten,
                            timestamp = e.timestamp,
                            tags = parseTags(e.tags)
                        )
                    }
                }
            }
        }
    }

    private suspend fun seedDefaultMemories() {
        val defaults = listOf(
            MemoryEntity(
                content = "Clarity comes from action, not thought. Test hypotheses rapidly in the physical world.",
                category = "wisdom",
                tags = "[\"clarity\", \"action\", \"principles\"]"
            ),
            MemoryEntity(
                content = "Protect deep work blocks before noon. Minimize context switches and instant messaging.",
                category = "anchor",
                tags = "[\"focus\", \"habits\", \"deepwork\"]"
            ),
            MemoryEntity(
                content = "Published complete architectural specification for Pathfinder native Android port.",
                category = "goal",
                tags = "[\"architecture\", \"android\", \"milestone\"]"
            )
        )
        defaults.forEach { memoryDao.insertMemory(it) }
    }

    fun selectCategory(category: String) {
        _selectedCategory.value = category
    }

    fun updateSearchQuery(query: String) {
        _searchQuery.value = query
    }

    fun addMemory(content: String, category: String, tags: List<String>) {
        if (content.isBlank()) return
        viewModelScope.launch {
            memoryDao.insertMemory(
                MemoryEntity(
                    content = content,
                    category = category.lowercase(),
                    tags = tags.joinToString(prefix = "[\"", postfix = "\"]", separator = "\",\"")
                )
            )
        }
    }

    private fun parseTags(json: String): List<String> {
        return json.replace("[", "").replace("]", "").replace("\"", "").split(",")
            .map { it.trim() }
            .filter { it.isNotEmpty() }
    }
}
