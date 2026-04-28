import React, { useState } from 'react';
import { Moon, Sun, Settings, Type, Search, Plus } from 'lucide-react';
import { useMemoStore } from '../hooks/useMemoStore';

interface TopBarProps {
  onOpenSummary: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenEditor?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenSummary, searchQuery, setSearchQuery, onOpenEditor }) => {
  const { theme, setTheme, fontSize, setFontSize } = useMemoStore();
  const [showSettings, setShowSettings] = useState(false);

  return (
    <header className="h-20 flex-shrink-0 flex items-center justify-between px-4 md:px-8 bg-white dark:bg-zinc-900 border-b border-[#E5E5E5] dark:border-zinc-800 sticky top-0 z-10">
      <div className="md:hidden flex items-center gap-2">
        <h1 className="text-xl font-bold tracking-tight text-[#000000] dark:text-white">备忘通</h1>
      </div>

      <div className="relative w-full max-w-md hidden md:block">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="搜索备忘或 AI 总结..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="block w-full pl-10 pr-3 py-2 border border-[#E5E5E5] dark:border-zinc-700 rounded-full text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#007DFF] bg-[#F7F8F9] dark:bg-zinc-800 dark:text-zinc-100 transition-shadow"
        />
      </div>

      <div className="flex items-center gap-4 ml-auto">
        {onOpenEditor && (
           <button 
             onClick={onOpenEditor}
             className="hidden md:flex items-center gap-2 bg-[#007DFF] text-white px-5 py-2.5 rounded-full text-sm font-medium shadow-sm active:scale-95 transition-transform"
           >
             <Plus className="w-4 h-4" />
             手动输入
           </button>
        )}
        <div className="relative">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="w-10 h-10 rounded-full bg-gray-200 dark:bg-zinc-800 border-2 border-white dark:border-zinc-700 shadow-sm flex items-center justify-center hover:opacity-80 transition-opacity"
          >
            <Settings className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>

          {showSettings && (
            <div className="absolute right-0 top-14 mt-2 w-48 bg-white dark:bg-zinc-800 rounded-2xl shadow-xl dark:shadow-zinc-900/50 border border-[#E5E5E5] dark:border-zinc-700 py-2 z-50">
              <div className="px-4 py-2 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-700/50 cursor-pointer" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
                <span className="text-sm text-zinc-700 dark:text-zinc-300">主题模式</span>
                {theme === 'light' ? <Sun className="w-4 h-4 text-orange-500" /> : <Moon className="w-4 h-4 text-[#007DFF]" />}
              </div>
              <div className="px-4 py-2">
                <span className="text-sm text-zinc-700 dark:text-zinc-300 block mb-2">字体大小</span>
                <div className="flex gap-1 bg-[#F1F3F5] dark:bg-zinc-900 p-1 rounded-lg">
                  {(['small', 'medium', 'large'] as const).map((size) => (
                    <button
                      key={size}
                      onClick={() => setFontSize(size)}
                      className={`flex-1 py-1 rounded-md text-xs font-medium ${fontSize === size ? 'bg-white dark:bg-zinc-700 shadow-sm text-[#007DFF]' : 'text-zinc-500 hover:bg-[#E5E5E5] dark:hover:bg-zinc-800'}`}
                    >
                      <Type className={`mx-auto ${size === 'small' ? 'w-3 h-3' : size === 'medium' ? 'w-4 h-4' : 'w-5 h-5'}`} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
