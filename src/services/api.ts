import { PronunciationEvaluationResult, DrillItem } from '../types';

export async function sendKyleVoiceMessage(message: string, history: Array<{role: 'user'|'assistant', text: string}>, userName: string) {
  const res = await fetch('/api/ai/kyle-voice-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history, userName }),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to talk with Kyle');
  }
  return await res.json() as { reply: string; detectedUserName?: string };
}

export async function generateUnlimitedWords(category: string, count: number = 5): Promise<DrillItem[]> {
  const res = await fetch('/api/ai/generate-unlimited-words', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category, count }),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to generate unlimited words');
  }
  const data = await res.json();
  return (data.items || []).map((item: any, idx: number) => ({
    id: `${Date.now()}-${idx}`,
    ...item
  }));
}

export async function evaluatePronunciationDiff(spokenText: string, targetText: string): Promise<PronunciationEvaluationResult> {
  const res = await fetch('/api/ai/evaluate-pronunciation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ spokenText, targetText }),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to evaluate pronunciation diff');
  }
  return await res.json();
}
