import React, { useRef, useState } from 'react';
import artworkUrl from '../assets/pricy-exact-artwork.webp?url';

export default function PortraitGenerator() {
  const canvasRef = useRef(null);
  const artworkRef = useRef(null);
  const [hasArtwork, setHasArtwork] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showDownload, setShowDownload] = useState(false);
  const [error, setError] = useState('');

  async function handleSurprise() {
    if (isLoading) return;

    setIsLoading(true);
    setError('');
    setShowDownload(false);

    try {
      if (!artworkRef.current) {
        artworkRef.current = await new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = () => reject(new Error('The bundled portrait artwork could not be loaded.'));
          image.src = artworkUrl;
        });
      }

      const canvas = canvasRef.current;
      const artwork = artworkRef.current;
      if (!canvas || !artwork) throw new Error('The portrait canvas is not available.');

      canvas.width = artwork.naturalWidth;
      canvas.height = artwork.naturalHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Your browser could not create the portrait canvas.');
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(artwork, 0, 0);

      if (hasArtwork) {
        canvas.classList.remove('is-revealing');
        requestAnimationFrame(() => canvas.classList.add('is-revealing'));
      } else {
        setHasArtwork(true);
      }
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : String(generationError));
    } finally {
      setIsLoading(false);
    }
  }

  function handleAnimationEnd(event) {
    if (event.target === canvasRef.current && event.animationName === 'artwork-reveal') {
      setShowDownload(true);
    }
  }

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas) {
      setError('The portrait is not ready to download.');
      return;
    }

    canvas.toBlob(blob => {
      if (!blob) {
        setError('The browser could not export the portrait as a PNG.');
        return;
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'PRICY-typography-portrait.png';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  }

  return (
    <main className="portrait-generator-screen">
      <header className="generator-heading">
        <h1>Typography Portrait</h1>
      </header>

      <div className="artwork-reveal-stage">
        <canvas
          ref={canvasRef}
          className={`exact-artwork-canvas${hasArtwork ? ' is-revealing' : ''}`}
          aria-label="PRICY typography portrait"
          onAnimationEnd={handleAnimationEnd}
        />
      </div>

      <div className="artwork-actions">
        <button
          className="surprise-button"
          type="button"
          disabled={isLoading}
          onClick={handleSurprise}
        >
          Surprise
        </button>
        {showDownload && (
          <button
            className="surprise-button"
            type="button"
            onClick={handleDownload}
          >
            Download
          </button>
        )}
      </div>
      {error && <p className="artwork-error" role="alert">{error}</p>}
    </main>
  );
}
