/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface HiraganaCharacter {
  char: string;
  romaji: string;
  korean: string;
  column: string;
  exampleWord?: string;
  exampleMeaning?: string;
}

export type LearningStatus = 'unlearned' | 'learning' | 'mastered';

export interface UserProgress {
  characterStatus: Record<string, LearningStatus>;
  correctCount: Record<string, number>; // Mastery increments in quiz mode (mastered when count >= 3)
  history: Array<{
    date: string;
    score: number;
    total: number;
  }>;
}

export const HIRAGANA_DATA: HiraganaCharacter[] = [
  // A-Group
  { char: 'あ', romaji: 'a', korean: '아', column: '아(A)' },
  { char: 'い', romaji: 'i', korean: '이', column: '아(A)' },
  { char: 'う', romaji: 'u', korean: '우', column: '아(A)' },
  { char: 'え', romaji: 'e', korean: '에', column: '아(A)' },
  { char: 'お', romaji: 'o', korean: '오', column: '아(A)' },

  // Ka-Group
  { char: 'か', romaji: 'ka', korean: '카', column: '카(Ka)' },
  { char: 'き', romaji: 'ki', korean: '키', column: '카(Ka)' },
  { char: 'く', romaji: 'ku', korean: '쿠', column: '카(Ka)' },
  { char: 'け', romaji: 'ke', korean: '케', column: '카(Ka)' },
  { char: 'こ', romaji: 'ko', korean: '코', column: '카(Ka)' },

  // Sa-Group
  { char: 'さ', romaji: 'sa', korean: '사', column: '사(Sa)' },
  { char: 'し', romaji: 'shi', korean: '시', column: '사(Sa)' },
  { char: 'す', romaji: 'su', korean: '스', column: '사(Sa)' },
  { char: 'せ', romaji: 'se', korean: '세', column: '사(Sa)' },
  { char: 'そ', romaji: 'so', korean: '소', column: '사(Sa)' },

  // Ta-Group
  { char: 'た', romaji: 'ta', korean: '타', column: '타(Ta)' },
  { char: 'ち', romaji: 'chi', korean: '치', column: '타(Ta)' },
  { char: 'つ', romaji: 'tsu', korean: '츠', column: '타(Ta)' },
  { char: 'て', romaji: 'te', korean: '테', column: '타(Ta)' },
  { char: 'と', romaji: 'to', korean: '토', column: '타(Ta)' },

  // Na-Group
  { char: 'な', romaji: 'na', korean: '나', column: '나(Na)' },
  { char: 'に', romaji: 'ni', korean: '니', column: '나(Na)' },
  { char: 'ぬ', romaji: 'nu', korean: '누', column: '나(Na)' },
  { char: 'ね', romaji: 'ne', korean: '네', column: '나(Na)' },
  { char: 'の', romaji: 'no', korean: '노', column: '나(Na)' },

  // Ha-Group
  { char: 'は', romaji: 'ha', korean: '하', column: '하(Ha)' },
  { char: 'ひ', romaji: 'hi', korean: '히', column: '하(Ha)' },
  { char: 'ふ', romaji: 'fu', korean: '후', column: '하(Ha)' },
  { char: 'へ', romaji: 'he', korean: '헤', column: '하(Ha)' },
  { char: 'ほ', romaji: 'ho', korean: '호', column: '하(Ha)' },

  // Ma-Group
  { char: 'ま', romaji: 'ma', korean: '마', column: '마(Ma)' },
  { char: 'み', romaji: 'mi', korean: '미', column: '마(Ma)' },
  { char: 'む', romaji: 'mu', korean: '무', column: '마(Ma)' },
  { char: 'め', romaji: 'me', korean: '메', column: '마(Ma)' },
  { char: 'も', romaji: 'mo', korean: '모', column: '마(Ma)' },

  // Ya-Group
  { char: 'や', romaji: 'ya', korean: '야', column: '야(Ya)' },
  { char: 'ゆ', romaji: 'yu', korean: '유', column: '야(Ya)' },
  { char: 'よ', romaji: 'yo', korean: '요', column: '야(Ya)' },

  // Ra-Group
  { char: 'ら', romaji: 'ra', korean: '라', column: '라(Ra)' },
  { char: 'り', romaji: 'ri', korean: '리', column: '라(Ra)' },
  { char: 'る', romaji: 'ru', korean: '루', column: '라(Ra)' },
  { char: 'れ', romaji: 're', korean: '레', column: '라(Ra)' },
  { char: 'ろ', romaji: 'ro', korean: '로', column: '라(Ra)' },

  // Wa-Group
  { char: 'わ', romaji: 'wa', korean: '와', column: '와(Wa)' },
  { char: 'を', romaji: 'wo', korean: '오/워', column: '와(Wa)' },

  // N-Group
  { char: 'ん', romaji: 'n', korean: '응', column: '응(N)' },
];

export const COLUMNS_ORDER = [
  '아(A)',
  '카(Ka)',
  '사(Sa)',
  '타(Ta)',
  '나(Na)',
  '하(Ha)',
  '마(Ma)',
  '야(Ya)',
  '라(Ra)',
  '와(Wa)',
  '응(N)',
];
