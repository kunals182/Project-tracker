import { useEffect } from 'react';
import { useBoardStore } from './store';
import { BoardFilters, TaskStatus, TaskPriority } from './types';

// Converts URLSearchParams back to Partial<BoardFilters>
const parseParams = (params: URLSearchParams): Partial<BoardFilters> => {
  return {
    status: params.getAll('status') as TaskStatus[],
    priority: params.getAll('priority') as TaskPriority[],
    assignee: params.getAll('assignee'),
    dateFrom: params.get('dateFrom'),
    dateTo: params.get('dateTo'),
  };
};

export const useUrlSync = () => {
  const filters = useBoardStore(state => state.filters);
  const setFilters = useBoardStore(state => state.setFilters);

  // Read initial from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlFilters = parseParams(params);
    // Merge if any exists
    if (Object.keys(urlFilters).some(k => {
      const val = urlFilters[k as keyof typeof urlFilters];
      return val && (Array.isArray(val) ? val.length > 0 : true);
    })) {
       setFilters(urlFilters);
    }
  }, [setFilters]);

  // Write changes to URL
  useEffect(() => {
    const params = new URLSearchParams();
    
    if (filters.status.length) filters.status.forEach(s => params.append('status', s));
    if (filters.priority.length) filters.priority.forEach(p => params.append('priority', p));
    if (filters.assignee.length) filters.assignee.forEach(a => params.append('assignee', a));
    if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.set('dateTo', filters.dateTo);

    const newUrl = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}`;
    window.history.replaceState({}, '', newUrl);
  }, [filters]);
};
