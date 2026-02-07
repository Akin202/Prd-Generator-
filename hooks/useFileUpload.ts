import { useState, useRef, useCallback } from 'react';
import { FILE_TYPES } from '../utils/constants';

export interface PendingAttachment {
  file: File;
  base64?: string;
  content?: string;
}

interface UseFileUploadReturn {
  pendingAttachments: PendingAttachment[];
  fileInputRef: React.RefObject<HTMLInputElement>;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  removeAttachment: (index: number) => void;
  clearAttachments: () => void;
  triggerFileSelect: () => void;
}

export function useFileUpload(): UseFileUploadReturn {
  const [pendingAttachments, setPendingAttachments] = useState<PendingAttachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    
    for (const file of files) {
      const isText = file.type.startsWith('text/') || 
                     FILE_TYPES.text.some(ext => file.name.endsWith(ext));
      
      const isSupportedBinary = (FILE_TYPES.inline as readonly string[]).includes(file.type);

      if (isText) {
        const text = await file.text();
        setPendingAttachments(prev => [...prev, { file, content: text }]);
      } else if (isSupportedBinary) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPendingAttachments(prev => [...prev, { file, base64: reader.result as string }]);
        };
        reader.readAsDataURL(file);
      } else {
        // Try to read as text for unknown types
        try {
          const text = await file.text();
          setPendingAttachments(prev => [...prev, { file, content: text }]);
        } catch {
          alert(`File type ${file.type || 'unknown'} is not supported for upload.`);
        }
      }
    }
    
    // Reset the input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const removeAttachment = useCallback((index: number) => {
    setPendingAttachments(prev => prev.filter((_, idx) => idx !== index));
  }, []);

  const clearAttachments = useCallback(() => {
    setPendingAttachments([]);
  }, []);

  const triggerFileSelect = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return {
    pendingAttachments,
    fileInputRef,
    handleFileChange,
    removeAttachment,
    clearAttachments,
    triggerFileSelect,
  };
}
