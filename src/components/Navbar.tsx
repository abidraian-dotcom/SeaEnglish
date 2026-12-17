import React from 'react';
import { AppTab, UserStats } from '../types';
import { Waves, Flame, Award, Mic, Headphones, BarChart2 } from 'lucide-react';

interface NavbarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  stats: UserStats;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, stats }) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('kyle-voice')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <Waves className="w-6 h-6 text-white animate-pulse" />
            </div>
            <div>
              <span className="text-xl font-extrabold bg-gradient-to-r from-cyan-400 via-indigo-300 to-blue-400 bg-clip-text text-transparent">
                SeaEnglish
              </span>
              <span className="block text-[10px] text-cyan-300 font-medium tracking-wider uppercase">
                Kyle Voice Speaking Coach
              </span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('kyle-voice')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'kyle-voice'
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Headphones className="w-4 h-4" />
              <span>Kyle Voice Speaking</span>
            </button>

            <button
              onClick={() => setActiveTab('unlimited-pronunciation')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'unlimited-pronunciation'
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Mic className="w-4 h-4" />
              <span>Unlimited Pronunciation</span>
            </button>

            <button
              onClick={() => setActiveTab('progress')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'progress'
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <BarChart2 className="w-4 h-4" />
              <span>Progress</span>
            </button>
          </div>

          {/* Stats */}
          <div className="hidden sm:flex items-center space-x-3">
            <div className="flex items-center space-x-1.5 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-full text-amber-400 text-sm font-semibold">
              <Flame className="w-4 h-4 fill-amber-400 text-amber-500 animate-bounce" />
              <span>{stats.streak}d</span>
            </div>
            <div className="flex items-center space-x-1.5 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1.5 rounded-full text-cyan-300 text-sm font-semibold">
              <Award className="w-4 h-4 text-cyan-400" />
              <span>{stats.xp} XP</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
