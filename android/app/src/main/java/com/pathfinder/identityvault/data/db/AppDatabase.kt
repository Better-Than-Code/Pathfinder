package com.pathfinder.identityvault.data.db

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import com.pathfinder.identityvault.data.db.dao.ChatMessageDao
import com.pathfinder.identityvault.data.db.dao.FocusDao
import com.pathfinder.identityvault.data.db.dao.MemoryDao
import com.pathfinder.identityvault.data.db.dao.PersonDao
import com.pathfinder.identityvault.data.db.entity.ChatMessageEntity
import com.pathfinder.identityvault.data.db.entity.FocusEntity
import com.pathfinder.identityvault.data.db.entity.MemoryEntity
import com.pathfinder.identityvault.data.db.entity.PersonEntity

@Database(
    entities = [
        MemoryEntity::class,
        PersonEntity::class,
        FocusEntity::class,
        ChatMessageEntity::class
    ],
    version = 1,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun memoryDao(): MemoryDao
    abstract fun personDao(): PersonDao
    abstract fun focusDao(): FocusDao
    abstract fun chatMessageDao(): ChatMessageDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getInstance(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "pathfinder_db"
                ).fallbackToDestructiveMigration().build()
                INSTANCE = instance
                instance
            }
        }
    }
}
