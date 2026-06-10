import { useState } from "react";
import { Attachment } from "../services/mentorService";

export function useMentorAttachments() {
  const [attachments, setAttachments] = useState<Attachment[]>([]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newAttachments: Attachment[] = [];
    for (const file of Array.from(files) as File[]) {
      const reader = new FileReader();
      const promise = new Promise<Attachment>((resolve) => {
        reader.onload = (event) => {
          const result = event.target?.result as string;
          const base64 = result.split(',')[1];
          resolve({
            mimeType: file.type || "application/octet-stream",
            data: base64,
            name: file.name
          });
        };
        reader.readAsDataURL(file);
      });
      newAttachments.push(await promise);
    }
    setAttachments(prev => [...prev, ...newAttachments]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  return {
    attachments,
    setAttachments,
    handleFileChange,
    removeAttachment
  };
}
