import { useState } from "react";
import { mentorService } from "../services/mentorService";
import { Message } from "../App";
import { getFriendlyErrorMessage } from "./useMentorEngine";

export function useMentorArchive() {
  const [isArchiving, setIsArchiving] = useState(false);
  const [archiveProgress, setArchiveProgress] = useState<{ message: string; percent: number } | null>(null);
  const [archiveError, setArchiveError] = useState<string | null>(null);
  const [showArchivedNote, setShowArchivedNote] = useState(false);
  const [startFreshAfterCommit, setStartFreshAfterCommit] = useState(false);

  const [autoExtracted, setAutoExtracted] = useState<{
    goals: (string | { text: string; isNew: boolean })[];
    people: { name: string; description: string; isNew?: boolean }[];
    events: { title: string; dateOrTime?: string; description: string; isNew?: boolean }[];
    habits: (string | { text: string; isNew: boolean })[];
    media: { title: string; authorOrCreator?: string; type?: string; insight?: string; isNew?: boolean }[];
    backstory?: { detail: string; categoryType: string; isNew?: boolean }[];
  } | null>(null);

  const [pendingAction, setPendingAction] = useState<{ type: 'archive' | 'delete', index: number } | null>(null);

  const archiveSession = async (
    sessionToArchive: Message[],
    onSuccess?: () => void,
    onEmptyOrFail?: () => void
  ) => {
    setIsArchiving(true);
    setArchiveProgress({ message: "Initializing memory extraction...", percent: 5 });
    setAutoExtracted(null);
    try {
      setArchiveError(null);
      const parsedResults = await mentorService.summarizeAndStoreSession(sessionToArchive, (msg, pct) => {
        setArchiveProgress({ message: msg, percent: pct });
      });
      if (parsedResults && (
        (parsedResults.goals && parsedResults.goals.length > 0) ||
        (parsedResults.people && parsedResults.people.length > 0) ||
        (parsedResults.events && parsedResults.events.length > 0) ||
        (parsedResults.habits && parsedResults.habits.length > 0) ||
        (parsedResults.media && parsedResults.media.length > 0) ||
        (parsedResults.backstory && parsedResults.backstory.length > 0)
      )) {
        setAutoExtracted(parsedResults);
        if (onSuccess) onSuccess();
      } else {
        setShowArchivedNote(true);
        setTimeout(() => setShowArchivedNote(false), 3000);
        if (onEmptyOrFail) onEmptyOrFail();
      }
    } catch (error: any) {
      console.error("Archive error details:", error);
      setArchiveError(getFriendlyErrorMessage(error));
      setTimeout(() => setArchiveError(null), 8000);
      if (onEmptyOrFail) onEmptyOrFail();
    } finally {
      setIsArchiving(false);
      setArchiveProgress(null);
    }
  };

  return {
    isArchiving,
    archiveProgress,
    archiveError,
    setArchiveError,
    showArchivedNote,
    setShowArchivedNote,
    startFreshAfterCommit,
    setStartFreshAfterCommit,
    autoExtracted,
    setAutoExtracted,
    pendingAction,
    setPendingAction,
    archiveSession
  };
}
