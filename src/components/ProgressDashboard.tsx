/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Trophy, 
  BookOpen, 
  TrendingUp, 
  RotateCw, 
  Search, 
  HelpCircle,
  HelpCircle as QuestionIcon,
  Volume2,
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';
import { HiraganaCharacter, LearningStatus, UserProgress, COLUMNS_ORDER } from '../types';
import { playClickSound } from '../utils/audioEffects';

interface ProgressDashboardProps {
  characters: HiraganaCharacter[];
  progress: UserProgress;
  onResetProgress: () => void;
}

export default function ProgressDashboard({
  characters,
  progress,
  onResetProgress,
}: ProgressDashboardProps) {
  const [searchTerm, setSearchTerm] = useState<string>('');

  // 1. Calculate General Numbers
  const totalCount = characters.length;
  
  const masteredCount = useMemo(() => {
    return characters.filter((c) => {
      const status = progress.characterStatus[c.char];
      return status === 'mastered';
    }).length;
  }, [characters, progress.characterStatus]);

  const learningCount = useMemo(() => {
    return characters.filter((c) => {
      const status = progress.characterStatus[c.char];
      return status === 'learning';
    }).length;
  }, [characters, progress.characterStatus]);

  const unlearnedCount = totalCount - masteredCount - learningCount;

  // Pie chart values & geometry
  const r = 45;
  const circ = 2 * Math.PI * r; // ~282.74

  const masteredPct = (masteredCount / totalCount) * 100;
  const learningPct = (learningCount / totalCount) * 100;
  const unlearnedPct = (unlearnedCount / totalCount) * 100;

  // Segment lengths
  const masteredLen = (masteredCount / totalCount) * circ;
  const learningLen = (learningCount / totalCount) * circ;
  const unlearnedLen = (unlearnedCount / totalCount) * circ;

  const masteredOffset = 0;
  const learningOffset = masteredLen;
  const unlearnedOffset = masteredLen + learningLen;

  // 2. Column Metrics (Group by Column)
  const categoryStats = useMemo(() => {
    return COLUMNS_ORDER.map((colName) => {
      const groupChars = characters.filter((c) => c.column === colName);
      const masteredInGroup = groupChars.filter((c) => progress.characterStatus[c.char] === 'mastered').length;
      const learningInGroup = groupChars.filter((c) => progress.characterStatus[c.char] === 'learning').length;
      
      return {
        name: colName,
        total: groupChars.length,
        mastered: masteredInGroup,
        learning: learningInGroup,
        percentage: groupChars.length > 0 ? (masteredInGroup / groupChars.length) * 100 : 0,
      };
    });
  }, [characters, progress.characterStatus]);

  // Filtered letters for Search Map
  const searchedChars = useMemo(() => {
    if (!searchTerm.trim()) return characters;
    const s = searchTerm.toLowerCase();
    return characters.filter(
      (c) => 
        c.char.includes(s) || 
        c.romaji.toLowerCase().includes(s) || 
        c.korean.includes(s)
    );
  }, [characters, searchTerm]);

  // Trigger optional pronunciation sound
  const handleCharClick = (char: string) => {
    playClickSound();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(char);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Safe handler to call resetting function
  const confirmReset = () => {
    playClickSound();
    if (window.confirm('정말 모든 학습 데이터와 퀴즈 기록을 초기화하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      onResetProgress();
    }
  };

  return (
    <div id="progress-dashboard" className="flex flex-col gap-8 flex-1 w-full mx-auto">
      
      {/* Grid Top Block - Pie Donut Graph and Quick stats */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* PIE CHART SELECTION (Mastery Pie Chart / Donut Chart) */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-warm-border md:col-span-5 flex flex-col items-center justify-between">
          <div className="w-full text-left mb-2">
            <h3 className="text-sm font-serif font-bold text-olive-accent tracking-wider flex items-center gap-1.5 uppercase">
              <Layers className="w-3.5 h-3.5" /> OVERALL MASTERY · 종합 마스터 분포
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">전체 46개 글자의 상태 분포 차트</p>
          </div>

          <div className="relative w-40 h-40 mt-4 flex items-center justify-center">
            {/* SVG Donut */}
            <svg width="140" height="140" viewBox="0 0 120 120" className="transform -rotate-90">
              {/* Outer Shadow Ring / Track */}
              <circle
                cx="60"
                cy="60"
                r={r}
                fill="transparent"
                stroke="#eceae2"
                strokeWidth="14"
              />
              
              {/* 1. Unlearned Segment (Light Gray / Sand) */}
              {unlearnedCount > 0 && (
                <circle
                  cx="60"
                  cy="60"
                  r={r}
                  fill="transparent"
                  stroke="#dcdad0"
                  strokeWidth="12"
                  strokeDasharray={`${unlearnedLen} ${circ}`}
                  strokeDashoffset={-unlearnedOffset}
                  className="transition-all duration-500"
                />
              )}

              {/* 2. Learning Segment (Soft secondary Olive) */}
              {learningCount > 0 && (
                <circle
                  cx="60"
                  cy="60"
                  r={r}
                  fill="transparent"
                  stroke="#a2a27e"
                  strokeWidth="12"
                  strokeDasharray={`${learningLen} ${circ}`}
                  strokeDashoffset={-learningOffset}
                  className="transition-all duration-500"
                />
              )}

              {/* 3. Mastered Segment (Deep Olive Accent) */}
              {masteredCount > 0 && (
                <circle
                  cx="60"
                  cy="60"
                  r={r}
                  fill="transparent"
                  stroke="#5A5A40"
                  strokeWidth="13"
                  strokeDasharray={`${masteredLen} ${circ}`}
                  strokeDashoffset={-masteredOffset}
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
              )}
            </svg>

            {/* Inner labels */}
            <div className="absolute text-center">
              <span className="block text-2xl font-serif font-black text-slate-900 tracking-tight">
                {Math.round((masteredCount / totalCount) * 100)}%
              </span>
              <span className="text-[10px] text-olive-accent font-bold uppercase font-mono">
                Mastered
              </span>
            </div>
          </div>

          {/* Legends */}
          <div className="w-full grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-warm-border text-center">
            <div>
              <div className="text-[10px] text-slate-500 font-bold flex items-center justify-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#5A5A40] block shrink-0" />
                마스터
              </div>
              <p className="text-sm font-extrabold text-slate-800 mt-0.5">{masteredCount}자</p>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 font-bold flex items-center justify-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#a2a27e] block shrink-0" />
                학습 중
              </div>
              <p className="text-sm font-extrabold text-slate-800 mt-0.5">{learningCount}자</p>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 font-bold flex items-center justify-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#dcdad0] block shrink-0" />
                미시작
              </div>
              <p className="text-sm font-extrabold text-slate-800 mt-0.5">{unlearnedCount}자</p>
            </div>
          </div>

        </div>

        {/* METRICS ACCENTS (History points or list metrics) */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-warm-border md:col-span-7 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-serif font-bold text-olive-accent tracking-wider flex items-center gap-1.5 uppercase">
              <Calendar className="w-3.5 h-3.5" /> HISTORIC STREAK · 최근 학습 기록
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">퀴즈 라운드 최고 득점 및 최근 트렌드</p>
          </div>

          {/* Render Timeline history or empty notice */}
          {progress.history && progress.history.length > 0 ? (
            <div className="flex-1 flex flex-col gap-2 mt-4 max-h-40 overflow-y-auto pr-1">
              {progress.history.slice(-4).reverse().map((run, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-warm-sidebar border border-warm-border text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-olive-accent" />
                    <span className="text-slate-500 font-mono">{run.date}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 font-medium">퀴즈 세션</span>
                    <strong className="text-olive-accent font-bold">{run.score} / {run.total}점 맞춤</strong>
                    <span className="text-[10px] bg-olive-accent/15 text-olive-accent px-1.5 py-0.5 rounded font-extrabold">
                      {Math.round((run.score / run.total) * 100)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-6 text-slate-300 gap-2">
              <Trophy className="w-12 h-12 stroke-1 opacity-60 text-olive-accent" />
              <p className="text-xs text-slate-400">아직 치러진 퀴즈 기록이 없습니다.<br />퀴즈를 완주하고 기록을 쌓아보세요!</p>
            </div>
          )}

          {/* Quick Stats Panel Footer */}
          <div className="bg-gradient-to-r from-olive-accent/10 to-olive-accent/1 rounded-2xl p-3 px-4 border border-olive-accent/20 flex items-center justify-between mt-4">
            <div className="text-xs">
              <span className="block text-slate-400 font-bold uppercase text-[10px] font-mono leading-none">학습 점수</span>
              <p className="text-sm font-semibold text-slate-800 mt-1">
                완벽 마스터된 문자: <span className="text-olive-accent font-bold text-base">{masteredCount}</span> / 46자
              </p>
            </div>
            <button
              onClick={confirmReset}
              className="text-[10px] font-bold text-rose-600 hover:text-rose-700 uppercase tracking-widest font-mono cursor-pointer border border-rose-200 hover:bg-rose-50 rounded-lg px-2.5 py-1.5 transition-colors shrink-0"
            >
              기록 리셋하기
            </button>
          </div>

        </div>

      </div>

      {/* 4. CATEGORY PROGRESS COMPRESSED BARS */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-warm-border">
        <div className="mb-4">
          <h3 className="text-sm font-serif font-bold text-olive-accent tracking-wider flex items-center gap-1.5 uppercase">
            <TrendingUp className="w-3.5 h-3.5" /> CATEGORY PROGRESS · 오십음도 그룹 학습 상황
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">글자별 행 단위 완비도 (마스터 캐릭터 비율)</p>
        </div>

        {/* 2-column list of mini bar metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
          {categoryStats.map((cat) => {
            const masteryWidth = Math.min(cat.percentage, 100);
            return (
              <div key={cat.name} className="flex flex-col gap-1.5 p-3 rounded-2xl bg-warm-sidebar border border-warm-border hover:bg-[#e2e0d8] transition-colors">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-800">{cat.name} 행</span>
                  <span className="text-slate-500 font-mono font-semibold">
                    마스터: <strong className="text-olive-accent">{cat.mastered}</strong> / {cat.total}
                  </span>
                </div>
                <div className="w-full bg-[#dcdad0] h-2.5 rounded-full overflow-hidden flex">
                  {/* Mastered portion (Solid Olive) */}
                  <div
                    className="bg-olive-accent transition-all duration-300"
                    style={{ width: `${masteryWidth}%` }}
                    title={`마스터 완료: ${cat.mastered}자`}
                  />
                  {/* Learning portion (soft Olive) */}
                  <div
                    className="bg-[#a2a27e] transition-all duration-300"
                    style={{ width: `${(cat.learning / cat.total) * 100}%` }}
                    title={`학습 중: ${cat.learning}자`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. VISUAL MAP - Grid layout showing all 46 letters */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-warm-border">
        
        {/* Search header bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-warm-border">
          <div>
            <h3 className="text-sm font-serif font-bold text-olive-accent tracking-wider flex items-center gap-1.5 uppercase">
              <Sparkles className="w-3.5 h-3.5" /> COMPLETE CHARACTER MAP · 히라가나 46자 상태표
            </h3>
            <p className="text-xs text-slate-500 mt-.5">글자를 누르고 일본어 본성 발음을 들어보세요.</p>
          </div>

          <div className="relative w-full sm:w-64 max-w-xs shrink-0 bg-warm-sidebar border border-warm-border rounded-xl px-3 py-2 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="글자, 발음 검색 (예: あ, a, 아)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs outline-none flex-1 bg-transparent text-slate-700 placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Character Grid */}
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3">
          {searchedChars.map((char) => {
            const status = progress.characterStatus[char.char] || 'unlearned';
            const count = progress.correctCount[char.char] || 0;

            let bgStyle = 'bg-transparent text-slate-500 border-warm-border/60 hover:bg-warm-sidebar hover:text-slate-700';
            let labelStyle = 'text-slate-400';

            if (status === 'mastered') {
              bgStyle = 'bg-olive-accent text-white border-olive-accent font-bold hover:bg-[#484833] shadow-xs';
              labelStyle = 'text-white/70';
            } else if (status === 'learning') {
              bgStyle = 'bg-warm-sidebar text-olive-accent border-warm-border font-semibold hover:bg-[#e2e0d8]';
              labelStyle = 'text-olive-accent/70';
            }

            return (
              <div
                key={char.char}
                onClick={() => handleCharClick(char.char)}
                className={`group border-2 rounded-2xl p-3 flex flex-col items-center justify-between h-24 cursor-pointer transition-all active:scale-95 ${bgStyle}`}
                title={`${char.char} (${char.romaji}) · 정답 횟수: ${count}/3` }
              >
                {/* Visual mini-indicator top right */}
                <div className="w-full flex justify-between items-center text-[9px] font-mono leading-none">
                  <span className={labelStyle}>{char.romaji}</span>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Volume2 className="w-2.5 h-2.5" />
                  </span>
                </div>

                {/* Actual Hiragana symbol */}
                <span className="text-3xl font-bold tracking-tight my-1 leading-none font-sans">
                  {char.char}
                </span>

                {/* Status metrics footer */}
                <div className="w-full text-center">
                  <span className={`block text-[10px] font-bold ${status === 'mastered' ? 'text-amber-200' : 'text-slate-600'}`}>
                    [{char.korean}]
                  </span>
                  <span className={`block text-[8px] font-semibold mt-0.5 ${
                    status === 'mastered' ? 'text-amber-200/90' : 'text-slate-400'
                  }`}>
                    {status === 'mastered' 
                      ? '✓ 완료' 
                      : status === 'learning' 
                      ? '● 학습중' 
                      : `퀴즈 ${count}/3`}
                  </span>
                </div>
              </div>
            );
          })}

          {searchedChars.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-400 text-xs font-medium">
              선택한 키워드에 해당하는 글자가 발견되지 않았습니다.
            </div>
          )}
        </div>

        {/* Legend Panel */}
        <div className="flex flex-wrap gap-4 justify-center items-center mt-6 pt-5 border-t border-warm-border text-[11px] text-slate-400 font-semibold">
          <span>색상 범례:</span>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-lg bg-olive-accent block border border-olive-accent" />
            <span>Olive (마스터 완료): 퀴즈 3회 정답 달성</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-lg bg-warm-sidebar border border-warm-border block" />
            <span>Light Sand (학습 중): 학습 카드를 열었거나 학습 중 체크됨</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-lg bg-transparent border border-warm-border/60 block" />
            <span>Border Outline (미학습): 아직 학습하지 않음</span>
          </div>
        </div>

      </div>

    </div>
  );
}
