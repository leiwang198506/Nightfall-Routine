import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import confetti from 'canvas-confetti';
import { 
  Moon, 
  CheckCircle2, 
  Circle, 
  Flame, 
  Sparkles,
  Trophy,
  Plus,
  Trash2,
  GripVertical,
  X,
  ChevronLeft,
  ChevronRight,
  Edit2
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface RoutineItem {
  id: string;
  text: string;
  completed: boolean;
}

const DEFAULT_ROUTINE: RoutineItem[] = [
  { id: '1', text: 'Shower + teeth', completed: false },
  { id: '2', text: 'Make the bed', completed: false },
  { id: '3', text: 'Talking to Mom', completed: false },
  { id: '4', text: "Brush Mimi's teeth", completed: false },
  { id: '5', text: 'Journal', completed: false },
  { id: '6', text: 'Read 10 min', completed: false },
  { id: '7', text: 'No screens 30m before bed', completed: false },
];

export default function App() {
  const [items, setItems] = useState<RoutineItem[]>(() => {
    const saved = localStorage.getItem('nightfall_routine_items');
    return saved ? JSON.parse(saved) : DEFAULT_ROUTINE;
  });

  const [streak, setStreak] = useState<number>(() => {
    const saved = localStorage.getItem('nightfall_routine_streak');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [history, setHistory] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem('nightfall_routine_history');
    return saved ? JSON.parse(saved) : {};
  });

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [calendarViewDate, setCalendarViewDate] = useState(new Date());

  const [isEditingStreak, setIsEditingStreak] = useState(false);
  const [tempStreakValue, setTempStreakValue] = useState('');

  const [isCelebrating, setIsCelebrating] = useState(false);
  const [newItemText, setNewItemText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  useEffect(() => {
    localStorage.setItem('nightfall_routine_items', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('nightfall_routine_streak', streak.toString());
  }, [streak]);

  useEffect(() => {
    localStorage.setItem('nightfall_routine_history', JSON.stringify(history));
  }, [history]);

  const allCompleted = items.length > 0 && items.every(item => item.completed);

  const triggerFireworks = useCallback(() => {
    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      // Side cannons
      confetti({
        ...defaults,
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#f97316', '#fb923c', '#fdba74']
      });
      confetti({
        ...defaults,
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#f97316', '#fb923c', '#fdba74']
      });
    }, 250);
  }, []);

  const playItemSound = useCallback(() => {
    const audio = new Audio(`${import.meta.env.BASE_URL}each_item_sound.mp3`);
    audio.volume = 0.4;
    audio.play().catch(err => console.warn("Item sound blocked:", err));
  }, []);

  const playCompleteSound = useCallback(() => {
    const audio = new Audio(`${import.meta.env.BASE_URL}complete_sound.mp3`);
    audio.volume = 0.6;
    audio.play().catch(err => console.warn("Complete sound blocked:", err));
  }, []);

  const handleToggle = (id: string) => {
    setItems(prev => {
      const itemToToggle = prev.find(item => item.id === id);
      if (itemToToggle && !itemToToggle.completed) {
        playItemSound();
      }
      return prev.map(item => 
        item.id === id ? { ...item, completed: !item.completed } : item
      );
    });
  };

  const handleCompleteAll = () => {
    if (allCompleted && !isCelebrating) {
      setIsCelebrating(true);
      setStreak(prev => prev + 1);
      
      const today = new Date().toISOString().split('T')[0];
      setHistory(prev => ({ ...prev, [today]: true }));
      
      triggerFireworks();
      // Initial big burst
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        zIndex: 100
      });
      playCompleteSound();
      
      // Auto-reset after celebration
      setTimeout(() => {
        setIsCelebrating(false);
        setItems(prev => prev.map(item => ({ ...item, completed: false })));
      }, 6000);
    }
  };

  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    const newItem: RoutineItem = {
      id: Math.random().toString(36).substr(2, 9),
      text: newItemText.trim(),
      completed: false
    };
    setItems(prev => [...prev, newItem]);
    setNewItemText('');
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const startEditing = (item: RoutineItem) => {
    setEditingId(item.id);
    setEditingText(item.text);
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingText.trim() || !editingId) return;
    setItems(prev => prev.map(item => 
      item.id === editingId ? { ...item, text: editingText.trim() } : item
    ));
    setEditingId(null);
  };

  const saveStreak = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(tempStreakValue, 10);
    if (!isNaN(val) && val >= 0) {
      setStreak(val);
    }
    setIsEditingStreak(false);
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center p-6 sm:p-12">
      {/* Background Atmosphere */}
      <div className="atmosphere fixed inset-0 pointer-events-none" />
      
      <main className="relative z-10 w-full max-w-md">
        {/* Header */}
        <header className="mb-12 text-center">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1 rounded-full glass mb-4"
          >
            <Moon className="w-4 h-4 text-orange-400" />
            <span className="text-xs font-mono uppercase tracking-widest text-orange-200/80">Nightfall Routine</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-5xl sm:text-6xl font-serif italic mb-2 text-white"
          >
            Rest Well.
          </motion.h1>
          
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-4 text-stone-400"
          >
            {isEditingStreak ? (
              <form onSubmit={saveStreak} className="flex items-center gap-1">
                <input
                  autoFocus
                  type="number"
                  value={tempStreakValue}
                  onChange={(e) => setTempStreakValue(e.target.value)}
                  onBlur={() => setIsEditingStreak(false)}
                  className="w-12 bg-white/10 border-none focus:ring-0 p-0 text-sm font-mono text-orange-400 text-center"
                />
                <span className="text-sm font-mono text-stone-500">Streak</span>
              </form>
            ) : (
              <div className="flex items-center gap-2 group/streak">
                <button 
                  onClick={() => setIsCalendarOpen(true)}
                  className="flex items-center gap-1.5 hover:text-stone-200 transition-colors group"
                >
                  <Flame className={cn("w-4 h-4 transition-colors", streak > 0 ? "text-orange-500" : "text-stone-600")} />
                  <span className="text-sm font-mono group-hover:underline underline-offset-4">{streak} Day Streak</span>
                </button>
                <button 
                  onClick={() => {
                    setTempStreakValue(streak.toString());
                    setIsEditingStreak(true);
                  }}
                  className="opacity-0 group-hover/streak:opacity-100 p-1 hover:bg-white/10 rounded-md transition-all text-stone-600 hover:text-stone-400"
                >
                  <Edit2 className="w-3 h-3" />
                </button>
              </div>
            )}
            <div className="w-1 h-1 rounded-full bg-stone-700" />
            <div className="text-sm font-mono">{items.filter(i => i.completed).length}/{items.length} Done</div>
          </motion.div>
        </header>

        {/* Checklist */}
        <Reorder.Group axis="y" values={items} onReorder={setItems} className="space-y-3 mb-8">
          <AnimatePresence mode="popLayout">
            {items.map((item, index) => (
              <Reorder.Item
                key={item.id}
                value={item}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05 }}
                className={cn(
                  "group flex items-center gap-4 p-4 rounded-2xl glass transition-all duration-300 cursor-pointer",
                  item.completed ? "opacity-50 scale-[0.98]" : "hover:bg-white/10"
                )}
                onClick={() => handleToggle(item.id)}
              >
                <div className="flex items-center gap-3 flex-grow">
                  <div className="text-stone-700 group-hover:text-stone-500 transition-colors cursor-grab active:cursor-grabbing">
                    <GripVertical className="w-4 h-4" />
                  </div>
                  
                  <button className="flex-shrink-0" onClick={(e) => {
                    e.stopPropagation();
                    handleToggle(item.id);
                  }}>
                    {item.completed ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                    ) : (
                      <Circle className="w-6 h-6 text-stone-600 group-hover:text-stone-400 transition-colors" />
                    )}
                  </button>
                  
                  {editingId === item.id ? (
                    <form onSubmit={saveEdit} className="flex-grow" onClick={e => e.stopPropagation()}>
                      <input
                        autoFocus
                        type="text"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        onBlur={() => setEditingId(null)}
                        className="w-full bg-white/10 border-none focus:ring-0 p-0 text-lg text-white"
                      />
                    </form>
                  ) : (
                    <span 
                      onClick={(e) => {
                        e.stopPropagation();
                        startEditing(item);
                      }}
                      className={cn(
                        "flex-grow text-lg transition-all duration-500",
                        item.completed ? "line-through text-stone-500" : "text-stone-200"
                      )}
                    >
                      {item.text}
                    </span>
                  )}
                </div>

                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    removeItem(item.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-2 hover:text-red-400 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </Reorder.Item>
            ))}
          </AnimatePresence>

          {items.length === 0 && (
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-stone-500 py-8 italic"
            >
              No items in your routine yet.
            </motion.p>
          )}
        </Reorder.Group>

        {/* Add New Item */}
        <form onSubmit={addItem} className="relative mb-12">
          <input 
            type="text"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            placeholder="Add a new habit..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 pr-14 focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all placeholder:text-stone-600"
          />
          <button 
            type="submit"
            className="absolute right-2 top-2 bottom-2 aspect-square flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
          >
            <Plus className="w-5 h-5" />
          </button>
        </form>

        {/* Action Buttons */}
        <div className="flex flex-col gap-4">
          <button
            onClick={handleCompleteAll}
            disabled={!allCompleted || isCelebrating}
            className={cn(
              "w-full py-5 rounded-2xl font-semibold text-lg flex items-center justify-center gap-3 transition-all duration-500",
              allCompleted && !isCelebrating
                ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20 hover:scale-[1.02] active:scale-[0.98]"
                : "bg-white/5 text-stone-600 cursor-not-allowed"
            )}
          >
            {isCelebrating ? (
              <>
                <Sparkles className="w-6 h-6 animate-pulse" />
                <span>Celebrating...</span>
              </>
            ) : (
              <>
                <Trophy className={cn("w-6 h-6", allCompleted ? "animate-bounce" : "")} />
                <span>Complete Night</span>
              </>
            )}
          </button>
        </div>
      </main>

      {/* Celebration Overlay */}
      <AnimatePresence>
        {isCelebrating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md text-center p-8"
          >
            <motion.div
              initial={{ scale: 0.5, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.5, y: 20 }}
              className="max-w-sm"
            >
              <div className="w-24 h-24 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-orange-500/50">
                <Trophy className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-4xl font-serif italic text-white mb-4">Well Done!</h2>
              <p className="text-stone-300 mb-8 leading-relaxed">
                You've completed your routine. Your streak is now <span className="text-orange-400 font-bold">{streak}</span> days. Sleep tight!
              </p>
              <div className="flex justify-center gap-2">
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ 
                      scale: [1, 1.2, 1],
                      opacity: [0.5, 1, 0.5]
                    }}
                    transition={{ 
                      repeat: Infinity, 
                      duration: 2, 
                      delay: i * 0.4 
                    }}
                    className="w-2 h-2 rounded-full bg-orange-400"
                  />
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Calendar Modal */}
      <AnimatePresence>
        {isCalendarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl p-4"
            onClick={() => setIsCalendarOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="w-full max-w-sm glass rounded-3xl p-6 overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-serif italic text-white">
                  {calendarViewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                </h3>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setCalendarViewDate(new Date(calendarViewDate.setMonth(calendarViewDate.getMonth() - 1)))}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors text-stone-400 hover:text-white"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setCalendarViewDate(new Date(calendarViewDate.setMonth(calendarViewDate.getMonth() + 1)))}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors text-stone-400 hover:text-white"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setIsCalendarOpen(false)}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors text-stone-400 hover:text-white ml-2"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-2">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                  <div key={`${day}-${i}`} className="text-[10px] font-mono text-stone-600 text-center uppercase tracking-widest py-2">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth(), 1).getDay() }).map((_, i) => (
                  <div key={`empty-${i}`} className="aspect-square" />
                ))}
                {Array.from({ length: new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() + 1, 0).getDate() }).map((_, i) => {
                  const day = i + 1;
                  const dateStr = `${calendarViewDate.getFullYear()}-${String(calendarViewDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const isCompleted = history[dateStr];
                  const isToday = new Date().toISOString().split('T')[0] === dateStr;

                  return (
                    <div 
                      key={day} 
                      className={cn(
                        "aspect-square flex items-center justify-center rounded-xl relative transition-all",
                        isToday ? "bg-white/5" : ""
                      )}
                    >
                      <span className={cn(
                        "text-xs font-mono",
                        isCompleted ? "text-orange-400 font-bold" : "text-stone-500",
                        isToday && !isCompleted ? "text-white" : ""
                      )}>
                        {day}
                      </span>
                      {isCompleted && (
                        <motion.div 
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -bottom-1 w-1 h-1 rounded-full bg-orange-500" 
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-orange-500" />
                  <span className="text-[10px] font-mono uppercase tracking-widest text-stone-400">Completed</span>
                </div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-stone-600">
                  {Object.values(history).filter(v => v).length} Total Wins
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="fixed bottom-8 left-0 right-0 text-center pointer-events-none opacity-20">
        <p className="text-[10px] font-mono uppercase tracking-[0.5em]">Consistency is the key to peace</p>
      </footer>
    </div>
  );
}
