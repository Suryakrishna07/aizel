import { useState, useRef, ChangeEvent } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";
import { Music, Play, Pause, Download, Upload, X, Disc, Radio } from 'lucide-react';
import { cn } from '@/src/lib/utils';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export function MusicTab() {
  const [prompt, setPrompt] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;
    setIsLoading(true);
    setAudioUrl(null);

    try {
      const model = isPro ? "lyria-3-pro-preview" : "lyria-3-clip-preview";
      
      let contents: any = prompt;
      if (sourceImage) {
        const base64Data = sourceImage.split(',')[1];
        contents = {
          parts: [
            { text: prompt },
            { inlineData: { data: base64Data, mimeType: "image/jpeg" } },
          ],
        };
      }

      const response = await ai.models.generateContentStream({
        model,
        contents,
        config: {
          responseModalities: [Modality.AUDIO],
        }
      });

      let audioBase64 = "";
      let mimeType = "audio/wav";

      for await (const chunk of response) {
        const parts = chunk.candidates?.[0]?.content?.parts;
        if (!parts) continue;
        for (const part of parts) {
          if (part.inlineData?.data) {
            if (!audioBase64 && part.inlineData.mimeType) {
              mimeType = part.inlineData.mimeType;
            }
            audioBase64 += part.inlineData.data;
          }
        }
      }

      const binary = atob(audioBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: mimeType });
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
    } catch (error) {
      console.error("Error generating music:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSourceImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold">Music</h2>
          <p className="text-sm text-white/50">Compose original tracks with Lyria AI.</p>
        </div>
        <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/10">
          <button 
            onClick={() => setIsPro(false)}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
              !isPro ? "bg-white/10 text-white shadow-sm" : "text-white/40 hover:text-white/60"
            )}
          >
            <Radio className="w-3 h-3" />
            Clip (30s)
          </button>
          <button 
            onClick={() => setIsPro(true)}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
              isPro ? "bg-orange-600 text-white shadow-lg shadow-orange-600/20" : "text-white/40 hover:text-white/60"
            )}
          >
            <Disc className="w-3 h-3" />
            Pro (Full)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 overflow-hidden">
        <div className="flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
          <div className="space-y-4">
            <label className="text-sm font-semibold text-white/60 uppercase tracking-widest">Composition Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the mood, genre, and instruments (e.g., 'A lo-fi hip hop track with a melancholic piano melody and rainy atmosphere')..."
              className="w-full glass-input min-h-[120px] resize-none"
            />
          </div>

          <div className="space-y-4">
            <label className="text-sm font-semibold text-white/60 uppercase tracking-widest">Visual Inspiration (Optional)</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center transition-all cursor-pointer group",
                sourceImage ? "border-orange-500/50 bg-orange-500/5" : "border-white/10 hover:border-white/20 hover:bg-white/5"
              )}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/*"
              />
              {sourceImage ? (
                <div className="relative w-full aspect-video rounded-lg overflow-hidden">
                  <img src={sourceImage} alt="Source" className="w-full h-full object-cover" />
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSourceImage(null); }}
                    className="absolute top-2 right-2 p-1 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-white/20 group-hover:text-white/40 mb-2 transition-colors" />
                  <p className="text-sm text-white/40 group-hover:text-white/60 transition-colors">Upload an image to inspire the music</p>
                </>
              )}
            </div>
          </div>

          <button 
            onClick={handleGenerate}
            disabled={!prompt.trim() || isLoading}
            className="btn-primary flex items-center justify-center gap-2 py-4 mt-auto"
          >
            <Music className="w-5 h-5" />
            Compose Track
          </button>
        </div>

        <div className="glass-card bg-black/20 border-white/5 flex flex-col items-center justify-center p-8 relative min-h-[400px]">
          {isLoading ? (
            <div className="flex flex-col items-center gap-6">
              <div className="relative">
                <div className="w-24 h-24 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
                <Music className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-orange-500 animate-pulse" />
              </div>
              <div className="text-center space-y-2">
                <p className="text-sm text-white/60 font-medium">Lyria is composing...</p>
                <p className="text-[10px] text-white/30 uppercase tracking-[0.2em]">Synthesizing Audio Layers</p>
              </div>
            </div>
          ) : audioUrl ? (
            <div className="w-full space-y-8">
              <div className="relative aspect-square max-w-[240px] mx-auto group">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-purple-600 rounded-full animate-pulse blur-2xl opacity-20 group-hover:opacity-40 transition-opacity" />
                <div className={cn(
                  "relative w-full h-full bg-white/5 rounded-full border border-white/10 flex items-center justify-center overflow-hidden",
                  isPlaying && "animate-[spin_8s_linear_infinite]"
                )}>
                  <div className="w-1/3 h-1/3 bg-black rounded-full border border-white/20 flex items-center justify-center">
                    <div className="w-4 h-4 bg-orange-600 rounded-full" />
                  </div>
                </div>
                <button 
                  onClick={togglePlay}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white text-black rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform active:scale-95"
                >
                  {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
                </button>
              </div>

              <div className="text-center space-y-2">
                <h3 className="text-lg font-bold tracking-tight">Generated Composition</h3>
                <p className="text-xs text-white/40 uppercase tracking-widest">{isPro ? 'Full Length Track' : '30-Second Clip'}</p>
              </div>

              <audio 
                ref={audioRef} 
                src={audioUrl} 
                onEnded={() => setIsPlaying(false)}
                className="hidden"
              />

              <div className="flex justify-center">
                <a 
                  href={audioUrl} 
                  download="aizel-composition.wav"
                  className="flex items-center gap-2 text-xs font-bold text-orange-500 hover:text-orange-400 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  DOWNLOAD WAV
                </a>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                <Music className="w-8 h-8 text-white/10" />
              </div>
              <p className="text-sm text-white/20 max-w-[200px]">Your composition will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
