import { useState, useEffect, useCallback } from 'react';
import type { AppState, Task, MoodEntry, BucketId, RoutineTemplate, ScheduledEvent } from './types';
import { BUCKETS } from './constants';
import { spawnTasksFromEvent, spawnWeeklyRecurringTasks } from './templateEngine';

const STORAGE_KEY = 'grove_v2';

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

function getMondayOfWeek(): string {
  const today = new Date();
  const day = today.getDay();
  const diff = (day + 6) % 7;
  today.setDate(today.getDate() - diff);
  return today.toISOString().split('T')[0];
}

function initState(): AppState {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed.templates) parsed.templates = getDefaultTemplates();
      if (!parsed.events) parsed.events = [];
      return parsed;
    } catch {}
  }
  const tasks: Task[] = [];
  BUCKETS.forEach(b => {
    b.defaultTasks.forEach((text, i) => {
      tasks.push({ id: `${b.id}_default_${i}`, text, done: false, bucketId: b.id, createdAt: getToday() });
    });
  });
  return { tasks, moods: [], habitLogs: [], templates: getDefaultTemplates(), events: [], lastVisit: getToday() };
}

function getDefaultTemplates(): RoutineTemplate[] {
  return [
    {
      id: 'tpl_wicys_event',
      name: 'WiCyS event',
      bucketId: 'wicys',
      emoji: '⬡',
      recurrence: 'event-based',
      steps: [
        { id: 's1', text: 'confirm venue / zoom link', offsetValue: 14, offsetUnit: 'days-before' },
        { id: 's2', text: 'send calendar invite to board', offsetValue: 10, offsetUnit: 'days-before' },
        { id: 's3', text: 'post on instagram', offsetValue: 7, offsetUnit: 'days-before' },
        { id: 's4', text: 'send reminder to members', offsetValue: 2, offsetUnit: 'days-before' },
        { id: 's5', text: 'prep slides / materials', offsetValue: 1, offsetUnit: 'days-before' },
        { id: 's6', text: 'run attendance sheet', offsetValue: 0, offsetUnit: 'day-of' },
        { id: 's7', text: 'send follow-up / resources', offsetValue: 1, offsetUnit: 'days-after' },
      ],
      active: true,
      createdAt: getToday(),
    },
    {
      id: 'tpl_class_review',
      name: 'class review',
      bucketId: 'school',
      emoji: '📖',
      recurrence: 'weekdays',
      steps: [
        { id: 's1', text: 'review today\'s lecture notes', offsetValue: 0, offsetUnit: 'day-of' },
        { id: 's2', text: 'do practice problems', offsetValue: 0, offsetUnit: 'day-of' },
      ],
      active: true,
      createdAt: getToday(),
    },
    {
      id: 'tpl_leetcode',
      name: 'leetcode',
      bucketId: 'learning',
      emoji: '◎',
      recurrence: 'daily',
      steps: [
        { id: 's1', text: '1 leetcode problem (python)', offsetValue: 0, offsetUnit: 'day-of' },
      ],
      active: false,
      createdAt: getToday(),
    },
    {
      id: 'tpl_yoga',
      name: 'yoga',
      bucketId: 'selfcare',
      emoji: '○',
      recurrence: 'custom',
      customDays: [0, 2, 4],
      steps: [
        { id: 's1', text: 'yoga session (20–30 min)', offsetValue: 0, offsetUnit: 'day-of' },
      ],
      active: false,
      createdAt: getToday(),
    },
    {
      id: 'tpl_cleaning',
      name: 'room reset',
      bucketId: 'selfcare',
      emoji: '○',
      recurrence: 'weekly',
      steps: [
        { id: 's1', text: 'tidy room + reset desk', offsetValue: 0, offsetUnit: 'day-of' },
        { id: 's2', text: 'do laundry', offsetValue: 0, offsetUnit: 'day-of' },
      ],
      active: false,
      createdAt: getToday(),
    },
  ];
}

