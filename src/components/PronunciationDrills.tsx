import React, { useState } from 'react';
import { DrillItem, PronunciationEvaluationResult } from '../types';
import { evaluatePronunciationDiff } from '../services/api';
import { 
  Volume2, 
  Mic, 
  MicOff, 
  Sparkles, 
  CheckCircle2, 
  Award, 
  ArrowRight,
  Layers,
  Check
} from 'lucide-react';

interface PronunciationDrillsProps {
  onAddXp: (amount: number) => void;
}

const drillItems: DrillItem[] = [
  { id: '1', wordOrSentence: 'Articulate', phonetic: '/ɑːrˈtɪkjʊleɪt/', category: 'Vocabulary', difficulty: 'Beginner' },
  { id: '2', wordOrSentence: 'Proactive', phonetic: '/proʊˈæktɪv/', category: 'Vocabulary', difficulty: 'Beginner' },
  { id: '3', wordOrSentence: 'Serendipity', phonetic: '/ˌserənˈdɪpəti/', category: 'Advanced', difficulty: 'Advanced' },
  { id: '4', wordOrSentence: 'Magnificent', phonetic: '/mæɡˈnɪfɪsnt/', category: 'Common', difficulty: 'Beginner' },
  { id: '5', wordOrSentence: 'Extraordinary', phonetic: '/ɪkˈstrɔːrdəneri/', category: 'Advanced', difficulty: 'Advanced' },
  { id: '6', wordOrSentence: 'I would like to order a caramel macchiato.', phonetic: 'Connected Speech', category: 'Sentence', difficulty: 'Intermediate' },
  { id: '7', wordOrSentence: 'Could you please repeat that more slowly?', phonetic: 'Communication', category: 'Sentence', difficulty: 'Beginner' },
  { id: '8', wordOrSentence: 'We need to finalize the roadmap by Friday.', phonetic: 'Business', category: 'Sentence', difficulty: 'Intermediate' }
];

export const PronunciationDrills: React.FC<PronunciationDrillsProps> = ({ onAddXp }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [spokenText, setSpokenText] = useState('');
  const [evaluation, setEvaluation] = useState<PronunciationEvaluationResult | null>(null);
  const [loading, setLoading] = useState(false);

  const currentDrill = drillItems[currentIndex];

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.85; // slightly slower for clear practice
      window.speechSynthesis.speak(utterance);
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

      // Evaluate pronunciation diff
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
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-950 via-purple-950 to-slate-900 rounded-3xl p-6 md:p-8 border border-pink-500/20 shadow-xl">
        <div className="inline-flex items-center space-x-2 bg-pink-500/20 border border-pink-400/30 px-3 py-1 rounded-full text-pink-300 text-xs font-semibold mb-2">
          <Mic className="w-3.5 h-3.5 text-pink-400" />
          <span>Say & Practice Words</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white">Pronunciation Accuracy Check</h1>
        <p className="text-slate-300 text-sm mt-1">Listen to native audio, speak into your mic, and see exact letter-by-letter red and green highlighting!</p>
      </div>

      {/* Drill Item Selector Carousel / List */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {drillItems.map((item, idx) => (
          <button
            key={item.id}
            onClick={() => {
              setCurrentIndex(idx);
              setSpokenText('');
              setEvaluation(null);
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
              currentIndex === idx
                ? 'bg-pink-600 text-white border-pink-500 shadow-md shadow-pink-600/30'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            {item.wordOrSentence}
          </button>
        ))}
      </div>

      {/* Main Drill Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-pink-500/10 text-pink-400 border border-pink-500/25">
            {currentDrill.category} • {currentDrill.difficulty}
          </span>
          <span className="text-xs text-slate-400 font-medium">Item {currentIndex + 1} of {drillItems.length}</span>
        </div>

        {/* Target Phrase */}
        <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-8 text-center space-y-4">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-wide">
            "{currentDrill.wordOrSentence}"
          </h2>
          {currentDrill.phonetic && (
            <p className="text-indigo-400 font-mono text-sm">{currentDrill.phonetic}</p>
          )}

          <div className="flex justify-center pt-2">
            <button
              onClick={() => speakText(currentDrill.wordOrSentence)}
              className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-indigo-600/30 transition-all"
            >
              <Volume2 className="w-4 h-4" />
              <span>Listen Native Audio</span>
            </button>
          </div>
        </div>

        {/* Record Control */}
        <div className="flex flex-col items-center justify-center space-y-3 pt-4 border-t border-slate-800">
          <button
            onClick={handleToggleRecord}
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-xl ${
              isRecording
                ? 'bg-red-600 text-white animate-pulse shadow-red-600/50 scale-110'
                : 'bg-gradient-to-tr from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white shadow-pink-600/30'
            }`}
            title={isRecording ? 'Stop Recording' : 'Say It Out Loud'}
          >
            {isRecording ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
          </button>
          <span className="text-xs text-slate-400 font-medium">
            {isRecording ? 'Listening... Speak clearly now' : 'Tap microphone and say the word/sentence out loud'}
          </span>
        </div>

        {/* Spoken Text Display */}
        {spokenText && (
          <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-4 space-y-1">
            <span className="text-xs text-slate-400 font-semibold block">What we heard you say:</span>
            <p className="text-white text-sm font-medium">"{spokenText}"</p>
          </div>
        )}

        {/* Loading Spinner */}
        {loading && (
          <div className="text-center py-6 text-slate-400 text-sm animate-pulse flex items-center justify-center space-x-2">
            <Sparkles className="w-5 h-5 text-pink-400 animate-spin" />
            <span>Analyzing pronunciation and letter accuracy...</span>
          </div>
        )}

        {/* Evaluation & Letter Diff Highlighting */}
        {evaluation && (
          <div className="bg-gradient-to-r from-slate-900 to-pink-950/40 border border-pink-500/30 rounded-3xl p-6 space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-extrabold text-2xl ${
                  evaluation.overallScore >= 85 ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400' :
                  evaluation.overallScore >= 70 ? 'bg-indigo-500/20 border border-indigo-500/40 text-indigo-400' :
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

            {/* Word-by-Word Letter Diff Highlighting (Red for incorrect, Green for correct) */}
            <div className="space-y-3 bg-slate-950/60 border border-slate-800 rounded-2xl p-5">
              <span className="text-xs font-bold text-pink-400 uppercase tracking-wider block">
                Letter-by-Letter Pronunciation Breakdown (Green = Correct, Red = Needs Improvement):
              </span>
              
              <div className="flex flex-wrap gap-4 pt-2">
                {evaluation.wordAnalysis.map((item, wIdx) => (
                  <div key={wIdx} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col items-center space-y-2">
                    {/* Word-level percentage */}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      item.accuracy >= 80 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {item.accuracy}%
                    </span>

                    {/* Letters with red/green diff */}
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
              setCurrentIndex((prev) => (prev > 0 ? prev - 1 : drillItems.length - 1));
              setSpokenText('');
              setEvaluation(null);
            }}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-xl transition-all"
          >
            Previous Word
          </button>
          <button
            onClick={() => {
              setCurrentIndex((prev) => (prev < drillItems.length - 1 ? prev + 1 : 0));
              setSpokenText('');
              setEvaluation(null);
            }}
            className="text-xs bg-pink-600 hover:bg-pink-500 text-white px-5 py-2.5 rounded-xl transition-all font-semibold shadow-md shadow-pink-600/30 flex items-center space-x-1"
          >
            <span>Next Word</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
