/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Trophy, 
  RotateCw, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  ArrowRight,
  Sparkles,
  Volume2
} from 'lucide-react';
import { HiraganaCharacter } from '../types';
import { playCorrectSound, playIncorrectSound, playClickSound } from '../utils/audioEffects';

interface QuizProps {
  characters: HiraganaCharacter[];
  correctCount: Record<string, number>;
  onCorrectAnswer: (char: string) => void;
  onAddHistoryPoint: (score: number, total: number) => void;
}

interface Question {
  type: 'char-to-sound' | 'sound-to-char';
  character: HiraganaCharacter;
  soundType: 'romaji' | 'korean';
  options: string[]; // List of values or Hiragana letters
  correctAnswer: string;
}

export default function Quiz({
  characters,
  correctCount,
  onCorrectAnswer,
  onAddHistoryPoint,
}: QuizProps) {
  // Quiz parameters
  const QUESTIONS_PER_ROUND = 10;
  
  // State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [quizSoundType, setQuizSoundType] = useState<'romaji' | 'korean'>('korean');

  // Generate a set of questions for a round
  const generateQuiz = () => {
    playClickSound();
    const quizSet: Question[] = [];
    const pool = [...characters];
    
    // Pick 10 random distinct base characters
    const shuffledPool = pool.sort(() => 0.5 - Math.random());
    const selectedChars = shuffledPool.slice(0, QUESTIONS_PER_ROUND);

    selectedChars.forEach((targetChar) => {
      const qType = Math.random() > 0.5 ? 'char-to-sound' : 'sound-to-char';
      
      let answer = '';
      let correctVal = '';
      let optionsList: string[] = [];

      if (qType === 'char-to-sound') {
        correctVal = quizSoundType === 'romaji' ? targetChar.romaji : targetChar.korean;
        answer = correctVal;

        // Collect distractors
        const distractorPool = characters
          .filter((c) => c.char !== targetChar.char)
          .map((c) => (quizSoundType === 'romaji' ? c.romaji : c.korean));
        
        const distractors = Array.from(new Set(distractorPool))
          .sort(() => 0.5 - Math.random())
          .slice(0, 3);
        
        optionsList = [correctVal, ...distractors].sort(() => 0.5 - Math.random());
      } else {
        // Sound to Character
        correctVal = targetChar.char;
        answer = correctVal;

        const distractors = characters
          .filter((c) => c.char !== targetChar.char)
          .map((c) => c.char)
          .sort(() => 0.5 - Math.random())
          .slice(0, 3);
        
        optionsList = [correctVal, ...distractors].sort(() => 0.5 - Math.random());
      }

      quizSet.push({
        type: qType,
        character: targetChar,
        soundType: quizSoundType,
        options: optionsList,
        correctAnswer: answer,
      });
    });

    setQuestions(quizSet);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setIsSubmitted(false);
    setScore(0);
    setIsFinished(false);
    setIsPlaying(true);
  };

  const handleSelectAnswer = (option: string) => {
    if (isSubmitted) return;
    playClickSound();
    setSelectedAnswer(option);
  };

  const handleSubmit = () => {
    if (isSubmitted || !selectedAnswer) return;

    const currentQuestion = questions[currentIndex];
    const correct = selectedAnswer === currentQuestion.correctAnswer;
    
    setIsAnswerCorrect(correct);
    setIsSubmitted(true);

    if (correct) {
      playCorrectSound();
      setScore((prev) => prev + 1);
      // Trigger callback to update mastery in DB/LocalState
      onCorrectAnswer(currentQuestion.character.char);
    } else {
      playIncorrectSound();
    }
  };

  const handleNext = () => {
    playClickSound();
    if (currentIndex + 1 < QUESTIONS_PER_ROUND) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setIsSubmitted(false);
    } else {
      // Quiz complete
      onAddHistoryPoint(score, QUESTIONS_PER_ROUND);
      setIsFinished(true);
    }
  };

  const activeQuestion = questions[currentIndex];

  const speakActiveJPChar = () => {
    if (activeQuestion && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(activeQuestion.character.char);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div id="quiz-section" className="flex flex-col flex-1 max-w-2xl w-full mx-auto justify-center">
      
      {/* 1. OFF-QUIZ HUB (Setup screen) */}
      {!isPlaying && !isFinished && (
        <div className="bg-white rounded-3xl p-8 shadow-md border border-warm-border text-center flex flex-col items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-olive-accent/15 text-olive-accent flex items-center justify-center">
            <HelpCircle className="w-10 h-10 animate-bounce" />
          </div>

          <div className="max-w-md">
            <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2">히라가나 실력 테스트 퀴즈</h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              모든 Hiragana 46자 중에서 랜덤으로 10문제가 발생합니다.<br />
              각 문제를 맞출 때마다 해당 글자의 마스터 점수가 쌓이며, <strong className="text-olive-accent">3번 통과</strong>하게 되면 완벽하게 <strong>마스터</strong>한 글자로 기록됩니다!
            </p>
          </div>

          {/* Settings Panel */}
          <div className="w-full max-w-sm bg-warm-sidebar border border-warm-border rounded-2xl p-4 flex flex-col gap-3">
            <label className="text-xs font-bold text-slate-400 font-mono tracking-wider text-left">
              QUIZ TRANSLATION TYPE · 퀴즈 언어 타입 설정
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => { playClickSound(); setQuizSoundType('korean'); }}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  quizSoundType === 'korean'
                    ? 'bg-olive-accent border-olive-accent text-white shadow-xs font-bold'
                    : 'bg-white border-warm-border text-slate-600 hover:bg-warm-sidebar'
                }`}
              >
                한글 발음 매칭 (가, 다, 라)
              </button>
              <button
                onClick={() => { playClickSound(); setQuizSoundType('romaji'); }}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  quizSoundType === 'romaji'
                    ? 'bg-olive-accent border-olive-accent text-white shadow-xs font-bold'
                    : 'bg-white border-warm-border text-slate-600 hover:bg-warm-sidebar'
                }`}
              >
                영문 표기 매칭 (ka, ta, ra)
              </button>
            </div>
          </div>

          <button
            onClick={generateQuiz}
            className="w-full max-w-xs py-4 rounded-2xl bg-olive-accent hover:bg-[#484833] font-bold text-white shadow-md hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            퀴즈 풀기 시작!
          </button>
        </div>
      )}

      {/* 2. ACTIVE GAMEPLAY SHIFT */}
      {isPlaying && !isFinished && activeQuestion && (
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-md border border-warm-border flex flex-col gap-6 relative">
          
          {/* Level Tracker & Live Score Header */}
          <div className="flex justify-between items-center text-xs text-slate-500 font-mono font-bold tracking-wider">
            <span className="bg-warm-sidebar px-3 py-1 rounded-full text-slate-700 border border-warm-border">
              QUESTION {currentIndex + 1} / {QUESTIONS_PER_ROUND}
            </span>
            <div className="flex items-center gap-1 text-olive-accent">
              <Trophy className="w-3.5 h-3.5" />
              <span>정답 수: {score}</span>
            </div>
          </div>

          {/* Central Question Display */}
          <div className="bg-warm-sidebar rounded-2xl border border-warm-border p-8 flex flex-col items-center justify-center gap-3">
            {activeQuestion.type === 'char-to-sound' ? (
              <>
                <span className="text-[10px] uppercase text-slate-500 font-bold tracking-widest font-mono">
                  다음 히라가나의 발음은?
                </span>
                <div className="text-8xl font-sans font-extrabold text-slate-950 tracking-tight my-2 animate-fade-in">
                  {activeQuestion.character.char}
                </div>
                <button
                  onClick={speakActiveJPChar}
                  className="px-3 py-1.5 rounded-lg bg-olive-accent/10 text-olive-accent text-xs font-bold hover:bg-olive-accent/25 transition-colors flex items-center gap-1 cursor-pointer"
                  title="발음 듣기"
                >
                  <Volume2 className="w-3.5 h-3.5" /> 발음 단어듣기
                </button>
              </>
            ) : (
              <>
                <span className="text-[10px] uppercase text-olive-accent font-bold tracking-widest font-mono">
                  다음 소리에 전속하는 히라가나는?
                </span>
                <div className="text-4xl font-extrabold text-slate-900 tracking-tight my-4">
                  “ {activeQuestion.soundType === 'romaji' ? activeQuestion.character.romaji : activeQuestion.character.korean} ”
                </div>
                <div className="text-xs text-slate-500 font-medium">아래 선택지에서 바른 글자를 터치하십시오</div>
              </>
            )}
          </div>

          {/* Interactive Multiple Choice Option Selects */}
          <div className="grid grid-cols-2 gap-3">
            {activeQuestion.options.map((option) => {
              const itemSelected = selectedAnswer === option;
              
              // Colors configuration
              let optionStyle = 'bg-white border-warm-border hover:border-slate-300 hover:bg-warm-sidebar text-slate-800';
              
              if (isSubmitted) {
                if (option === activeQuestion.correctAnswer) {
                  // highlight truth
                  optionStyle = 'bg-olive-accent border-olive-accent text-white font-bold scale-101 shadow-md';
                } else if (itemSelected) {
                  // highlight fail selection
                  optionStyle = 'bg-rose-600 border-rose-600 text-white font-bold';
                } else {
                  // other items
                  optionStyle = 'bg-warm-sidebar/55 border-warm-border text-slate-400 opacity-60';
                }
              } else if (itemSelected) {
                optionStyle = 'bg-olive-accent/10 border-olive-accent text-olive-accent font-bold ring-2 ring-olive-accent/15 scale-[1.02]';
              }

              return (
                <button
                  key={option}
                  onClick={() => handleSelectAnswer(option)}
                  disabled={isSubmitted}
                  className={`py-4 px-5 rounded-2xl border text-center font-bold text-lg transition-all duration-150 cursor-pointer ${optionStyle}`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {/* Submit Panel / Next Question navigation footer */}
          <div className="mt-2 border-t border-warm-border pt-4 flex flex-col gap-3">
            {!isSubmitted ? (
              <button
                onClick={handleSubmit}
                disabled={!selectedAnswer}
                className={`w-full py-3.5 rounded-xl font-bold transition-all shadow-xs flex items-center justify-center gap-1 cursor-pointer ${
                  selectedAnswer 
                    ? 'bg-olive-accent hover:bg-[#484833] text-white hover:shadow-none' 
                    : 'bg-warm-sidebar text-slate-400 border border-warm-border cursor-not-allowed shadow-none'
                }`}
              >
                정답 제출하기
              </button>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2">
                <div className="flex items-center gap-2">
                  {isAnswerCorrect ? (
                    <div className="flex items-center gap-1.5 text-emerald-800 text-sm font-extrabold">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <span>참 잘하셨습니다! 정답입니다. (+1점)</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-rose-700 text-sm font-extrabold">
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      <span>아쉽습니다! 오답입니다.</span>
                    </div>
                  )}
                </div>
                
                <button
                  onClick={handleNext}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 self-end cursor-pointer"
                >
                  <span>{currentIndex + 1 === QUESTIONS_PER_ROUND ? '종료 및 결과 보기' : '다음 문제 풀기'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

        </div>
      )}

      {/* 3. FINISHED / SUMMARY RESULTS STATE */}
      {isFinished && (
        <div className="bg-white rounded-3xl p-8 shadow-md border border-warm-border text-center flex flex-col items-center gap-6 animate-fade-in">
          <div className="w-20 h-20 rounded-full bg-olive-accent/10 text-olive-accent flex items-center justify-center border-4 border-olive-accent/15">
            <Trophy className="w-10 h-10 animate-bounce text-amber-600" />
          </div>

          <div>
            <h2 className="text-2xl font-serif font-black text-slate-900 mb-1">테스트가 완료되었습니다!</h2>
            <p className="text-slate-500 text-sm font-medium">이번 라운드 학습 결과를 확인하세요.</p>
          </div>

          {/* Score Circle visualization */}
          <div className="relative w-36 h-36 flex items-center justify-center rounded-full bg-warm-sidebar border-4 border-warm-border shadow-inner">
            <div className="flex flex-col items-center justify-center">
              <span className="text-5xl font-black text-slate-900">{score}</span>
              <span className="text-[10px] text-olive-accent font-bold uppercase tracking-wider">/ 10 Correct</span>
            </div>
          </div>

          <div className="max-w-sm">
            {score >= 8 ? (
              <p className="text-emerald-800 text-sm font-bold bg-emerald-50 rounded-xl px-4 py-3 border border-emerald-100">
                🎉 대단합니다! 일본어 마스터에 빠르게 한 걸음 다가가셨습니다!
              </p>
            ) : score >= 5 ? (
              <p className="text-slate-700 text-sm font-bold bg-warm-sidebar rounded-xl px-4 py-3 border border-warm-border">
                👍 조금씩 실력이 늘고 있습니다! 매일 반복해서 퀴즈를 풀어보세요.
              </p>
            ) : (
              <p className="text-slate-600 text-sm bg-slate-50 rounded-xl px-4 py-3 border border-slate-200 leading-relaxed font-semibold">
                ✍ 아직 글자가 낯설 수 있습니다. <strong className="text-olive-accent font-bold">학습하기</strong> 탭에서 가볍게 눈으로 익히고 다시 도전해보세요!
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2 w-full max-w-sm">
            <button
              onClick={() => { playClickSound(); setIsFinished(false); setIsPlaying(false); }}
              className="flex-1 py-3.5 rounded-xl border border-warm-border hover:bg-warm-sidebar font-bold text-slate-700 text-sm transition-all cursor-pointer"
            >
              종료 (허브로 가기)
            </button>
            <button
              onClick={generateQuiz}
              className="flex-1 py-3.5 rounded-xl bg-olive-accent hover:bg-[#484833] font-bold text-white text-sm shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCw className="w-4 h-4" /> 다시 공부하기
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
