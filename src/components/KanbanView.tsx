import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useBoardStore } from '../lib/store';
import { Task, TaskStatus } from '../lib/types';
import { TaskCard } from './TaskCard';
import { cn } from './Header';
import { ClipboardList } from 'lucide-react';

interface DragState {
  id: string;
  sourceStatus: TaskStatus;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  width: number;
  height: number;
  cardRef?: HTMLElement;
  isSnappingBack?: boolean;
}

export const KanbanView: React.FC<{ tasks: Task[] }> = ({ tasks }) => {
  const STATUSES: TaskStatus[] = ['Todo', 'In Progress', 'In Review', 'Done'];
  const moveTaskPosition = useBoardStore(state => state.moveTaskPosition);

  const [dragState, setDragState] = useState<DragState | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<TaskStatus | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const columnsRef = useRef<Record<TaskStatus, HTMLDivElement | null>>({
    Todo: null,
    'In Progress': null,
    'In Review': null,
    Done: null,
  });

  const getCategorizedTasks = () => {
    const categorized = {
      Todo: [] as Task[],
      'In Progress': [] as Task[],
      'In Review': [] as Task[],
      Done: [] as Task[]
    };
    tasks.forEach(t => {
      // hiding the actively dragged item from its normal pos
      if (dragState?.id !== t.id || dragState.isSnappingBack) {
        categorized[t.status].push(t);
      }
    });
    return categorized;
  };

  const cats = getCategorizedTasks();

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, task: Task) => {
    // only left clicks
    if (e.button !== 0) return;
    
    // Prevent default scroll behavior on touch
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);

    const rect = target.getBoundingClientRect();

    setDragState({
      id: task.id,
      sourceStatus: task.status,
      startX: e.clientX - rect.left,
      startY: e.clientY - rect.top,
      currentX: rect.left,
      currentY: rect.top,
      width: rect.width,
      height: rect.height,
      cardRef: target
    });
    setDragOverStatus(task.status);
    
    e.stopPropagation();
  };

  const handlePointerMove = useCallback((e: PointerEvent) => {
    if (!dragState || dragState.isSnappingBack) return;

    setDragState(prev => prev ? {
      ...prev,
      currentX: e.clientX - prev.startX,
      currentY: e.clientY - prev.startY
    } : null);

    // finding where we are dragging over
    // using elementFromPoint to check which column is underneath
    const elUnderCursor = document.elementFromPoint(e.clientX, e.clientY);
    const colEl = elUnderCursor?.closest('[data-status]');
    
    if (colEl) {
      const status = colEl.getAttribute('data-status') as TaskStatus;
      setDragOverStatus(status);

      const cards = Array.from(colEl.querySelectorAll('[data-task-card]')) as HTMLElement[];
      let newIndex = cards.length;
      
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const rect = card.getBoundingClientRect();
        const middleY = rect.top + rect.height / 2;
        if (e.clientY < middleY) {
          newIndex = i;
          break;
        }
      }
      setDragOverIndex(newIndex);
    } else {
      setDragOverStatus(null);
      setDragOverIndex(null);
    }
  }, [dragState]);

  const handlePointerUp = useCallback(() => {
    if (!dragState || dragState.isSnappingBack) return;

    if (dragOverStatus && (dragOverStatus !== dragState.sourceStatus || dragOverIndex !== null)) {
      moveTaskPosition(
        dragState.id, 
        dragOverStatus, 
        dragOverIndex !== null ? dragOverIndex : cats[dragOverStatus].length
      );
      setDragState(null);
      setDragOverStatus(null);
      setDragOverIndex(null);
    } else {
      // snap back
      setDragState(prev => prev ? { ...prev, isSnappingBack: true } : null);
      setTimeout(() => {
        setDragState(null);
        setDragOverStatus(null);
        setDragOverIndex(null);
      }, 300); // 300ms transition
    }
  }, [dragState, dragOverStatus, dragOverIndex, moveTaskPosition, cats]);

  useEffect(() => {
    if (dragState && !dragState.isSnappingBack) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
    }
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [dragState, handlePointerMove, handlePointerUp]);

  const getStatusColor = (s: TaskStatus) => {
    switch(s) {
      case 'Todo': return 'bg-slate-200 text-slate-700';
      case 'In Progress': return 'bg-blue-100 text-blue-700';
      case 'In Review': return 'bg-purple-100 text-purple-700';
      case 'Done': return 'bg-green-100 text-green-700';
    }
  };

  const draggingTask = draggedTaskObject();
  function draggedTaskObject() {
    if (!dragState) return null;
    return tasks.find(t => t.id === dragState.id);
  }

  return (
    <div className="flex h-full items-start gap-4 sm:gap-6 overflow-x-auto pb-4 px-2" style={{ touchAction: dragState ? 'none' : 'auto' }}>
      {STATUSES.map(status => {
        const columnTasks = cats[status];
        const isOver = dragOverStatus === status && dragState && !dragState.isSnappingBack;

        return (
          <div 
            key={status}
            data-status={status}
            ref={el => columnsRef.current[status] = el}
            className={cn(
              "flex-shrink-0 w-80 sm:w-80 flex flex-col max-h-full bg-slate-100/50 rounded-xl transition-colors duration-200 border border-transparent",
              isOver && "bg-slate-200/50 border-slate-300"
            )}
          >
            <div className="px-4 py-3 flex items-center justify-between sticky top-0 z-10 pointer-events-none">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                {status}
                <span className={cn("px-2 py-0.5 rounded-full text-xs font-bold", getStatusColor(status))}>
                  {columnTasks.length + (dragState && isOver ? 1 : 0)}
                </span>
              </h3>
            </div>

            <div className="flex-1 overflow-y-auto min-h-[150px] p-2 space-y-3 relative custom-scrollbar">
              
              {columnTasks.length === 0 && (!dragState || !isOver) && (
                <div className="h-28 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-lg mx-2 mt-2 pointer-events-none">
                  <ClipboardList size={24} className="mb-2 opacity-50" />
                  <span className="text-sm font-medium">No tasks</span>
                </div>
              )}

              {columnTasks.map((task, index) => {
                const renderPlaceholder = isOver && dragState && dragOverIndex === index;
                
                return (
                  <React.Fragment key={task.id}>
                    {renderPlaceholder && (
                      <div 
                        className="rounded-lg bg-blue-50/50 border-2 border-dashed border-blue-300 transition-all duration-200 mx-1"
                        style={{ height: dragState.height }}
                      />
                    )}
                    <div
                      data-task-card
                      onPointerDown={(e) => handlePointerDown(e, task)}
                      style={{
                         touchAction: 'none',
                         opacity: dragState?.isSnappingBack && dragState.id === task.id ? 0 : 1
                      }}
                    >
                      <TaskCard task={task} />
                    </div>
                  </React.Fragment>
                );
              })}

              {isOver && dragState && dragOverIndex === columnTasks.length && (
                <div 
                  className="rounded-lg bg-blue-50/50 border-2 border-dashed border-blue-300 transition-all duration-200 mx-1"
                  style={{ height: dragState.height }}
                />
              )}
            </div>
          </div>
        )
      })}

      {/* Ghost Card for Dragging */}
      {dragState && draggingTask && (
        <div 
          className={cn(
            "fixed pointer-events-none z-50",
            dragState.isSnappingBack ? "transition-all duration-300 ease-out" : ""
          )}
          style={{
            width: dragState.width,
            height: dragState.height,
            left: dragState.currentX,
            top: dragState.currentY,
            transform: dragState.isSnappingBack ? 'scale(1) rotate(0)' : 'scale(1.05) rotate(2deg)',
            opacity: dragState.isSnappingBack ? 0 : 0.9,
          }}
        >
          <TaskCard task={draggingTask} isDragging={!dragState.isSnappingBack} />
        </div>
      )}
    </div>
  );
};
