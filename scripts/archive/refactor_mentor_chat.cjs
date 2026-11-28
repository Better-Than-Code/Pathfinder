const fs = require('fs');

let input = fs.readFileSync('src/components/MentorChat.tsx', 'utf8');

const imports = `import { useMentorUrl } from '../hooks/useMentorUrl';
import { useMentorAttachments } from '../hooks/useMentorAttachments';
import { useMentorArchive } from '../hooks/useMentorArchive';
import { useMentorEngine, getFriendlyErrorMessage } from '../hooks/useMentorEngine';
`;

input = input.replace('import { getMoodById, MOODS } from "../constants";', imports + '\nimport { getMoodById, MOODS } from "../constants";');

// Remove states that are now in hooks:
const statesToRemove = [
  '  const [isUrlInputOpen, setIsUrlInputOpen] = useState(false);\n',
  '  const [urlInput, setUrlInput] = useState("");\n',
  '  const [isUrlFetching, setIsUrlFetching] = useState(false);\n',
  '  const [urlError, setUrlError] = useState<string | null>(null);\n',
  '  const [isArchiving, setIsArchiving] = useState(false);\n',
  '  const [archiveProgress, setArchiveProgress] = useState<{ message: string; percent: number } | null>(null);\n',
  '  const [isReadingContext, setIsReadingContext] = useState(false);\n',
  '  const [showArchivedNote, setShowArchivedNote] = useState(false);\n',
  '  const [archiveError, setArchiveError] = useState<string | null>(null);\n',
  '  const [startFreshAfterCommit, setStartFreshAfterCommit] = useState(false);\n',
  '  const [attachments, setAttachments] = useState<Attachment[]>([]);\n',
  '  const [resonanceMemories, setResonanceMemories] = useState<Memory[]>([]);\n',
  '  const [isResonanceOpen, setIsResonanceOpen] = useState(false);\n',
  '  const [newSessionSuccess, setNewSessionSuccess] = useState(false);\n',
  '  const [sendSuccess, setSendSuccess] = useState(false);\n',
  '  const [showNewSessionConfirm, setShowNewSessionConfirm] = useState(false);\n',
  '  const [sessionHistory, setSessionHistory] = useState<Message[][]>(mentorService.getSessionHistory() as Message[][]);\n',
  '  const [deletedSession, setDeletedSession] = useState<{ index: number, session: Message[] } | null>(null);\n',
  '  const [pendingAction, setPendingAction] = useState<{ type: \'archive\' | \'delete\', index: number } | null>(null);\n',
  /  const \[autoExtracted, setAutoExtracted\] = useState[\s\S]*?\} \| null>\(null\);\n/
];

for (const s of statesToRemove) {
  input = input.replace(s, '');
}

// Replace getFriendlyErrorMessage function definition
input = input.replace(/  const getFriendlyErrorMessage = \([\s\S]*?  \};\n\n/, '');

// Replace handleDeleteSession
input = input.replace(/  const handleDeleteSession = \([\s\S]*?  \};\n\n/, '');

// Replace handleUndeleteSession
input = input.replace(/  const handleUndeleteSession = \([\s\S]*?  \};\n\n/, '');

// Replace handleArchivePastSession
input = input.replace(/  const handleArchivePastSession = async \([\s\S]*?  \};\n\n/, 
`  const handleArchivePastSession = async (session: Message[], index: number) => {
    await archiveSession(session);
  };\n\n`);

// Replace handleFileChange
input = input.replace(/  const handleFileChange = async \([\s\S]*?  \};\n\n/, '');

// Replace removeAttachment
input = input.replace(/  const removeAttachment = \([\s\S]*?  \};\n\n/, '');

// Replace handleUrlFetchAndSummarize
input = input.replace(/  const handleUrlFetchAndSummarize = async \([\s\S]*?  \};\n\n/, '');

