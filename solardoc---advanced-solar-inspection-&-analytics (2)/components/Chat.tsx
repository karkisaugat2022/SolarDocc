
import React, { useState, useRef, useEffect } from 'react';
import { chatWithAI } from '../services/geminiService';

interface Message {
  role: 'user' | 'model';
  content: string;
}

const Chat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: 'Hello! I am your SolarDoc Assistant. How can I help you optimize your PV systems today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');

    // Fix: Capture the current conversation state as history before updating messages
    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.content }]
    }));

    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      // Fix: Pass mapped history to chat service
      const response = await chatWithAI(userMsg, history);
      setMessages(prev => [...prev, { role: 'model', content: response || 'Sorry, I encountered an error.' }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', content: 'I am having trouble connecting to the network.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-12rem)] flex flex-col animate-in fade-in duration-500">
      <div className="bg-white flex-1 rounded-t-3xl border border-slate-200 border-b-0 shadow-sm flex flex-col overflow-hidden">
        {/* Chat Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center text-slate-900 font-bold">
              AI
            </div>
            <div>
              <p className="text-sm font-bold">SolarDoc Support</p>
              <p className="text-[10px] text-yellow-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse" />
                Online | PV Specialist
              </p>
            </div>
          </div>
          <button className="text-slate-400 hover:text-white transition-colors">⚙️</button>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-4 py-3 rounded-2xl shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-yellow-400 text-slate-900 rounded-tr-none' 
                  : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
              }`}>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 px-4 py-3 rounded-2xl rounded-tl-none">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input */}
      <div className="bg-white border border-slate-200 border-t-0 rounded-b-3xl p-4 shadow-sm">
        <div className="flex gap-3 bg-slate-100 rounded-2xl p-2 focus-within:ring-2 ring-yellow-400 transition-all">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about panel degradation, inverter settings..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm px-4 py-2 text-slate-900 placeholder:text-slate-400"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="bg-yellow-400 text-slate-900 p-3 rounded-xl hover:bg-yellow-500 disabled:opacity-50 transition-all"
          >
            🚀
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
