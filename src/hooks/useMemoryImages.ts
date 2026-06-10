import { useState } from "react";
import { memoryService, Memory } from "../services/memoryService";

export function useMemoryImages(setMemories: (updater: (prev: Memory[]) => Memory[]) => void) {
  const [imagePromptModal, setImagePromptModal] = useState<{ memo: Memory; prompt: string } | null>(null);
  const [generatingImageUrl, setGeneratingImageUrl] = useState<string | null>(null);

  const handleGenerateImage = (memo: Memory) => {
    let prompt = `A visual representation of: ${memo.content}`;

    switch (memo.category) {
      case "goal":
        prompt = `A visual representation of achieving the goal: ${memo.content}`;
        break;
      case "personal":
        prompt = `A visual representation reflecting this part of my identity: ${memo.content}`;
        break;
      case "lesson":
        prompt = `A visual representation of this lesson: ${memo.content}`;
        break;
      case "value":
        prompt = `A visual representation of the value: ${memo.content}`;
        break;
      case "book":
        try {
          const parsed = JSON.parse(memo.content);
          prompt = `A visual illustration based on the book "${parsed.title}" by ${parsed.author} about: ${parsed.insight}`;
        } catch {
          prompt = `A visual representation inspired by this book: ${memo.content}`;
        }
        break;
      case "wisdom":
        prompt = `A visual representation of this piece of wisdom: "${memo.content}"`;
        break;
    }
    
    setImagePromptModal({ memo, prompt });
  };

  const confirmGenerateImage = async () => {
    if (!imagePromptModal) return;
    const { memo, prompt } = imagePromptModal;
    setImagePromptModal(null);
    setGeneratingImageUrl(memo.id);
    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Image generation failed");
      }
      
      const data = await response.json();
      const imageUrl = data.imageUrl.startsWith("http") 
        ? data.imageUrl 
        : `data:image/png;base64,${data.imageUrl}`;
      
      memoryService.upsertMemory(memo.id, memo.content, memo.category, imageUrl);
      setMemories(prev => prev.map(m => m.id === memo.id ? { ...m, imageUrl } : m));
    } catch (error: any) {
      console.error("Image generation failed:", error);
      alert(error.message || "Image generation failed. Please try again.");
    } finally {
      setGeneratingImageUrl(null);
    }
  };

  return {
    imagePromptModal,
    setImagePromptModal,
    generatingImageUrl,
    handleGenerateImage,
    confirmGenerateImage
  };
}
