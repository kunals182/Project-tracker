import { create } from 'zustand';
import { Task, BoardFilters, ActiveUserIndicator, TaskStatus } from './types';
import { MOCK_TASKS, USERS } from './mockData';

export type ViewType = 'kanban' | 'list' | 'timeline';

interface BoardState {
  tasks: Task[];
  filters: BoardFilters;
  view: ViewType;
  activeUsers: ActiveUserIndicator[];
  
  // Actions
  setFilters: (filters: Partial<BoardFilters>) => void;
  setView: (view: ViewType) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  moveTaskPosition: (taskId: string, newStatus: TaskStatus, insertAtIndex: number) => void;
  simulateCollaboration: () => void;
}

export const useBoardStore = create<BoardState>((set, get) => ({
  tasks: MOCK_TASKS,
  filters: {
    status: [],
    priority: [],
    assignee: [],
    dateFrom: null,
    dateTo: null,
  },
  view: 'kanban',
  activeUsers: [],

  setFilters: (filters) => set((state) => ({
    filters: { ...state.filters, ...filters }
  })),

  setView: (view) => set({ view }),

  updateTaskStatus: (taskId, status) => set((state) => ({
    tasks: state.tasks.map((t) => t.id === taskId ? { ...t, status } : t)
  })),

  moveTaskPosition: (taskId, newStatus, insertAtIndex) => set((state) => {
    // Basic array reorder logic here if needed. 
    // In Kanban, tasks within the same column have implicit order by index.
    const tasks = [...state.tasks];
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex < 0) return state;

    const [task] = tasks.splice(taskIndex, 1);
    task.status = newStatus;
    
    // Find all tasks in the new column
    const columnTasks = tasks.filter(t => t.status === newStatus);
    
    // We want to insert 'task' into 'columnTasks' at 'insertAtIndex'
    if (insertAtIndex >= columnTasks.length) {
      tasks.push(task);
    } else {
      const targetTask = columnTasks[insertAtIndex];
      const targetIndex = tasks.findIndex(t => t.id === targetTask.id);
      tasks.splice(targetIndex, 0, task);
    }

    return { tasks };
  }),

  simulateCollaboration: () => {
    // Move slightly randomly
    const { tasks, activeUsers } = get();
    // Simulate 2-4 users viewing randomly
    const currentUsers = activeUsers.length === 0 
      ? Array.from({ length: Math.floor(Math.random() * 3) + 2 }).map((_, i) => ({
          userId: USERS[i].id,
          taskId: tasks[Math.floor(Math.random() * tasks.length)].id
        }))
      : [...activeUsers];

    // Every few seconds, maybe one user changes task
    if (activeUsers.length > 0 && Math.random() > 0.3) {
      const randomUserIdx = Math.floor(Math.random() * currentUsers.length);
      currentUsers[randomUserIdx].taskId = tasks[Math.floor(Math.random() * tasks.length)].id;
    }

    set({ activeUsers: currentUsers });
  }
}));