// Replace onSend
input = input.replace(/  const onSend = React\.useCallback\(async \([\s\S]*?webSearchActive\]\);\n\n/, 
`  const onSendLocal = React.useCallback(async (overrideMessage?: string) => {
    await onSend(input, attachments, webSearchActive, setInput, setAttachments, setWebSearchActive, overrideMessage);
  }, [input, attachments, webSearchActive, onSend, setInput, setAttachments, setWebSearchActive]);\n\n`);

// Adjust onSendRetry to use onSendLocal
input = input.replace(/  const onSendRetry = React\.useCallback\(\(content: string\) => \{\n    onSend\(content\);\n  \}, \[onSend\]\);\n\n/, 
`  const onSendRetry = React.useCallback((content: string) => {
    onSendLocal(content);
  }, [onSendLocal]);\n\n`);

// Replace handleArchive
input = input.replace(/  const handleArchive = async \(\) => \{[\s\S]*?  \};\n\n/, 
`  const handleArchive = async () => {
    if (messages.length < 3 || isArchiving) return;
    setStartFreshAfterCommit(false);
    await archiveSession(messages);
  };\n\n`);

// Replace startFreshSession
input = input.replace(/  const startFreshSession = async \(\) => \{[\s\S]*?  \};\n\n/, 
`  const startFreshSessionLocal = async () => {
    await startFreshSession(setActiveSubTab);
  };\n\n`);

// Replace handleNewSession
input = input.replace(/  const handleNewSession = \(\) => \{[\s\S]*?  \};\n\n/, 
`  const handleNewSession = () => {
    const hasUserResponse = messages.some(m => m.role === 'user');
    if (hasUserResponse) {
      setShowNewSessionConfirm(true);
    } else {
      startFreshSessionLocal();
    }
  };\n\n`);

// Replace handleArchiveAndNew
input = input.replace(/  const handleArchiveAndNew = async \(\) => \{[\s\S]*?  \};\n\n/, 
`  const handleArchiveAndNew = async () => {
    await archiveSession(messages, () => {
      setStartFreshAfterCommit(true);
    }, () => {
      startFreshSessionLocal();
    });
  };\n\n`);

// Add hook calls at the top of the component
const hookCalls = `
  const { isUrlInputOpen, setIsUrlInputOpen, urlInput, setUrlInput, isUrlFetching, urlError, setUrlError, handleUrlFetchAndSummarize } = useMentorUrl(setInput);
  const { attachments, setAttachments, handleFileChange, removeAttachment } = useMentorAttachments();
  const { isArchiving, archiveProgress, archiveError, setArchiveError, showArchivedNote, setShowArchivedNote, startFreshAfterCommit, setStartFreshAfterCommit, autoExtracted, setAutoExtracted, pendingAction, setPendingAction, archiveSession } = useMentorArchive();
  const { resonanceMemories, isResonanceOpen, setIsResonanceOpen, isReadingContext, sendSuccess, newSessionSuccess, showNewSessionConfirm, setShowNewSessionConfirm, sessionHistory, setSessionHistory, deletedSession, handleDeleteSession, handleUndeleteSession, startFreshSession, onSend } = useMentorEngine(messages, setMessages, isLoading, setIsLoading, handleSendMessage);
`;

input = input.replace('  const [input, setInput] = useState("");\n', hookCalls + '\n  const [input, setInput] = useState("");\n');

// Replace startFreshSession with startFreshSessionLocal in AutoExtractModal passing
input = input.replace(/startFreshSession=\{startFreshSession\}/g, 'startFreshSession={startFreshSessionLocal}');

// Replace onSend with onSendLocal
input = input.replace(/onSend=\{onSend\}/g, 'onSend={onSendLocal}');

// And the effect `messages.length === 1 && ... startFreshSession()` inside handleArchiveAndNew or useEffect won't have problem? wait, the `useEffect` uses `setIsLoading`, we should ensure `setIsLoading` is used properly.
input = input.replace(/onSend(content)/g, 'onSendLocal(content)'); // Not strictly necessary since onSendRetry does onSendLocal

fs.writeFileSync('src/components/MentorChat.tsx', input);

console.log("Replaced successfully!");
