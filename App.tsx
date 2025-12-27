
import React, { useState, useEffect, useRef } from 'react';
import { geminiService } from './services/geminiService';
import { GeneratedImage, AspectRatio } from './types';
import { 
  PlusIcon, 
  ArrowPathIcon, 
  ArrowDownTrayIcon, 
  SparklesIcon,
  PhotoIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentImage, setCurrentImage] = useState<GeneratedImage | null>(null);
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9");
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const aspectRatios: AspectRatio[] = ["16:9", "4:3", "1:1", "9:16", "3:4"];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setError(null);

    try {
      let imageUrl: string;
      
      if (currentImage) {
        // Edit existing image
        imageUrl = await geminiService.editThumbnail(prompt, currentImage.url, aspectRatio);
      } else {
        // Generate new image
        imageUrl = await geminiService.generateThumbnail(prompt, aspectRatio);
      }

      const newImage: GeneratedImage = {
        id: Math.random().toString(36).substr(2, 9),
        url: imageUrl,
        prompt: prompt,
        timestamp: Date.now(),
      };

      setCurrentImage(newImage);
      setHistory(prev => [newImage, ...prev]);
      setPrompt('');
    } catch (err) {
      console.error(err);
      setError("Failed to generate image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = () => {
    if (!currentImage) return;
    const link = document.createElement('a');
    link.href = currentImage.url;
    link.download = `thumbnail-${currentImage.id}.png`;
    link.click();
  };

  const startNew = () => {
    setCurrentImage(null);
    setPrompt('');
  };

  return (
    <div className="flex h-screen bg-[#0f172a] text-slate-100 overflow-hidden">
      {/* Sidebar - History */}
      <aside className="w-80 border-r border-slate-800 bg-[#0b1222] flex flex-col hidden lg:flex">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-xl">
            <SparklesIcon className="w-6 h-6" />
            <span>NanoThumb</span>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <button 
            onClick={startNew}
            className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-dashed border-slate-700 hover:border-indigo-500 hover:bg-slate-800/50 transition-all text-slate-400 hover:text-indigo-400"
          >
            <PlusIcon className="w-5 h-5" />
            <span className="font-medium">New Project</span>
          </button>

          <div className="pt-4">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">Recent Generations</h3>
            <div className="grid gap-4">
              {history.map((img) => (
                <div 
                  key={img.id}
                  onClick={() => setCurrentImage(img)}
                  className={`group relative aspect-video rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${currentImage?.id === img.id ? 'border-indigo-500 shadow-lg shadow-indigo-500/20' : 'border-slate-800 hover:border-slate-600'}`}
                >
                  <img src={img.url} alt={img.prompt} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-xs font-medium text-white px-2 text-center line-clamp-2">{img.prompt}</span>
                  </div>
                </div>
              ))}
              {history.length === 0 && (
                <div className="text-center py-10 text-slate-600 italic text-sm">
                  Your gallery is empty
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col relative">
        <header className="p-4 border-b border-slate-800 bg-[#0f172a]/80 backdrop-blur-md flex justify-between items-center z-10">
          <div className="flex items-center gap-4">
            <span className="text-slate-400 text-sm font-medium">Aspect Ratio:</span>
            <div className="flex gap-1">
              {aspectRatios.map((ratio) => (
                <button
                  key={ratio}
                  onClick={() => setAspectRatio(ratio)}
                  className={`px-3 py-1 text-xs rounded-md transition-all ${aspectRatio === ratio ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>
          
          {currentImage && (
            <button 
              onClick={downloadImage}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-all text-sm font-medium"
            >
              <ArrowDownTrayIcon className="w-4 h-4" />
              Download
            </button>
          )}
        </header>

        {/* Canvas Area */}
        <div className="flex-1 overflow-auto p-8 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800/20 to-transparent">
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 text-red-400 rounded-xl text-sm max-w-md text-center">
              {error}
            </div>
          )}

          <div className={`relative transition-all duration-500 shadow-2xl ${loading ? 'scale-95 grayscale' : 'scale-100'}`}>
            {currentImage ? (
              <div 
                className="bg-slate-800 rounded-2xl overflow-hidden ring-1 ring-slate-700 shadow-[0_0_100px_rgba(79,70,229,0.1)]"
                style={{ 
                  aspectRatio: aspectRatio.replace(':', '/'),
                  maxHeight: 'calc(100vh - 300px)',
                  width: 'auto'
                }}
              >
                <img 
                  src={currentImage.url} 
                  alt="Generated" 
                  className="w-full h-full object-contain"
                />
              </div>
            ) : (
              <div 
                className="bg-slate-900 border-2 border-dashed border-slate-700 rounded-2xl flex flex-col items-center justify-center p-12 text-slate-500"
                style={{ 
                  aspectRatio: aspectRatio.replace(':', '/'),
                  width: 'min(600px, 100%)'
                }}
              >
                {loading ? (
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
                    <p className="text-sm animate-pulse">Consulting the Banana gods...</p>
                  </div>
                ) : (
                  <>
                    <PhotoIcon className="w-16 h-16 mb-4 opacity-20" />
                    <p className="text-lg font-medium">Ready to create</p>
                    <p className="text-sm opacity-60">Describe your thumbnail below</p>
                  </>
                )}
              </div>
            )}

            {/* Loading Overlay for current image updates */}
            {loading && currentImage && (
              <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] rounded-2xl flex flex-col items-center justify-center">
                <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4"></div>
                <p className="text-white text-sm font-medium drop-shadow-md">Applying magic...</p>
              </div>
            )}
          </div>
        </div>

        {/* Input Dock */}
        <div className="p-6 bg-[#0f172a] border-t border-slate-800">
          <form onSubmit={handleGenerate} className="max-w-4xl mx-auto flex items-center gap-4">
            <div className="flex-1 relative group">
              <input 
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={currentImage ? "Refine this image (e.g., 'Make the sky more red', 'Add a glow')..." : "What should we create today?"}
                className="w-full bg-slate-900 border border-slate-700 rounded-2xl py-4 px-6 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600 text-slate-100 pr-24"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-2">
                <button 
                  type="submit"
                  disabled={loading || !prompt.trim()}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold transition-all shadow-lg ${loading || !prompt.trim() ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20 active:scale-95'}`}
                >
                  {currentImage ? (
                    <>
                      <ArrowPathIcon className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                      <span>Refine</span>
                    </>
                  ) : (
                    <>
                      <SparklesIcon className="w-5 h-5" />
                      <span>Generate</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            
            {currentImage && (
              <button 
                type="button"
                onClick={startNew}
                className="p-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl transition-all"
                title="Start Over"
              >
                <PlusIcon className="w-6 h-6" />
              </button>
            )}
          </form>
          <p className="text-center text-[10px] text-slate-600 mt-4 uppercase tracking-[0.2em]">
            Powered by Gemini 2.5 Flash Image &bull; AI Thumbnail Studio
          </p>
        </div>
      </main>
    </div>
  );
};

export default App;
