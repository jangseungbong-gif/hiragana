/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  RotateCw, 
  CheckCircle, 
  BookOpen, 
  Volume2, 
  Lightbulb, 
  Sparkles,
  Info
} from 'lucide-react';
import { HiraganaCharacter, LearningStatus } from '../types';
import { playClickSound, playCorrectSound } from '../utils/audioEffects';

interface LearningCardProps {
  characters: HiraganaCharacter[];
  statusRecord: Record<string, LearningStatus>;
  onStatusChange: (char: string, status: LearningStatus) => void;
}

// Map characters to small helpful mnemonic words
const MNEMONICS: Record<string, { word: string; meaning: string; sound: string }> = {
  あ: { word: 'あさ (Asa)', meaning: '아침 (Morning)', sound: '아사' },
  い: { word: 'いぬ (Inu)', meaning: '개 (Dog)', sound: '이누' },
  う: { word: 'うち (Uchi)', meaning: '집 (House)', sound: '우치' },
  え: { word: 'えき (Eki)', meaning: '기차역 (Station)', sound: '에키' },
  お: { word: 'おちゃ (Ocha)', meaning: '차 (Tea)', sound: '오차' },
  か: { word: 'かさ (Kasa)', meaning: '우산 (Umbrella)', sound: '카사' },
  き: { word: 'きつね (Kitsune)', meaning: '여우 (Fox)', sound: '키츠네' },
  く: { word: 'くま (Kuma)', meaning: '곰 (Bear)', sound: '쿠마' },
  け: { word: 'けむり (Kemuri)', meaning: '연기 (Smoke)', sound: '케무리' },
  こ: { word: 'こころ (Kokoro)', meaning: '마음 (Heart)', sound: '코코로' },
  さ: { word: '사카나 (Sakana)', meaning: '물고기 (Fish)', sound: '사카나' },
  し: { word: 'しお (Shio)', meaning: '소금 (Salt)', sound: '시오' },
  す: { word: 'すいか (Suika)', meaning: '수박 (Watermelon)', sound: '스이카' },
  せ: { word: 'せんせい (Sensei)', meaning: '선생님 (Teacher)', sound: '센세이' },
  そ: { word: 'そら (Sora)', meaning: '하늘 (Sky)', sound: '소라' },
  た: { word: 'たこ (Tako)', meaning: '문어 (Octopus)', sound: '타코' },
  ち: { word: 'ちず (Chizu)', meaning: '지도 (Map)', sound: '치즈' },
  つ: { word: 'つくえ (Tsukue)', meaning: '책상 (Desk)', sound: '츠쿠에' },
  て: { word: 'てがみ (Tegami)', meaning: '편지 (Letter)', sound: '테가미' },
  と: { word: 'ともだち (Tomodachi)', meaning: '친구 (Friend)', sound: '토모다치' },
  な: { word: 'なつ (Natsu)', meaning: '여름 (Summer)', sound: '나츠' },
  に: { word: 'にく (Niku)', meaning: '고기 (Meat)', sound: '니쿠' },
  ぬ: { word: 'ぬりえ (Nurie)', meaning: '색칠놀이 (Coloring Book)', sound: '누리에' },
  ね: { word: 'ねこ (Neko)', meaning: '고양이 (Cat)', sound: '네코' },
  の: { word: 'のり (Nori)', meaning: '김 (Seaweed)', sound: '노리' },
  は: { word: 'はな (Hana)', meaning: '꽃 / 코 (Flower / Nose)', sound: '하나' },
  ひ: { word: 'ひかり (Hikari)', meaning: '빛 (Light)', sound: '히카리' },
  ふ: { word: 'ふね (Fune)', meaning: '배 (Ship)', sound: '후네' },
  へ: { word: 'へや (Heya)', meaning: '방 (Room)', sound: '헤야' },
  ほ: { word: 'ほし (Hoshi)', meaning: '별 (Star)', sound: '호시' },
  ま: { word: 'まち (Machi)', meaning: '도시/마을 (Town)', sound: '마치' },
  み: { word: 'みず (Mizu)', meaning: '물 (Water)', sound: '미즈' },
  む: { word: 'むし (Mushi)', meaning: '벌레 (Insect)', sound: '무시' },
  め: { word: 'めがね (Megane)', meaning: '안경 (Glasses)', sound: '메가네' },
  も: { word: 'もり (Mori)', meaning: '숲 (Forest)', sound: '모리' },
  や: { word: 'yama (やま)', meaning: '산 (Mountain)', sound: '야마' },
  ゆ: { word: 'ゆき (Yuki)', meaning: '눈 (Snow)', sound: '유키' },
  よ: { word: 'よる (Yoru)', meaning: '밤 (Night)', sound: '요루' },
  ら: { word: 'らいおん (Raion)', meaning: '사자 (Lion)', sound: '라이온' },
  り: { word: 'りんご (Ringo)', meaning: '사과 (Apple)', sound: '링고' },
  る: { word: 'るす (Rusu)', meaning: '부재중 (Away)', sound: '루스' },
  れ: { word: 'れもん (Remon)', meaning: '레몬 (Lemon)', sound: '레몬' },
  ろ: { word: 'ろうそく (Rosoku)', meaning: '양초 (Candle)', sound: '로우소쿠' },
  わ: { word: 'わた (Wata)', meaning: '솜 (Cotton)', sound: '와타' },
  を: { word: 'を (Wo)', meaning: '을/를 (Object Particle)', sound: '오/워' },
  ん: { word: 'ほん (Hon)', meaning: '책 (Book)', sound: '혼' },
};

