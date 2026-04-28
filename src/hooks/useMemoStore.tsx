import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Memo, Theme, FontSize, AppState } from '../types';

interface MemoContextType extends AppState {
  addMemo: (content: string, tags?: string[], targetDate?: number) => string;
  updateMemo: (id: string, updates: Partial<Memo>) => void;
  deleteMemo: (id: string) => void;
  togglePin: (id: string) => void;
  toggleFavorite: (id: string) => void;
  toggleCompleted: (id: string) => void;
  clearCompleted: () => void;
  setTheme: (theme: Theme) => void;
  setFontSize: (fontSize: FontSize) => void;
}

const MemoContext = createContext<MemoContextType | undefined>(undefined);

const STORAGE_KEY = 'memo_master_data';

const getInitialState = (): AppState => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to parse local storage', e);
  }
  return {
    memos: [],
    theme: 'light',
    fontSize: 'medium',
  };
};

export const MemoProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(getInitialState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    // Apply theme
    if (state.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state]);

  const addMemo = (content: string, tags: string[] = [], targetDate?: number) => {
    const newMemo: Memo = {
      id: crypto.randomUUID(),
      content,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      targetDate,
      tags,
      isPinned: false,
      isFavorite: false,
      isCompleted: false,
    };
    setState((prev) => ({
      ...prev,
      memos: [newMemo, ...prev.memos],
    }));
    return newMemo.id;
  };

  const updateMemo = (id: string, updates: Partial<Memo>) => {
    setState((prev) => ({
      ...prev,
      memos: prev.memos.map((memo) =>
        memo.id === id ? { ...memo, ...updates, updatedAt: Date.now() } : memo
      ),
    }));
  };

  const deleteMemo = (id: string) => {
    setState((prev) => ({
      ...prev,
      memos: prev.memos.filter((memo) => memo.id !== id),
    }));
  };

  const togglePin = (id: string) => {
    setState((prev) => ({
      ...prev,
      memos: prev.memos.map((memo) =>
        memo.id === id ? { ...memo, isPinned: !memo.isPinned } : memo
      ),
    }));
  };

  const toggleFavorite = (id: string) => {
    setState((prev) => ({
      ...prev,
      memos: prev.memos.map((memo) =>
        memo.id === id ? { ...memo, isFavorite: !memo.isFavorite } : memo
      ),
    }));
  };

  const toggleCompleted = (id: string) => {
    setState((prev) => ({
      ...prev,
      memos: prev.memos.map((memo) =>
        memo.id === id ? { ...memo, isCompleted: !memo.isCompleted } : memo
      ),
    }));
  };

  const clearCompleted = () => {
    setState((prev) => ({
      ...prev,
      memos: prev.memos.filter((memo) => !memo.isCompleted),
    }));
  };

  const setTheme = (theme: Theme) => {
    setState((prev) => ({ ...prev, theme }));
  };

  const setFontSize = (fontSize: FontSize) => {
    setState((prev) => ({ ...prev, fontSize }));
  };

  return (
    <MemoContext.Provider
      value={{
        ...state,
        addMemo,
        updateMemo,
        deleteMemo,
        togglePin,
        toggleFavorite,
        toggleCompleted,
        clearCompleted,
        setTheme,
        setFontSize,
      }}
    >
      {children}
    </MemoContext.Provider>
  );
};

export const useMemoStore = () => {
  const context = useContext(MemoContext);
  if (context === undefined) {
    throw new Error('useMemoStore must be used within a MemoProvider');
  }
  return context;
};
