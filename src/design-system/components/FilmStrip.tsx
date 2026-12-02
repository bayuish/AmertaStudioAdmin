import React from 'react';

interface FilmStripProps {
  totalShots?: number;
  currentShot?: number;
  capturedPhotos?: string[];
}

export const FilmStrip: React.FC<FilmStripProps> = ({
  totalShots = 3,
  currentShot = 1,
  capturedPhotos = []
}) => {
  return (
    <div className="flex items-center justify-center gap-3 bg-[#301813] p-3 rounded-lg border border-[#9B8C79]/40 shadow-inner">
      {Array.from({ length: totalShots }).map((_, idx) => {
        const isCaptured = idx < capturedPhotos.length;
        const isCurrent = idx + 1 === currentShot && !isCaptured;

        return (
          <div
            key={idx}
            className={`relative flex flex-col items-center justify-center w-16 h-20 rounded border-2 transition-all overflow-hidden ${
              isCaptured
                ? 'border-[#9B8C79] bg-[#552E22]'
                : isCurrent
                ? 'border-[#FBFAF7] bg-[#715C47] animate-pulse'
                : 'border-[#715C47]/40 bg-[#301813]/60 opacity-60'
            }`}
          >
            {/* Film sprocket top & bottom */}
            <div className="absolute top-1 left-0 right-0 flex justify-between px-1">
              <div className="w-1.5 h-1.5 bg-[#D7CEBD] rounded-full" />
              <div className="w-1.5 h-1.5 bg-[#D7CEBD] rounded-full" />
            </div>

            {isCaptured && capturedPhotos[idx] ? (
              <img 
                src={capturedPhotos[idx]} 
                alt={`Shot ${idx + 1}`} 
                className="w-full h-full object-cover p-1"
              />
            ) : (
              <span className={`text-sm font-mono font-bold ${isCurrent ? 'text-[#FBFAF7]' : 'text-[#8F8982]'}`}>
                {isCaptured ? '✓' : `0${idx + 1}`}
              </span>
            )}

            <div className="absolute bottom-1 left-0 right-0 flex justify-between px-1">
              <div className="w-1.5 h-1.5 bg-[#D7CEBD] rounded-full" />
              <div className="w-1.5 h-1.5 bg-[#D7CEBD] rounded-full" />
            </div>
          </div>
        );
      })}
    </div>
  );
};
