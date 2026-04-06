import { useState } from 'react';
import { BUCKETS } from '../constants';
import type { AppState, BucketId, Task } from '../types';
import { ArrowLeft, Plus, Trash2, X } from 'lucide-react';
import styles from './BucketView.module.css';

interface Props {
  bucketId: BucketId;
  state: AppState;
  toggleTask: (id: string) => void;
  addTask: (text: string, bucketId: BucketId) => void;
  deleteTask: (id: string) => void;
  clearDone: (bucketId: BucketId) => void;
  onBack: () => void;
}

export default function BucketView({ bucketId, state, toggleTask, addTask, deleteTask, clearDone, onBack }: Props) {
  const bucket = BUCKETS.find(b => b.id === bucketId)!;
  const tasks = state.tasks.filter(t => t.bucketId === bucketId);
  const pending = tasks.filter(t => !t.done);
  const done = tasks.filter(t => t.done);
  const [adding, setAdding] = useState(false);
  const [newText, setNewText] = useState('');

  function handleAdd() {
    if (newText.trim()) {
      addTask(newText.trim(), bucketId);
      setNewText('');
      setAdding(false);
    }
  }

  return (
    <div className={styles.view}>
      <div className={styles.topBar}>
        <button className={styles.back} onClick={onBack}><ArrowLeft size={16} /></button>
        <div className={styles.bucketMeta}>
          <span className={styles.emoji}>{bucket.emoji}</span>
          <h1 className={styles.title}>{bucket.name}</h1>
        </div>
        <button className={styles.clearBtn} onClick={() => clearDone(bucketId)}>clear done</button>
      </div>

      <div className={styles.stats} style={{ '--c': bucket.color, '--cl': bucket.colorLight } as React.CSSProperties}>
        <div className={styles.statPill}>{pending.length} pending</div>
        <div className={styles.statPill}>{done.length} done</div>
      </div>

      <div className={styles.taskList}>
        {pending.map(task => (
          <TaskRow key={task.id} task={task} color={bucket.color} onToggle={toggleTask} onDelete={deleteTask} />
        ))}
        {adding ? (
          <div className={styles.addRow}>
            <input autoFocus value={newText} onChange={e => setNewText(e.target.value)}
              placeholder="new task..."
              onKeyDown={e => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') { setAdding(false); setNewText(''); } }} />
            <button onClick={handleAdd}><Plus size={14} /></button>
            <button onClick={() => { setAdding(false); setNewText(''); }}><X size={14} /></button>
          </div>
        ) : (
          <button className={styles.addBtn} onClick={() => setAdding(true)}>
            <Plus size={13} /> add task
          </button>
        )}
      </div>

      {done.length > 0 && (
        <div className={styles.doneSection}>
          <p className={styles.doneSectionLabel}>completed</p>
          {done.map(task => (
            <TaskRow key={task.id} task={task} color={bucket.color} onToggle={toggleTask} onDelete={deleteTask} />
          ))}
        </div>
      )}
    </div>
  );
}

function TaskRow({ task, color, onToggle, onDelete }: { task: Task; color: string; onToggle: (id: string) => void; onDelete: (id: string) => void }) {
  const [hover, setHover] = useState(false);
  return (
    <div className={`${styles.taskRow} ${task.done ? styles.taskDone : ''}`}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <button className={styles.check} style={{ '--c': color } as React.CSSProperties}
        onClick={() => onToggle(task.id)}>
        {task.done && <span className={styles.checkMark}>✓</span>}
      </button>
      <span className={styles.taskText}>{task.text}</span>
      {hover && (
        <button className={styles.deleteBtn} onClick={() => onDelete(task.id)}><Trash2 size={12} /></button>
      )}
    </div>
  );
}
