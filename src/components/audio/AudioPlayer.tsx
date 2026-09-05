/**
 * @license
 * WerkOS - Reproductor de Audio para Incidencias y Notas de Voz en Obra
 * (Professional Polish Design Theme)
 */

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Volume2, Mic, CheckCircle2 } from 'lucide-react';

interface AudioPlayerProps {
  audioUrl?: string;
  audioBase64?: string;
  duracionSegundos: number;
  operarioNombre: string;
  motivo: string;
  fecha: string;
  estado: 'abierto' | 'en_revision' | 'resuelto';
  onResolve?: () => void;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  audioUrl,
  audioBase64,
  duracionSegundos,
  operarioNombre,
  motivo,
  fecha,
  estado,
  onResolve,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Generate deterministic waveform bars based on motivo string
  const bars = React.useMemo(() => {
    const arr = [];
    const count = 28;
    for (let i = 0; i < count; i++) {
      const charCode = motivo.charCodeAt(i % motivo.length) || 40;
      const height = 15 + ((charCode * (i + 1) * 17) % 75);
      arr.push(height);
    }
    return arr;
  }, [motivo]);

  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= duracionSegundos) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 0.25;
        });
      }, 250);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isPlaying, duracionSegundos]);

  const togglePlay = () => {
    if (audioRef.current && audioBase64) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
    } else {
      // Synthetic playback mode for seed notes
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (index: number) => {
    const fraction = index / bars.length;
    setCurrentTime(fraction * duracionSegundos);
  };

  const progressFraction = Math.min(1, currentTime / (duracionSegundos || 1));

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2.5 shadow-2xs">
      {audioBase64 && (
        <audio
          ref={audioRef}
          src={audioBase64}
          onEnded={() => {
            setIsPlaying(false);
            setCurrentTime(0);
          }}
          onTimeUpdate={() => {
            if (audioRef.current) {
              setCurrentTime(audioRef.current.currentTime);
            }
          }}
        />
      )}

      {/* Audio Waveform Player Dark Box */}
      <div className="flex items-center gap-3 rounded-lg bg-slate-900 p-3 text-white">
        <button
          type="button"
          onClick={togglePlay}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors shrink-0 cursor-pointer"
          aria-label={isPlaying ? 'Pausar audio' : 'Reproducir audio'}
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            <span>Nota de Voz • {operarioNombre.split(' ')[0]}</span>
            <span className="font-mono text-slate-300">
              0:{Math.floor(currentTime).toString().padStart(2, '0')} / 0:{duracionSegundos.toString().padStart(2, '0')}
            </span>
          </div>
          <div className="mt-1 flex items-end gap-0.5 h-5">
            {bars.map((height, idx) => {
              const barFraction = idx / bars.length;
              const isPassed = barFraction <= progressFraction;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSeek(idx)}
                  style={{ height: `${height}%` }}
                  className={`flex-1 rounded-xs transition-colors cursor-pointer ${
                    isPassed ? 'bg-indigo-400' : 'bg-slate-700 hover:bg-slate-600'
                  }`}
                  title={`Ir a ${Math.round(barFraction * duracionSegundos)}s`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Incident details box */}
      <div className="border border-slate-100 rounded-lg p-2.5 bg-slate-50 space-y-1">
        <div className="flex items-center gap-2">
          <span
            className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
              estado === 'resuelto'
                ? 'bg-emerald-100 text-emerald-800'
                : estado === 'en_revision'
                ? 'bg-amber-100 text-amber-800'
                : 'bg-amber-200 text-amber-900'
            }`}
          >
            {estado === 'resuelto' ? 'RESUELTO' : 'REBOTE / OBSERVACIÓN'}
          </span>
          <span className="text-[10px] text-slate-400 uppercase font-semibold">
            {fecha ? new Date(fecha).toLocaleDateString('es-AR', { hour: '2-digit', minute: '2-digit' }) : 'Reciente'}
          </span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed italic">
          &ldquo;{motivo}&rdquo;
        </p>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        {onResolve && estado !== 'resuelto' && (
          <button
            type="button"
            onClick={onResolve}
            className="flex-1 rounded border border-indigo-600 py-1.5 text-xs font-bold text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
          >
            Gestionar Solución
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            if (audioRef.current) audioRef.current.currentTime = 0;
            setCurrentTime(0);
          }}
          className="flex-1 rounded bg-slate-100 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
        >
          Reiniciar Audio
        </button>
      </div>
    </div>
  );
};
