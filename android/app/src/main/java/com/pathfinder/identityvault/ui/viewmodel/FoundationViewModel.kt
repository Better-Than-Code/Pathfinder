package com.pathfinder.identityvault.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.pathfinder.identityvault.data.db.AppDatabase
import com.pathfinder.identityvault.data.db.entity.PersonEntity
import com.pathfinder.identityvault.domain.model.PersonItem
import com.pathfinder.identityvault.domain.model.UserProfile
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class FoundationViewModel(application: Application) : AndroidViewModel(application) {

    private val db = AppDatabase.getInstance(application)
    private val personDao = db.personDao()

    private val _userProfile = MutableStateFlow(UserProfile())
    val userProfile: StateFlow<UserProfile> = _userProfile.asStateFlow()

    private val _socialCircle = MutableStateFlow<List<PersonItem>>(emptyList())
    val socialCircle: StateFlow<List<PersonItem>> = _socialCircle.asStateFlow()

    init {
        loadSocialMatrix()
    }

    private fun loadSocialMatrix() {
        viewModelScope.launch {
            personDao.getAllPersons().collect { entities ->
                if (entities.isEmpty()) {
                    seedDefaultSocial()
                } else {
                    _socialCircle.value = entities.map { p ->
                        PersonItem(
                            id = p.id,
                            name = p.name,
                            tag = p.tag,
                            yearsKnown = p.yearsKnown,
                            frequency = p.frequency,
                            importance = p.importance,
                            context = p.context,
                            roleInLife = p.roleInLife,
                            relationshipGoals = p.relationshipGoals
                        )
                    }
                }
            }
        }
    }

    private suspend fun seedDefaultSocial() {
        val defaults = listOf(
            PersonEntity(name = "Elena Vance", tag = "partner", yearsKnown = 5.0, importance = 10.0, context = "Primary partner and life co-navigator"),
            PersonEntity(name = "Marcus Aurelius", tag = "mentor", yearsKnown = 10.0, importance = 8.5, context = "Stoic philosophical anchor")
        )
        defaults.forEach { personDao.insertPerson(it) }
    }

    fun addPerson(name: String, tag: String, context: String) {
        if (name.isBlank()) return
        viewModelScope.launch {
            personDao.insertPerson(
                PersonEntity(name = name, tag = tag, context = context, importance = 7.0)
            )
        }
    }

    fun updateProfileMission(newMission: String) {
        _userProfile.value = _userProfile.value.copy(missionStatement = newMission)
    }
}
