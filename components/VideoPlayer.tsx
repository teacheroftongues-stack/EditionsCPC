import React from 'react';

interface VideoPlayerProps {
  src: string;
  onDownload?: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ src, onDownload }) => {
  return (
    <div className="w-full max-w-4xl mx-auto bg-black rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/10">
      <video
        className="w-full h-auto max-h-[70vh] object-contain"
        controls
        autoPlay
        loop
        playsInline
      >
        <source src={src} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
      {onDownload && (
        <div className="p-4 flex justify-end bg-slate-900 border-t border-slate-800">
          <button
            onClick={onDownload}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors text-sm font-medium"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Download Video
          </button>
        </div>
      )}
    </div>
  );
};