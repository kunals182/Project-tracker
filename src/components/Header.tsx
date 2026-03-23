import React, { useEffect } from 'react';
import { useBoardStore, ViewType } from '../lib/store';
import { USERS } from '../lib/mockData';
import { LayoutDashboard, ListTodo, Calendar } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const AvatarGroups = () => {
  const activeUsers = useBoardStore(state => state.activeUsers);
  
  // Unique users viewing
  const viewingUsers = [...new Set(activeUsers.map(u => u.userId))]
    .map(id => USERS.find(u => u.id === id)!)
    .filter(Boolean);

  if (!viewingUsers.length) return null;

  return (
    <div className="flex items-center gap-3">
      <div className="flex -space-x-2 overflow-hidden">
        {viewingUsers.map((user) => (
          <div
            key={user.id}
            title={`${user.name} is viewing`}
            className={cn("inline-flex items-center justify-center h-8 w-8 rounded-full ring-2 ring-white text-xs font-bold text-white", user.color)}
          >
            {user.initials}
          </div>
        ))}
      </div>
      <span className="text-sm text-slate-500 font-medium whitespace-nowrap hidden sm:inline-block">
        {viewingUsers.length} people viewing
      </span>
    </div>
  );
};

export const Header: React.FC = () => {
  const currentView = useBoardStore(state => state.view);
  const setView = useBoardStore(state => state.setView);
  const simulateCollaboration = useBoardStore(state => state.simulateCollaboration);

  // Start simulation heartbeat
  useEffect(() => {
    const interval = setInterval(() => {
      simulateCollaboration();
    }, 5000);
    return () => clearInterval(interval);
  }, [simulateCollaboration]);

  const views: { id: ViewType; label: string; icon: React.FC<any> }[] = [
    { id: 'kanban', label: 'Kanban', icon: LayoutDashboard },
    { id: 'list', label: 'List', icon: ListTodo },
    { id: 'timeline', label: 'Timeline', icon: Calendar },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-border sm:h-16 h-auto p-4 sm:p-0">
      <div className="h-full max-w-[1600px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        
        <div className="flex items-center gap-4">
          <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">P</span>
          </div>
          <h1 className="text-xl font-semibold text-slate-900 tracking-tight">Project Tracker</h1>
        </div>

        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg w-full sm:w-auto">
          {views.map(v => {
            const Icon = v.icon;
            const active = currentView === v.id;
            return (
              <button
                key={v.id}
                onClick={() => setView(v.id)}
                className={cn(
                  "flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-1.5 text-sm font-medium rounded-md transition-all",
                  active ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900 hover:bg-slate-200"
                )}
              >
                <Icon size={16} />
                <span className="hidden sm:inline-block">{v.label}</span>
              </button>
            )
          })}
        </div>

        <div className="hidden sm:flex items-center gap-4">
          <AvatarGroups />
        </div>
      </div>
    </header>
  );
};
