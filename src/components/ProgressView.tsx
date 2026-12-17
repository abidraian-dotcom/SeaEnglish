import React from 'react';
import { UserStats } from '../types';
import { BarChart2, Award, Flame, Clock, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface ProgressViewProps {
  stats: UserStats;
}

export const ProgressView: React.FC<ProgressViewProps> = ({ stats }) => {
  return (
    <div className="space-y-8 pb-12 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 rounded-3xl p-6 md:p-8 border border-indigo-500/20 shadow-xl">
        <div className="inline-flex items-center space-x-2 bg-indigo-500/20 border border-indigo-400/30 px-3 py-1 rounded-full text-indigo-300 text-xs font-semibold mb-2">
          <BarChart2 className="w-3.5 h-3.5 text-indigo-400" />
          <span>Speaking Progress & Stats</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white">
          {stats.userName ? `Welcome back, ${stats.userName}!` : 'Your Speaking Profile'}
        </h1>
        <p className="text-slate-300 text-sm mt-1">Track your speaking sessions with Kyle, practice streak, and earned XP.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Flame className="w-5 h-5 fill-amber-400" />
          </div>
          <p className="text-xs text-slate-400 font-medium">Practice Streak</p>
          <h3 className="text-2xl font-bold text-white">{stats.streak} Days</h3>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Award className="w-5 h-5" />
          </div>
          <p className="text-xs text-slate-400 font-medium">Total XP</p>
          <h3 className="text-2xl font-bold text-white">{stats.xp}</h3>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <p className="text-xs text-slate-400 font-medium">Words Practiced</p>
          <h3 className="text-2xl font-bold text-white">{stats.wordsMasteredCount}</h3>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Clock className="w-5 h-5" />
          </div>
          <p className="text-xs text-slate-400 font-medium">Speaking Time</p>
          <h3 className="text-2xl font-bold text-white">{stats.practiceMinutes} min</h3>
        </div>
      </div>

      {/* Badges */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-xl space-y-6">
        <h3 className="text-lg font-bold text-white flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-indigo-400" />
          <span>Speaking Achievements</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl border bg-slate-800/80 border-indigo-500/30 text-white flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">First Conversation with Kyle</h4>
              <p className="text-xs text-slate-400 mt-0.5">Unlocked by chatting freely with Kyle.</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl border bg-slate-800/80 border-indigo-500/30 text-white flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-pink-600/20 text-pink-400 border border-pink-500/30 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Pronunciation Master</h4>
              <p className="text-xs text-slate-400 mt-0.5">Practiced words with letter-level diff analysis.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
