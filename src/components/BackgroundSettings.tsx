import { useState, useEffect, ChangeEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Settings2, X, Palette, Image as ImageIcon, Sliders, RotateCcw } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface BgConfig {
  color1: string;
  color2: string;
  color3: string;
  blur: number;
  opacity: number;
  image: string | null;
}

const DEFAULT_BG: BgConfig = {
  color1: '#3a1510',
  color2: '#ff4e00',
  color3: '#4f46e5',
  blur: 80,
  opacity: 0.6,
  image: null,
};

export function BackgroundSettings() {
  const [config, setConfig] = useState<BgConfig>(() => {
    const saved = localStorage.getItem('aizel-bg-config');
    return saved ? JSON.parse(saved) : DEFAULT_BG;
  });

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--atmo-color-1', config.color1);
    root.style.setProperty('--atmo-color-2', config.color2);
    root.style.setProperty('--atmo-color-3', config.color3);
    root.style.setProperty('--atmo-blur', `${config.blur}px`);
    root.style.setProperty('--atmo-opacity', config.opacity.toString());
    root.style.setProperty('--atmo-image', config.image ? `url(${config.image})` : 'none');
    
    localStorage.setItem('aizel-bg-config', JSON.stringify(config));
  }, [config]);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setConfig(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const reset = () => setConfig(DEFAULT_BG);

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button className="flex items-center gap-2 text-sm font-medium text-white/60 hover:text-white transition-colors">
          <Settings2 className="w-4 h-4" />
          <span>Personalize</span>
        </button>
      </Dialog.Trigger>
      
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 animate-in fade-in duration-200" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md glass-card p-8 z-50 animate-in zoom-in-95 duration-200">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-3">
              <Palette className="w-5 h-5 text-orange-500" />
              <Dialog.Title className="text-xl font-bold">Personalize Background</Dialog.Title>
            </div>
            <Dialog.Close asChild>
              <button className="p-2 text-white/40 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </Dialog.Close>
          </div>

          <div className="space-y-8">
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-white/40 uppercase tracking-widest">
                <Palette className="w-3 h-3" />
                <span>Atmospheric Colors</span>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <div className="w-full h-10 rounded-lg border border-white/10 overflow-hidden relative">
                    <input 
                      type="color" 
                      value={config.color1}
                      onChange={(e) => setConfig(prev => ({ ...prev, color1: e.target.value }))}
                      className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
                    />
                    <div className="w-full h-full" style={{ backgroundColor: config.color1 }} />
                  </div>
                  <div className="text-[10px] text-center text-white/40 font-mono uppercase">{config.color1}</div>
                </div>
                <div className="space-y-2">
                  <div className="w-full h-10 rounded-lg border border-white/10 overflow-hidden relative">
                    <input 
                      type="color" 
                      value={config.color2}
                      onChange={(e) => setConfig(prev => ({ ...prev, color2: e.target.value }))}
                      className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
                    />
                    <div className="w-full h-full" style={{ backgroundColor: config.color2 }} />
                  </div>
                  <div className="text-[10px] text-center text-white/40 font-mono uppercase">{config.color2}</div>
                </div>
                <div className="space-y-2">
                  <div className="w-full h-10 rounded-lg border border-white/10 overflow-hidden relative">
                    <input 
                      type="color" 
                      value={config.color3}
                      onChange={(e) => setConfig(prev => ({ ...prev, color3: e.target.value }))}
                      className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
                    />
                    <div className="w-full h-full" style={{ backgroundColor: config.color3 }} />
                  </div>
                  <div className="text-[10px] text-center text-white/40 font-mono uppercase">{config.color3}</div>
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-white/40 uppercase tracking-widest">
                <Sliders className="w-3 h-3" />
                <span>Atmosphere Properties</span>
              </div>
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                    <span className="text-white/40">Blur Intensity</span>
                    <span className="text-orange-500">{config.blur}px</span>
                  </div>
                  <input 
                    type="range" min="0" max="200" step="1"
                    value={config.blur}
                    onChange={(e) => setConfig(prev => ({ ...prev, blur: parseInt(e.target.value) }))}
                    className="w-full accent-orange-600"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                    <span className="text-white/40">Opacity</span>
                    <span className="text-orange-500">{Math.round(config.opacity * 100)}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="1" step="0.01"
                    value={config.opacity}
                    onChange={(e) => setConfig(prev => ({ ...prev, opacity: parseFloat(e.target.value) }))}
                    className="w-full accent-orange-600"
                  />
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold text-white/40 uppercase tracking-widest">
                <ImageIcon className="w-3 h-3" />
                <span>Custom Background Image</span>
              </div>
              <div className="flex gap-4">
                <label className="flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 cursor-pointer transition-all text-sm font-medium">
                  <Upload className="w-4 h-4" />
                  Upload Image
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                {config.image && (
                  <button 
                    onClick={() => setConfig(prev => ({ ...prev, image: null }))}
                    className="p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-red-500/20 hover:text-red-500 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </section>

            <div className="pt-4 flex gap-4">
              <button 
                onClick={reset}
                className="flex-1 flex items-center justify-center gap-2 p-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all text-sm font-bold uppercase tracking-widest"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Defaults
              </button>
              <Dialog.Close asChild>
                <button className="flex-1 btn-primary py-4 text-sm font-bold uppercase tracking-widest">
                  Done
                </button>
              </Dialog.Close>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Upload(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </svg>
  );
}
