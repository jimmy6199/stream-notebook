'use client';

import { useEffect, useRef, useState } from 'react';

export default function Home() {
  const connection = useRef(null);
  const [state, setState] = useState('Ready');
  const [events, setEvents] = useState([]);
  useEffect(() => () => {
    connection.current?.close();
    connection.current = null;
  }, []);

  function stop(label) {
    connection.current?.close();
    connection.current = null;
    setState(label);
  }

  function start() {
    stop('Connecting');
    setEvents([]);
    const source = new EventSource('/api/progress');
    connection.current = source;
    const isCurrent = () => connection.current === source;
    source.onopen = () => { if (isCurrent()) setState('Streaming'); };
    source.addEventListener('progress', (event) => {
      if (!isCurrent()) return;
      const update = JSON.parse(event.data);
      setEvents((old) => [...old, update]);
    });
    source.addEventListener('complete', () => { if (isCurrent()) stop('Complete'); });
    source.onerror = () => { if (isCurrent()) stop('Disconnected'); };
  }

  const busy = state === 'Connecting' || state === 'Streaming';
  return <main>
    <header><p className="eyebrow">NEXT.JS  /  SERVER-SENT EVENTS</p><h1>Stream Notebook</h1>
      <p>A tiny research pipeline with mock data. Watch progress arrive one step at a time.</p></header>
    <section aria-label="Research progress">
      <div className="bar"><strong role="status">{state}</strong><span>{events.length} / 3 steps</span></div>
      <progress aria-label="Steps completed" max={3} value={events.length} />
      <ol>{events.map(({ step, message }) => <li key={step}>{message}</li>)}</ol>
      {state === 'Disconnected' && <p>The connection dropped. Start again to run from step one.</p>}
      <footer><button type="button" onClick={start} disabled={busy}>{state === 'Ready' ? 'Start mock research' : 'Run again'}</button>
        <button type="button" onClick={() => stop('Stopped')} disabled={!busy}>Stop</button></footer>
    </section>
  </main>;
}
