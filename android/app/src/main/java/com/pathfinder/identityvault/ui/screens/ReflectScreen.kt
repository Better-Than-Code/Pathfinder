package com.pathfinder.identityvault.ui.screens

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.RadioButtonUnchecked
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.pathfinder.identityvault.domain.model.MoodPillar
import com.pathfinder.identityvault.ui.theme.*
import com.pathfinder.identityvault.ui.viewmodel.ReflectViewModel

@Composable
fun ReflectScreen(viewModel: ReflectViewModel) {
    val selectedMood by viewModel.selectedMood.collectAsState()
    val focusItems by viewModel.focusItems.collectAsState()
    val dailyBriefing by viewModel.dailyBriefing.collectAsState()
    var newFocusText by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(NaturalCanvas)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp)
    ) {
        // Top Title Header
        item {
            Column {
                Text(
                    text = "Reflect & Align",
                    fontSize = 28.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Serif,
                    color = NaturalHeading
                )
                Text(
                    text = "Daily morning briefing & focus alignment",
                    fontSize = 14.sp,
                    color = NaturalMuted
                )
            }
        }

        // Daily Briefing Card
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = NaturalPaper)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "DAILY BRIEFING",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = NaturalClay,
                        letterSpacing = 1.sp
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = dailyBriefing,
                        fontSize = 15.sp,
                        lineHeight = 22.sp,
                        color = NaturalText
                    )
                }
            }
        }

        // Mood Tracker Row
        item {
            Column {
                Text(
                    text = "EMOTIONAL STATE",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = NaturalMuted,
                    letterSpacing = 1.sp
                )
                Spacer(modifier = Modifier.height(8.dp))
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    items(MoodPillar.entries.toTypedArray()) { mood ->
                        val isSelected = selectedMood == mood
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(20.dp))
                                .background(if (isSelected) NaturalClay else NaturalSub)
                                .clickable { viewModel.selectMood(mood) }
                                .padding(horizontal = 16.dp, vertical = 8.dp)
                        ) {
                            Text(
                                text = mood.label,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Medium,
                                color = if (isSelected) Color.White else NaturalText
                            )
                        }
                    }
                }
            }
        }

        // Focus Manager Section
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = NaturalPaper)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "FOCUS MANAGER & DAILY STREAK",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = NaturalSage,
                        letterSpacing = 1.sp
                    )
                    Spacer(modifier = Modifier.height(12.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedTextField(
                            value = newFocusText,
                            onValueChange = { newFocusText = it },
                            placeholder = { Text("Add daily focus priority...", fontSize = 14.sp) },
                            modifier = Modifier.weight(1f),
                            singleLine = true,
                            shape = RoundedCornerShape(12.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        IconButton(
                            onClick = {
                                viewModel.addFocusItem(newFocusText)
                                newFocusText = ""
                            },
                            modifier = Modifier
                                .clip(CircleShape)
                                .background(NaturalClay)
                        ) {
                            Icon(Icons.Default.Add, contentDescription = "Add", tint = Color.White)
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    focusItems.forEach { item ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { viewModel.toggleFocusItem(item) }
                                .padding(vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = if (item.completed) Icons.Default.CheckCircle else Icons.Default.RadioButtonUnchecked,
                                contentDescription = "Toggle",
                                tint = if (item.completed) NaturalSage else NaturalMuted
                            )
                            Spacer(modifier = Modifier.width(12.dp))
                            Text(
                                text = item.text,
                                fontSize = 14.sp,
                                color = if (item.completed) NaturalMuted else NaturalText,
                                modifier = Modifier.weight(1f)
                            )
                            if (item.streak > 0) {
                                Text(
                                    text = "🔥 ${item.streak}d",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = NaturalClay
                                )
                            }
                        }
                    }
                }
            }
        }

        // Animated Breathing Meditation Guide
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = NaturalPaper)
            ) {
                Column(
                    modifier = Modifier.padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = "BREATHING & GROUNDING LOOP",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = NaturalMuted,
                        letterSpacing = 1.sp
                    )
                    Spacer(modifier = Modifier.height(16.dp))

                    val transition = rememberInfiniteTransition(label = "breathing")
                    val radius by transition.animateFloat(
                        initialValue = 40f,
                        targetValue = 90f,
                        animationSpec = infiniteRepeatable(
                            animation = tween(durationMillis = 4000, easing = FastOutSlowInEasing),
                            repeatMode = RepeatMode.Reverse
                        ),
                        label = "radius"
                    )

                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier.size(200.dp)
                    ) {
                        Canvas(modifier = Modifier.fillMaxSize()) {
                            drawCircle(
                                color = NaturalSage.copy(alpha = 0.3f),
                                radius = radius * 2
                            )
                            drawCircle(
                                color = NaturalClay.copy(alpha = 0.5f),
                                radius = radius * 1.3f
                            )
                        }
                        Text(
                            text = if (radius > 65f) "Inhale..." else "Exhale...",
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Medium,
                            fontFamily = FontFamily.Serif,
                            color = NaturalHeading
                        )
                    }
                }
            }
        }
    }
}
