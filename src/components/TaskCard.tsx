import React from 'react';
import { Task } from '../lib/types';
import { USERS } from '../lib/mockData';
import { useBoardStore } from '../lib/store';
import { isToday, isPast, differenceInDays, parseISO } from 'date-fns';
import { cn } from './Header';
import { Clock } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  isDragging?: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, isDragging }) => {
  const activeUsers = useBoardStore(state => state.activeUsers);
  const viewingUsers = activeUsers.filter(u => u.taskId === task.id)
    .map(u => USERS.find(x => x.id === u.userId)!)
    .filter(Boolean);

  const assignee = task.assigneeId ? USERS.find(u => u.id === task.assigneeId) : null;
  
  const dueDate = parseISO(task.dueDate);
  const _isToday = isToday(dueDate);
  const daysOverdue = isPast(dueDate) && !_isToday ? differenceInDays(new Date(), dueDate) : 0;
  
  let dateText = dueDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  let dateColor = "text-slate-500 bg-slate-100";
  
  if (_isToday) {
    dateText = "Due Today";
    dateColor = "text-orange-600 bg-orange-100 border border-orange-200";
  } else if (daysOverdue > 7) {
    dateText = `${daysOverdue} days overdue`;
    dateColor = "text-red-600 bg-red-100 border border-red-200 font-bold";
  } else if (daysOverdue > 0) {
    dateColor = "text-red-500 bg-red-50 border border-red-100";
  }

  const getPriorityColor = (p: string) => {
    switch(p) {
      case 'Critical': return 'bg-red-500';
      case 'High': return 'bg-orange-500';
      case 'Medium': return 'bg-yellow-500';
      case 'Low': return 'bg-blue-400';
      default: return 'bg-slate-400';
    }
  };

  return (
    <div 
      className={cn(
        "group bg-white border border-slate-200 rounded-lg p-3 sm:p-4 shadow-sm relative transition-all duration-200",
        isDragging ? "opacity-40 shadow-xl scale-105 border-blue-400 rotate-1" : "hover:border-slate-300 hover:shadow-md cursor-grab active:cursor-grabbing"
      )}
    >
      <div className="flex justify-between items-start mb-2 gap-2">
        <div className="flex gap-2">
          <div className={cn("w-2 h-2 mt-1.5 rounded-full shrink-0", getPriorityColor(task.priority))} title={`Priority: ${task.priority}`} />
          <h4 className="text-sm font-semibold text-slate-800 leading-snug line-clamp-2">{task.title}</h4>
        </div>
      </div>

      <div className="flex items-center justify-between mt-4">
        <div className={cn("flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium tracking-wide", dateColor)}>
          <Clock size={10} />
          {dateText}
        </div>
        
        <div className="flex items-center gap-2">
          {viewingUsers.length > 0 && (
            <div className="flex -space-x-1.5">
              {viewingUsers.map((u, i) => {
                if (i > 1) return null; // cap at 2 and show +1
                return (
                  <div key={i} className={cn("w-5 h-5 rounded-full ring-1 ring-white flex items-center justify-center text-[8px] font-bold text-white z-10", u.color)}>
                    {u.initials}
                  </div>
                )
              })}
              {viewingUsers.length > 2 && (
                <div className="w-5 h-5 rounded-full bg-slate-200 ring-1 ring-white flex items-center justify-center text-[8px] font-bold text-slate-600 z-10">
                  +{viewingUsers.length - 2}
                </div>
              )}
            </div>
          )}
          
          {assignee ? (
            <div className={cn("w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold text-white shadow-sm", assignee.color)} title={`Assignee: ${assignee.name}`}>
              {assignee.initials}
            </div>
          ) : (
            <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 border-dashed flex items-center justify-center text-slate-400 text-xs shadow-sm" title="Unassigned">
              -
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
