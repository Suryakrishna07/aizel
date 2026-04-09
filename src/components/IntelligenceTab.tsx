import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Send, Bot, User, Trash2, Sparkles, Zap } from 'lucide-react';
import { cn } from '@/src/lib/utils';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Message {
  role: 'user' | 'bot';
  content: string;
}

export function IntelligenceTab() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const model = isPro ? "gemini-3.1-pro-preview" : "gemini-3-flash-preview";
      const response = await ai.models.generateContent({
        model,
        contents: input,
        config: {
          systemInstruction: "You are AIZEL, a highly intelligent creative assistant. You are helpful, concise, and professional. You can help with content analysis, creative writing, and general tasks."
        }
      });

      const botMessage: Message = { role: 'bot', content: response.text || "I'm sorry, I couldn't generate a response." };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("Error generating content:", error);
      setMessages(prev => [...prev, { role: 'bot', content: "Error: Failed to connect to Gemini. Please check your API key." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Intelligence</h2>
          <p className="text-sm text-white/50">Analyze content and generate creative text.</p>
        </div>
        <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/10">
          <button 
            onClick={() => setIsPro(false)}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
              !isPro ? "bg-white/10 text-white shadow-sm" : "text-white/40 hover:text-white/60"
            )}
          >
            <Zap className="w-3 h-3" />
            Flash
          </button>
          <button 
            onClick={() => setIsPro(true)}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
              isPro ? "bg-orange-600 text-white shadow-lg shadow-orange-600/20" : "text-white/40 hover:text-white/60"
            )}
          >
            <Sparkles className="w-3 h-3" />
            Pro
          </button>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 custom-scrollbar"
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
              <Bot className="w-8 h-8 text-white/20" />
            </div>
            <h3 className="text-lg font-medium text-white/60 mb-2">Welcome to AIZEL Intelligence</h3>
            <p className="text-sm text-white/40 max-w-sm">
              Ask me to analyze a document, write a story, or help with complex reasoning.
            </p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div 
            key={i} 
            className={cn(
              "flex gap-4 p-4 rounded-2xl max-w-[85%]",
              msg.role === 'user' 
                ? "ml-auto bg-orange-600/20 border border-orange-600/30" 
                : "bg-white/5 border border-white/10"
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-lg shrink-0 flex items-center justify-center",
              msg.role === 'user' ? "bg-orange-600" : "bg-white/10"
            )}>
              {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div className="text-sm leading-relaxed whitespace-pre-wrap">
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 max-w-[85%] animate-pulse">
            <div className="w-8 h-8 rounded-lg bg-white/10 shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-white/10 rounded w-3/4" />
              <div className="h-4 bg-white/10 rounded w-1/2" />
            </div>
          </div>
        )}
      </div>

      <div className="relative">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Ask AIZEL anything..."
          className="w-full glass-input min-h-[100px] py-4 pr-16 resize-none"
        />
        <div className="absolute bottom-4 right-4 flex gap-2">
          <button 
            onClick={() => setMessages([])}
            className="p-2 text-white/20 hover:text-white/60 transition-colors"
            title="Clear Chat"
          >
            <Trash2 className="w-5 h-5" />
          </button>
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="btn-primary p-2 flex items-center justify-center"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
