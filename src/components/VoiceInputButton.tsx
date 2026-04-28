import React, { useEffect, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { useVoiceInput } from '../hooks/useVoiceInput';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useMemoStore } from '../hooks/useMemoStore';

export const VoiceInputButton: React.FC = () => {
  const { isListening, transcript, startListening, stopListening, error, setTranscript } = useVoiceInput();
  const { addMemo } = useMemoStore();
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    if (error) {
       setShowToast(true);
       const t = setTimeout(() => setShowToast(false), 3000);
       return () => clearTimeout(t);
    }
  }, [error]);

  const handleToggle = () => {
    if (isListening) {
      stopListening();
      if (transcript.trim()) {
         addMemo(transcript.trim());
         setTranscript(''); // Clear
      }
    } else {
      startListening();
    }
  };

  return (
    <>
      <AnimatePresence>
        {showToast && error && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-32 left-1/2 -translate-x-1/2 bg-zinc-800 text-white px-4 py-2 rounded-full shadow-lg text-sm z-50 whitespace-nowrap"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-8 right-8 flex flex-col gap-4 items-center z-40">
        <AnimatePresence>
          {isListening && transcript && (
             <motion.div 
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                className="absolute bottom-24 right-0 w-80 bg-white dark:bg-zinc-800 rounded-3xl p-5 shadow-2xl border border-[#E5E5E5] dark:border-zinc-700 text-[#333333] dark:text-zinc-200 text-sm overflow-hidden"
             >
                <div className="absolute left-0 top-0 w-1 h-full bg-[#007DFF]"></div>
                <div className="flex justify-between items-start mb-2">
                   <span className="text-xs font-medium px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-[#007DFF] dark:text-blue-400 rounded">语音转文字</span>
                   <div className="flex gap-1 items-center">
                      <div className="w-1 h-2 bg-red-400 rounded-full animate-pulse"></div>
                      <div className="w-1 h-3 bg-red-500 rounded-full"></div>
                      <div className="w-1 h-2 bg-red-400 rounded-full animate-pulse"></div>
                   </div>
                </div>
                <p className="italic leading-relaxed">{transcript}</p>
             </motion.div>
          )}

          {isListening && !transcript && (
             <motion.div
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: 10 }}
               className="absolute bottom-24 right-0 min-w-max p-4 bg-white dark:bg-zinc-800 rounded-full shadow-lg border border-gray-100 dark:border-zinc-700 flex items-center justify-center"
             >
               <div className="flex gap-1 items-center px-4">
                  <div className="w-1 h-3 bg-red-400 rounded-full animate-pulse"></div>
                  <div className="w-1 h-6 bg-red-500 rounded-full"></div>
                  <div className="w-1 h-4 bg-red-400 rounded-full animate-pulse"></div>
                  <span className="ml-4 text-xs font-bold text-gray-500 dark:text-gray-400 tracking-tighter">请说话...</span>
               </div>
             </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={handleToggle}
          className={cn(
             "w-20 h-20 rounded-full flex items-center justify-center text-white border-4 dark:border-zinc-800 transition-transform active:scale-95",
             isListening 
               ? "bg-red-500 shadow-[0_15px_30px_-10px_rgba(239,68,68,0.5)] border-white/50" 
               : "bg-[#007DFF] shadow-[0_15px_30px_-10px_rgba(0,125,255,0.5)] border-white"
          )}
        >
          {isListening ? <Square className="w-8 h-8 fill-current" /> : <Mic className="w-10 h-10" />}
        </button>
      </div>
    </>
  );
};
