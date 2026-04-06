import type { View } from '../types';
import styles from './Nav.module.css';

interface Props {
  current: View;
  onNavigate: (v: View) => void;
}

const ITEMS: { view: View; label: string; symbol: string }[] = [
  { view: 'home', label: 'home', symbol: '⌂' },
  { view: 'routines', label: 'routines', symbol: '↻' },
  { view: 'mood', label: 'mood', symbol: '○' },
  { view: 'log', label: 'log', symbol: '◈' },
];

const HOME_VIEWS: View[] = ['home', 'bucket'];
const ROUTINE_VIEWS: View[] = ['routines', 'routines-edit', 'routines-activate'];

export default function Nav({ current, onNavigate }: Props) {
  return (
    <nav className={styles.nav}>
      <div className={styles.wordmark}>grove</div>
      <div className={styles.items}>
        {ITEMS.map(item => {
          const isActive =
            item.view === 'home' ? HOME_VIEWS.includes(current) :
            item.view === 'routines' ? ROUTINE_VIEWS.includes(current) :
            current === item.view;
          return (
            <button key={item.view} className={`${styles.item} ${isActive ? styles.active : ''}`}
              onClick={() => onNavigate(item.view)}>
              <span className={styles.symbol}>{item.symbol}</span>
              <span className={styles.label}>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
