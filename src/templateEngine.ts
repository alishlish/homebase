import type { RoutineTemplate, Task } from './types';

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}


export function spawnTasksFromEvent(
  template: RoutineTemplate,
  eventDate: string,
  eventId: string
): Task[] {
  return template.steps.map(step => {
    let dueDate: string;
    if (step.offsetUnit === 'day-of') {
      dueDate = eventDate;
    } else if (step.offsetUnit === 'days-before') {
      dueDate = addDays(eventDate, -step.offsetValue);
    } else {
      dueDate = addDays(eventDate, step.offsetValue);
    }
    return {
      id: `task_${eventId}_${step.id}_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      text: step.text,
      done: false,
      bucketId: template.bucketId,
      createdAt: getToday(),
      dueDate,
      templateId: template.id,
      fromEventId: eventId,
    };
  });
}

export function spawnWeeklyRecurringTasks(
  templates: RoutineTemplate[],
  existingTasks: Task[],
  weekStart: string
): Task[] {
  const newTasks: Task[] = [];
  const weekDates = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  templates
    .filter(t => t.active && t.recurrence !== 'event-based')
    .forEach(template => {
      weekDates.forEach((date, dayIndex) => {
        const dow = dayIndex; // 0=Mon ... 6=Sun
        let shouldSpawn = false;

        if (template.recurrence === 'daily') shouldSpawn = true;
        else if (template.recurrence === 'weekdays') shouldSpawn = dow < 5;
        else if (template.recurrence === 'weekly') shouldSpawn = dow === 0;
        else if (template.recurrence === 'custom') {
          shouldSpawn = (template.customDays || []).includes(dow);
        }

        if (!shouldSpawn) return;

        template.steps.forEach(step => {
          const alreadyExists = existingTasks.some(
            t => t.templateId === template.id && t.dueDate === date && t.text === step.text
          );
          if (alreadyExists) return;

          newTasks.push({
            id: `task_${template.id}_${step.id}_${date}_${Math.random().toString(36).slice(2)}`,
            text: step.text,
            done: false,
            bucketId: template.bucketId,
            createdAt: getToday(),
            dueDate: date,
            templateId: template.id,
          });
        });
      });
    });

  return newTasks;
}

export function getTasksDueToday(tasks: Task[]): Task[] {
  const today = getToday();
  return tasks.filter(t => !t.done && t.dueDate === today);
}

export function getUpcomingTasks(tasks: Task[], days = 7): Task[] {
  const today = getToday();
  const end = addDays(today, days);
  return tasks
    .filter(t => !t.done && t.dueDate && t.dueDate >= today && t.dueDate <= end)
    .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));
}
