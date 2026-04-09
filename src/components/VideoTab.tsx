import { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Video, Play, Download, Sparkles, Monitor, Smartphone, Clock, AlertCircle } from 'lucide-react';
import { cn } from '@/src/lib/utils';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export function VideoTab() {
  const [prompt, setPrompt] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [status, setStatus] = useState<string>('');

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;
    setIsLoading(true);
    setVideoUrl(null);
    setStatus('Initializing Veo engine...');

    try {
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: '1080p',
          aspectRatio: aspectRatio
        }
      });

      setStatus('Generating frames (this may take a few minutes)...');

      // Poll for completion
      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        // @ts-ignore - operations might not be in types but exists in runtime
        operation = await ai.operations.get(operation.id);
        
        if (operation.error) {
          throw new Error(String(operation.error.message || 'Unknown error'));
        }
      }

      const response = operation.response as any;
      if (response?.videos?.[0]?.uri) {
        setVideoUrl(response.videos[0].uri);
      }
    } catch (error) {
      console.error("Error generating video:", error);
      setStatus('Generation failed. Please try again.');
    } finally {
      setIsLoading(false);
      setStatus('');
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Video</h2>
          <p className="text-sm text-white/50">Cinematic video generation with Veo 3.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 overflow-hidden">
        <div className="flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
          <div className="space-y-4">
            <label className="text-sm font-semibold text-white/60 uppercase tracking-widest">Video Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the scene, motion, and lighting (e.g., 'A slow cinematic drone shot of a futuristic city at sunset with neon lights reflecting on wet streets')..."
              className="w-full glass-input min-h-[150px] resize-none"
            />
          </div>

          <div className="space-y-4">
            <label className="text-sm font-semibold text-white/60 uppercase tracking-widest">Format</label>
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => setAspectRatio('16:9')}
                className={cn(
                  "flex flex-col items-center gap-3 p-4 rounded-2xl border transition-all",
                  aspectRatio === '16:9' 
                    ? "bg-orange-600/20 border-orange-600/50 text-white" 
                    : "bg-white/5 border-white/10 text-white/40 hover:text-white/60"
                )}
              >
                <Monitor className="w-6 h-6" />
                <span className="text-xs font-bold uppercase tracking-widest">Landscape (16:9)</span>
              </button>
              <button 
                onClick={() => setAspectRatio('9:16')}
                className={cn(
                  "flex flex-col items-center gap-3 p-4 rounded-2xl border transition-all",
                  aspectRatio === '9:16' 
                    ? "bg-orange-600/20 border-orange-600/50 text-white" 
                    : "bg-white/5 border-white/10 text-white/40 hover:text-white/60"
                )}
              >
                <Smartphone className="w-6 h-6" />
                <span className="text-xs font-bold uppercase tracking-widest">Portrait (9:16)</span>
              </button>
            </div>
          </div>

          <div className="bg-orange-600/10 border border-orange-600/20 rounded-xl p-4 flex gap-3">
            <Clock className="w-5 h-5 text-orange-500 shrink-0" />
            <p className="text-[10px] text-white/60 leading-relaxed">
              Video generation is a complex process and typically takes 2-5 minutes. 
              Please keep this tab open while AIZEL processes your request.
            </p>
          </div>

          <button 
            onClick={handleGenerate}
            disabled={!prompt.trim() || isLoading}
            className="btn-primary flex items-center justify-center gap-2 py-4 mt-auto"
          >
            <Video className="w-5 h-5" />
            Generate Video
          </button>
        </div>

        <div className="glass-card bg-black/20 border-white/5 flex flex-col items-center justify-center p-4 relative min-h-[400px]">
          {isLoading ? (
            <div className="flex flex-col items-center gap-6 text-center">
              <div className="relative">
                <div className="w-24 h-24 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
                <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-orange-500 animate-pulse" />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-bold text-white/80">{status}</p>
                <div className="flex justify-center gap-1">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
              </div>
              <div className="max-w-[280px] space-y-3">
                <p className="text-[10px] text-white/40 italic">"The best things take time. AIZEL is meticulously crafting every frame of your vision."</p>
              </div>
            </div>
          ) : videoUrl ? (
            <div className="w-full h-full flex flex-col">
              <div className={cn(
                "flex-1 relative rounded-xl overflow-hidden shadow-2xl bg-black",
                aspectRatio === '9:16' ? "aspect-[9/16] max-h-[500px] mx-auto" : "aspect-video"
              )}>
                <video 
                  src={videoUrl} 
                  controls 
                  autoPlay 
                  loop 
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex justify-between items-center mt-4">
                <div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest">
                  <Monitor className="w-3 h-3" />
                  1080p High Definition
                </div>
                <a 
                  href={videoUrl} 
                  download="aizel-video.mp4"
                  className="flex items-center gap-2 text-xs font-bold text-orange-500 hover:text-orange-400 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  DOWNLOAD MP4
                </a>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                <Video className="w-8 h-8 text-white/10" />
              </div>
              <p className="text-sm text-white/20 max-w-[200px]">Your video generation will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
