import { ArrowLeft } from 'lucide-react';
import type { AppState } from '../types';
import { BUCKETS, MOOD_LABELS } from '../constants';
import styles from './LogView.module.css';

interface Props {
  state: AppState;
  onBack: () => void;
}

export default function LogView({ state, onBack }: Props) {
  const completedTasks = state.tasks.filter(t => t.done);
  

  const byBucket = BUCKETS.map(b => ({
    bucket: b,
    done: completedTasks.filter(t => t.bucketId === b.id),
    total: state.tasks.filter(t => t.bucketId === b.id).length,
  })).filter(g => g.total > 0);

  const avgMood = state.moods.length
    ? (state.moods.reduce((s, m) => s + m.mood, 0) / state.moods.length).toFixed(1)
    : null;

  return (
    <div className={styles.view}>
      <div className={styles.topBar}>
        <button className={styles.back} onClick={onBack}><ArrowLeft size={16} /></button>
        <h1 className={styles.title}>activity log</h1>
      </div>

      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <span className={styles.statNum}>{completedTasks.length}</span>
          <span className={styles.statLabel}>tasks done</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statNum}>{state.moods.length}</span>
          <span className={styles.statLabel}>mood entries</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statNum}>{avgMood ?? '—'}</span>
          <span className={styles.statLabel}>avg mood</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statNum}>{state.habitLogs.filter(h => h.done).length}</span>
          <span className={styles.statLabel}>habits logged</span>
        </div>
      </div>

      <div className={styles.section}>
        <p className={styles.sectionLabel}>progress by bucket</p>
        {byBucket.map(({ bucket, done, total }) => {
          const pct = Math.round((done.length / total) * 100);
          return (
            <div key={bucket.id} className={styles.bucketRow}>
              <div className={styles.bucketInfo}>
                <span className={styles.bucketEmoji}>{bucket.emoji}</span>
                <span className={styles.bucketName}>{bucket.name}</span>
                <span className={styles.bucketCount}>{done.length}/{total}</span>
              </div>
              <div className={styles.barTrack}>
                <div className={styles.barFill} style={{ width: `${pct}%`, background: bucket.color }} />
              </div>
            </div>
          );
        })}
      </div>

      {state.moods.length > 0 && (
        <div className={styles.section}>
          <p className={styles.sectionLabel}>mood history</p>
          <div className={styles.moodHistory}>
            {[...state.moods].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10).map(m => (
              <div key={m.id} className={styles.moodRow}>
                <span className={styles.moodDate}>{new Date(m.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                <span className={styles.moodVal}>{MOOD_LABELS[m.mood]}</span>
                <div className={styles.moodBar} style={{ width: `${m.mood * 20}%` }} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
