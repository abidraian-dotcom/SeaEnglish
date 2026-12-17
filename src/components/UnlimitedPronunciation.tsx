import React, { useState } from 'react';
import { DrillItem, PronunciationEvaluationResult } from '../types';
import { generateUnlimitedWords, evaluatePronunciationDiff } from '../services/api';
import { 
  Volume2, 
  Mic, 
  MicOff, 
  Sparkles, 
  ArrowRight,
  RefreshCw,
  Plus,
  Layers,
  CheckCircle2
} from 'lucide-react';

interface UnlimitedPronunciationProps {
  onAddXp: (amount: number) => void;
}

const initialDrills: DrillItem[] = [
  { id: '1', wordOrSentence: 'Pronunciation', phonetic: '/prəˌnʌnsiˈeɪʃn/', category: 'General', difficulty: 'Intermediate' },
  { id: '2', wordOrSentence: 'Architecture', phonetic: '/ˈɑːrkɪtektʃər/', category: 'Business', difficulty: 'Advanced' },
  { id: '3', wordOrSentence: 'Could you please explain that in detail?', phonetic: 'Connected Speech', category: 'Conversation', difficulty: 'Beginner' },
  { id: '4', wordOrSentence: 'Entrepreneurship', phonetic: '/ˌɑːntrəprəˈnɜːrʃɪp/', category: 'Business', difficulty: 'Advanced' },
];

