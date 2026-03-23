import { useMemo } from 'react';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { KanbanView } from './components/KanbanView';
import { ListView } from './components/ListView';
import { TimelineView } from './components/TimelineView';
import { useUrlSync } from './lib/useUrlSync';
import { useBoardStore } from './lib/store';
import { isWithinInterval, parseISO, startOfDay, endOfDay } from 'date-fns';

function App() {
  useUrlSync();
  const view = useBoardStore(state => state.view);
  const tasks = useBoardStore(state => state.tasks);
  const filters = useBoardStore(state => state.filters);

  // Filter derivation (shared across views)
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      if (filters.status.length > 0 && !filters.status.includes(task.status)) return false;
      if (filters.priority.length > 0 && !filters.priority.includes(task.priority)) return false;
      
      // Assignee filtering: "Unassigned" isn't explicitly requested, but assuming normal matching
      // If task.assigneeId is null and user filtered by some assignee, it shouldn't match.
      if (filters.assignee.length > 0 && (!task.assigneeId || !filters.assignee.includes(task.assigneeId))) return false;

      if (filters.dateFrom || filters.dateTo) {
        if (!task.dueDate) return false;
        const d = parseISO(task.dueDate);
        const start = filters.dateFrom ? startOfDay(parseISO(filters.dateFrom)) : new Date(0);
        const end = filters.dateTo ? endOfDay(parseISO(filters.dateTo)) : new Date(8640000000000000);
        if (!isWithinInterval(d, { start, end })) return false;
      }
      return true;
    });
  }, [tasks, filters]);

  return (
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden">
      <Header />
      <FilterBar />
      <main className="flex-1 overflow-hidden p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
        {view === 'kanban' && <KanbanView tasks={filteredTasks} />}
        {view === 'list' && <ListView tasks={filteredTasks} />}
        {view === 'timeline' && <TimelineView tasks={filteredTasks} />}
      </main>
    </div>
  );
}

export default App;
