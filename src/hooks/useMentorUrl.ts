import { useState } from "react";
import { mentorService } from "../services/mentorService";

export function useMentorUrl(setInput: React.Dispatch<React.SetStateAction<string>>) {
  const [isUrlInputOpen, setIsUrlInputOpen] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [isUrlFetching, setIsUrlFetching] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);

  const handleUrlFetchAndSummarize = async () => {
    let targetUrl = urlInput.trim();
    if (!targetUrl) return;

    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = "https://" + targetUrl;
    }

    setIsUrlFetching(true);
    setUrlError(null);

    try {
      const response = await fetch("/api/fetch-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: targetUrl })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to reach the URL");
      }

      const summary = await mentorService.summarizeWebContent(targetUrl, data.content);
      
      const formattedSummary = `\n\n[Reference URL: ${targetUrl}]\nSummary:\n${summary}\n\n`;
      setInput(prev => {
        const trimmed = prev.trim();
        return trimmed 
          ? `${trimmed}${formattedSummary}` 
          : `I would like to reflect on this webpage I read:\n${formattedSummary}My thoughts and questions about this: `;
      });

      setIsUrlInputOpen(false);
      setUrlInput("");
    } catch (err: any) {
      console.error("URL Summarization Error:", err);
      setUrlError(err instanceof Error ? err.message : "An unexpected error occurred while fetching the URL.");
    } finally {
      setIsUrlFetching(false);
    }
  };

  return {
    isUrlInputOpen,
    setIsUrlInputOpen,
    urlInput,
    setUrlInput,
    isUrlFetching,
    urlError,
    setUrlError,
    handleUrlFetchAndSummarize
  };
}
