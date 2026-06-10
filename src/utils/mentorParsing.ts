export const parseMentorResponse = (content: string) => {
  // Define structural tags for parsing
  const tagMarkers = ["CORE_INSIGHT", "GUIDANCE", "ANALYSIS"];

  // Helper to remove any lingering tag markers from a string
  const stripTags = (str: string) => {
    let result = str;
    tagMarkers.forEach(tag => {
      // Regex to remove the tag marker and optional colon/whitespace, e.g., "[GUIDANCE]:"
      const regex = new RegExp(`\\[${tag}\\]:?\\s*`, 'gi');
      result = result.replace(regex, '');
    });
    return result.trim();
  };

  // 1. Try to extract using standard tag-based patterns
  const insightMatch = content.match(/\[CORE_INSIGHT\]:?\s*([\s\S]*?)(?=\[GUIDANCE\]|\[ANALYSIS\]|$)/i);
  const guidanceMatch = content.match(/\[GUIDANCE\]:?\s*([\s\S]*?)(?=\[CORE_INSIGHT\]|\[ANALYSIS\]|$)/i);
  const analysisMatch = content.match(/\[ANALYSIS\]:?\s*([\s\S]*?)(?=\[CORE_INSIGHT\]|\[GUIDANCE\]|$)/i);

  if (insightMatch || guidanceMatch || analysisMatch) {
     const rawAnalysis = analysisMatch ? analysisMatch[1] : "";
     const actionsMatch = rawAnalysis.match(/### Strategic Actions\s*([\s\S]*?)(?=###|$)/i);
     const reflectionMatch = rawAnalysis.match(/### A Question for Reflection\s*([\s\S]*?)(?=###|$)/i);

     return {
       insight: insightMatch ? stripTags(insightMatch[1]) : "",
       guidance: insightMatch ? stripTags(insightMatch[1]) : (guidanceMatch ? stripTags(guidanceMatch[1]) : ""),
       analysis: analysisMatch ? stripTags(rawAnalysis) : "",
       actions: actionsMatch ? actionsMatch[1].trim().split('\n')
          .map(line => line.replace(/^[\-\*\d\.\s]+/, '').trim())
          .filter(line => line.length > 5 && line.length < 100).slice(0, 3) : [],
       reflectionQuestion: reflectionMatch ? reflectionMatch[1].trim() : ""
     };
  }

  // 2. If no tags, fall back to "concise conversational" logic, ensuring it's sanitized
  const textWithoutTags = stripTags(content);
  const parts = textWithoutTags.split(/\n\n+/);
  return {
    insight: "",
    guidance: parts[0] || "",
    analysis: "",
    actions: [] as string[],
    reflectionQuestion: ""
  };
};