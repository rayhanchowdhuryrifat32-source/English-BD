import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { playEnglishAudio, stopEnglishAudio, SpeechRate } from '../utils/speech';

interface AudioPlayerButtonProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  showSpeedToggle?: boolean;
  className?: string;
  label?: string;
  defaultRate?: SpeechRate;
}

export const AudioPlayerButton: React.FC<AudioPlayerButtonProps> = ({
  text,
  size = 'md',
  showSpeedToggle = false,
  className = '',
  label,
  defaultRate = 'normal',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [rate, setRate] = useState<SpeechRate>(defaultRate);

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (isPlaying) {
      stopEnglishAudio();
      setIsPlaying(false);
      return;
    }

    playEnglishAudio(text, {
      rate,
      onStart: () => setIsPlaying(true),
      onEnd: () => setIsPlaying(false),
      onError: () => setIsPlaying(false),
    });
  };

  const toggleSpeed = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newRate = rate === 'normal' ? 'slow' : 'normal';
    setRate(newRate);
    if (isPlaying) {
      playEnglishAudio(text, {
        rate: newRate,
        onStart: () => setIsPlaying(true),
        onEnd: () => setIsPlaying(false),
        onError: () => setIsPlaying(false),
      });
    }
  };

  const sizeClasses = {
    sm: 'p-1.5 text-xs',
    md: 'p-2 text-sm',
    lg: 'px-3.5 py-2 text-sm',
  };

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        onClick={handlePlay}
        title={isPlaying ? 'Stop Audio' : `Listen (${rate === 'slow' ? 'Slow 0.7x' : 'Normal'})`}
        className={`inline-flex items-center gap-1.5 rounded-xl font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer ${
          isPlaying
            ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-sm ring-2 ring-indigo-300'
            : 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100 border border-indigo-200/90'
        } ${sizeClasses[size]}`}
      >
        {isPlaying ? (
          <>
            <span className="flex items-center gap-0.5">
              <span className="w-1 h-3 bg-white rounded-full animate-pulse" />
              <span className="w-1 h-4 bg-white rounded-full animate-pulse delay-75" />
              <span className="w-1 h-2 bg-white rounded-full animate-pulse delay-150" />
            </span>
            <VolumeX className="w-3.5 h-3.5" />
          </>
        ) : (
          <Volume2 className="w-4 h-4 text-indigo-600" />
        )}
        {label && <span className="whitespace-nowrap">{label}</span>}
      </motion.button>

      {showSpeedToggle && (
        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleSpeed}
          title="Toggle playback speed (Normal vs Slow)"
          className={`text-xs px-2.5 py-1 rounded-lg font-mono border transition-colors duration-150 cursor-pointer whitespace-nowrap ${
            rate === 'slow'
              ? 'bg-amber-100 text-amber-900 border-amber-300 font-semibold'
              : 'bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-800 border-slate-200'
          }`}
        >
          {rate === 'slow' ? '0.7x ধীর' : '1.0x স্বাভাবিক'}
        </motion.button>
      )}
    </div>
  );
};
