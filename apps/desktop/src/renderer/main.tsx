import './core-env';
import './ui-env';
import { configureStore } from '@mimik/core/guides/store';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { migrateDexieToSqlite } from './migrate-dexie';
import { createSqliteStore } from './sqlite-store';
import './styles.css';

if (window.mimik?.db) {
  configureStore(createSqliteStore());
  await migrateDexieToSqlite();
}

await import('./capture-host');

createRoot(document.getElementById('root') as HTMLElement).render(<App />);
