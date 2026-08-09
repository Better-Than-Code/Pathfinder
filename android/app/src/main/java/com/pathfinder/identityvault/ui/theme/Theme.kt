package com.pathfinder.identityvault.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable

private val LightColorScheme = lightColorScheme(
    primary = NaturalClay,
    secondary = NaturalSage,
    background = NaturalCanvas,
    surface = NaturalPaper,
    onPrimary = NaturalCanvas,
    onSecondary = NaturalCanvas,
    onBackground = NaturalHeading,
    onSurface = NaturalText,
    surfaceVariant = NaturalSub,
    outline = NaturalBorder
)

@Composable
fun PathfinderTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = LightColorScheme,
        content = content
    )
}
