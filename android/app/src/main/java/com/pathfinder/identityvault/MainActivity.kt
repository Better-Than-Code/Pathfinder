package com.pathfinder.identityvault

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.pathfinder.identityvault.ui.navigation.PathfinderNavGraph
import com.pathfinder.identityvault.ui.navigation.Screen
import com.pathfinder.identityvault.ui.theme.NaturalCanvas
import com.pathfinder.identityvault.ui.theme.NaturalClay
import com.pathfinder.identityvault.ui.theme.NaturalMuted
import com.pathfinder.identityvault.ui.theme.NaturalPaper
import com.pathfinder.identityvault.ui.theme.PathfinderTheme
import com.pathfinder.identityvault.ui.viewmodel.*

class MainActivity : ComponentActivity() {

    private val reflectViewModel: ReflectViewModel by viewModels()
    private val mentorChatViewModel: MentorChatViewModel by viewModels()
    private val memoryVaultViewModel: MemoryVaultViewModel by viewModels()
    private val foundationViewModel: FoundationViewModel by viewModels()
    private val growthViewModel: GrowthViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            PathfinderTheme {
                MainAppStructure(
                    reflectViewModel = reflectViewModel,
                    mentorChatViewModel = mentorChatViewModel,
                    memoryVaultViewModel = memoryVaultViewModel,
                    foundationViewModel = foundationViewModel,
                    growthViewModel = growthViewModel
                )
            }
        }
    }
}

@Composable
fun MainAppStructure(
    reflectViewModel: ReflectViewModel,
    mentorChatViewModel: MentorChatViewModel,
    memoryVaultViewModel: MemoryVaultViewModel,
    foundationViewModel: FoundationViewModel,
    growthViewModel: GrowthViewModel
) {
    val navController = rememberNavController()
    val screens = listOf(
        Screen.Reflect,
        Screen.MentorChat,
        Screen.MemoryVault,
        Screen.Foundation,
        Screen.Growth
    )

    Scaffold(
        containerColor = NaturalCanvas,
        bottomBar = {
            NavigationBar(containerColor = NaturalPaper) {
                val navBackStackEntry by navController.currentBackStackEntryAsState()
                val currentRoute = navBackStackEntry?.destination?.route

                screens.forEach { screen ->
                    NavigationBarItem(
                        icon = { Icon(screen.icon, contentDescription = screen.title) },
                        label = { Text(screen.title) },
                        selected = currentRoute == screen.route,
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = NaturalClay,
                            selectedTextColor = NaturalClay,
                            unselectedIconColor = NaturalMuted,
                            unselectedTextColor = NaturalMuted
                        ),
                        onClick = {
                            navController.navigate(screen.route) {
                                popUpTo(navController.graph.findStartDestination().id) {
                                    saveState = true
                                }
                                launchSingleTop = true
                                restoreState = true
                            }
                        }
                    )
                }
            }
        }
    ) { innerPadding ->
        PathfinderNavGraph(
            navController = navController,
            reflectViewModel = reflectViewModel,
            mentorChatViewModel = mentorChatViewModel,
            memoryVaultViewModel = memoryVaultViewModel,
            foundationViewModel = foundationViewModel,
            growthViewModel = growthViewModel,
            modifier = Modifier.padding(innerPadding)
        )
    }
}