export const UnlimitedPronunciation: React.FC<UnlimitedPronunciationProps> = ({ onAddXp }) => {
  const [drills, setDrills] = useState<DrillItem[]>(initialDrills);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [evaluation, setEvaluation] = useState<PronunciationEvaluationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('General');

  const currentDrill = drills[currentIndex];

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleGenerateMore = async (category: string) => {
    setSelectedCategory(category);
    setGenerating(true);
    try {
      const newItems = await generateUnlimitedWords(category, 5);
      setDrills(prev => [...newItems, ...prev]);
      setCurrentIndex(0);
      setSpokenText('');
      setEvaluation(null);
      onAddXp(25);
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleRecord = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsRecording(true);
      setSpokenText('');
      setEvaluation(null);
    };

    recognition.onresult = async (event: any) => {
      const result = event.results[0][0].transcript;
      setSpokenText(result);
      setIsRecording(false);

      setLoading(true);
      try {
        const evalRes = await evaluatePronunciationDiff(result, currentDrill.wordOrSentence);
        setEvaluation(evalRes);
        onAddXp(20);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);

    try {
      recognition.start();
    } catch {
      setIsRecording(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      {/* Header & Unlimited Generator */}
      <div className="bg-gradient-to-r from-cyan-950 via-blue-950 to-slate-900 rounded-3xl p-6 md:p-8 border border-cyan-500/20 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-cyan-500/20 border border-cyan-400/30 px-3 py-1 rounded-full text-cyan-300 text-xs font-semibold mb-2">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>Unlimited Pronunciation Studio</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">Infinite Practice Words & Sentences</h1>
          <p className="text-slate-300 text-sm mt-1">Generate unlimited words instantly with AI and check pronunciation with letter-by-letter red/green diff highlighting!</p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          {['General', 'Business', 'Travel', 'Advanced'].map((cat) => (
            <button
              key={cat}
              disabled={generating}
              onClick={() => handleGenerateMore(cat)}
              className="text-xs bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl transition-all font-semibold shadow-md shadow-cyan-600/30 flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+{cat} Words</span>
            </button>
          ))}
        </div>
      </div>

      {/* Drill Carousel */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {drills.map((item, idx) => (
          <button
            key={item.id}
            onClick={() => {
              setCurrentIndex(idx);
              setSpokenText('');
              setEvaluation(null);
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
              currentIndex === idx
                ? 'bg-cyan-600 text-white border-cyan-500 shadow-md shadow-cyan-600/30'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            {item.wordOrSentence}
          </button>
        ))}
      </div>

      {/* Active Drill Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/25">
            {currentDrill.category} • {currentDrill.difficulty}
          </span>
          <span className="text-xs text-slate-400 font-medium">Item {currentIndex + 1} of {drills.length}</span>
        </div>

        <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-8 text-center space-y-4">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-wide">
            "{currentDrill.wordOrSentence}"
          </h2>
          {currentDrill.phonetic && (
            <p className="text-cyan-400 font-mono text-sm">{currentDrill.phonetic}</p>
          )}

          <div className="flex justify-center pt-2">
            <button
              onClick={() => speakText(currentDrill.wordOrSentence)}
              className="flex items-center space-x-2 bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-cyan-600/30 transition-all"
            >
              <Volume2 className="w-4 h-4" />
              <span>Listen Native Audio</span>
            </button>
          </div>
        </div>

        {/* Microphone Record Control */}
        <div className="flex flex-col items-center justify-center space-y-3 pt-4 border-t border-slate-800">
          <button
            onClick={handleToggleRecord}
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-xl ${
              isRecording
                ? 'bg-red-600 text-white animate-pulse shadow-red-600/50 scale-110'
                : 'bg-gradient-to-tr from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white shadow-cyan-600/30'
            }`}
            title={isRecording ? 'Stop Recording' : 'Say It Out Loud'}
          >
            {isRecording ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
          </button>
          <span className="text-xs text-slate-400 font-medium">
            {isRecording ? 'Listening... Speak clearly now' : 'Tap microphone and say this out loud'}
          </span>
        </div>

        {/* Spoken Text Result */}
        {spokenText && (
          <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-4 space-y-1">
            <span className="text-xs text-slate-400 font-semibold block">What we heard you say:</span>
            <p className="text-white text-sm font-medium">"{spokenText}"</p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-6 text-slate-400 text-sm animate-pulse flex items-center justify-center space-x-2">
            <Sparkles className="w-5 h-5 text-cyan-400 animate-spin" />
            <span>SeaEnglish AI is checking your pronunciation mistakes...</span>
          </div>
        )}

        {/* Evaluation and Letter Diff Highlighting */}
        {evaluation && (
          <div className="bg-gradient-to-r from-slate-900 to-cyan-950/40 border border-cyan-500/30 rounded-3xl p-6 space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-extrabold text-2xl ${
                  evaluation.overallScore >= 85 ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400' :
                  evaluation.overallScore >= 70 ? 'bg-cyan-500/20 border border-cyan-500/40 text-cyan-400' :
                  'bg-amber-500/20 border border-amber-500/40 text-amber-400'
                }`}>
                  {evaluation.overallScore}%
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Pronunciation Accuracy Score</h4>
                  <p className="text-xs text-slate-300 mt-0.5">{evaluation.feedback}</p>
                </div>
              </div>
            </div>

            {/* Letter-by-Letter Red/Green Diff Highlighting */}
            <div className="space-y-3 bg-slate-950/60 border border-slate-800 rounded-2xl p-5">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">
                Letter-by-Letter Accuracy (Green = Correct, Red = Pronunciation Mistake):
              </span>
              
              <div className="flex flex-wrap gap-4 pt-2">
                {evaluation.wordAnalysis.map((item, wIdx) => (
                  <div key={wIdx} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col items-center space-y-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      item.accuracy >= 80 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {item.accuracy}%
                    </span>

                    <div className="flex space-x-0.5 font-mono text-lg font-bold">
                      {item.letters && item.letters.map((l, lIdx) => (
                        <span 
                          key={lIdx} 
                          className={`px-1 rounded ${
                            l.correct 
                              ? 'text-emerald-400 bg-emerald-500/10 border-b-2 border-emerald-500' 
                              : 'text-red-400 bg-red-500/10 border-b-2 border-red-500 animate-pulse'
                          }`}
                        >
                          {l.char}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <button
            onClick={() => {
              setCurrentIndex((prev) => (prev > 0 ? prev - 1 : drills.length - 1));
              setSpokenText('');
              setEvaluation(null);
            }}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-xl transition-all"
          >
            Previous Word
          </button>
          <button
            onClick={() => {
              setCurrentIndex((prev) => (prev < drills.length - 1 ? prev + 1 : 0));
              setSpokenText('');
              setEvaluation(null);
            }}
            className="text-xs bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-2.5 rounded-xl transition-all font-semibold shadow-md shadow-cyan-600/30 flex items-center space-x-1"
          >
            <span>Next Word</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
