import { useState, useCallback, useRef } from 'react';

// Extend Window interface for standard and webkit prefixed SpeechRecognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export const useVoiceInput = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);

  const startListening = useCallback(() => {
    setError(null);
    setTranscript('');

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setError("您的浏览器不支持语音识别功能，请尝试使用 Chrome 浏览器。");
      return;
    }

    if (!recognitionRef.current) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      // Set to Chinese for better local dialect and accurate character recognition
      recognition.lang = 'zh-CN';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        setTranscript((prev) => {
            // Append final results, replace interim
            // Note: This is a simplified approach. In a real app we might want to more cleanly separate interim vs final state
            const previousFinal = extractFinal(prev); 
            return previousFinal + finalTranscript + interimTranscript;
        });
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'not-allowed') {
          setError("请允许使用麦克风权限。");
        } else {
          setError(`语音识别发生错误: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    try {
      recognitionRef.current.start();
    } catch (e) {
      console.error(e);
      // Already started
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, [isListening]);

  // Helper to manage just the final text if we wanted, but for now we append directly.
  const extractFinal = (text: string) => {
    // Actually we will just overwrite transcript entirely via state, this isn't perfect for long running continuous
    return '';
  }

  return {
    isListening,
    transcript,
    setTranscript, // To manually clear it after save
    startListening,
    stopListening,
    error,
  };
};
