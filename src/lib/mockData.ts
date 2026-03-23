import { addDays, subDays, startOfDay } from 'date-fns';
import { User, Task, TaskStatus, TaskPriority } from './types';

// Deterministic random numbers for consistent re-renders if needed (though we'll generate once)
const LCG = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const random = LCG(12345);

export const USERS: User[] = [
  { id: 'u1', name: 'Alice Cooper', initials: 'AC', color: 'bg-red-500' },
  { id: 'u2', name: 'Bob Smith', initials: 'BS', color: 'bg-blue-500' },
  { id: 'u3', name: 'Charlie Davis', initials: 'CD', color: 'bg-green-500' },
  { id: 'u4', name: 'Diana Prince', initials: 'DP', color: 'bg-purple-500' },
  { id: 'u5', name: 'Ethan Hunt', initials: 'EH', color: 'bg-orange-500' },
  { id: 'u6', name: 'Fiona Gallagher', initials: 'FG', color: 'bg-pink-500' },
];

const STATUSES: TaskStatus[] = ['Todo', 'In Progress', 'In Review', 'Done'];
const PRIORITIES: TaskPriority[] = ['Critical', 'High', 'Medium', 'Low'];

const VERBS = ['Implement', 'Design', 'Refactor', 'Fix', 'Update', 'Test', 'Review', 'Document', 'Optimize', 'Deploy'];
const NOUNS = ['Authentication', 'Database', 'API', 'UI Components', 'Checkout Flow', 'User Profile', 'Search Feature', 'Analytics Dashboard', 'Email Service', 'Payment Gateway'];

const generateTitle = () => {
  const verb = VERBS[Math.floor(random() * VERBS.length)];
  const noun = NOUNS[Math.floor(random() * NOUNS.length)];
  return `${verb} ${noun} Module`;
};

export const generateMockTasks = (count: number = 500): Task[] => {
  const tasks: Task[] = [];
  const today = startOfDay(new Date());

  for (let i = 0; i < count; i++) {
    // Edge cases injection
    let startDate: Date | null = new Date();
    let dueDate: Date = new Date();

    if (i < 10) {
      // Due today
      startDate = subDays(today, 2);
      dueDate = today;
    } else if (i >= 10 && i < 20) {
      // >7 days overdue
      dueDate = subDays(today, Math.floor(random() * 10) + 8);
      startDate = subDays(dueDate, 3);
    } else if (i >= 20 && i < 50) {
      // No start date
      startDate = null;
      dueDate = addDays(today, Math.floor(random() * 14));
    } else {
      // Normal tasks span over current month mostly
      const daysOffset = Math.floor(random() * 40) - 20; // -20 to +20 days from today
      startDate = addDays(today, daysOffset);
      const duration = Math.floor(random() * 10) + 1;
      dueDate = addDays(startDate, duration);
    }

    // Occasional unassigned tasks
    const assigneeId = random() > 0.1 ? USERS[Math.floor(random() * USERS.length)].id : null;

    tasks.push({
      id: `task-${i + 1}`,
      title: `${generateTitle()} #${i + 1}`,
      status: STATUSES[Math.floor(random() * STATUSES.length)],
      priority: PRIORITIES[Math.floor(random() * PRIORITIES.length)],
      assigneeId,
      startDate: startDate ? startDate.toISOString() : null,
      dueDate: dueDate.toISOString(),
    });
  }

  return tasks;
};

export const MOCK_TASKS = generateMockTasks(500);