export function useStore() {
  const [state, setState] = useState<AppState>(initState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    const monday = getMondayOfWeek();
    if (state.lastWeekGenerated !== monday) {
      const newTasks = spawnWeeklyRecurringTasks(state.templates, state.tasks, monday);
      if (newTasks.length > 0) {
        setState(s => ({ ...s, tasks: [...s.tasks, ...newTasks], lastWeekGenerated: monday }));
      } else {
        setState(s => ({ ...s, lastWeekGenerated: monday }));
      }
    }
  }, []);

  const toggleTask = useCallback((id: string) => {
    setState(s => ({ ...s, tasks: s.tasks.map(t => t.id === id ? { ...t, done: !t.done } : t) }));
  }, []);

  const addTask = useCallback((text: string, bucketId: BucketId, dueDate?: string) => {
    const task: Task = { id: `${bucketId}_${Date.now()}`, text, done: false, bucketId, createdAt: getToday(), dueDate };
    setState(s => ({ ...s, tasks: [...s.tasks, task] }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setState(s => ({ ...s, tasks: s.tasks.filter(t => t.id !== id) }));
  }, []);

  const clearDone = useCallback((bucketId: BucketId) => {
    setState(s => ({ ...s, tasks: s.tasks.filter(t => !(t.bucketId === bucketId && t.done)) }));
  }, []);

  const logMood = useCallback((mood: MoodEntry) => {
    setState(s => {
      const filtered = s.moods.filter(m => m.date !== mood.date);
      return { ...s, moods: [...filtered, mood] };
    });
  }, []);

  const toggleHabit = useCallback((habitId: string, date: string) => {
    setState(s => {
      const existing = s.habitLogs.find(h => h.habitId === habitId && h.date === date);
      if (existing) {
        return { ...s, habitLogs: s.habitLogs.map(h => h.habitId === habitId && h.date === date ? { ...h, done: !h.done } : h) };
      }
      return { ...s, habitLogs: [...s.habitLogs, { habitId, date, done: true }] };
    });
  }, []);

  const resetWeekTasks = useCallback(() => {
    setState(s => ({ ...s, tasks: s.tasks.map(t => ({ ...t, done: false })) }));
  }, []);

  const saveTemplate = useCallback((template: RoutineTemplate) => {
    setState(s => {
      const exists = s.templates.find(t => t.id === template.id);
      if (exists) {
        return { ...s, templates: s.templates.map(t => t.id === template.id ? template : t) };
      }
      return { ...s, templates: [...s.templates, template] };
    });
  }, []);

  const deleteTemplate = useCallback((id: string) => {
    setState(s => ({
      ...s,
      templates: s.templates.filter(t => t.id !== id),
      tasks: s.tasks.filter(t => t.templateId !== id),
    }));
  }, []);

  const toggleTemplate = useCallback((id: string) => {
    setState(s => ({
      ...s,
      templates: s.templates.map(t => t.id === id ? { ...t, active: !t.active } : t),
    }));
  }, []);

  const activateEventTemplate = useCallback((templateId: string, eventName: string, eventDate: string) => {
    setState(s => {
      const template = s.templates.find(t => t.id === templateId);
      if (!template) return s;
      const eventId = `evt_${Date.now()}`;
      const newTasks = spawnTasksFromEvent(template, eventDate, eventId);
      const event: ScheduledEvent = {
        id: eventId,
        templateId,
        name: eventName,
        eventDate,
        spawnedTaskIds: newTasks.map(t => t.id),
        createdAt: getToday(),
      };
      return { ...s, tasks: [...s.tasks, ...newTasks], events: [...s.events, event] };
    });
  }, []);

  const regenerateWeek = useCallback(() => {
    const monday = getMondayOfWeek();
    setState(s => {
      const newTasks = spawnWeeklyRecurringTasks(s.templates, s.tasks, monday);
      return { ...s, tasks: [...s.tasks, ...newTasks], lastWeekGenerated: monday };
    });
  }, []);

  return {
    state, toggleTask, addTask, deleteTask, clearDone, logMood,
    toggleHabit, resetWeekTasks, saveTemplate, deleteTemplate,
    toggleTemplate, activateEventTemplate, regenerateWeek, getToday,
  };
}
