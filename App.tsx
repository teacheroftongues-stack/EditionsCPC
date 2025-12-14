import React, { useState, useEffect, useCallback } from 'react';
import { checkApiKey, promptForApiKey, generateVideo } from './services/veoService';
import { VideoPlayer } from './components/VideoPlayer';
import { LoadingSpinner } from './components/LoadingSpinner';
import { AspectRatio } from './types';

// Updated prompt to be strictly logical, realistic, and safe as per user request
const DEFAULT_PROMPT = "A realistic 4-scene sequence. Scene 1: Wide shot of a prankster standing in a park, holding a dartboard target far out to their side with a fully extended arm. Their body is clearly NOT behind the target. Scene 2: A dart flies through the air. Scene 3: The prankster yanks the target down. The dart sails through the empty space where the bullseye just was. Scene 4: The prankster laughs, holding the target by their side.";

const App: React.FC = () => {
  const [hasKey, setHasKey] = useState<boolean>(false);
  const [prompt, setPrompt] = useState<string>(DEFAULT_PROMPT);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.LANDSCAPE);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check for API key on mount and focus
  const verifyKey = useCallback(async () => {
    try {
      const exists = await checkApiKey();
      setHasKey(exists);
    } catch (e) {
      console.error("Error checking API key:", e);
    }
  }, []);

  useEffect(() => {
    verifyKey();
    window.addEventListener('focus', verifyKey);
    return () => window.removeEventListener('focus', verifyKey);
  }, [verifyKey]);

  const handleSelectKey = async () => {
    await promptForApiKey();
    // Re-check immediately after interaction (though focus listener handles it mostly)
    setTimeout(verifyKey, 1000); 
  };

  const handleGenerate = async () => {
    if (!hasKey) {
      await handleSelectKey();
      return;
    }

    setIsLoading(true);
    setError(null);
    setVideoUrl(null);
    setStatusMessage("Starting generation...");

    try {
      const url = await generateVideo(prompt, aspectRatio, (status) => {
        setStatusMessage(status);
      });
      setVideoUrl(url);
    } catch (err: any) {
      console.error(err);
      if (err.message && err.message.includes("Requested entity was not found")) {
        // Handle race condition/expired key by prompting reset
        setError("Session expired or invalid key. Please select your API Key again.");
        setHasKey(false);
      } else {
        setError(err.message || "An unexpected error occurred while generating the video.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (videoUrl) {
      const a = document.createElement('a');
      a.href = videoUrl;
      a.download = `veo-generated-${Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 selection:bg-indigo-500/30">
      
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/80 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <span className="font-bold text-white text-lg">V</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight">Veo Generator</h1>
          </div>
          
          <div className="flex items-center gap-4">
             {!hasKey ? (
               <button 
                 onClick={handleSelectKey}
                 className="px-4 py-2 bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 rounded-full text-xs font-semibold hover:bg-yellow-500/20 transition-all"
               >
                 ⚠️ Select API Key
               </button>
             ) : (
               <div className="px-3 py-1 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full text-xs font-semibold flex items-center gap-2">
                 <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                 API Key Ready
               </div>
             )}
              <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-white text-xs underline">
                Billing Info
              </a>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        
        {/* Intro */}
        <div className="text-center mb-12 space-y-4">
          <h2 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 pb-2">
            Visualize the Unexpected
          </h2>
          <p className="text-slate-400 max-w-lg mx-auto text-lg">
            Create high-quality AI videos instantly using Google's Veo model. 
            Describe the scene, and watch it come to life.
          </p>
        </div>

        {/* Control Panel */}
        <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6 md:p-8 backdrop-blur-sm mb-8 shadow-xl">
          <div className="space-y-6">
            
            {/* Prompt Input */}
            <div className="space-y-2">
              <label htmlFor="prompt" className="block text-sm font-medium text-slate-300">
                Video Description
              </label>
              <div className="bg-slate-800/50 p-3 rounded-lg mb-2 text-xs text-slate-400 border border-slate-700/50 flex items-start gap-2">
                 <span className="text-indigo-400 shrink-0">💡</span>
                 <span>
                    <span className="font-semibold text-indigo-400">Pro Tip:</span> For complex interactions, break the video into numbered scenes (e.g., "Scene 1: [Setup]...", "Scene 2: [Action]...") and explicitly describe the spatial layout to ensure logic and safety.
                 </span>
              </div>
              <textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={isLoading}
                rows={4}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none text-base leading-relaxed"
                placeholder="Describe your video in detail..."
              />
            </div>

            {/* Settings Row */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-end">
              <div className="space-y-2 w-full md:w-auto">
                <label className="block text-sm font-medium text-slate-300">Aspect Ratio</label>
                <div className="flex gap-2 bg-slate-950 p-1 rounded-lg border border-slate-700 w-fit">
                  <button
                    onClick={() => setAspectRatio(AspectRatio.LANDSCAPE)}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${aspectRatio === AspectRatio.LANDSCAPE ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                  >
                    16:9 Landscape
                  </button>
                  <button
                    onClick={() => setAspectRatio(AspectRatio.PORTRAIT)}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${aspectRatio === AspectRatio.PORTRAIT ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                  >
                    9:16 Portrait
                  </button>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={handleGenerate}
                disabled={isLoading}
                className={`w-full md:w-auto px-8 py-3 rounded-xl font-bold text-white shadow-lg shadow-indigo-500/20 transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2
                  ${isLoading 
                    ? 'bg-slate-700 cursor-not-allowed opacity-50' 
                    : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500'
                  }`}
              >
                {isLoading ? (
                  <>Processing...</>
                ) : (
                  <>
                    {!hasKey ? 'Select Key & Generate' : 'Generate Video'}
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Output Area */}
        <div className="min-h-[400px] flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-800 bg-slate-900/30 overflow-hidden relative">
          
          {error && (
            <div className="p-6 text-center max-w-md animate-fadeIn">
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Generation Failed</h3>
              <p className="text-slate-400">{error}</p>
              {!hasKey && (
                 <button onClick={handleSelectKey} className="mt-4 text-indigo-400 hover:text-indigo-300 underline">Try selecting API Key again</button>
              )}
            </div>
          )}

          {isLoading && <LoadingSpinner message={statusMessage} />}

          {!isLoading && !videoUrl && !error && (
            <div className="text-center p-8 text-slate-500">
              <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <p className="text-lg">Your generated video will appear here.</p>
            </div>
          )}

          {videoUrl && (
            <div className="w-full h-full p-4 animate-fadeIn">
              <VideoPlayer src={videoUrl} onDownload={handleDownload} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;