package com.pathfinder.identityvault.ui.navigation

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.ChatBubbleOutline
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.PersonOutline
import androidx.compose.material.icons.filled.Psychology
import androidx.compose.ui.graphics.vector.ImageVector

sealed class Screen(val route: String, val title: String, val icon: ImageVector) {
    object Reflect : Screen("reflect", "Reflect", Icons.Default.Home)
    object MentorChat : Screen("chat", "Mentor", Icons.Default.ChatBubbleOutline)
    object MemoryVault : Screen("vault", "Vault", Icons.Default.AutoAwesome)
    object Foundation : Screen("foundation", "Foundation", Icons.Default.PersonOutline)
    object Growth : Screen("growth", "Growth", Icons.Default.Psychology)
}
