import React, { useEffect, useRef, useState } from 'react';
import PortraitGenerator from './components/PortraitGenerator.jsx';
import { FLOWER_OPTIONS } from './flowerOptions.js';

const APOLOGY_WORDS = ['hey', 'sorry', 'yaar', 'manichidu', 'oke 🤍'];

function Welcome({ onAccept, onNo, isSecondChance }) {
  return (
    <main className="welcome-screen">
      <section className="note-card" aria-labelledby="welcome-title">
        <p className="eyebrow">A little note from me</p>
        <h1 id="welcome-title"><span>hiii pricy 🩺</span></h1>
        <p className="note-copy">
          {isSecondChance
            ? <>I understand. I still hope we can be friends again 🤍<br />No pressure — just one more little ask.</>
            : <>i am sorry bruh friends again 🤌<br />ena brh avalodhana</>}
        </p>
        <p className="question">accept my apology</p>
        <div className="choices">
          {isSecondChance ? (
            <>
              <button className="choice primary" type="button" onClick={onAccept}>Yes</button>
              <button className="choice" type="button" onClick={onAccept}>Yes</button>
            </>
          ) : (
            <>
              <button className="choice primary" type="button" onClick={onAccept}>Yes🤍</button>
              <button className="choice" type="button" onClick={onNo}>No</button>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

function RollingApology() {
  return (
    <main className="rolling-screen" aria-live="polite">
      <div className="rolling-line" aria-label="hey sorry yaar manichidu oke">
        {APOLOGY_WORDS.map((word, index) => (
          <span className="roll-word" style={{ '--delay': `${index * 0.35}s` }} key={word}>
            {word}
          </span>
        ))}
      </div>
    </main>
  );
}

function FlowerSelection({ initialFlower, onBack, onNext, onFlowerChange }) {
  const [rendererError, setRendererError] = useState(false);
  const flowers = FLOWER_OPTIONS;
  const canvasRef = useRef(null);
  const rendererRef = useRef(null);
  const pendingFlowerRef = useRef(null);
  const startingFlowerRef = useRef(initialFlower);

  useEffect(() => {
    let disposed = false;

    import('./flowerRenderer.js')
      .then(({ startFlowerRenderer }) => {
        if (disposed) return;
        const renderer = startFlowerRenderer(canvasRef.current, startingFlowerRef.current);
        rendererRef.current = renderer;
        if (pendingFlowerRef.current) {
          renderer.selectFlower(pendingFlowerRef.current);
          pendingFlowerRef.current = null;
        }
      })
      .catch(error => {
        console.error('The flower selection renderer could not start.', error);
        if (!disposed) setRendererError(true);
      });

    return () => {
      disposed = true;
      rendererRef.current?.destroy();
      rendererRef.current = null;
    };
  }, []);

  function chooseFlower(key) {
    onFlowerChange(key);
    if (rendererRef.current) {
      rendererRef.current.selectFlower(key);
    } else {
      pendingFlowerRef.current = key;
    }
  }

  return (
    <main className={`flower-selection-screen${rendererError ? ' garden-screen--fallback' : ''}`}>
      <canvas ref={canvasRef} className="flower-canvas" aria-hidden="true" />
      <button className="page-back-button" type="button" onClick={onBack}>← Back</button>
      <button className="next-page-button" type="button" onClick={onNext}>NEXT PAGE →</button>
      <nav className="flower-picker" aria-label="Choose a flower">
        {flowers.map(flower => (
          <button
            className={`flower-option${initialFlower === flower.key ? ' is-selected' : ''}`}
            type="button"
            key={flower.key}
            aria-pressed={initialFlower === flower.key}
            onClick={() => chooseFlower(flower.key)}
          >
            {flower.label}
          </button>
        ))}
      </nav>
    </main>
  );
}

export default function App() {
  const [stage, setStage] = useState('welcome');
  const [selectedFlower, setSelectedFlower] = useState('lily');

  useEffect(() => {
    if (stage !== 'rolling') return undefined;
    const timer = window.setTimeout(() => setStage('retry'), 3200);
    return () => window.clearTimeout(timer);
  }, [stage]);

  if (stage === 'rolling') return <RollingApology />;
  if (stage === 'flowers') {
    return (
      <FlowerSelection
        initialFlower={selectedFlower}
        onBack={() => setStage('welcome')}
        onNext={() => setStage('portrait')}
        onFlowerChange={setSelectedFlower}
      />
    );
  }
  if (stage === 'portrait') {
    return (
      <PortraitGenerator
        onBack={() => setStage('flowers')}
      />
    );
  }

  return (
    <Welcome
      onAccept={() => setStage('flowers')}
      onNo={() => setStage('rolling')}
      isSecondChance={stage === 'retry'}
    />
  );
}
