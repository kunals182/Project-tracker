import React from 'react';
import { useBoardStore } from '../lib/store';
import { USERS } from '../lib/mockData';
import { TaskStatus, TaskPriority } from '../lib/types';
import { X, Filter as FilterIcon } from 'lucide-react';
import { cn } from './Header';

export const FilterBar: React.FC = () => {
  const filters = useBoardStore(state => state.filters);
  const setFilters = useBoardStore(state => state.setFilters);

  const STATUSES: TaskStatus[] = ['Todo', 'In Progress', 'In Review', 'Done'];
  const PRIORITIES: TaskPriority[] = ['Critical', 'High', 'Medium', 'Low'];

  const toggleStatus = (s: TaskStatus) => {
    const newStatus = filters.status.includes(s) 
      ? filters.status.filter(x => x !== s) 
      : [...filters.status, s];
    setFilters({ status: newStatus });
  };

  const togglePriority = (p: TaskPriority) => {
    const newPrio = filters.priority.includes(p)
      ? filters.priority.filter(x => x !== p)
      : [...filters.priority, p];
    setFilters({ priority: newPrio });
  };

  const toggleAssignee = (uId: string) => {
    const newAssignees = filters.assignee.includes(uId)
      ? filters.assignee.filter(x => x !== uId)
      : [...filters.assignee, uId];
    setFilters({ assignee: newAssignees });
  };

  const activeFiltersCount = filters.status.length + filters.priority.length + filters.assignee.length + (filters.dateFrom ? 1 : 0) + (filters.dateTo ? 1 : 0);

  const clearAll = () => {
    setFilters({ status: [], priority: [], assignee: [], dateFrom: null, dateTo: null });
  };

  return (
    <div className="bg-white border-b border-border py-4 px-4 sm:px-6">
      <div className="max-w-[1600px] mx-auto flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-4">
          
          <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
            <FilterIcon size={16} /> Filters
          </div>

          <div className="h-6 w-px bg-slate-200 mx-2 hidden sm:block"></div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-slate-500 mr-1 uppercase font-semibold">Status</span>
            {STATUSES.map(s => (
              <button
                key={s}
                onClick={() => toggleStatus(s)}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium rounded-full border transition-colors",
                  filters.status.includes(s) ? "bg-slate-800 text-white border-slate-800" : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                )}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="h-6 w-px bg-slate-200 mx-2 hidden lg:block"></div>

          {/* Priority Filter */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-slate-500 mr-1 uppercase font-semibold">Priority</span>
            {PRIORITIES.map(p => {
              const isActive = filters.priority.includes(p);
              let activeColor = "";
              if (isActive) {
                if (p === 'Critical') activeColor = "bg-red-600 text-white border-red-600";
                else if (p === 'High') activeColor = "bg-orange-500 text-white border-orange-500";
                else if (p === 'Medium') activeColor = "bg-yellow-500 text-white border-yellow-500";
                else activeColor = "bg-blue-500 text-white border-blue-500";
              }
              return (
                <button
                  key={p}
                  onClick={() => togglePriority(p)}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium rounded-full border transition-colors",
                    isActive ? activeColor : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                  )}
                >
                  {p}
                </button>
              )
            })}
          </div>

          <div className="h-6 w-px bg-slate-200 mx-2 hidden lg:block"></div>

          {/* Assignee Filter */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-slate-500 mr-1 uppercase font-semibold">Assignee</span>
            {USERS.map(u => (
               <button
                 key={u.id}
                 onClick={() => toggleAssignee(u.id)}
                 title={u.name}
                 className={cn(
                   "h-7 w-7 rounded-full text-[10px] font-bold flex items-center justify-center transition-all ring-2 ring-offset-1",
                   filters.assignee.includes(u.id) ? `ring-blue-600 ${u.color} text-white` : "ring-transparent bg-slate-100 text-slate-500 hover:bg-slate-200"
                 )}
               >
                 {u.initials}
               </button>
            ))}
          </div>

        </div>

        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 uppercase font-semibold">Due Date</span>
              <input 
                type="date"
                value={filters.dateFrom || ''}
                onChange={e => setFilters({ dateFrom: e.target.value || null })}
                className="text-sm px-2 py-1 rounded border border-slate-200 focus:outline-none focus:border-blue-500"
              />
              <span className="text-slate-400 text-xs text-center">—</span>
              <input 
                type="date"
                value={filters.dateTo || ''}
                onChange={e => setFilters({ dateTo: e.target.value || null })}
                className="text-sm px-2 py-1 rounded border border-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
          
          {activeFiltersCount > 0 && (
            <button 
              onClick={clearAll}
              className="px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded flex items-center gap-1.5 transition-colors"
            >
              <X size={14} /> Clear {activeFiltersCount} filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
