const fs = require('fs');

let vault = fs.readFileSync('src/components/MemoryVault.tsx', 'utf8');

// Replace the hook states to use useMemoryImages
const imagePromptModalMatch = vault.match(/const \[imagePromptModal, setImagePromptModal\] = useState.*?;\n/);
const generatingImageMatch = vault.match(/const \[generatingImageUrl, setGeneratingImageUrl\] = useState.*?;\n/);
const handleGenerateMatch = vault.match(/const handleGenerateImage = \([\s\S]*?setImagePromptModal\({ memo, prompt }\);\n  };\n/);
const confirmGenerateMatch = vault.match(/const confirmGenerateImage = async \(\) => \{[\s\S]*?\}\n  };\n/);

vault = vault.replace(imagePromptModalMatch ? imagePromptModalMatch[0] : "", "");
vault = vault.replace(generatingImageMatch ? generatingImageMatch[0] : "", "");
vault = vault.replace(handleGenerateMatch ? handleGenerateMatch[0] : "", "");
vault = vault.replace(confirmGenerateMatch ? confirmGenerateMatch[0] : "", "");

// Remove the left section form and states:
const statesToRemove = [
  "const [newContent, setNewContent] = useState(\"\");",
  "const [category, setCategory] = useState<Memory[\"category\"]>(\"personal\");",
  "const [subCategory, setSubCategory] = useState(\"\");",
  "const [tagsInput, setTagsInput] = useState(\"\");",
  "const [isAdding, setIsAdding] = useState(false);",
  "const [bookData, setBookData] = useState({ title: \"\", author: \"\", insight: \"\", link: \"\" });",
  "const [url, setUrl] = useState(\"\");",
  "const [isUrlLoading, setIsUrlLoading] = useState(false);",
  "const [urlError, setUrlError] = useState<string | null>(null);",
  "const [bookSuggestions, setBookSuggestions] = useState<{ title: string, authors: string[], description: string }[]>([]);",
  "const [isBookSearching, setIsBookSearching] = useState(false);",
  "const [bookSearchError, setBookSearchError] = useState<string | null>(null);",
  "const [pendingSummary, setPendingSummary] = useState<{ source: string, content: string } | null>(null);",
  "const [pendingResume, setPendingResume] = useState<{ source: string, content: string } | null>(null);",
  "const textareaRef = useRef<HTMLTextAreaElement>(null);"
];

statesToRemove.forEach(state => {
  vault = vault.replace(new RegExp(state.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\n'), "");
});

// Remove useMemos and functions related to form
vault = vault.replace(/const fuse = useMemo\(\(\) => \{[\s\S]*?\}\n  \}, \[bookSuggestions\]\);\n/, "");
vault = vault.replace(/const rankedSuggestions = useMemo\(\(\) => \{[\s\S]*?\}\n  \}, \[newContent, bookSuggestions, fuse, category\]\);\n/, "");
vault = vault.replace(/const isDuplicate = useMemo\(\(\) => \{[\s\S]*?\}\n  \}, \[newContent, category, bookData\]\);\n/, "");

// searchBooks useEffect
vault = vault.replace(/useEffect\(\(\) => \{\n    const searchBooks = async \(\) => \{[\s\S]*?return \(\) => clearTimeout\(timeoutId\);\n  \}, \[newContent, category\]\);\n/, "");
vault = vault.replace(/const handleSave = \(\) => \{[\s\S]*?setIsAdding\(false\);\n  };\n/, "");
vault = vault.replace(/const handleConfirmSummary = async \(\) => \{[\s\S]*?setPendingSummary\(null\);\n    \}\n  \};\n/, "");
vault = vault.replace(/const handleConfirmResume = \(\) => \{[\s\S]*?\}, 100\);\n  \};\n/, "");
vault = vault.replace(/const handleUrlGrounding = async \(\) => \{[\s\S]*?setIsUrlLoading\(false\);\n    \}\n  \};\n/, "");
vault = vault.replace(/const handleFileUpload = async \(e: React.ChangeEvent<HTMLInputElement>\) => \{[\s\S]*?\}\n  \};\n/, "");

// Replaces the form div
const formDivPattern = /\{\/\* Memory Form \/ File Upload \*\/\}\n[\s\S]*?\{\/\* Memory List \*\/\}/;
const replacement = `{/* Memory Form / File Upload */}\n        <MemoryEditorModal setMemories={setMemories} />\n\n        {/* Memory List */}`;
vault = vault.replace(formDivPattern, replacement);

const pendingResumeModalMatch = /\{pendingResume && \([\s\S]*?\}[\s\S]*?\)\}/;
const pendingSummaryModalMatch = /\{pendingSummary && \([\s\S]*?\}[\s\S]*?\)\}/;
const imageModalMatch = /\{imagePromptModal && \([\s\S]*?\}[\s\S]*?\)\}/;

vault = vault.replace(pendingResumeModalMatch, "");
vault = vault.replace(pendingSummaryModalMatch, "");

vault = "import { useMemoryImages } from '../hooks/useMemoryImages';\nimport MemoryEditorModal from './MemoryVault/MemoryEditorModal';\n" + vault;

// add image hook call
vault = vault.replace("const [deletedMemory, setDeletedMemory] = useState<Memory | null>(null);", "const [deletedMemory, setDeletedMemory] = useState<Memory | null>(null);\n  const { imagePromptModal, setImagePromptModal, generatingImageUrl, handleGenerateImage, confirmGenerateImage } = useMemoryImages(setMemories);");

fs.writeFileSync('src/components/MemoryVault.tsx', vault);
console.log("Extracted editor modal correctly");
