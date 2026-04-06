import { useState } from 'react';
import { BUCKETS, HABITS, MOOD_LABELS, REENTRY_MSGS } from '../constants';
import type { AppState, BucketId, View } from '../types';
import styles from './Home.module.css';

interface Props {
  state: AppState;
  toggleTask: (id: string) => void;
  toggleHabit: (habitId: string, date: string) => void;
  resetWeekTasks: () => void;
  onNavigate: (view: View, bucketId?: BucketId) => void;
  today: string;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'good morning';
  if (h < 17) return 'good afternoon';
  return 'good evening';
}

const WEEK_DAYS = ['m', 't', 'w', 't', 'f', 's', 's'];

function getWeekDates() {
  const today = new Date();
  const dow = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((dow + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toISOString().split('T')[0];
  });
}

export default function Home({ state, toggleTask, toggleHabit, resetWeekTasks, onNavigate, today }: Props) {
  const [reentryMsg] = useState(() => REENTRY_MSGS[Math.floor(Math.random() * REENTRY_MSGS.length)]);
  const weekDates = getWeekDates();
  const todayMood = state.moods.find(m => m.date === today);

  const totalTasks = state.tasks.length;
  const doneTasks = state.tasks.filter(t => t.done).length;
  const pct = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;

  return (
    <div className={styles.home}>
      <header className={styles.header}>
        <div>
          <p className={styles.greeting}>{getGreeting()}, alisha</p>
          <p className={styles.date}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        <div className={styles.moodQuick} onClick={() => onNavigate('mood')}>
          {todayMood ? (
            <span className={styles.moodBadge}>{MOOD_LABELS[todayMood.mood]}</span>
          ) : (
            <span className={styles.moodPrompt}>log mood →</span>
          )}
        </div>
      </header>

      <div className={styles.progressRow}>
        <span className={styles.progressLabel}>{doneTasks}/{totalTasks} tasks this week</span>
        <span className={styles.progressPct}>{pct}%</span>
      </div>
      <div className={styles.progressTrack}>
        <div className={styles.progressFill} style={{ width: `${pct}%` }} />
      </div>

      <div className={styles.bucketsGrid}>
        {BUCKETS.map(bucket => {
          const tasks = state.tasks.filter(t => t.bucketId === bucket.id);
          const done = tasks.filter(t => t.done).length;
          const bpct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
          return (
            <div key={bucket.id} className={styles.bucketCard} onClick={() => onNavigate('bucket', bucket.id)}
              style={{ '--bucket-color': bucket.color, '--bucket-light': bucket.colorLight } as React.CSSProperties}>
              <div className={styles.bucketTop}>
                <span className={styles.bucketEmoji}>{bucket.emoji}</span>
                <span className={styles.bucketName}>{bucket.name}</span>
                <span className={styles.bucketCount}>{done}/{tasks.length}</span>
              </div>
              <div className={styles.bucketBar}>
                <div className={styles.bucketFill} style={{ width: `${bpct}%` }} />
              </div>
              {tasks.slice(0, 2).map(t => (
                <div key={t.id} className={`${styles.taskPreview} ${t.done ? styles.taskDone : ''}`}
                  onClick={e => { e.stopPropagation(); toggleTask(t.id); }}>
                  <span className={styles.taskDot} />
                  <span>{t.text}</span>
                </div>
              ))}
              {tasks.length > 2 && <p className={styles.moreLabel}>+{tasks.length - 2} more</p>}
            </div>
          );
        })}
      </div>

      <section className={styles.habitsSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>non-negotiables</h2>
          <button className={styles.resetBtn} onClick={resetWeekTasks}>reset week</button>
        </div>
        <div className={styles.habitsGrid}>
          {HABITS.map(h => (
            <div key={h.id} className={styles.habitRow}>
              <span className={styles.habitLabel}>{h.label}</span>
              <div className={styles.habitDays}>
                {weekDates.map((date, i) => {
                  const log = state.habitLogs.find(l => l.habitId === h.id && l.date === date);
                  const isToday = date === today;
                  return (
                    <button key={date} className={`${styles.dayDot} ${log?.done ? styles.dayDone : ''} ${isToday ? styles.dayToday : ''}`}
                      onClick={() => toggleHabit(h.id, date)}>
                      {WEEK_DAYS[i]}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className={styles.reentryCard}>
        <p className={styles.reentryMsg}>{reentryMsg}</p>
        <button className={styles.reentryBtn} onClick={() => onNavigate('log')}>view activity log →</button>
      </div>
    </div>
  );
}
