import { useState, useRef, useCallback } from 'react';

interface UseRecordingOptions {
  onTranscribe: (audioBlob: Blob) => Promise<string>;
  onTranscriptReady?: (transcript: string) => void;
}

interface UseRecordingReturn {
  isRecording: boolean;
  isTranscribing: boolean;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  toggleRecording: () => Promise<void>;
}

export function useRecording({ 
  onTranscribe, 
  onTranscriptReady 
}: UseRecordingOptions): UseRecordingReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      
      recorder.ondataavailable = (e: BlobEvent) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setIsTranscribing(true);
        
        try {
          const transcript = await onTranscribe(audioBlob);
          if (transcript && onTranscriptReady) {
            onTranscriptReady(transcript);
          }
        } finally {
          setIsTranscribing(false);
          // Clean up the stream
          streamRef.current?.getTracks().forEach(t => t.stop());
          streamRef.current = null;
        }
      };
      
      recorder.start();
      setIsRecording(true);
    } catch (err) { 
      console.error('Microphone access failed:', err);
      // Surface the error to the user — microphone permission is critical
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      if (errorMessage.includes('NotAllowedError') || errorMessage.includes('Permission denied')) {
        alert('Microphone access was denied. Please allow microphone access in your browser settings.');
      } else {
        alert(`Microphone access failed: ${errorMessage}`);
      }
    }
  }, [onTranscribe, onTranscriptReady]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  const toggleRecording = useCallback(async () => {
    if (isRecording) {
      stopRecording();
    } else {
      await startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  return {
    isRecording,
    isTranscribing,
    startRecording,
    stopRecording,
    toggleRecording,
  };
}
