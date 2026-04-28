import React from 'react';
import { Memo } from '../types';
import { useMemoStore } from '../hooks/useMemoStore';
import { formatDate, cn } from '../lib/utils';
import { Pin, Star, Trash2, CheckCircle2, Circle } from 'lucide-react';

interface MemoCardProps {
  memo: Memo;
  onEdit: (memo: Memo) => void;
}

export const MemoCard: React.FC<MemoCardProps> = ({ memo, onEdit }) => {
  const { togglePin, toggleFavorite, toggleCompleted, deleteMemo, fontSize } = useMemoStore();
  const isTodo = memo.tags.includes('待办');

  const contentSizeClass = {
    small: 'text-sm',
    medium: 'text-[15px]',
    large: 'text-lg',
  }[fontSize];

  // Based on the first tag, determine style variations
  const mainTag = memo.tags[0];
  let tagColorClass = "bg-gray-100 text-gray-500 dark:bg-zinc-800 dark:text-gray-400";
  if (mainTag === '工作事项' || mainTag === '工作') tagColorClass = "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400";
  else if (mainTag === '生活日常' || mainTag === '生活') tagColorClass = "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400";
  else if (mainTag === '学习笔记' || mainTag === '学习') tagColorClass = "bg-blue-100 text-[#007DFF] dark:bg-blue-900/30 dark:text-blue-400";
  else if (isTodo) tagColorClass = "bg-gray-100 text-gray-500 dark:bg-zinc-800 dark:text-gray-400";

  return (
    <div 
      className={cn(
        "group relative bg-white dark:bg-zinc-900 rounded-2xl p-5 shadow-sm border transition-all hover:shadow-md cursor-pointer",
        memo.isPinned ? "border-blue-200 dark:border-blue-900/50" : "border-[#E5E5E5] dark:border-zinc-800",
        memo.isCompleted && "opacity-60"
      )}
      onClick={() => onEdit(memo)}
    >
      <div className="flex justify-between items-start mb-2">
        <span className={cn("text-xs font-medium px-2 py-0.5 rounded", tagColorClass)}>
          {mainTag || '未分类'}
        </span>
        <div className="flex flex-col items-end gap-1">
          {memo.targetDate && (
            <span className="text-[11px] font-bold text-[#007DFF] bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded">
              🎯 目标: {new Date(memo.targetDate).toLocaleString('zh-CN', {month: 'numeric', day: 'numeric', hour: '2-digit', minute:'2-digit'})}
            </span>
          )}
          <span className="text-[11px] text-gray-400">{formatDate(memo.createdAt)}</span>
        </div>
      </div>

      <div className="flex items-start gap-3 mt-1">
        <button 
          onClick={(e) => { e.stopPropagation(); toggleCompleted(memo.id); }}
          className="flex-shrink-0 mt-0.5 text-zinc-400 hover:text-[#007DFF] transition-colors"
        >
          {memo.isCompleted ? <CheckCircle2 className="w-5 h-5 text-green-500" /> : <Circle className="w-5 h-5" />}
        </button>
        
        <div className="flex-1">
          <p className={cn(
            "text-[#333333] dark:text-zinc-200 font-medium whitespace-pre-wrap break-words leading-relaxed line-clamp-3",
            contentSizeClass,
            memo.isCompleted && "line-through text-gray-500 dark:text-gray-400 font-normal"
          )}>
            {memo.content}
          </p>
        </div>
      </div>

      {/* Action Bar (visible on hover) */}
      <div className="absolute top-4 right-12 opacity-0 group-hover:opacity-100 transition-opacity flex bg-white/90 dark:bg-zinc-800/90 backdrop-blur-sm rounded-xl border border-[#E5E5E5] dark:border-zinc-700 shadow-sm p-1" onClick={(e) => e.stopPropagation()}>
        <button 
          onClick={() => togglePin(memo.id)}
          className={cn("p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors", memo.isPinned ? "text-[#007DFF]" : "text-zinc-500")}
          title="置顶"
        >
          <Pin className="w-4 h-4" />
        </button>
        <button 
          onClick={() => toggleFavorite(memo.id)}
          className={cn("p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors", memo.isFavorite ? "text-yellow-500" : "text-zinc-500")}
          title="收藏"
        >
          <Star className="w-4 h-4" />
        </button>
        <button 
          onClick={() => deleteMemo(memo.id)}
          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500 transition-colors"
          title="删除"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      
      {/* Pinned indicator visible when not hovering */}
      {memo.isPinned && (
        <div className="absolute top-4 right-4 text-[#007DFF] group-hover:opacity-0 transition-opacity pointer-events-none">
          <Pin className="w-4 h-4" fill="currentColor" />
        </div>
      )}
    </div>
  );
};
