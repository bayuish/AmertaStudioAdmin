import React, { useEffect } from 'react';
import { Clock, AlertCircle } from 'lucide-react';
import { useBoothStore } from '../../stores/useBoothStore';

interface SessionHeaderTimerProps {
  onTimeExpired?: () => void;
  className?: string;
}

export const SessionHeaderTimer: React.FC<SessionHeaderTimerProps> = ({
  onTimeExpired,
  className = ''
}) => {
  const { sessionTimeLeft, isSessionTimerRunning, decrementSessionTime, currentState, setBoothState } = useBoothStore();

  // Decrement session timer every second if active
  useEffect(() => {
    let timer: any = null;
    if (isSessionTimerRunning && sessionTimeLeft > 0) {
      timer = setInterval(() => {
        decrementSessionTime();
      }, 1000);
    } else if (isSessionTimerRunning && sessionTimeLeft === 0) {
      if (onTimeExpired) {
        onTimeExpired();
      } else if (currentState !== 'GALLERY_PRINT' && currentState !== 'PRINTING' && currentState !== 'COMPLETE') {
        // Auto-navigate to Gallery / Print selection when time runs out
        setBoothState('GALLERY_PRINT');
      }
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isSessionTimerRunning, sessionTimeLeft, onTimeExpired, currentState, decrementSessionTime, setBoothState]);

  const formatMinutesSeconds = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isCritical = sessionTimeLeft <= 60;
  const isWarning = sessionTimeLeft <= 120 && sessionTimeLeft > 60;

  return (
    <div 
      className={`inline-flex items-center gap-2.5 px-4 sm:px-5 py-2 rounded-2xl font-mono font-black shadow-lg transition-all duration-300 border-2 ${
        isCritical
          ? 'bg-red-950 text-red-100 border-red-500 animate-pulse ring-4 ring-red-500/30'
          : isWarning
          ? 'bg-amber-950 text-amber-100 border-amber-400 ring-2 ring-amber-400/30'
          : 'bg-[#5A181A] text-[#FAF6EE] border-[#E5A93C] ring-2 ring-[#E5A93C]/20'
      } ${className}`}
    >
      <div className="flex items-center justify-center w-7 h-7 rounded-full bg-black/30">
        {isCritical ? (
          <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 animate-bounce" />
        ) : (
          <Clock className={`w-4 h-4 sm:w-5 sm:h-5 ${isWarning ? 'text-amber-400' : 'text-[#E5A93C]'} animate-pulse`} />
        )}
      </div>

      <div className="flex flex-col text-left leading-none">
        <span className="text-[9px] sm:text-[10px] font-mono font-bold tracking-widest text-[#E5DCCB] uppercase">
          SISA WAKTU SESI
        </span>
        <span className="text-base sm:text-xl md:text-2xl font-mono font-black tracking-widest text-[#E5A93C] drop-shadow-sm mt-0.5">
          {formatMinutesSeconds(sessionTimeLeft)}
        </span>
      </div>
    </div>
  );
};
