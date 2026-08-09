package com.pathfinder.identityvault.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.pathfinder.identityvault.data.db.AppDatabase
import com.pathfinder.identityvault.data.db.entity.FocusEntity
import com.pathfinder.identityvault.domain.model.FocusItem
import com.pathfinder.identityvault.domain.model.MoodPillar
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class ReflectViewModel(application: Application) : AndroidViewModel(application) {

    private val db = AppDatabase.getInstance(application)
    private val focusDao = db.focusDao()

    private val _selectedMood = MutableStateFlow<MoodPillar?>(MoodPillar.FOCUSED)
    val selectedMood: StateFlow<MoodPillar?> = _selectedMood.asStateFlow()

    private val _focusItems = MutableStateFlow<List<FocusItem>>(emptyList())
    val focusItems: StateFlow<List<FocusItem>> = _focusItems.asStateFlow()

    private val _dailyBriefing = MutableStateFlow(
        "Welcome to your morning alignment. Priority for today: Establish clarity on high-impact objectives, sustain calm focus, and protect deep work time before noon."
    )
    val dailyBriefing: StateFlow<String> = _dailyBriefing.asStateFlow()

    init {
        viewModelScope.launch {
            focusDao.getAllFocusItems().collect { entities ->
                _focusItems.value = entities.map { FocusItem(it.id, it.text, it.completed, it.category, it.streak) }
            }
        }
    }

    fun selectMood(mood: MoodPillar) {
        _selectedMood.value = mood
    }

    fun addFocusItem(text: String) {
        if (text.isBlank()) return
        viewModelScope.launch {
            focusDao.insertFocusItem(FocusEntity(text = text))
        }
    }

    fun toggleFocusItem(item: FocusItem) {
        viewModelScope.launch {
            focusDao.updateFocusItem(
                FocusEntity(
                    id = item.id,
                    text = item.text,
                    completed = !item.completed,
                    category = item.category,
                    streak = if (!item.completed) item.streak + 1 else item.streak
                )
            )
        }
    }

    fun deleteFocusItem(item: FocusItem) {
        viewModelScope.launch {
            focusDao.deleteFocusItem(FocusEntity(id = item.id, text = item.text, completed = item.completed))
        }
    }
}
