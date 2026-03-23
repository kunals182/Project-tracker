export type TaskStatus = 'Todo' | 'In Progress' | 'In Review' | 'Done';
export type TaskPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export interface User {
  id: string;
  name: string;
  initials: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  startDate: string | null; // ISO string
  dueDate: string; // ISO string
}

export interface ActiveUserIndicator {
  userId: string;
  taskId: string;
}

export interface BoardFilters {
  status: TaskStatus[];
  priority: TaskPriority[];
  assignee: string[]; // User IDs
  dateFrom: string | null;
  dateTo: string | null;
}
