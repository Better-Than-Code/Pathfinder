package com.pathfinder.identityvault.ui.navigation

import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import com.pathfinder.identityvault.ui.screens.*
import com.pathfinder.identityvault.ui.viewmodel.*

@Composable
fun PathfinderNavGraph(
    navController: NavHostController,
    reflectViewModel: ReflectViewModel,
    mentorChatViewModel: MentorChatViewModel,
    memoryVaultViewModel: MemoryVaultViewModel,
    foundationViewModel: FoundationViewModel,
    growthViewModel: GrowthViewModel,
    modifier: Modifier = Modifier
) {
    NavHost(
        navController = navController,
        startDestination = Screen.Reflect.route,
        modifier = modifier
    ) {
        composable(Screen.Reflect.route) {
            ReflectScreen(viewModel = reflectViewModel)
        }
        composable(Screen.MentorChat.route) {
            MentorChatScreen(viewModel = mentorChatViewModel)
        }
        composable(Screen.MemoryVault.route) {
            MemoryVaultScreen(viewModel = memoryVaultViewModel)
        }
        composable(Screen.Foundation.route) {
            FoundationScreen(viewModel = foundationViewModel)
        }
        composable(Screen.Growth.route) {
            GrowthScreen(viewModel = growthViewModel)
        }
    }
}
