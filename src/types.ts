export type AppTab = 'kyle-voice' | 'unlimited-pronunciation' | 'progress';

export interface VoiceMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

export interface LetterDiff {
  char: string;
  correct: boolean;
}

export interface WordAnalysisItem {
  word: string;
  accuracy: number;
  letters: LetterDiff[];
}

export interface PronunciationEvaluationResult {
  overallScore: number;
  feedback: string;
  wordAnalysis: WordAnalysisItem[];
}

export interface DrillItem {
  id: string;
  wordOrSentence: string;
  phonetic: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface UserStats {
  userName: string;
  xp: number;
  streak: number;
  practiceMinutes: number;
  wordsMasteredCount: number;
}
