'use client';
import { useRef, useState } from 'react';

/**
 * Vídeo de presentación con sonido: no arranca solo. Hasta que el visitante
 * pulsa, solo se carga el fotograma de portada (`preload="none"`); después
 * quedan los controles nativos del navegador.
 */
export function PresentationVideo({ src, poster, playLabel }: { src: string; poster: string; playLabel: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  return (
    <div className="hm-video">
      <video ref={ref} src={src} poster={poster} preload="none" playsInline controls={started} aria-label={playLabel} />
      {!started && (
        <button
          type="button"
          className="hm-video-play"
          aria-label={playLabel}
          onClick={() => {
            setStarted(true);
            void ref.current?.play();
          }}
        >
          <span aria-hidden>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5.2v13.6a.6.6 0 0 0 .92.5l10.6-6.8a.6.6 0 0 0 0-1L8.92 4.7A.6.6 0 0 0 8 5.2Z" />
            </svg>
          </span>
          {playLabel}
        </button>
      )}
    </div>
  );
}
