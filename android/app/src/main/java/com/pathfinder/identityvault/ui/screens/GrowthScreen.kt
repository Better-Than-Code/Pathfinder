package com.pathfinder.identityvault.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.pathfinder.identityvault.ui.theme.*
import com.pathfinder.identityvault.ui.viewmodel.GrowthViewModel

@Composable
fun GrowthScreen(viewModel: GrowthViewModel) {
    val narrativeSummary by viewModel.narrativeSummary.collectAsState()
    val strategicMoves by viewModel.strategicMoves.collectAsState()
    val dilemmaInput by viewModel.dilemmaInput.collectAsState()
    val analysisResult by viewModel.decisionAnalysisResult.collectAsState()

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(NaturalCanvas)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Column {
                Text(
                    text = "Path & Decision Lab",
                    fontSize = 28.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Serif,
                    color = NaturalHeading
                )
                Text(
                    text = "Emotional trajectory & Socratic decision analyzer",
                    fontSize = 14.sp,
                    color = NaturalMuted
                )
            }
        }

        // Narrative Summary Card
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = NaturalPaper)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "NARRATIVE JOURNAL SUMMARY",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = NaturalClay,
                        letterSpacing = 1.sp
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = narrativeSummary,
                        fontSize = 14.sp,
                        lineHeight = 20.sp,
                        color = NaturalText
                    )
                }
            }
        }

        // Mood Pulse Line Chart via Compose Canvas
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = NaturalPaper)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "ORGANIC MOOD PULSE LINE",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = NaturalSage,
                        letterSpacing = 1.sp
                    )
                    Spacer(modifier = Modifier.height(16.dp))

                    Canvas(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(100.dp)
                    ) {
                        val path = Path().apply {
                            moveTo(0f, size.height * 0.7f)
                            cubicTo(
                                size.width * 0.25f, size.height * 0.2f,
                                size.width * 0.5f, size.height * 0.8f,
                                size.width * 0.75f, size.height * 0.3f
                            )
                            lineTo(size.width, size.height * 0.4f)
                        }
                        drawPath(
                            path = path,
                            color = NaturalClay,
                            style = Stroke(width = 5f)
                        )
                    }
                }
            }
        }

        // Strategic Milestones
        items(strategicMoves) { move ->
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = NaturalPaper)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(text = move.text, fontSize = 14.sp, fontWeight = FontWeight.Medium)
                        Text(text = move.status, fontSize = 12.sp, color = NaturalSage)
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    LinearProgressIndicator(
                        progress = move.progress,
                        modifier = Modifier.fillMaxWidth(),
                        color = NaturalClay,
                        trackColor = NaturalSub
                    )
                }
            }
        }

        // Decision Lab Section
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = NaturalPaper)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "SOCRATIC DECISION LAB",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = NaturalClay,
                        letterSpacing = 1.sp
                    )
                    Spacer(modifier = Modifier.height(12.dp))

                    OutlinedTextField(
                        value = dilemmaInput,
                        onValueChange = { viewModel.updateDilemma(it) },
                        placeholder = { Text("Enter a complex decision or dilemma to analyze...", fontSize = 13.sp) },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp)
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    Button(
                        onClick = { viewModel.runSocraticDecisionAnalysis() },
                        colors = ButtonDefaults.buttonColors(containerColor = NaturalClay),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("Analyze Dilemma (10/10/10 Rule)")
                    }

                    analysisResult?.let { result ->
                        Spacer(modifier = Modifier.height(16.dp))
                        Text(
                            text = result,
                            fontSize = 13.sp,
                            lineHeight = 18.sp,
                            color = NaturalText
                        )
                    }
                }
            }
        }
    }
}
