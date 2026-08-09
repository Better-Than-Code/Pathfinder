package com.pathfinder.identityvault.ui.viewmodel

import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

data class StrategicMove(val id: String, val text: String, val progress: Float, val status: String)

class GrowthViewModel : ViewModel() {

    private val _narrativeSummary = MutableStateFlow(
        "Over the past 14 days, your emotional trajectory has leaned 68% towards Focused & Serene states, with heightened clarity during morning sessions and sustained alignment across strategic milestones."
    )
    val narrativeSummary: StateFlow<String> = _narrativeSummary.asStateFlow()

    private val _strategicMoves = MutableStateFlow(
        listOf(
            StrategicMove("1", "Establish local-first native Android architecture", 1.0f, "Completed"),
            StrategicMove("2", "Modularize Socratic AI mentor engine", 1.0f, "Completed"),
            StrategicMove("3", "Implement 100% feature-parity Room database layer", 0.9f, "In Progress")
        )
    )
    val strategicMoves: StateFlow<List<StrategicMove>> = _strategicMoves.asStateFlow()

    // Decision Lab State
    private val _dilemmaInput = MutableStateFlow("")
    val dilemmaInput: StateFlow<String> = _dilemmaInput.asStateFlow()

    private val _decisionAnalysisResult = MutableStateFlow<String?>(null)
    val decisionAnalysisResult: StateFlow<String?> = _decisionAnalysisResult.asStateFlow()

    fun updateDilemma(input: String) {
        _dilemmaInput.value = input
    }

    fun runSocraticDecisionAnalysis() {
        if (_dilemmaInput.value.isBlank()) return

        val dilemma = _dilemmaInput.value
        _decisionAnalysisResult.value = """
### 10/10/10 RULE ANALYSIS:
• **10 Minutes:** Relief from clarifying the ambiguity around "$dilemma".
• **10 Months:** Measurable momentum toward long-term alignment.
• **10 Years:** Negligible regret; high compounding dividend on strategic clarity.

### PRE-MORTEM RISKS:
1. Over-committing before establishing foundational specs.
2. Context switching across secondary priorities.

### SOCRATIC RECOMMENDATION:
Proceed with disciplined focus, preserving core principles and validating progress at each milestone.
        """.trimIndent()
    }
}
