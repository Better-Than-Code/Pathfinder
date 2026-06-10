import { useState, useEffect, useMemo } from "react";
import Fuse from "fuse.js";

export function useMemorySearch(newContent: string, category: string) {
  const [bookSuggestions, setBookSuggestions] = useState<{ title: string, authors: string[], description: string }[]>([]);
  const [isBookSearching, setIsBookSearching] = useState(false);
  const [bookSearchError, setBookSearchError] = useState<string | null>(null);

  const fuse = useMemo(() => {
    return new Fuse(bookSuggestions, {
      keys: ["title", "authors"],
      threshold: 0.4,
      includeScore: true
    });
  }, [bookSuggestions]);

  const rankedSuggestions = useMemo(() => {
    if (!newContent.trim() || category !== "book") return bookSuggestions;
    const results = fuse.search(newContent);
    if (results.length > 0) {
      return results.map(r => r.item);
    }
    return bookSuggestions;
  }, [newContent, bookSuggestions, fuse, category]);

  useEffect(() => {
    const searchBooks = async () => {
      if (category !== "book" || !newContent.trim() || newContent.length < 3 || newContent.includes("\n")) {
        setBookSuggestions([]);
        setBookSearchError(null);
        return;
      }

      setIsBookSearching(true);
      setBookSearchError(null);
      try {
        const response = await fetch(`/api/search-books?q=${encodeURIComponent(newContent)}`);
        const data = await response.json();
        if (response.ok) {
          setBookSuggestions(data.books || []);
        } else {
          setBookSearchError(data.error || "Search error");
          setBookSuggestions([]);
        }
      } catch (error) {
        console.error("Book search error:", error);
        setBookSearchError("Connection error");
      } finally {
        setIsBookSearching(false);
      }
    };

    const timeoutId = setTimeout(searchBooks, 1000);
    return () => clearTimeout(timeoutId);
  }, [newContent, category]);

  return {
    bookSuggestions,
    setBookSuggestions,
    isBookSearching,
    bookSearchError,
    rankedSuggestions
  };
}
