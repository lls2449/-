/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MemoProvider, useMemoStore } from './hooks/useMemoStore';
import { TopBar } from './components/TopBar';
import { MemoCard } from './components/MemoCard';
import { VoiceInputButton } from './components/VoiceInputButton';
import { MemoEditor } from './components/MemoEditor';
import { SummaryModal } from './components/SummaryModal';
import { Memo } from './types';
import { Plus, ListTodo, FileText, SettingsIcon, Search } from 'lucide-react';
import { AnimatePresence } from 'motion/react';

function MemoApp() {
  const { memos, fontSize } = useMemoStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [editingMemo, setEditingMemo] = useState<Memo | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);

  const filteredMemos = memos.filter(memo => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return memo.content.toLowerCase().includes(query) || memo.tags.some(t => t.toLowerCase().includes(query));
  }).sort((a, b) => {
    if (a.targetDate && b.targetDate) return a.targetDate - b.targetDate;
    if (a.targetDate) return -1;
    if (b.targetDate) return 1;
    return b.createdAt - a.createdAt;
  });

  const pinnedMemos = filteredMemos.filter(m => m.isPinned && !m.isCompleted);
  const unpinnedMemos = filteredMemos.filter(m => !m.isPinned && !m.isCompleted);
  const completedMemos = filteredMemos.filter(m => m.isCompleted);

  const openEditor = (memo: Memo | null = null) => {
    setEditingMemo(memo);
    setIsEditorOpen(true);
  };

  return (
    <div className="flex h-screen bg-[#F1F3F5] dark:bg-zinc-950 text-[#1A1A1A] dark:text-zinc-100 font-sans overflow-hidden transition-colors">
      {/* Sidebar added to match theme layout pattern */}
      <aside className="hidden md:flex w-64 bg-white dark:bg-zinc-900 border-r border-[#E5E5E5] dark:border-zinc-800 flex-col p-6 flex-shrink-0">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-[#007DFF] rounded-xl flex items-center justify-center text-white shadow-lg">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#000000] dark:text-white">备忘通</h1>
        </div>

        <nav className="space-y-1 mb-10 flex-1">
          <button className="w-full flex items-center justify-start gap-3 px-3 py-2.5 bg-[#007DFF]/10 text-[#007DFF] rounded-lg font-medium transition-colors">
            <FileText className="w-5 h-5" />
            全部备忘
          </button>
          <button onClick={() => setIsSummaryOpen(true)} className="w-full flex items-center justify-start gap-3 px-3 py-2.5 text-[#666666] dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-zinc-800 rounded-lg transition-colors">
            <ListTodo className="w-5 h-5" />
            AI 复盘报告
          </button>
        </nav>

        <div className="mt-auto">
          <p className="text-xs font-semibold text-[#999999] dark:text-zinc-500 uppercase tracking-wider mb-4 px-3">分类标签</p>
          <ul className="space-y-1">
            <li className="flex items-center gap-3 px-3 py-2 text-sm text-[#333333] dark:text-zinc-300">
              <span className="w-2 h-2 rounded-full bg-orange-400 shadow-sm"></span> 工作事项
            </li>
            <li className="flex items-center gap-3 px-3 py-2 text-sm text-[#333333] dark:text-zinc-300">
              <span className="w-2 h-2 rounded-full bg-green-400 shadow-sm"></span> 生活日常
            </li>
            <li className="flex items-center gap-3 px-3 py-2 text-sm text-[#333333] dark:text-zinc-300">
              <span className="w-2 h-2 rounded-full bg-blue-400 shadow-sm"></span> 学习笔记
            </li>
          </ul>
        </div>
      </aside>
      
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto relative h-full">
        <TopBar 
          onOpenSummary={() => setIsSummaryOpen(true)}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenEditor={() => openEditor(null)}
        />
        
        <div className="flex-1 p-4 sm:p-8 w-full max-w-5xl mx-auto">
          <div className="md:hidden mb-4 relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
             <input
               type="text"
               placeholder="搜索备忘..."
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               className="w-full bg-white dark:bg-zinc-900 border border-[#E5E5E5] dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-xl py-2.5 pl-9 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-[#007DFF] shadow-sm"
             />
          </div>

          {filteredMemos.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center opacity-60">
              <div className="w-16 h-16 bg-[#007DFF]/10 text-[#007DFF] rounded-2xl flex items-center justify-center mb-4">
                <FileText className="w-8 h-8" />
              </div>
              <p className="text-zinc-600 dark:text-zinc-400 font-medium">暂无备忘录</p>
              <p className="text-sm mt-1 text-zinc-500">点击右下角麦克风开始语音记录，或点击右上角手动输入</p>
            </div>
          ) : (
            <div className="space-y-8 pb-32">
              {pinnedMemos.length > 0 && (
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-[#000000] dark:text-white">置顶备忘</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pinnedMemos.map(memo => (
                      <MemoCard key={memo.id} memo={memo} onEdit={openEditor} />
                    ))}
                  </div>
                </section>
              )}

              {unpinnedMemos.length > 0 && (
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-[#000000] dark:text-white">最近备忘</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {unpinnedMemos.map(memo => (
                      <MemoCard key={memo.id} memo={memo} onEdit={openEditor} />
                    ))}
                  </div>
                </section>
              )}

              {completedMemos.length > 0 && (
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-[#000000] dark:text-white">已完成 ({completedMemos.length})</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {completedMemos.map(memo => (
                      <MemoCard key={memo.id} memo={memo} onEdit={openEditor} />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>

        <button 
          onClick={() => openEditor(null)}
          className="md:hidden fixed bottom-8 left-8 z-40 bg-white dark:bg-zinc-800 text-[#333] dark:text-zinc-200 w-14 h-14 flex items-center justify-center rounded-full shadow-lg border border-[#E5E5E5] dark:border-zinc-700 active:scale-95 transition-transform"
        >
          <Plus className="w-6 h-6" />
        </button>

        <VoiceInputButton />
      </main>

      <AnimatePresence>
        {isEditorOpen && (
          <MemoEditor 
            memo={editingMemo} 
            onClose={() => setIsEditorOpen(false)} 
          />
        )}
        {isSummaryOpen && (
          <SummaryModal onClose={() => setIsSummaryOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <MemoProvider>
      <MemoApp />
    </MemoProvider>
  );
}
