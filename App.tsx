
import React, { useState, useEffect } from 'react';
import { Plus, Calendar, Sparkles, ListTodo } from 'lucide-react';
import { Task, SubTask } from './types';
import { TaskItem } from './components/TaskItem';
import { breakDownTaskWithGemini } from './services/geminiService';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('smartlist-tasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Persist to LocalStorage
  useEffect(() => {
    localStorage.setItem('smartlist-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim()) return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      title: inputValue.trim(),
      completed: false,
      createdAt: Date.now(),
      subtasks: []
    };

    setTasks([newTask, ...tasks]);
    setInputValue('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => {
      if (t.id !== id) return t;
      const isCompleted = !t.completed;
      return { 
        ...t, 
        completed: isCompleted,
        completedAt: isCompleted ? Date.now() : undefined
      };
    }));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const toggleSubTask = (taskId: string, subTaskId: string) => {
    setTasks(tasks.map(t => {
      if (t.id !== taskId) return t;
      return {
        ...t,
        subtasks: t.subtasks.map(st => 
          st.id === subTaskId ? { ...st, completed: !st.completed } : st
        )
      };
    }));
  };

  const expandTaskWithAI = async (taskId: string, title: string) => {
    // Set loading state
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, isExpanding: true } : t));
    setError(null);

    try {
      const steps = await breakDownTaskWithGemini(title);
      
      if (steps.length === 0) {
        setError("A IA não conseguiu gerar subtarefas. Tente algo mais específico.");
        return;
      }

      const newSubtasks: SubTask[] = steps.map(step => ({
        id: crypto.randomUUID(),
        title: step,
        completed: false
      }));

      setTasks(prev => prev.map(t => 
        t.id === taskId 
          ? { ...t, subtasks: [...t.subtasks, ...newSubtasks], isExpanding: false } 
          : t
      ));

    } catch (err) {
      console.error(err);
      setError("Falha ao conectar com a IA. Verifique sua chave de API ou conexão.");
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, isExpanding: false } : t));
    }
  };

  // Stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary-600">
            <ListTodo size={28} strokeWidth={2.5} />
            <h1 className="text-xl font-bold tracking-tight text-slate-900">SmartList <span className="text-primary-500">AI</span></h1>
          </div>
          <div className="text-sm font-medium text-slate-500">
            {completedTasks}/{totalTasks} Feitas
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        
        {/* Input Area */}
        <div className="mb-8">
          <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 focus-within:ring-2 focus-within:ring-primary-500/20 focus-within:border-primary-500 transition-all">
            <form onSubmit={addTask} className="flex items-center gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="O que você precisa fazer hoje?"
                className="flex-grow px-4 py-3 text-lg bg-transparent outline-none placeholder:text-slate-400"
              />
              <button
                type="submit"
                disabled={!inputValue.trim()}
                className="bg-primary-600 hover:bg-primary-700 text-white p-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Adicionar tarefa"
              >
                <Plus size={24} />
              </button>
            </form>
          </div>
          <div className="mt-3 flex items-center gap-4 text-xs text-slate-500 px-2">
            <div className="flex items-center gap-1">
              <Calendar size={14} />
              <span>{new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
            </div>
            <div className="flex items-center gap-1 text-purple-600">
              <Sparkles size={14} />
              <span>Dica: Use o botão mágico para quebrar tarefas grandes</span>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl text-sm border border-red-100 flex justify-between items-center">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-red-500 font-bold hover:text-red-800">&times;</button>
          </div>
        )}

        {/* Empty State */}
        {tasks.length === 0 && (
          <div className="text-center py-20">
            <div className="bg-slate-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
              <ListTodo size={40} />
            </div>
            <h3 className="text-lg font-semibold text-slate-700 mb-2">Tudo limpo por aqui!</h3>
            <p className="text-slate-500 max-w-xs mx-auto">Adicione uma tarefa acima para começar a organizar o seu dia.</p>
          </div>
        )}

        {/* Task List */}
        <div className="space-y-4">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={toggleTask}
              onDelete={deleteTask}
              onExpandAI={expandTaskWithAI}
              onToggleSubTask={toggleSubTask}
            />
          ))}
        </div>

      </main>
    </div>
  );
};

export default App;
