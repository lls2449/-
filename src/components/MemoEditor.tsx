import React, { useState, useEffect, useRef } from 'react';
import { Memo, Tag } from '../types';
import { useMemoStore } from '../hooks/useMemoStore';
import { X, Check } from 'lucide-react';
import { cn } from '../lib/utils';
import { AnimatePresence, motion } from 'motion/react';

interface MemoEditorProps {
  memo?: Memo | null;
  onClose: () => void;
  initialContent?: string;
}

const DEFAULT_TAGS: Tag[] = ['工作事项', '生活日常', '学习笔记', '待办'];

export const MemoEditor: React.FC<MemoEditorProps> = ({ memo, onClose, initialContent = '' }) => {
  const { addMemo, updateMemo, fontSize } = useMemoStore();
  const [content, setContent] = useState(memo?.content || initialContent);
  const [selectedTags, setSelectedTags] = useState<Tag[]>(memo?.tags || []);
  const [targetDate, setTargetDate] = useState<string>(
    memo?.targetDate ? new Date(memo.targetDate).toISOString().slice(0, 16) : ''
  );
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.max(200, textareaRef.current.scrollHeight)}px`;
    }
  }, [content]);

  const handleSave = () => {
    if (!content.trim()) {
      onClose();
      return;
    }
    
    const parsedTargetDate = targetDate ? new Date(targetDate).getTime() : undefined;

    if (memo) {
      updateMemo(memo.id, { content: content.trim(), tags: selectedTags, targetDate: parsedTargetDate });
    } else {
      addMemo(content.trim(), selectedTags, parsedTargetDate);
    }
    onClose();
  };

  const toggleTag = (tag: Tag) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const contentSizeClass = {
    small: 'text-sm',
    medium: 'text-[15px]',
    large: 'text-lg',
  }[fontSize];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 sm:p-6">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
          onClick={handleSave}
        />
        <motion.div 
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: "spring", bounce: 0, duration: 0.4 }}
          className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-[32px] sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-[#E5E5E5] dark:border-zinc-800"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E5E5] dark:border-zinc-800">
            <button onClick={onClose} className="p-2 -ml-2 text-zinc-500 hover:bg-[#F1F3F5] dark:hover:bg-zinc-800 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
            <span className="font-semibold text-[#1A1A1A] dark:text-zinc-100">{memo ? '编辑备忘' : '新建备忘'}</span>
            <button onClick={handleSave} className="p-2 -mr-2 text-[#007DFF] hover:bg-[#007DFF]/10 dark:hover:bg-blue-900/30 rounded-full transition-colors">
              <Check className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="记录点什么..."
              className={cn(
                "w-full bg-transparent border-none resize-none focus:outline-none text-[#1A1A1A] dark:text-zinc-100 placeholder-gray-400 leading-relaxed",
                contentSizeClass
              )}
            />
            
            <div className="mt-8 pt-6 border-t border-[#E5E5E5] dark:border-zinc-800">
              <span className="text-sm font-medium text-zinc-500 mb-3 block">目标完成时间</span>
              <div className="mb-6">
                <input
                  type="datetime-local"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-4 py-2 bg-[#F1F3F5] dark:bg-zinc-800 border-none rounded-xl text-[#1A1A1A] dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#007DFF]/50 transition-all text-sm font-medium"
                />
              </div>

              <span className="text-sm font-medium text-zinc-500 mb-3 block">标签分类</span>
              <div className="flex flex-wrap gap-2">
                {DEFAULT_TAGS.map(tag => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={cn(
                      "px-4 py-1.5 rounded-full text-sm font-medium transition-colors border",
                      selectedTags.includes(tag) 
                        ? "bg-[#007DFF] border-[#007DFF] text-white shadow-sm"
                        : "bg-transparent border-[#E5E5E5] dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-[#F1F3F5] dark:hover:bg-zinc-800"
                    )}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
