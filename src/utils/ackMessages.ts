export type AckActivity = 'focus' | 'journal' | 'chat' | 'growth' | 'vault' | 'system' | 'mood';
export type AckTone = 'supportive' | 'analytical' | 'celebratory' | 'neutral';

const MESSAGE_LIBRARY: Record<AckActivity, Record<AckTone, string[]>> = {
  focus: {
    supportive: [
      "Focus logged. I'm here if you hit any roadblocks today.",
      "Intention set. Keep your mind clear and your path steady.",
      "Your daily anchor is secured.",
      "Clarity achieved. I'll hold this space for you."
    ],
    analytical: [
      "Primary objective recorded. System aligned.",
      "Focus established. Calibration complete.",
      "Priority processed."
    ],
    celebratory: [
      "A great start! Intention locked in.",
      "Momentum initiated. You're ready to go!"
    ],
    neutral: [
      "Focus logged."
    ]
  },
  journal: {
    supportive: [
      "Reflection recorded. The vault receives your insight.",
      "Your thoughts have been gracefully archived.",
      "Perspective aligned and safely stored."
    ],
    analytical: [
      "Entry processed and integrated into core memory.",
      "Reflection added to the chronological matrix.",
      "Data point securely archived."
    ],
    celebratory: [
      "A valuable insight gained today!",
      "Beautiful reflection. Added to your growing history."
    ],
    neutral: [
      "Journal updated."
    ]
  },
  chat: {
    supportive: [
      "Dialogue closed. Let these words settle.",
      "Mentor session archived. Return when you need guidance."
    ],
    analytical: [
      "Conversation parameters saved. Deep logic suspended.",
      "Dialogue stream formally terminated."
    ],
    celebratory: [
      "A profound exchange! Insights secured.",
      "Great session today. Moving forward."
    ],
    neutral: [
      "Chat session ended."
    ]
  },
  growth: {
    supportive: [
      "Milestone acknowledged. Progress is compounding.",
      "Growth documented. You are building momentum."
    ],
    analytical: [
      "Evolution metric captured.",
      "Strategic shift successfully recorded."
    ],
    celebratory: [
      "Outstanding achievement! Your path deepens.",
      "An excellent milestone unlocked."
    ],
    neutral: [
      "Growth logged."
    ]
  },
  vault: {
    supportive: [
      "Vault expanded. Your memories are safe here.",
      "Echo captured. The matrix grows richer."
    ],
    analytical: [
      "Entity stored in persistent memory.",
      "Vault integration successful."
    ],
    celebratory: [
      "A new gem added to the collection!",
      "Rich context added. The vault glows brighter."
    ],
    neutral: [
      "Vault updated."
    ]
  },
  mood: {
    supportive: [
      "Feeling acknowledged. Honor where you are today.",
      "Emotional state logged. Your awareness is growing.",
      "Noted. Remember to breathe and take it step by step."
    ],
    analytical: [
      "Emotional telemetry recorded.",
      "State vector updated.",
      "Frequency state captured."
    ],
    celebratory: [
      "Awareness leveled up! Great job checking in.",
      "Beautiful! Your emotional intelligence is expanding."
    ],
    neutral: [
      "Mood tracked."
    ]
  },
  system: {
    supportive: [
      "Your configuration has been gently updated."
    ],
    analytical: [
      "System parameters updated.",
      "State modified successfully."
    ],
    celebratory: [
      "All systems optimized and ready!"
    ],
    neutral: [
      "Settings saved."
    ]
  }
};

/**
 * Generates a sophisticated, context-aware acknowledgement message. 
 */
export function generateAckMessage(activity: AckActivity, tone: AckTone): string {
  const options = MESSAGE_LIBRARY[activity][tone];
  if (!options || options.length === 0) {
    // Fallback if not mapped
    return `Action recorded: ${activity}.`;
  }
  
  // Return a random option from the array
  const randomIndex = Math.floor(Math.random() * options.length);
  return options[randomIndex];
}
