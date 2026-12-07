import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { mountRainmarkLoader } from './RainmarkLoader.ts';
import { hydrateAllSaveLayers, PersistedSaveBundle } from './storage/saveSystem.ts';

let mounted = false;

function renderApp(initialSave: PersistedSaveBundle | null) {
  if (mounted) return;
  mounted = true;
  const rootEl = document.getElementById('root');
  if (rootEl) {
    createRoot(rootEl).render(<App initialSave={initialSave} />);
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

mountRainmarkLoader({
  loadTask: async (setProgressText) => {
    setProgressText('Restoring Save');
    const [save] = await Promise.all([hydrateAllSaveLayers(), wait(950)]);
    setProgressText('Loading Physics');
    await wait(650);
    setProgressText('Preparing Arena');
    await wait(450);
    renderApp(save);
  },
  onPhaseChange: (phase) => {
    if (phase === 'done') {
      renderApp(null);
    }
  },
});
