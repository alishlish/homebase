import { useState } from 'react';
import { ArrowLeft, Plus, Zap, ToggleLeft, ToggleRight, Trash2, ChevronRight } from 'lucide-react';
import type { AppState, RoutineTemplate, BucketId, RecurrenceType, TemplateStep, OffsetUnit } from '../types';
import { BUCKETS } from '../constants';
import styles from './RoutinesView.module.css';

interface Props {
  state: AppState;
  onBack: () => void;
  saveTemplate: (t: RoutineTemplate) => void;
  deleteTemplate: (id: string) => void;
  toggleTemplate: (id: string) => void;
  activateEventTemplate: (templateId: string, eventName: string, eventDate: string) => void;
}

const RECURRENCE_LABELS: Record<RecurrenceType, string> = {
  daily: 'every day',
  weekdays: 'weekdays only',
  weekly: 'once a week (mon)',
  custom: 'custom days',
  'event-based': 'event-based',
};

const DAY_NAMES = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

function getToday() { return new Date().toISOString().split('T')[0]; }

export default function RoutinesView({ state, onBack, saveTemplate, deleteTemplate, toggleTemplate, activateEventTemplate }: Props) {
  const [editing, setEditing] = useState<RoutineTemplate | null>(null);
  const [activating, setActivating] = useState<RoutineTemplate | null>(null);
  const [eventName, setEventName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [activated, setActivated] = useState(false);

  if (activating) {
    return (
      <div className={styles.view}>
        <div className={styles.topBar}>
          <button className={styles.back} onClick={() => { setActivating(null); setEventName(''); setEventDate(''); setActivated(false); }}>
            <ArrowLeft size={16} />
          </button>
          <h1 className={styles.title}>schedule event</h1>
        </div>
        <div className={styles.activateCard}>
          <p className={styles.activateTemplate}>{activating.emoji} {activating.name}</p>
          <p className={styles.activateHint}>grove will auto-generate all prep tasks based on your event date.</p>
          <label className={styles.fieldLabel}>event name</label>
          <input className={styles.fieldInput} value={eventName} onChange={e => setEventName(e.target.value)} placeholder="e.g. WiCyS networking night" />
          <label className={styles.fieldLabel}>event date</label>
          <input className={styles.fieldInput} type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} min={getToday()} />
          <div className={styles.stepPreview}>
            <p className={styles.previewLabel}>tasks that will be created:</p>
            {activating.steps.map(s => (
              <div key={s.id} className={styles.previewStep}>
                <span className={styles.previewOffset}>
                  {s.offsetUnit === 'day-of' ? 'day of' : s.offsetUnit === 'days-before' ? `${s.offsetValue}d before` : `${s.offsetValue}d after`}
                </span>
                <span className={styles.previewText}>{s.text}</span>
              </div>
            ))}
          </div>
          {activated ? (
            <div className={styles.successMsg}>✓ tasks created! check your buckets.</div>
          ) : (
            <button className={styles.activateBtn} disabled={!eventName.trim() || !eventDate}
              onClick={() => {
                activateEventTemplate(activating.id, eventName.trim(), eventDate);
                setActivated(true);
                setTimeout(() => { setActivating(null); setEventName(''); setEventDate(''); setActivated(false); }, 1800);
              }}>
              generate tasks →
            </button>
          )}
        </div>
      </div>
    );
  }

  if (editing) {
    return <TemplateEditor template={editing} onSave={t => { saveTemplate(t); setEditing(null); }} onCancel={() => setEditing(null)} />;
  }

  const eventBased = state.templates.filter(t => t.recurrence === 'event-based');
  const recurring = state.templates.filter(t => t.recurrence !== 'event-based');

  return (
    <div className={styles.view}>
      <div className={styles.topBar}>
        <button className={styles.back} onClick={onBack}><ArrowLeft size={16} /></button>
        <h1 className={styles.title}>routines</h1>
        <button className={styles.addBtn} onClick={() => setEditing(blankTemplate())}>
          <Plus size={14} /> new
        </button>
      </div>

      <p className={styles.sectionLabel}>recurring</p>
      <div className={styles.templateList}>
        {recurring.map(t => (
          <TemplateRow key={t.id} template={t}
            onEdit={() => setEditing(t)}
            onDelete={() => deleteTemplate(t.id)}
            onToggle={() => toggleTemplate(t.id)}
            onActivate={null} />
        ))}
      </div>

      <p className={styles.sectionLabel} style={{ marginTop: '1.5rem' }}>event-based</p>
      <div className={styles.templateList}>
        {eventBased.map(t => (
          <TemplateRow key={t.id} template={t}
            onEdit={() => setEditing(t)}
            onDelete={() => deleteTemplate(t.id)}
            onToggle={() => toggleTemplate(t.id)}
            onActivate={() => setActivating(t)} />
        ))}
      </div>

      {state.events.length > 0 && (
        <>
          <p className={styles.sectionLabel} style={{ marginTop: '1.5rem' }}>scheduled events</p>
          <div className={styles.templateList}>
            {[...state.events].sort((a, b) => a.eventDate.localeCompare(b.eventDate)).map(evt => {
              const tpl = state.templates.find(t => t.id === evt.templateId);
              return (
                <div key={evt.id} className={styles.eventRow}>
                  <span className={styles.eventEmoji}>{tpl?.emoji || '✦'}</span>
                  <div className={styles.eventInfo}>
                    <span className={styles.eventName}>{evt.name}</span>
                    <span className={styles.eventDate}>{new Date(evt.eventDate + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  </div>
                  <span className={styles.eventTaskCount}>{evt.spawnedTaskIds.length} tasks</span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function TemplateRow({ template, onEdit, onDelete, onToggle, onActivate }: {
  template: RoutineTemplate;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
  onActivate: (() => void) | null;
}) {
  const bucket = BUCKETS.find(b => b.id === template.bucketId);
  return (
    <div className={styles.templateRow}>
      <div className={styles.templateLeft}>
        <span className={styles.templateEmoji}>{template.emoji}</span>
        <div className={styles.templateInfo}>
          <span className={styles.templateName}>{template.name}</span>
          <span className={styles.templateMeta}>
            {bucket?.name} · {RECURRENCE_LABELS[template.recurrence]} · {template.steps.length} steps
          </span>
        </div>
      </div>
      <div className={styles.templateActions}>
        {onActivate ? (
          <button className={styles.scheduleBtn} onClick={onActivate}><Zap size={13} /> schedule</button>
        ) : (
          <button className={styles.toggleBtn} onClick={onToggle}>
            {template.active ? <ToggleRight size={18} color="var(--sage)" /> : <ToggleLeft size={18} color="var(--text-muted)" />}
          </button>
        )}
        <button className={styles.iconBtn} onClick={onEdit}><ChevronRight size={14} /></button>
        <button className={styles.iconBtn} onClick={onDelete}><Trash2 size={13} /></button>
      </div>
    </div>
  );
}

function blankTemplate(): RoutineTemplate {
  return {
    id: `tpl_${Date.now()}`,
    name: '',
    bucketId: 'school',
    emoji: '○',
    recurrence: 'weekly',
    customDays: [],
    steps: [{ id: `s_${Date.now()}`, text: '', offsetValue: 0, offsetUnit: 'day-of' }],
    active: false,
    createdAt: getToday(),
  };
}

function TemplateEditor({ template, onSave, onCancel }: {
  template: RoutineTemplate;
  onSave: (t: RoutineTemplate) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<RoutineTemplate>({ ...template, steps: template.steps.map(s => ({ ...s })) });

  function updateStep(id: string, field: keyof TemplateStep, value: string | number) {
    setForm(f => ({ ...f, steps: f.steps.map(s => s.id === id ? { ...s, [field]: value } : s) }));
  }

  function addStep() {
    setForm(f => ({ ...f, steps: [...f.steps, { id: `s_${Date.now()}`, text: '', offsetValue: 0, offsetUnit: 'day-of' as OffsetUnit }] }));
  }

  function removeStep(id: string) {
    setForm(f => ({ ...f, steps: f.steps.filter(s => s.id !== id) }));
  }

  return (
    <div className={styles.view}>
      <div className={styles.topBar}>
        <button className={styles.back} onClick={onCancel}><ArrowLeft size={16} /></button>
        <h1 className={styles.title}>{form.id.startsWith('tpl_') && !template.name ? 'new routine' : 'edit routine'}</h1>
        <button className={styles.saveTemplateBtn} onClick={() => onSave(form)} disabled={!form.name.trim()}>save</button>
      </div>

      <div className={styles.editorForm}>
        <div className={styles.formRow}>
          <div className={styles.formGroup} style={{ flex: '0 0 48px' }}>
            <label className={styles.fieldLabel}>icon</label>
            <input className={styles.fieldInput} value={form.emoji} onChange={e => setForm(f => ({ ...f, emoji: e.target.value }))} maxLength={2} style={{ textAlign: 'center', fontSize: '20px' }} />
          </div>
          <div className={styles.formGroup} style={{ flex: 1 }}>
            <label className={styles.fieldLabel}>name</label>
            <input className={styles.fieldInput} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="routine name" />
          </div>
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup} style={{ flex: 1 }}>
            <label className={styles.fieldLabel}>bucket</label>
            <select className={styles.fieldSelect} value={form.bucketId} onChange={e => setForm(f => ({ ...f, bucketId: e.target.value as BucketId }))}>
              {BUCKETS.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className={styles.formGroup} style={{ flex: 1 }}>
            <label className={styles.fieldLabel}>recurrence</label>
            <select className={styles.fieldSelect} value={form.recurrence} onChange={e => setForm(f => ({ ...f, recurrence: e.target.value as RecurrenceType }))}>
              {Object.entries(RECURRENCE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        </div>

        {form.recurrence === 'custom' && (
          <div className={styles.formGroup}>
            <label className={styles.fieldLabel}>days</label>
            <div className={styles.dayPicker}>
              {DAY_NAMES.map((d, i) => (
                <button key={i} className={`${styles.dayChip} ${(form.customDays || []).includes(i) ? styles.dayChipActive : ''}`}
                  onClick={() => setForm(f => {
                    const days = f.customDays || [];
                    return { ...f, customDays: days.includes(i) ? days.filter(x => x !== i) : [...days, i] };
                  })}>
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className={styles.formGroup}>
          <label className={styles.fieldLabel}>steps</label>
          {form.steps.map((step, idx) => (
            <div key={step.id} className={styles.stepRow}>
              <input className={styles.stepInput} value={step.text} placeholder={`step ${idx + 1}`}
                onChange={e => updateStep(step.id, 'text', e.target.value)} />
              {form.recurrence === 'event-based' && (
                <div className={styles.stepOffset}>
                  <input type="number" className={styles.offsetNum} value={step.offsetValue} min={0} max={90}
                    onChange={e => updateStep(step.id, 'offsetValue', parseInt(e.target.value) || 0)} />
                  <select className={styles.offsetUnit} value={step.offsetUnit}
                    onChange={e => updateStep(step.id, 'offsetUnit', e.target.value as OffsetUnit)}>
                    <option value="days-before">days before</option>
                    <option value="day-of">day of</option>
                    <option value="days-after">days after</option>
                  </select>
                </div>
              )}
              <button className={styles.removeStep} onClick={() => removeStep(step.id)}><Trash2 size={12} /></button>
            </div>
          ))}
          <button className={styles.addStepBtn} onClick={addStep}><Plus size={12} /> add step</button>
        </div>
      </div>
    </div>
  );
}
