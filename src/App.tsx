import React, { useState, useEffect } from 'react';
import { AppTab, UserStats } from './types';
import { Navbar } from './components/Navbar';
import { KyleVoiceStudio } from './components/KyleVoiceStudio';
import { UnlimitedPronunciation } from './components/UnlimitedPronunciation';
import { ProgressView } from './components/ProgressView';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('kyle-voice');
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('seaenglish_stats');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return {
      userName: '',
      xp: 80,
      streak: 4,
      practiceMinutes: 20,
      wordsMasteredCount: 12,
    };
  });

  useEffect(() => {
    localStorage.setItem('seaenglish_stats', JSON.stringify(stats));
  }, [stats]);

  const handleUpdateStats = (newUserName: string, xpDelta: number) => {
    setStats(prev => ({
      ...prev,
      userName: newUserName || prev.userName,
      xp: prev.xp + xpDelta,
      practiceMinutes: prev.practiceMinutes + 2,
      wordsMasteredCount: prev.wordsMasteredCount + 1
    }));
  };

  const addXp = (amount: number) => {
    setStats(prev => ({
      ...prev,
      xp: prev.xp + amount,
      practiceMinutes: prev.practiceMinutes + 2,
      wordsMasteredCount: prev.wordsMasteredCount + 1
    }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-white">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} stats={stats} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'kyle-voice' && <KyleVoiceStudio stats={stats} onUpdateStats={handleUpdateStats} />}
        {activeTab === 'unlimited-pronunciation' && <UnlimitedPronunciation onAddXp={addXp} />}
        {activeTab === 'progress' && <ProgressView stats={stats} />}
      </main>

      <footer className="bg-slate-900 border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        <p>SeaEnglish • Kyle Voice Speaking & Pronunciation Coach</p>
      </footer>
    </div>
  );
}
