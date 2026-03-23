import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Task, TaskPriority, TaskStatus } from '../lib/types';
import { USERS } from '../lib/mockData';
import { useBoardStore } from '../lib/store';
import { parseISO, format } from 'date-fns';
import { cn } from './Header';
import { ArrowDown, ArrowUp, ArrowUpDown, Clock } from 'lucide-react';

type SortField = 'title' | 'priority' | 'dueDate';
type SortDirection = 'asc' | 'desc';

export const ListView: React.FC<{ tasks: Task[] }> = ({ tasks }) => {
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>('asc');
  
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewportHeight, setViewportHeight] = useState(600); // fallback default

  const updateTaskStatus = useBoardStore(state => state.updateTaskStatus);
  const activeUsers = useBoardStore(state => state.activeUsers);

  useEffect(() => {
    if (containerRef.current) {
      setViewportHeight(containerRef.current.clientHeight);
    }
    const updateHeight = () => {
      if (containerRef.current) setViewportHeight(containerRef.current.clientHeight);
    };
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const priorityOrder: Record<TaskPriority, number> = {
    'Critical': 4,
    'High': 3,
    'Medium': 2,
    'Low': 1
  };

  const sortedTasks = useMemo(() => {
    if (!sortField) return tasks;
    return [...tasks].sort((a, b) => {
      let comparison = 0;
      if (sortField === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else if (sortField === 'priority') {
        comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
      } else if (sortField === 'dueDate') {
        const dateA = new Date(a.dueDate).getTime();
        const dateB = new Date(b.dueDate).getTime();
        comparison = dateA - dateB;
      }
      return sortDir === 'asc' ? comparison : -comparison;
    });
  }, [tasks, sortField, sortDir]);

  // Virtual Scrolling configuration
  const ROW_HEIGHT = 65; // pixels
  const BUFFER = 5;

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    // using requestAnimationFrame makes virtual scrolling smoother by syncing with display refresh
    requestAnimationFrame(() => {
      if (e.currentTarget) {
        setScrollTop(e.currentTarget.scrollTop);
      }
    });
  };

  const totalHeight = sortedTasks.length * ROW_HEIGHT;
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER);
  const endIndex = Math.min(
    sortedTasks.length,
    Math.ceil((scrollTop + viewportHeight) / ROW_HEIGHT) + BUFFER
  );

  const visibleTasks = sortedTasks.slice(startIndex, endIndex);

  const getPriorityColor = (p: TaskPriority) => {
    if (p === 'Critical') return 'text-red-700 bg-red-100 border-red-200';
    if (p === 'High') return 'text-orange-700 bg-orange-100 border-orange-200';
    if (p === 'Medium') return 'text-yellow-700 bg-yellow-100 border-yellow-200';
    return 'text-blue-700 bg-blue-100 border-blue-200';
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown size={14} className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity ml-1" />;
    return sortDir === 'asc' ? <ArrowUp size={14} className="text-slate-700 ml-1" /> : <ArrowDown size={14} className="text-slate-700 ml-1" />;
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      
      {/* Table Header */}
      <div className="flex items-center px-6 py-3 border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider sticky top-0 z-10 w-full pr-8">
        <div className="w-1/3 flex items-center cursor-pointer group select-none" onClick={() => handleSort('title')}>
          Title <SortIcon field="title" />
        </div>
        <div className="w-1/6 flex justify-center">Assignee</div>
        <div className="w-1/6 flex justify-center cursor-pointer group select-none" onClick={() => handleSort('priority')}>
          Priority <SortIcon field="priority" />
        </div>
        <div className="w-1/6 flex justify-center cursor-pointer group select-none" onClick={() => handleSort('dueDate')}>
          Due Date <SortIcon field="dueDate" />
        </div>
        <div className="w-1/6 flex justify-end">Status</div>
      </div>

      {sortedTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-slate-500 py-20">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
            <Clock size={32} className="text-slate-400" />
          </div>
          <p className="text-lg font-medium text-slate-700 mb-1">No tasks found</p>
          <p className="text-sm mb-4">Try modifying your filters to see more results.</p>
          <button 
            onClick={() => useBoardStore.getState().setFilters({ status: [], priority: [], assignee: [], dateFrom: null, dateTo: null })}
            className="px-4 py-2 bg-slate-800 text-white rounded-md text-sm font-medium hover:bg-slate-700 transition-colors"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div 
          ref={containerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto custom-scrollbar"
        >
          <div style={{ height: totalHeight, position: 'relative' }}>
            {visibleTasks.map((task, i) => {
              const actualIndex = startIndex + i;
              const top = actualIndex * ROW_HEIGHT;
              
              const assignee = task.assigneeId ? USERS.find(u => u.id === task.assigneeId) : null;
              
              const viewingUsers = activeUsers.filter(u => u.taskId === task.id)
                .map(u => USERS.find(x => x.id === u.userId)!)
                .filter(Boolean);

              return (
                <div 
                  key={task.id}
                  className="absolute left-0 right-0 px-6 border-b border-slate-100 hover:bg-slate-50 transition-colors flex items-center w-full"
                  style={{ top, height: ROW_HEIGHT }}
                >
                  <div className="w-1/3 pr-4 flex items-center gap-3">
                    <div className="font-medium text-slate-800 truncate" title={task.title}>{task.title}</div>
                    
                    {viewingUsers.length > 0 && (
                      <div className="flex -space-x-1 flex-shrink-0 animate-pulse">
                        {viewingUsers.map((u, idx) => {
                          if (idx > 1) return null;
                          return <div key={u.id} className={cn("w-4 h-4 rounded-full ring-1 ring-white border border-transparent", u.color)} title={`${u.name} is viewing`} />
                        })}
                      </div>
                    )}
                  </div>
                  
                  <div className="w-1/6 flex justify-center">
                    {assignee ? (
                      <div className={cn("w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white", assignee.color)} title={assignee.name}>
                        {assignee.initials}
                      </div>
                    ) : (
                      <span className="text-slate-400 text-xs">-</span>
                    )}
                  </div>

                  <div className="w-1/6 flex justify-center">
                    <span className={cn("px-2 py-0.5 rounded-full text-xs font-semibold border", getPriorityColor(task.priority))}>
                      {task.priority}
                    </span>
                  </div>

                  <div className="w-1/6 flex justify-center">
                    <span className="text-sm text-slate-600">
                      {format(parseISO(task.dueDate), 'MMM d, yyyy')}
                    </span>
                  </div>

                  <div className="w-1/6 flex justify-end">
                    <select
                      value={task.status}
                      onChange={(e) => updateTaskStatus(task.id, e.target.value as TaskStatus)}
                      className={cn(
                        "text-xs font-semibold rounded-md border py-1.5 pl-2 pr-6 cursor-pointer appearance-none bg-no-repeat transition-colors",
                        task.status === 'Done' ? "bg-green-50 text-green-700 border-green-200" :
                        task.status === 'In Progress' ? "bg-blue-50 text-blue-700 border-blue-200" :
                        task.status === 'In Review' ? "bg-purple-50 text-purple-700 border-purple-200" :
                        "bg-slate-50 text-slate-700 border-slate-200",
                        "focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      )}
                      style={{
                         backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                         backgroundPosition: `right 0.2rem center`,
                         backgroundSize: `1.5em 1.5em`
                      }}
                    >
                      <option value="Todo">Todo</option>
                      <option value="In Progress">In Progress</option>
                      <option value="In Review">In Review</option>
                      <option value="Done">Done</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
