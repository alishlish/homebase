export type BucketId = 'school' | 'career' | 'learning' | 'wicys' | 'selfcare' | 'social';

export interface Task {
  id: string;
  text: string;
  done: boolean;
  bucketId: BucketId;
  createdAt: string;
  dueDate?: string;
  templateId?: string;
  fromEventId?: string;
}

export interface MoodEntry {
  id: string;
  date: string;
  mood: 1 | 2 | 3 | 4 | 5;
  note: string;
  energy: 1 | 2 | 3 | 4 | 5;
}

export interface HabitLog {
  date: string;
  habitId: string;
  done: boolean;
}

export interface Bucket {
  id: BucketId;
  name: string;
  emoji: string;
  color: string;
  colorLight: string;
  defaultTasks: string[];
}

export type RecurrenceType = 'daily' | 'weekly' | 'weekdays' | 'custom' | 'event-based';
export type OffsetUnit = 'days-before' | 'days-after' | 'day-of';

export interface TemplateStep {
  id: string;
  text: string;
  offsetValue: number;
  offsetUnit: OffsetUnit;
}

export interface RoutineTemplate {
  id: string;
  name: string;
  bucketId: BucketId;
  emoji: string;
  recurrence: RecurrenceType;
  customDays?: number[];
  steps: TemplateStep[];
  active: boolean;
  createdAt: string;
}

export interface ScheduledEvent {
  id: string;
  templateId: string;
  name: string;
  eventDate: string;
  spawnedTaskIds: string[];
  createdAt: string;
}

export type View = 'home' | 'bucket' | 'mood' | 'log' | 'routines' | 'routines-edit' | 'routines-activate';

export interface AppState {
  tasks: Task[];
  moods: MoodEntry[];
  habitLogs: HabitLog[];
  templates: RoutineTemplate[];
  events: ScheduledEvent[];
  lastVisit: string;
  lastWeekGenerated?: string;
}
