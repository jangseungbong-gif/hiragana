/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, HelpCircle, TrendingUp, Trophy, Sparkles } from 'lucide-react';
import { playClickSound } from '../utils/audioEffects';

interface LayoutProps {
  currentTab: 'learning' | 'quiz' | 'progress';
  onTabChange: (tab: 'learning' | 'quiz' | 'progress') => void;
  children: React.ReactNode;
  progressStats: {
    mastered: number;
    learning: number;
    unlearned: number;
    total: number;
  };
}

export default function Layout({
  currentTab,
  onTabChange,
  children,
  progressStats,
}: LayoutProps) {
  const percentMastered = Math.round((progressStats.mastered / progressStats.total) * 100);

  const handleTabSelect = (tab: 'learning' | 'quiz' | 'progress') => {
    playClickSound();
    onTabChange(tab);
  };

  return (
    <div id="app-root" className="min-h-screen bg-warm-bg text-warm-text font-sans flex flex-col selection:bg-olive-accent/20">
      {/* Gentle Warm Linen / Noise Styled Background Accent */}
      <div className="absolute inset-0 bg-[radial-gradient(#5a5a40_0.05rem,transparent_0.05rem)] [background-size:1.5rem_1.5rem] opacity-5 pointer-events-none" />

      {/* Primary Header */}
      <header id="app-header" className="relative z-10 border-b border-warm-border bg-warm-sidebar/90 backdrop-blur-md sticky top-0">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Logo Brand Accent */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-olive-accent shadow-md flex items-center justify-center text-white font-serif italic text-xl tracking-wider">
              あ
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold tracking-wide text-warm-text flex items-center gap-2">
                Hiragana Master <span className="text-xs font-sans bg-olive-accent/10 border border-olive-accent/25 text-olive-accent font-medium px-2.5 py-0.5 rounded-full">히라가나 마스터</span>
              </h1>
              <p className="text-xs text-slate-500 font-medium tracking-wide">Web Audio-powered Japanese Learning Portal</p>
            </div>
          </div>

          {/* Core Mini Progress Bar in Header */}
          <div className="flex items-center gap-4 bg-warm-card rounded-xl p-2.5 px-3 border border-warm-border max-w-sm w-full sm:w-auto shadow-sm">
            <div className="flex flex-col flex-1 sm:w-44">
              <div className="flex items-center justify-between text-xs font-semibold mb-1 text-slate-600">
                <span className="flex items-center gap-1 font-serif italic text-sm text-olive-accent">
                  <Trophy className="w-3.5 h-3.5 text-amber-600" /> 마스터 달성도
                </span>
                <span className="font-mono text-xs">{progressStats.mastered} / {progressStats.total} ({percentMastered}%)</span>
              </div>
              <div className="w-full bg-warm-sidebar h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-olive-accent h-1.5 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${percentMastered}%` }}
                />
              </div>
            </div>
            <div className="hidden md:flex items-center justify-center p-2 rounded-lg bg-olive-accent/10 text-olive-accent">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Focus Area */}
      <main id="app-main" className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 py-8 flex flex-col">
        {/* Navigation Tabs - Visually Balanced */}
        <div className="flex bg-warm-sidebar p-1.5 rounded-2xl gap-1 mb-8 self-center w-full max-w-md shadow-sm border border-warm-border">
          <button
            id="btn-nav-learning"
            onClick={() => handleTabSelect('learning')}
            className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold tracking-wide flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
              currentTab === 'learning'
                ? 'bg-olive-accent text-white shadow-md'
                : 'text-slate-600 hover:text-slate-950 hover:bg-warm-bg'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>학습하기</span>
          </button>
          
          <button
            id="btn-nav-quiz"
            onClick={() => handleTabSelect('quiz')}
            className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold tracking-wide flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
              currentTab === 'quiz'
                ? 'bg-olive-accent text-white shadow-md'
                : 'text-slate-600 hover:text-slate-950 hover:bg-warm-bg'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>퀴즈 풀기</span>
          </button>

          <button
            id="btn-nav-progress"
            onClick={() => handleTabSelect('progress')}
            className={`flex-1 py-3 px-4 rounded-xl text-sm font-semibold tracking-wide flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
              currentTab === 'progress'
                ? 'bg-olive-accent text-white shadow-md'
                : 'text-slate-600 hover:text-slate-950 hover:bg-warm-bg'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>성장 그래프</span>
          </button>
        </div>

        {/* Content Box with a smooth enter transition block */}
        <div className="flex-1 flex flex-col min-h-[460px]">
          {children}
        </div>
      </main>

      {/* Subtle Footer */}
      <footer id="app-footer" className="relative z-10 border-t border-warm-border bg-warm-sidebar py-6 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>&copy; {new Date().getFullYear()} Hiragana Master - All elements offline and persisted</span>
          <span className="flex items-center gap-1.5 text-slate-600">
            <span className="w-2 h-2 rounded-full bg-olive-accent animate-pulse" /> Web Audio API Active
          </span>
        </div>
      </footer>

    </div>
  );
}
