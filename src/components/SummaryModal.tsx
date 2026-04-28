import React, { useState } from 'react';
import { X, Copy, Wand2, RefreshCw, Check } from 'lucide-react';
import { useMemoStore } from '../hooks/useMemoStore';
import { generateSummary } from '../lib/gemini';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '../lib/utils';
import Markdown from 'react-markdown';

interface SummaryModalProps {
  onClose: () => void;
}

export const SummaryModal: React.FC<SummaryModalProps> = ({ onClose }) => {
  const getWeekDates = () => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 7);
    return { start: start.toISOString().split('T')[0], end: end.toISOString().split('T')[0] };
  };

  const getMonthDates = () => {
    const end = new Date();
    const start = new Date();
    start.setMonth(start.getMonth() - 1);
    return { start: start.toISOString().split('T')[0], end: end.toISOString().split('T')[0] };
  };

  const { memos } = useMemoStore();
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState('');
  const [type, setType] = useState<'week' | 'month'>('week');
  const [mode, setMode] = useState<'simple' | 'detailed'>('detailed');
  const [startDate, setStartDate] = useState(getWeekDates().start);
  const [endDate, setEndDate] = useState(getWeekDates().end);
  const [copied, setCopied] = useState(false);

  const handleTypeChange = (newType: 'week' | 'month') => {
    setType(newType);
    if (newType === 'week') {
      const dates = getWeekDates();
      setStartDate(dates.start);
      setEndDate(dates.end);
    } else {
      const dates = getMonthDates();
      setStartDate(dates.start);
      setEndDate(dates.end);
    }
  };

  const getFilteredMemos = () => {
    const startMs = new Date(startDate).getTime();
    const endMs = new Date(endDate).setHours(23, 59, 59, 999);
    return memos.filter(m => {
       const dateToCheck = m.targetDate || m.createdAt;
       return dateToCheck >= startMs && dateToCheck <= endMs;
    });
  };

  const handleGenerate = async () => {
    setLoading(true);
    setSummary('');
    try {
      const filtered = getFilteredMemos();
      const res = await generateSummary(filtered, type, mode, startDate, endDate);
      setSummary(res);
    } catch (e: any) {
      setSummary(e.message || "生成失败");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!summary) return;
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-zinc-900/40 backdrop-blur-sm" 
          onClick={onClose}
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-[32px] shadow-2xl flex flex-col max-h-[90vh] border border-[#E5E5E5] dark:border-zinc-800 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E5E5] dark:border-zinc-800 bg-gradient-to-r from-blue-50/50 to-cyan-50/50 dark:from-[#007DFF]/10 dark:to-cyan-900/10">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/40 rounded-xl text-[#007DFF] dark:text-[#007DFF]">
                <Wand2 className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg text-[#1A1A1A] dark:text-zinc-100">AI 智能小结</span>
            </div>
            <button onClick={onClose} className="p-2 text-zinc-400 hover:bg-white dark:hover:bg-zinc-800 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-6">
            {/* Controls */}
            <div className="flex flex-col gap-4 bg-[#F7F8F9] dark:bg-zinc-800/50 p-4 rounded-2xl">
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <div className="flex gap-2 bg-[#E5E5E5]/50 dark:bg-zinc-800 p-1 rounded-xl">
                  <button
                    onClick={() => handleTypeChange('week')}
                    className={cn("px-4 py-1.5 rounded-lg text-sm font-medium transition-all shadow-sm", type === 'week' ? "bg-white dark:bg-zinc-700 text-[#1A1A1A] dark:text-zinc-100" : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300")}
                  >
                    周小结
                  </button>
                  <button
                    onClick={() => handleTypeChange('month')}
                    className={cn("px-4 py-1.5 rounded-lg text-sm font-medium transition-all shadow-sm", type === 'month' ? "bg-white dark:bg-zinc-700 text-[#1A1A1A] dark:text-zinc-100" : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300")}
                  >
                    月小结
                  </button>
                </div>

                <div className="flex gap-2 bg-[#E5E5E5]/50 dark:bg-zinc-800 p-1 rounded-xl">
                  <button
                    onClick={() => setMode('simple')}
                    className={cn("px-4 py-1.5 rounded-lg text-sm font-medium transition-all shadow-sm", mode === 'simple' ? "bg-white dark:bg-zinc-700 text-[#1A1A1A] dark:text-zinc-100" : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300")}
                  >
                    简约版
                  </button>
                  <button
                    onClick={() => setMode('detailed')}
                    className={cn("px-4 py-1.5 rounded-lg text-sm font-medium transition-all shadow-sm", mode === 'detailed' ? "bg-white dark:bg-zinc-700 text-[#1A1A1A] dark:text-zinc-100" : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300")}
                  >
                    详细版
                  </button>
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
                <span className="font-medium whitespace-nowrap">统计时间范围：</span>
                <input 
                  type="date" 
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-white dark:bg-zinc-900 border border-[#E5E5E5] dark:border-zinc-700 rounded-lg px-2 py-1 outline-none focus:border-[#007DFF]"
                />
                <span>至</span>
                <input 
                  type="date" 
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-white dark:bg-zinc-900 border border-[#E5E5E5] dark:border-zinc-700 rounded-lg px-2 py-1 outline-none focus:border-[#007DFF]"
                />
              </div>
            </div>

            {/* Action Area */}
            <div className={cn(
              "flex flex-col min-h-[300px] rounded-3xl relative transition-all duration-300",
              summary ? "bg-white dark:bg-zinc-800/50 border border-[#E5E5E5] dark:border-zinc-700" : "items-center justify-center border-2 border-dashed border-[#E5E5E5] dark:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-800/30 p-8"
            )}>
              {loading ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[300px] gap-4">
                  <RefreshCw className="w-8 h-8 text-[#007DFF] animate-spin" />
                  <span className="text-zinc-500 text-sm font-medium animate-pulse">正在深度归纳凝练，请稍候...</span>
                </div>
              ) : summary ? (
                <div className="w-full h-full text-left flex flex-col">
                  <div className="flex items-center justify-between p-4 border-b border-[#E5E5E5] dark:border-zinc-700 bg-[#F7F8F9] dark:bg-zinc-800/80 rounded-t-3xl">
                     <span className="text-sm font-medium text-zinc-600 dark:text-zinc-300">智能报告 ({getFilteredMemos().length} 条)</span>
                     <button
                        onClick={handleCopy}
                        className="flex items-center gap-1 text-sm bg-white dark:bg-zinc-700 text-[#007DFF] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-zinc-600 px-3 py-1.5 rounded-lg transition-colors border border-[#E5E5E5] dark:border-zinc-600 shadow-sm"
                     >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {copied ? '已复制' : '复制全文'}
                     </button>
                  </div>
                  <div className="p-6 overflow-y-auto">
                    <div className="prose prose-sm dark:prose-invert max-w-none prose-p:leading-relaxed prose-headings:font-bold prose-headings:text-[#1A1A1A] dark:prose-headings:text-zinc-100 text-[#1A1A1A] dark:text-zinc-300 marker:text-[#007DFF]">
                      <Markdown>{summary}</Markdown>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center p-8">
                  <div className="w-16 h-16 bg-[#007DFF]/10 dark:bg-[#007DFF]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Wand2 className="w-8 h-8 text-[#007DFF]" />
                  </div>
                  <p className="text-[#1A1A1A] dark:text-zinc-200 font-bold mb-2">准备好生成小结了吗？</p>
                  <p className="text-zinc-500 text-sm mb-6 max-w-sm">AI 将自动为您剔除冗余，提取待办，高度凝练您的{type === 'week' ? '本周' : '本月'}重点事项。</p>
                  <button
                    onClick={handleGenerate}
                    className="px-6 py-3 bg-[#007DFF] hover:bg-[#007DFF]/90 text-white font-medium rounded-xl transition-transform shadow-lg shadow-[#007DFF]/30 active:scale-95 flex items-center gap-2 mx-auto"
                  >
                    <Wand2 className="w-4 h-4" />
                    一键生成小结
                  </button>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
