package com.pathfinder.identityvault.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.pathfinder.identityvault.ui.theme.*
import com.pathfinder.identityvault.ui.viewmodel.FoundationViewModel

@Composable
fun FoundationScreen(viewModel: FoundationViewModel) {
    val profile by viewModel.userProfile.collectAsState()
    val socialCircle by viewModel.socialCircle.collectAsState()

    var activeTab by remember { mutableStateOf(0) }
    val tabs = listOf("Identity", "Roles", "Social Matrix", "Living Chronicle")

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(NaturalCanvas)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Header
        item {
            Column {
                Text(
                    text = "Foundation Vault",
                    fontSize = 28.sp,
                    fontWeight = FontWeight.Bold,
                    fontFamily = FontFamily.Serif,
                    color = NaturalHeading
                )
                Text(
                    text = "Core identity, social matrix & living chronicle",
                    fontSize = 14.sp,
                    color = NaturalMuted
                )
            }
        }

        // Sub-Tab Row
        item {
            TabRow(selectedTabIndex = activeTab, containerColor = NaturalPaper) {
                tabs.forEachIndexed { index, title ->
                    Tab(
                        selected = activeTab == index,
                        onClick = { activeTab = index },
                        text = { Text(title, fontSize = 12.sp) }
                    )
                }
            }
        }

        when (activeTab) {
            0 -> {
                // Identity & Mission
                item {
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(16.dp),
                        colors = CardDefaults.cardColors(containerColor = NaturalPaper)
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text(
                                text = "CORE MISSION STATEMENT",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = NaturalClay,
                                letterSpacing = 1.sp
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = profile.missionStatement,
                                fontSize = 15.sp,
                                lineHeight = 22.sp,
                                color = NaturalText
                            )

                            Spacer(modifier = Modifier.height(16.dp))
                            Text(
                                text = "BIOLOGICAL ANCHORS",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = NaturalSage,
                                letterSpacing = 1.sp
                            )
                            Spacer(modifier = Modifier.height(6.dp))
                            Text("Chronotype: ${profile.chronotype}", fontSize = 13.sp, color = NaturalText)
                            Text("Sleep Target: ${profile.sleepGoal} hrs", fontSize = 13.sp, color = NaturalText)
                            Text("Coffee Limit: ${profile.coffeeLimit}", fontSize = 13.sp, color = NaturalText)
                        }
                    }
                }
            }
            1 -> {
                // Life Roles
                items(profile.roles) { role ->
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = NaturalPaper)
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Text(
                                text = "PRIORITY ${role.priority}: ${role.title.uppercase()}",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = NaturalSage
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(text = role.description, fontSize = 14.sp, color = NaturalText)
                        }
                    }
                }
            }
            2 -> {
                // Social Matrix
                items(socialCircle) { person ->
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = NaturalPaper)
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Text(
                                text = "${person.name} (${person.tag.uppercase()})",
                                fontSize = 15.sp,
                                fontWeight = FontWeight.Bold,
                                color = NaturalHeading
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(text = person.context, fontSize = 13.sp, color = NaturalText)
                        }
                    }
                }
            }
            3 -> {
                // Living Chronicle Timeline
                item {
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(16.dp),
                        colors = CardDefaults.cardColors(containerColor = NaturalPaper)
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text(
                                text = "LIVING CHRONICLE TIMELINE",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = NaturalClay,
                                letterSpacing = 1.sp
                            )
                            Spacer(modifier = Modifier.height(12.dp))
                            Text("• 2026: Implemented native Android Jetpack Compose architecture.", fontSize = 13.sp)
                            Spacer(modifier = Modifier.height(6.dp))
                            Text("• 2026: Established Pathfinder local-first identity vault.", fontSize = 13.sp)
                        }
                    }
                }
            }
        }
    }
}
