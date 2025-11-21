
import React from 'react';
import { Task, SubTask } from '../types';
import { Check, Trash2, Sparkles, ChevronDown, ChevronUp, Loader2, Calendar, Clock } from 'lucide-react';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onExpandAI: (id: string, title: string) => void;
  onToggleSubTask: (taskId: string, subTaskId: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggle,
  onDelete,
  onExpandAI,
  onToggleSubTask
}) => {
  const [showSubtasks, setShowSubtasks] = React.useState(true);

  const hasSubtasks = task.subtasks && task.subtasks.length > 0;
  const completedSubtasks = task.subtasks.filter(st => st.completed).length;
  const totalSubtasks = task.subtasks.length;
  const progress = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  // Date Formatting Helpers
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit'
    });
  };

  const getDaysActive = () => {
    const start = task.createdAt;
    const end = task.completed && task.completedAt ? task.completedAt : Date.now();
    const diffTime = Math.abs(end - start);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Hoje";
    if (diffDays === 1) return "1 dia";
    return `${diffDays} dias`;
  };

  return (
    <div className={`group bg-white rounded-xl p-4 shadow-sm border border-slate-100 transition-all duration-200 hover:shadow-md ${task.completed ? 'opacity-75' : ''}`}>
      <div className="flex items-start gap-3">
        <button
          onClick={() => onToggle(task.id)}
          className={`mt-1 flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
            task.completed
              ? 'bg-green-500 border-green-500 text-white'
              : 'border-slate-300 hover:border-primary-500 text-transparent'
          }`}
          aria-label="Concluir tarefa"
        >
          <Check size={14} strokeWidth={3} />
        </button>

        <div className="flex-grow min-w-0">
          <div className="flex justify-between items-start">
            <div className="flex flex-col">
              <span
                className={`text-lg font-medium text-slate-800 break-words transition-all ${
                  task.completed ? 'line-through text-slate-400' : ''
                }`}
              >
                {task.title}
              </span>

              {/* Meta Information (Dates & Counter) */}
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-[11px] leading-4 text-slate-400 font-medium">
                <div className="flex items-center gap-1">
                  <Calendar size={10} />
                  <span>Criado: {formatDate(task.createdAt)}</span>
                </div>

                {task.completed && task.completedAt ? (
                  <div className="flex items-center gap-1 text-green-600/80">
                    <Check size={10} />
                    <span>Concluído: {formatDate(task.completedAt)}</span>
                  </div>
                ) : (
                  <div className={`flex items-center gap-1 ${getDaysActive() !== 'Hoje' ? 'text-amber-600/80' : ''}`}>
                    <Clock size={10} />
                    <span>Ativo: {getDaysActive()}</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-1 ml-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity self-start">
              {!task.completed && !hasSubtasks && (
                <button
                  onClick={() => onExpandAI(task.id, task.title)}
                  disabled={task.isExpanding}
                  className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors disabled:opacity-50"
                  title="Usar IA para criar subtarefas"
                >
                  {task.isExpanding ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Sparkles size={18} />
                  )}
                </button>
              )}
              <button
                onClick={() => onDelete(task.id)}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                title="Excluir tarefa"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>

          {/* Progress Bar for Subtasks */}
          {hasSubtasks && (
            <div className="mt-3">
               <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span>{progress}% concluído</span>
                <button 
                  onClick={() => setShowSubtasks(!showSubtasks)}
                  className="flex items-center gap-1 hover:text-primary-600"
                >
                  {completedSubtasks}/{totalSubtasks} etapas
                  {showSubtasks ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                </button>
               </div>
               <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                 <div 
                    className="bg-primary-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                 />
               </div>
            </div>
          )}
        </div>
      </div>

      {/* Subtasks List */}
      {hasSubtasks && showSubtasks && (
        <div className="mt-4 pl-9 space-y-2 border-l-2 border-slate-100 ml-3">
          {task.subtasks.map((subtask) => (
            <div key={subtask.id} className="flex items-center gap-3 group/sub pl-2">
              <button
                onClick={() => onToggleSubTask(task.id, subtask.id)}
                className={`flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                  subtask.completed
                    ? 'bg-slate-400 border-slate-400 text-white'
                    : 'border-slate-300 hover:border-primary-500'
                }`}
              >
                {subtask.completed && <Check size={10} strokeWidth={3} />}
              </button>
              <span className={`text-sm text-slate-600 ${subtask.completed ? 'line-through text-slate-400' : ''}`}>
                {subtask.title}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
