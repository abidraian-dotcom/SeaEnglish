import React, { useState, useEffect, useRef } from 'react';
import { VoiceMessage, UserStats } from '../types';
import { sendKyleVoiceMessage } from '../services/api';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Bot, 
  User, 
  Send,
  Headphones,
  Radio
} from 'lucide-react';

interface KyleVoiceStudioProps {
  stats: UserStats;
  onUpdateStats: (newUserName: string, xpDelta: number) => void;
}

export const KyleVoiceStudio: React.FC<KyleVoiceStudioProps> = ({ stats, onUpdateStats }) => {
  const [messages, setMessages] = useState<VoiceMessage[]>([
    {
      id: '1',
      role: 'assistant',
      text: "Hello! Welcome to SeaEnglish. My name is Kyle, your personal speaking coach. I am going to speak with you out loud. Could you please tell me your name, and what you do for work?",
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [autoPlayAudio, setAutoPlayAudio] = useState(true);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Initial welcome voice playback on mount if enabled
  useEffect(() => {
    if (autoPlayAudio && messages.length > 0) {
      speakText(messages[0].text);
    }
  }, []);

  const speakText = (text: string) => {
    if (!autoPlayAudio || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const handleToggleRecord = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. You can type your response instead.");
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

    recognition.onstart = () => setIsRecording(true);
    recognition.onresult = (event: any) => {
      const speechResult = event.results[0][0].transcript;
      setInputText(speechResult);
      setIsRecording(false);
      handleSendMessage(speechResult);
    };
    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);

    try {
      recognition.start();
    } catch {
      setIsRecording(false);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const userMsg: VoiceMessage = {
      id: Date.now().toString(),
      role: 'user',
      text,
      timestamp: new Date()
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputText('');
    setLoading(true);

    try {
      const historyForApi = newMessages.slice(0, -1).map(m => ({
        role: m.role,
        text: m.text
      }));

      const aiRes = await sendKyleVoiceMessage(text, historyForApi, stats.userName);
      
      let updatedUserName = stats.userName;
      if (aiRes.detectedUserName && !stats.userName) {
        updatedUserName = aiRes.detectedUserName;
      }

      const assistantMsg: VoiceMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: aiRes.reply,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMsg]);
      onUpdateStats(updatedUserName, 15);

      speakText(aiRes.reply);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      {/* Voice Studio Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-cyan-950 rounded-3xl p-6 md:p-8 border border-cyan-500/20 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-cyan-500/20 border border-cyan-400/30 px-3 py-1 rounded-full text-cyan-300 text-xs font-semibold mb-2">
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>Live Voice Speaking Session with Kyle</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            {stats.userName ? `Speaking with Kyle, ${stats.userName}!` : 'Kyle Speaking Studio'}
          </h1>
          <p className="text-slate-300 text-sm mt-1">Kyle speaks out loud to you. Tap the microphone to speak back naturally!</p>
        </div>

        <button
          onClick={() => setAutoPlayAudio(!autoPlayAudio)}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
            autoPlayAudio 
              ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300' 
              : 'bg-slate-800 border-slate-700 text-slate-400'
          }`}
        >
          {autoPlayAudio ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4" />}
          <span>{autoPlayAudio ? 'Voice Auto-Play ON' : 'Voice Auto-Play OFF'}</span>
        </button>
      </div>

      {/* Main Voice Display Area */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl min-h-[400px] max-h-[500px] overflow-y-auto space-y-6">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-center space-x-2 mb-1.5">
              <span className="text-xs text-slate-400 font-semibold flex items-center space-x-1">
                {msg.role === 'user' ? <User className="w-3 h-3 text-cyan-400" /> : <Bot className="w-3 h-3 text-indigo-400" />}
                <span>{msg.role === 'user' ? (stats.userName || 'You') : 'Kyle (Speaking Coach)'}</span>
              </span>
            </div>

            <div
              className={`max-w-xl rounded-2xl px-6 py-4 text-base leading-relaxed shadow-md ${
                msg.role === 'user'
                  ? 'bg-cyan-600 text-white rounded-br-xs'
                  : 'bg-slate-800 border border-slate-700 text-slate-100 rounded-bl-xs font-medium'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <p className="text-lg">{msg.text}</p>
                {msg.role === 'assistant' && (
                  <button
                    onClick={() => speakText(msg.text)}
                    className="p-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-cyan-300 transition-all shrink-0"
                    title="Repeat Kyle's voice"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-start space-x-3">
            <div className="bg-slate-800 border border-slate-700 rounded-2xl px-6 py-4 text-slate-300 text-sm animate-pulse flex items-center space-x-3">
              <Sparkles className="w-5 h-5 text-cyan-400 animate-spin" />
              <span>Kyle is speaking and formulating his response...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Voice Controls / Mic Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col items-center justify-center space-y-4">
        <div className="flex items-center space-x-6">
          <button
            onClick={handleToggleRecord}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-2xl transform hover:scale-105 ${
              isRecording
                ? 'bg-red-600 text-white animate-pulse shadow-red-600/60 scale-110'
                : 'bg-gradient-to-tr from-cyan-600 via-indigo-600 to-blue-600 text-white shadow-cyan-600/40'
            }`}
            title={isRecording ? 'Stop Recording' : 'Speak to Kyle'}
          >
            {isRecording ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
          </button>
        </div>

        <div className="text-center">
          <p className="text-sm font-semibold text-white">
            {isRecording ? 'Listening to your speech... Speak clearly now!' : 'Tap the microphone to speak to Kyle'}
          </p>
          <span className="text-xs text-slate-400 block mt-0.5">SeaEnglish checks your talking and pronunciation instantly.</span>
        </div>

        {/* Optional text fallback input */}
        <div className="flex w-full max-w-xl space-x-2 pt-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Or type your reply here if needed..."
            className="flex-1 bg-slate-800 border border-slate-700 text-white px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-cyan-500"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim() || loading}
            className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white px-5 py-3 rounded-xl transition-all font-semibold shadow-md shadow-cyan-600/30 flex items-center space-x-1"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
