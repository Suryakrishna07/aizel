import { useState, useRef, ChangeEvent } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Image as ImageIcon, Download, Sparkles, Upload, X, Wand2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export function ImageTab() {
  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [imageSize, setImageSize] = useState('1K');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;
    setIsLoading(true);

    try {
      // Use gemini-3-pro-image-preview for high quality as requested
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio as any,
            imageSize: imageSize as any,
          },
        },
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          setGeneratedImage(`data:image/png;base64,${part.inlineData.data}`);
          break;
        }
      }
    } catch (error) {
      console.error("Error generating image:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = async () => {
    if (!prompt.trim() || !sourceImage || isLoading) return;
    setIsLoading(true);

    try {
      const base64Data = sourceImage.split(',')[1];
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image-preview',
        contents: {
          parts: [
            { inlineData: { data: base64Data, mimeType: 'image/png' } },
            { text: prompt },
          ],
        },
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          setGeneratedImage(`data:image/png;base64,${part.inlineData.data}`);
          break;
        }
      }
    } catch (error) {
      console.error("Error editing image:", error);
    } finally {
      setIsLoading(false);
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
          <h2 className="text-2xl font-bold">Images</h2>
          <p className="text-sm text-white/50">Create high-quality images or edit existing ones.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 overflow-hidden">
        <div className="flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
          <div className="space-y-4">
            <label className="text-sm font-semibold text-white/60 uppercase tracking-widest">Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the image you want to create or how to edit the source..."
              className="w-full glass-input min-h-[120px] resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Aspect Ratio</label>
              <select 
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value)}
                className="w-full glass-input text-sm"
              >
                <option value="1:1">1:1 Square</option>
                <option value="16:9">16:9 Landscape</option>
                <option value="9:16">9:16 Portrait</option>
                <option value="4:3">4:3 Standard</option>
                <option value="3:4">3:4 Vertical</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Resolution</label>
              <select 
                value={imageSize}
                onChange={(e) => setImageSize(e.target.value)}
                className="w-full glass-input text-sm"
              >
                <option value="1K">1K Quality</option>
                <option value="2K">2K High Def</option>
                <option value="4K">4K Ultra HD</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-sm font-semibold text-white/60 uppercase tracking-widest">Source Image (Optional for Editing)</label>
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
                  <p className="text-sm text-white/40 group-hover:text-white/60 transition-colors">Click to upload image for editing</p>
                </>
              )}
            </div>
          </div>

          <div className="flex gap-4 mt-auto">
            <button 
              onClick={handleGenerate}
              disabled={!prompt.trim() || isLoading}
              className="flex-1 btn-primary flex items-center justify-center gap-2 py-4"
            >
              <Sparkles className="w-5 h-5" />
              Generate New
            </button>
            {sourceImage && (
              <button 
                onClick={handleEdit}
                disabled={!prompt.trim() || isLoading}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white font-medium px-6 py-4 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <Wand2 className="w-5 h-5" />
                Edit Source
              </button>
            )}
          </div>
        </div>

        <div className="glass-card bg-black/20 border-white/5 flex flex-col items-center justify-center p-4 relative min-h-[400px]">
          {isLoading ? (
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
              <p className="text-sm text-white/40 font-medium animate-pulse">AIZEL is imagining your request...</p>
            </div>
          ) : generatedImage ? (
            <div className="w-full h-full flex flex-col">
              <div className="flex-1 relative rounded-xl overflow-hidden shadow-2xl">
                <img src={generatedImage} alt="Generated" className="w-full h-full object-contain" />
              </div>
              <div className="flex justify-end mt-4">
                <a 
                  href={generatedImage} 
                  download="aizel-generation.png"
                  className="flex items-center gap-2 text-xs font-bold text-orange-500 hover:text-orange-400 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  DOWNLOAD 4K ASSET
                </a>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
                <ImageIcon className="w-8 h-8 text-white/10" />
              </div>
              <p className="text-sm text-white/20 max-w-[200px]">Your generation will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
