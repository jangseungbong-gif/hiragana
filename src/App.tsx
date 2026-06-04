/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { HIRAGANA_DATA, UserProgress, LearningStatus } from './types';
import Layout from './components/Layout';
import LearningCard from './components/LearningCard';
import Quiz from './components/Quiz';
import ProgressDashboard from './components/ProgressDashboard';

const LOCAL_STORAGE_KEY = 'hiragana-master-user-progress-v1';

const DEFAULT_PROGRESS: UserProgress = {
  characterStatus: {},
  correctCount: {},
  history: [],
};

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS);
  const [currentTab, setCurrentTab] = useState<'learning' | 'quiz' | 'progress'>('learning');

  // Load progress on initial mounts
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          // Standard validation to make sure structure fits UserProgress
          const loadedProgress = {
            characterStatus: parsed.characterStatus || {},
            correctCount: parsed.correctCount || {},
            history: parsed.history || [],
          };
          setProgress(loadedProgress);
        } catch (e) {
          console.error('Failed to parse user progress', e);
          setProgress(DEFAULT_PROGRESS);
        }
      }
    }
  }, []);

  // Sync state helpers
  const saveProgress = (newProgress: UserProgress) => {
    setProgress(newProgress);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newProgress));
  };

  /**
   * Updates state manual status change from LearningCard sliders
   */
  const handleStatusChange = (char: string, status: LearningStatus) => {
    const updatedStatus = { ...progress.characterStatus, [char]: status };
    
    // When manually set to mastered, ensure correct count is full
    const updatedCorrectCount = { ...progress.correctCount };
    if (status === 'mastered') {
      updatedCorrectCount[char] = Math.max(updatedCorrectCount[char] || 0, 3);
    } else if (status === 'learning' && (updatedCorrectCount[char] || 0) >= 3) {
      // If demoted from master, set correct count back to 1
      updatedCorrectCount[char] = 1;
    }

    const newProgress: UserProgress = {
      ...progress,
      characterStatus: updatedStatus,
      correctCount: updatedCorrectCount,
    };
    saveProgress(newProgress);
  };

  /**
   * Action when quiz correct answer is triggered
   */
  const handleCorrectAnswer = (char: string) => {
    const currentCorrect = progress.correctCount[char] || 0;
    const newCorrectCount = currentCorrect + 1;
    
    const updatedCount = { ...progress.correctCount, [char]: newCorrectCount };
    const updatedStatus = { ...progress.characterStatus };
    
    // Auto-Master logic: if 3 correct answers, mark character as "mastered"
    if (newCorrectCount >= 3) {
      updatedStatus[char] = 'mastered';
    } else {
      // Else keep/ensure it is at least in "learning"
      if (!updatedStatus[char] || updatedStatus[char] === 'unlearned') {
        updatedStatus[char] = 'learning';
      }
    }

    const newProgress: UserProgress = {
      ...progress,
      characterStatus: updatedStatus,
      correctCount: updatedCount,
    };
    saveProgress(newProgress);
  };

  /**
   * Registers a finished quiz run inside history points list
   */
  const handleAddHistoryPoint = (score: number, total: number) => {
    const now = new Date();
    const formattedDate = now.toLocaleDateString('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newHistoryPoint = {
      date: formattedDate,
      score,
      total,
    };

    const newProgress: UserProgress = {
      ...progress,
      history: [...progress.history, newHistoryPoint],
    };
    saveProgress(newProgress);
  };

  /**
   * Completely deletes current learning data and sets to pristine defaults
   */
  const handleResetProgress = () => {
    saveProgress(DEFAULT_PROGRESS);
  };

  // Compute stats for Header & global components
  const progressStats = useMemo(() => {
    const total = HIRAGANA_DATA.length;
    let mastered = 0;
    let learning = 0;

    HIRAGANA_DATA.forEach((c) => {
      const status = progress.characterStatus[c.char];
      if (status === 'mastered') {
        mastered++;
      } else if (status === 'learning') {
        learning++;
      }
    });

    const unlearned = total - mastered - learning;

    return { mastered, learning, unlearned, total };
  }, [progress.characterStatus]);

  return (
    <Layout
      currentTab={currentTab}
      onTabChange={setCurrentTab}
      progressStats={progressStats}
    >
      {/* 1. LEARNING CARDS VIEW */}
      {currentTab === 'learning' && (
        <LearningCard
          characters={HIRAGANA_DATA}
          statusRecord={progress.characterStatus}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* 2. INTERACTIVE TESTING QUIZ */}
      {currentTab === 'quiz' && (
        <Quiz
          characters={HIRAGANA_DATA}
          correctCount={progress.correctCount}
          onCorrectAnswer={handleCorrectAnswer}
          onAddHistoryPoint={handleAddHistoryPoint}
        />
      )}

      {/* 3. DYNAMIC METRICS GRAPH DASHBOARD */}
      {currentTab === 'progress' && (
        <ProgressDashboard
          characters={HIRAGANA_DATA}
          progress={progress}
          onResetProgress={handleResetProgress}
        />
      )}
    </Layout>
  );
}
