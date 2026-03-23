import React, { useMemo } from 'react';
import { Task, TaskPriority } from '../lib/types';
import { parseISO, startOfMonth, endOfMonth, eachDayOfInterval, format, isToday, differenceInDays, startOfDay, isBefore } from 'date-fns';
import { cn } from './Header';

export const TimelineView: React.FC<{ tasks: Task[] }> = ({ tasks }) => {
  const today = startOfDay(new Date());
  
  // Set the view boundary: current month
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  const DAY_WIDTH = 40; // px
  
  const getPriorityColor = (p: TaskPriority) => {
    if (p === 'Critical') return 'bg-red-500 hover:bg-red-600 border-red-600 text-white';
    if (p === 'High') return 'bg-orange-500 hover:bg-orange-600 border-orange-600 text-white';
    if (p === 'Medium') return 'bg-yellow-400 hover:bg-yellow-500 border-yellow-500 text-yellow-900';
    return 'bg-blue-400 hover:bg-blue-500 border-blue-500 text-white';
  };

  // Sort tasks by start date so they render in a logical waterfall
  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      const startA = a.startDate ? parseISO(a.startDate).getTime() : parseISO(a.dueDate).getTime();
      const startB = b.startDate ? parseISO(b.startDate).getTime() : parseISO(b.dueDate).getTime();
      return startA - startB;
    });
  }, [tasks]);

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      
      {/* Month Header */}
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between sticky left-0 z-20">
        <h2 className="text-lg font-bold text-slate-800">
          {format(today, 'MMMM yyyy')}
        </h2>
      </div>

      <div className="flex-1 overflow-auto custom-scrollbar relative">
        <div style={{ width: daysInMonth.length * DAY_WIDTH, minWidth: '100%', paddingBottom: '2rem' }}>
          
          {/* Days Header */}
          <div className="flex border-b border-slate-200 sticky top-0 bg-white z-10">
            {daysInMonth.map((day, i) => {
              const _isToday = isToday(day);
              return (
                <div 
                  key={i} 
                  className={cn(
                    "flex flex-col items-center justify-center py-2 border-r border-slate-100 flex-shrink-0 text-xs font-medium",
                    _isToday ? "bg-blue-50/50 text-blue-700" : "text-slate-500"
                  )}
                  style={{ width: DAY_WIDTH }}
                >
                  <span className="opacity-60">{format(day, 'E')[0]}</span>
                  <span className={cn("inline-flex items-center justify-center w-6 h-6 rounded-full mt-0.5", _isToday && "bg-blue-600 text-white")}>
                    {format(day, 'd')}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Today vertical line */}
          {daysInMonth.map((day, i) => {
            if (isToday(day)) {
               return (
                 <div 
                   key={`today-line-${i}`}
                   className="absolute top-0 bottom-0 border-l-2 border-blue-500 z-0 pointer-events-none opacity-30"
                   style={{ left: i * DAY_WIDTH + (DAY_WIDTH / 2) }}
                 />
               );
            }
            return null;
          })}

          {/* Grid columns */}
          <div className="absolute top-0 bottom-0 left-0 right-0 flex pointer-events-none z-0">
            {daysInMonth.map((_, i) => (
              <div key={`grid-${i}`} className="border-r border-slate-100 h-full" style={{ width: DAY_WIDTH, flexShrink: 0 }} />
            ))}
          </div>

          {/* Task Bars */}
          <div className="pt-4 pb-10 flex flex-col gap-3 px-1 relative z-10 w-full overflow-hidden">
            {sortedTasks.map(task => {
              const end = startOfDay(parseISO(task.dueDate));
              const start = task.startDate ? startOfDay(parseISO(task.startDate)) : end;
              
              // Only render if it overlaps with month
              if (isBefore(end, monthStart) || isBefore(monthEnd, start)) {
                return null;
              }

              // Calculate start position relative to monthStart
              const startOffsetDays = differenceInDays(start, monthStart);
              const durationDays = differenceInDays(end, start) + 1; // +1 to include both ends
              
              let left = startOffsetDays * DAY_WIDTH;
              let width = durationDays * DAY_WIDTH;

              // Cap the bar visually to avoid horizontal scrolling way off to infinity
              if (left < 0) {
                width += left; // reduce width by the offscreen amount
                left = 0;
              }
              if (left + width > daysInMonth.length * DAY_WIDTH) {
                width = (daysInMonth.length * DAY_WIDTH) - left;
              }

              // Apply 4px gap and radius for aesthetic
              return (
                <div key={task.id} className="relative h-7 group w-full flex items-center">
                  <div 
                    className={cn(
                      "absolute h-6 rounded border shadow-sm flex items-center px-2 text-xs font-semibold cursor-pointer truncate transition-transform group-hover:scale-[1.01] group-hover:z-20",
                      getPriorityColor(task.priority)
                    )}
                    style={{ 
                      left: `${left + 2}px`, 
                      width: `${Math.max(width - 4, DAY_WIDTH - 4)}px`,
                    }}
                    title={`${task.title} (${task.priority})`}
                  >
                    <span className="truncate">{task.title}</span>
                  </div>
                </div>
              );
            })}

            {sortedTasks.length === 0 && (
              <div className="ml-8 mt-10 text-slate-500">No tasks within this month.</div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
