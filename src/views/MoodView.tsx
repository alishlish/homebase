import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { AppState, MoodEntry } from '../types';
import { MOOD_LABELS } from '../constants';
import styles from './MoodView.module.css';

interface Props {
  state: AppState;
  logMood: (entry: MoodEntry) => void;
  onBack: () => void;
  today: string;
}

const MOOD_EMOJIS: Record<number, string> = { 1: '◦', 2: '◌', 3: '○', 4: '◎', 5: '●' };
const ENERGY_LABELS: Record<number, string> = { 1: 'drained', 2: 'low', 3: 'okay', 4: 'energized', 5: 'buzzing' };

export default function MoodView({ state, logMood, onBack, today }: Props) {
  const existing = state.moods.find(m => m.date === today);
  const [mood, setMood] = useState<number>(existing?.mood || 3);
  const [energy, setEnergy] = useState<number>(existing?.energy || 3);
  const [note, setNote] = useState(existing?.note || '');
  const [saved, setSaved] = useState(false);

  function handleSave() {
    logMood({ id: `mood_${today}`, date: today, mood: mood as MoodEntry['mood'], energy: energy as MoodEntry['energy'], note });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  const recent = [...state.moods].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 14);

  return (
    <div className={styles.view}>
      <div className={styles.topBar}>
        <button className={styles.back} onClick={onBack}><ArrowLeft size={16} /></button>
        <h1 className={styles.title}>mood log</h1>
      </div>

      <div className={styles.logCard}>
        <p className={styles.cardLabel}>how are you today?</p>
        <div className={styles.moodRow}>
          {[1, 2, 3, 4, 5].map(v => (
            <button key={v} className={`${styles.moodBtn} ${mood === v ? styles.moodActive : ''}`}
              onClick={() => setMood(v)}>
              <span className={styles.moodEmoji}>{MOOD_EMOJIS[v]}</span>
              <span className={styles.moodLabel}>{MOOD_LABELS[v]}</span>
            </button>
          ))}
        </div>

        <p className={styles.cardLabel} style={{ marginTop: '1.25rem' }}>energy level?</p>
        <div className={styles.energyRow}>
          {[1, 2, 3, 4, 5].map(v => (
            <button key={v} className={`${styles.energyBtn} ${energy === v ? styles.energyActive : ''}`}
              onClick={() => setEnergy(v)}>
              {ENERGY_LABELS[v]}
            </button>
          ))}
        </div>

        <p className={styles.cardLabel} style={{ marginTop: '1.25rem' }}>anything on your mind?</p>
        <textarea className={styles.noteArea} value={note} onChange={e => setNote(e.target.value)}
          placeholder="no pressure, just a few words..." rows={3} />

        <button className={`${styles.saveBtn} ${saved ? styles.savedBtn : ''}`} onClick={handleSave}>
          {saved ? 'saved ✓' : 'save entry'}
        </button>
      </div>

      {recent.length > 0 && (
        <div className={styles.history}>
          <p className={styles.historyLabel}>recent</p>
          <div className={styles.historyGrid}>
            {recent.map(entry => (
              <div key={entry.id} className={styles.historyEntry}>
                <div className={styles.historyTop}>
                  <span className={styles.historyDate}>{new Date(entry.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  <span className={styles.historyMood}>{MOOD_EMOJIS[entry.mood]} {MOOD_LABELS[entry.mood]}</span>
                </div>
                {entry.note && <p className={styles.historyNote}>{entry.note}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