export default function LearningCard({
  characters,
  statusRecord,
  onStatusChange,
}: LearningCardProps) {
  const [selectedColumn, setSelectedColumn] = useState<string>('all');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);

  // Extract distinct columns for the filter panel
  const columns = useMemo(() => {
    const list = Array.from(new Set(characters.map((c) => c.column)));
    return list;
  }, [characters]);

  // Filtered array of characters
  const filteredChars = useMemo(() => {
    const list = selectedColumn === 'all' 
      ? characters 
      : characters.filter((c) => c.column === selectedColumn);
    
    // Safety check to reset index if out of bounds
    if (currentIndex >= list.length) {
      setCurrentIndex(0);
    }
    return list;
  }, [characters, selectedColumn, currentIndex]);

  const activeChar = filteredChars[currentIndex] || characters[0];

  const handleNext = () => {
    playClickSound();
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % filteredChars.length);
  };

  const handlePrev = () => {
    playClickSound();
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + filteredChars.length) % filteredChars.length);
  };

  const toggleFlip = () => {
    playClickSound();
    setIsFlipped(!isFlipped);
  };

  const setStatus = (status: LearningStatus) => {
    if (status === 'mastered') {
      playCorrectSound();
    } else {
      playClickSound();
    }
    onStatusChange(activeChar.char, status);
  };

  const speakRomaji = () => {
    // Utilize Web Speech synthesis to pronounce basic romaji sounds
    // Falls back gracefully
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(activeChar.char);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.8;
      window.speechSynthesis.speak(utterance);
    } else {
      playClickSound();
    }
  };

  const activeStatus = statusRecord[activeChar.char] || 'unlearned';
  const mnemonic = MNEMONICS[activeChar.char];

  return (
    <div id="learning-section" className="flex flex-col flex-1 gap-6 max-w-3xl w-full mx-auto">
      
      {/* 1. Header & Column Filters */}
      <div id="learning-filters" className="bg-white rounded-2xl p-4 shadow-sm border border-warm-border flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-400 font-mono tracking-wider uppercase flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-olive-accent" /> CATEGORY FILTER · 그룹 필터
          </label>
          <span className="text-xs font-mono text-slate-500 font-medium">
            행 개수: {filteredChars.length} 자 (현재 {currentIndex + 1}번째)
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
          <button
            onClick={() => { playClickSound(); setSelectedColumn('all'); setCurrentIndex(0); setIsFlipped(false); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
              selectedColumn === 'all'
                ? 'bg-olive-accent text-white shadow-xs'
                : 'bg-warm-sidebar text-slate-700 hover:bg-[#e2e0d8]'
            }`}
          >
            전체 보기
          </button>
          {columns.map((col) => (
            <button
              key={col}
              onClick={() => { playClickSound(); setSelectedColumn(col); setCurrentIndex(0); setIsFlipped(false); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
                selectedColumn === col
                  ? 'bg-olive-accent text-white shadow-xs'
                  : 'bg-warm-sidebar text-slate-700 hover:bg-[#e2e0d8]'
              }`}
            >
              {col}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Interactive Study Flashcard */}
      <div id="study-card-area" className="flex flex-col items-center justify-center gap-6">
        
        {/* The Card with 3D Flip Effects */}
        <div 
          onClick={toggleFlip}
          className="relative w-full max-w-sm h-80 cursor-pointer [perspective:1000px] group"
        >
          {/* Card Wrapper for rotation */}
          <div 
            className={`relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d] ${
              isFlipped ? '[transform:rotateY(180deg)]' : ''
            }`}
          >
            
            {/* FRONT OF THE CARD (Japanese Character) */}
            <div className="absolute inset-0 bg-white rounded-3xl border-2 border-warm-border shadow-md overflow-hidden [backface-visibility:hidden] flex flex-col justify-between p-6">
              
              {/* Card Header Status Indicator */}
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1.5 bg-olive-accent/10 text-olive-accent font-semibold text-xs px-2.5 py-1 rounded-full border border-olive-accent/20">
                  <Sparkles className="w-3 h-3 text-olive-accent" /> {activeChar.column}
                </span>

                {/* Status Dot */}
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                  activeStatus === 'mastered' 
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                    : activeStatus === 'learning'
                    ? 'bg-olive-accent/10 text-olive-accent border-olive-accent/25'
                    : 'bg-warm-sidebar text-slate-500 border-warm-border'
                }`}>
                  {activeStatus === 'mastered' && '✓ 마스터함'}
                  {activeStatus === 'learning' && '● 학습중'}
                  {activeStatus === 'unlearned' && '○ 미학습'}
                </span>
              </div>

              {/* Central Character display */}
              <div className="text-center flex-1 flex flex-col items-center justify-center -mt-2">
                <div className="text-8xl font-sans font-bold text-slate-900 tracking-tight transition-transform duration-300 group-hover:scale-105">
                  {activeChar.char}
                </div>
              </div>

              {/* Card Footer Clue */}
              <div className="flex justify-between items-center text-slate-400">
                <div className="flex items-center gap-1 text-xs font-medium">
                  <RotateCw className="w-3.5 h-3.5 animate-spin-slow text-olive-accent" />
                  <span>카드를 누르면 뒤집힙니다</span>
                </div>
                <div 
                  onClick={(e) => {
                    e.stopPropagation(); // Avoid flipping the card
                    speakRomaji();
                  }}
                  className="p-2 rounded-full hover:bg-warm-sidebar text-olive-accent transition-colors cursor-pointer"
                  title="발음 듣기"
                >
                  <Volume2 className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* BACK OF THE CARD (Pronunciation & Mnemonic details) */}
            <div className="absolute inset-0 bg-olive-accent text-white rounded-3xl shadow-xl overflow-hidden [backface-visibility:hidden] [transform:rotateY(180deg)] flex flex-col justify-between p-6">
              
              {/* Header */}
              <div className="flex justify-between items-center">
                <span className="text-white/75 text-xs font-semibold uppercase font-mono tracking-wider">
                  Character Revelations · 해설
                </span>
                <span className="p-1 rounded-full bg-white/10 text-white/80 hover:bg-white/20 transition-colors">
                  <RotateCw className="w-4 h-4" />
                </span>
              </div>

              {/* Central Audio Pronunciations */}
              <div className="flex flex-col items-center justify-center flex-1 mt-3 gap-2">
                <div className="text-6xl font-black font-sans text-white/95">{activeChar.char}</div>
                
                <div className="flex items-center gap-4 mt-2">
                  <div className="text-center">
                    <div className="text-white/60 text-[10px] uppercase tracking-wider font-semibold">Romaji</div>
                    <div className="text-2xl font-bold font-mono text-white tracking-widest">{activeChar.romaji}</div>
                  </div>
                  <div className="h-8 w-px bg-white/20" />
                  <div className="text-center">
                    <div className="text-white/60 text-[10px] uppercase tracking-wider font-semibold">발음</div>
                    <div className="text-2xl font-bold text-amber-300 tracking-wider">[{activeChar.korean}]</div>
                  </div>
                </div>

                {/* Example word detail */}
                {mnemonic && (
                  <div className="w-full bg-white/5 border border-white/10 p-3 rounded-2xl mt-4 flex items-start gap-2.5">
                    <div className="p-1.5 rounded-lg bg-white/10 text-white shrink-0">
                      <Lightbulb className="w-3.5 h-3.5" />
                    </div>
                    <div className="text-left">
                      <span className="block text-[10px] uppercase text-white/50 font-bold tracking-wider mb-0.5">단어 예시</span>
                      <strong className="text-amber-200 text-sm font-semibold">{mnemonic.word}</strong>
                      <span className="text-white/80 text-xs block mt-0.5">{mnemonic.meaning} ({mnemonic.sound})</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="text-center text-xs text-white/70 font-medium">
                클릭 시 다시 앞으로 회전합니다
              </div>
            </div>

          </div>
        </div>

        {/* 3. Slide controls */}
        <div id="slide-controls" className="flex items-center justify-between w-full max-w-sm px-4">
          <button
            onClick={handlePrev}
            className="w-12 h-12 rounded-xl bg-white border border-warm-border hover:border-slate-300 hover:bg-warm-sidebar flex items-center justify-center text-slate-700 shadow-xs transition-all active:scale-95 cursor-pointer"
            title="이전 카드 (이전 버튼)"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <button
            onClick={toggleFlip}
            className="px-6 py-3 rounded-xl bg-olive-accent/10 text-olive-accent font-semibold text-sm border border-olive-accent/20 hover:bg-olive-accent/20 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCw className="w-4 h-4" /> 카드 뒤집기
          </button>

          <button
            onClick={handleNext}
            className="w-12 h-12 rounded-xl bg-white border border-warm-border hover:border-slate-300 hover:bg-warm-sidebar flex items-center justify-center text-slate-700 shadow-xs transition-all active:scale-95 cursor-pointer"
            title="다음 카드 (다음 버튼)"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* 4. Active Target Status Control Setters */}
        <div id="status-setters" className="bg-white rounded-2xl p-5 shadow-sm border border-warm-border max-w-sm w-full flex flex-col gap-3 items-center">
          <div className="text-xs font-bold text-slate-400 tracking-wider font-mono uppercase mb-1">
            SET LEARNING PROGRESS · 진척도 수동 설정
          </div>
          <div className="flex gap-2 w-full">
            <button
              onClick={() => setStatus('learning')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                activeStatus === 'learning'
                  ? 'bg-olive-accent/15 text-olive-accent border-olive-accent/40 font-bold'
                  : 'bg-white text-slate-600 border-warm-border hover:bg-warm-sidebar'
              }`}
            >
              ● 학습 중 고르기
            </button>
            <button
              onClick={() => setStatus('mastered')}
              className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                activeStatus === 'mastered'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold'
                  : 'bg-white text-slate-600 border-warm-border hover:bg-warm-sidebar'
              }`}
            >
              ✓ 마스터 완료
            </button>
          </div>
          <div className="text-[11px] text-slate-400 text-center leading-relaxed mt-1 flex items-start gap-1">
            <Info className="w-3.5 h-3.5 text-olive-accent shrink-0 mt-0.5" />
            <span>퀴즈 모드에서 해당 캐릭터를 3번 맞추면 자동으로 <strong>마스터 완료</strong> 상태가 됩니다!</span>
          </div>
        </div>

      </div>
    </div>
  );
}
