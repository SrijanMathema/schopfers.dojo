
import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Dumbbell, 
  History as HistoryIcon, 
  ChevronRight, 
  CheckCircle2, 
  Timer, 
  ArrowLeft,
  Info,
  Calendar,
  Clock,
  LayoutGrid,
  ChevronDown,
  User,
  Zap,
  Trash2,
  Save,
  PlusCircle,
  Settings,
  ArrowUp,
  ArrowDown,
  Heart,
  GripVertical,
  Edit2,
  Palette,
  ShieldAlert,
  FileText,
  Scale,
  RotateCcw,
  Target
} from 'lucide-react';
import { Exercise, WorkoutTemplate, WorkoutSession, ViewState, SetLog, WeeklySchedule, ExerciseType } from './types';
import InfoTab from './InfoTab';

const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const CARDIO_SUGGESTIONS = ['Walk', 'Run', 'Incline Walk', 'Skipping', 'Swimming', 'Cycling', 'Rowing'];

const THEME_COLORS = [
  { name: 'Indigo', class: 'bg-indigo-600', text: 'text-indigo-400', border: 'border-indigo-500/50', shadow: 'shadow-indigo-900/20' },
  { name: 'Emerald', class: 'bg-emerald-600', text: 'text-emerald-400', border: 'border-emerald-500/50', shadow: 'shadow-emerald-900/20' },
  { name: 'Rose', class: 'bg-rose-600', text: 'text-rose-400', border: 'border-rose-500/50', shadow: 'shadow-rose-900/20' },
  { name: 'Cyan', class: 'bg-cyan-600', text: 'text-cyan-400', border: 'border-cyan-500/50', shadow: 'shadow-cyan-900/20' },
  { name: 'Amber', class: 'bg-amber-600', text: 'text-amber-400', border: 'border-amber-500/50', shadow: 'shadow-amber-900/20' },
  { name: 'Purple', class: 'bg-purple-600', text: 'text-purple-400', border: 'border-purple-500/50', shadow: 'shadow-purple-900/20' },
];

const TERMS_CONTENT = `
BY ACCESSING OR USING SCHOPFER'S DOJO, YOU AGREE TO BE BOUND BY THESE TERMS AND CONDITIONS.

1. MEDICAL DISCLAIMER
Physical exercise can be strenuous and subject to risk of serious injury. We urge you to obtain a physical examination from a doctor before using any exercise equipment or participating in any exercise activity. You agree that by using Schopfer's Dojo, you do so entirely at your own risk.

2. ASSUMPTION OF RISK
You acknowledge and agree that your participation in any fitness activities using this application is voluntary. You assume all risks of injury, illness, or death.

3. LIMITATION OF LIABILITY
Schopfer's Dojo, its developers, and affiliates are not responsible or liable for any injury, loss, or damage incurred as a result of using this application. This is a logging tool only and does not provide professional medical or coaching advice.

4. USER RESPONSIBILITY
You are responsible for ensuring that the weights, exercises, and intensities you choose are appropriate for your fitness level. Do not attempt advanced movements without proper supervision.

5. DATA PRIVACY
Your data is stored locally on your device. We do not transmit or sell your personal fitness data to third parties.
`;

const App: React.FC = () => {
  const [userName, setUserName] = useState<string>('');
  const [themeColor, setThemeColor] = useState<string>('Indigo');
  const [termsAccepted, setTermsAccepted] = useState<boolean>(false);
  const [view, setView] = useState<ViewState>('onboarding');
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [history, setHistory] = useState<WorkoutSession[]>([]);
  const [weeklySchedule, setWeeklySchedule] = useState<WeeklySchedule>({});
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(null);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  
  const [editingTemplate, setEditingTemplate] = useState<WorkoutTemplate | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [editingHistorySessionId, setEditingHistorySessionId] = useState<string | null>(null);

  useEffect(() => {
    const savedName = localStorage.getItem('iron_user_name');
    const savedColor = localStorage.getItem('iron_theme_color');
    const savedTerms = localStorage.getItem('iron_terms_accepted');
    const savedTemplates = localStorage.getItem('iron_templates');
    const savedHistory = localStorage.getItem('iron_history');
    const savedSchedule = localStorage.getItem('iron_schedule');
    
    if (savedName) {
      setUserName(savedName);
      if (savedTerms === 'true') {
        setTermsAccepted(true);
        setView('dashboard');
      } else {
        setView('terms');
      }
    } else {
      setView('onboarding');
    }

    if (savedColor) setThemeColor(savedColor);
    if (savedTemplates) setTemplates(JSON.parse(savedTemplates));
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    
    if (savedSchedule) {
      setWeeklySchedule(JSON.parse(savedSchedule));
    } else {
      const emptySchedule: WeeklySchedule = {0: null, 1: null, 2: null, 3: null, 4: null, 5: null, 6: null};
      setWeeklySchedule(emptySchedule);
    }
  }, []);

  useEffect(() => {
    if (userName) localStorage.setItem('iron_user_name', userName);
    localStorage.setItem('iron_theme_color', themeColor);
    localStorage.setItem('iron_terms_accepted', termsAccepted.toString());
    localStorage.setItem('iron_templates', JSON.stringify(templates));
    localStorage.setItem('iron_history', JSON.stringify(history));
    localStorage.setItem('iron_schedule', JSON.stringify(weeklySchedule));
    localStorage.setItem('iron_last_updated', Date.now().toString());
  }, [userName, themeColor, termsAccepted, templates, history, weeklySchedule]);

  const activeTheme = THEME_COLORS.find(c => c.name === themeColor) || THEME_COLORS[0];

  const updateSchedule = (dayIndex: number, templateId: string | null) => {
    setWeeklySchedule((prev) => ({
      ...prev,
      [dayIndex]: templateId,
    }));
  };

  const startWorkout = (template: WorkoutTemplate) => {
    const newSession: WorkoutSession = {
      id: Date.now().toString(),
      templateId: template.id,
      date: new Date().toISOString(),
      logs: template.exercises.reduce((acc, ex) => {
        const count = ex.type === 'cardio' ? 1 : (ex.workingSets || 1);
        acc[ex.id] = Array.from({ length: count }, () => ({ weight: '', reps: '', durationMinutes: '', completed: false }));
        return acc;
      }, {} as Record<string, SetLog[]>)
    };
    setActiveSession(newSession);
    setView('logging');
  };

  const updateSet = (exerciseId: string, setIndex: number, field: keyof SetLog, value: any) => {
    const sessionToUpdate = activeSession || history.find(s => s.id === editingHistorySessionId);
    if (!sessionToUpdate) return;

    if (activeSession) {
      const newSession = { ...activeSession };
      const logs = [...newSession.logs[exerciseId]];
      logs[setIndex] = { ...logs[setIndex], [field]: value };
      newSession.logs[exerciseId] = logs;
      setActiveSession(newSession);
    } else {
      const newHistory = history.map(s => {
        if (s.id === editingHistorySessionId) {
          const logs = [...s.logs[exerciseId]];
          logs[setIndex] = { ...logs[setIndex], [field]: value };
          return { ...s, logs: { ...s.logs, [exerciseId]: logs } };
        }
        return s;
      });
      setHistory(newHistory);
    }
  };

  const finishWorkout = () => {
    if (activeSession) {
      const newHistory = [activeSession, ...history];
      setHistory(newHistory);
      setActiveSession(null);
    }
    setEditingHistorySessionId(null);
    setView('dashboard');
  };

  const createNewTemplate = () => {
    const newTemp: WorkoutTemplate = {
      id: Date.now().toString(),
      dayName: 'New Workout Day',
      description: '',
      exercises: []
    };
    setEditingTemplate(newTemp);
    setView('templateEditor');
  };

  const addExerciseToTemplate = (type: ExerciseType = 'strength') => {
    if (!editingTemplate) return;
    const newEx: Exercise = {
      id: Date.now().toString(),
      type,
      name: '',
      warmUpSets: type === 'strength' ? '2' : undefined,
      workingSets: type === 'strength' ? 3 : undefined,
      targetReps: type === 'strength' ? '8-12' : undefined,
      rpe: type === 'strength' ? '8' : undefined,
      restMinutes: type === 'strength' ? '2' : undefined,
      substitute1: '',
      substitute2: '',
      targetDuration: type === 'cardio' ? '30' : undefined
    };
    setEditingTemplate({
      ...editingTemplate,
      exercises: [...editingTemplate.exercises, newEx]
    });
  };

  const saveTemplate = () => {
    if (!editingTemplate) return;
    const exists = templates.find(t => t.id === editingTemplate.id);
    if (exists) {
      setTemplates(templates.map(t => t.id === editingTemplate.id ? editingTemplate : t));
    } else {
      setTemplates([...templates, editingTemplate]);
    }
    setView('dashboard');
    setEditingTemplate(null);
  };

  const moveExercise = (index: number, direction: 'up' | 'down', isLogging: boolean = false) => {
    let currentExercises: Exercise[] = [];
    let currentTemplateId: string = '';

    if (isLogging && (activeSession || editingHistorySessionId)) {
      const session = activeSession || history.find(s => s.id === editingHistorySessionId);
      if (!session) return;
      const template = templates.find(t => t.id === session.templateId);
      if (!template) return;
      currentExercises = [...template.exercises];
      currentTemplateId = template.id;
    } else if (editingTemplate) {
      currentExercises = [...editingTemplate.exercises];
    } else return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentExercises.length) return;
    
    [currentExercises[index], currentExercises[targetIndex]] = [currentExercises[targetIndex], currentExercises[index]];
    
    if (isLogging) {
      setTemplates(templates.map(t => t.id === currentTemplateId ? { ...t, exercises: currentExercises } : t));
    } else if (editingTemplate) {
      setEditingTemplate({ ...editingTemplate, exercises: currentExercises });
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number, isLogging: boolean = false) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    
    if (isLogging && (activeSession || editingHistorySessionId)) {
      const session = activeSession || history.find(s => s.id === editingHistorySessionId);
      if (!session) return;
      const template = templates.find(t => t.id === session.templateId);
      if (!template) return;
      const newExercises = [...template.exercises];
      const item = newExercises.splice(draggedIndex, 1)[0];
      newExercises.splice(index, 0, item);
      setTemplates(templates.map(t => t.id === template.id ? { ...t, exercises: newExercises } : t));
      setDraggedIndex(index);
    } else if (editingTemplate) {
      const newExercises = [...editingTemplate.exercises];
      const item = newExercises.splice(draggedIndex, 1)[0];
      newExercises.splice(index, 0, item);
      setEditingTemplate({ ...editingTemplate, exercises: newExercises });
      setDraggedIndex(index);
    }
  };

  const currentDayIndex = new Date().getDay();
  const scheduledTodayTemplateId = weeklySchedule[currentDayIndex];
  const todayTemplate = templates.find(t => t.id === scheduledTodayTemplateId);

  const renderOnboarding = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center bg-slate-950">
      <div className={`w-20 h-20 ${activeTheme.class} rounded-[2rem] flex items-center justify-center mb-8 shadow-2xl ${activeTheme.shadow} animate-pulse`}>
        <Zap size={40} className="text-white fill-white" />
      </div>
      <h1 className="text-4xl font-black text-white tracking-tighter mb-2">Schopfer's <span className={activeTheme.text}>Dojo</span></h1>
      <p className="text-slate-500 text-sm mb-12 max-w-xs">Enter your name to build your personalized training path.</p>
      
      <div className="w-full max-w-sm space-y-4">
        <div className="relative group">
          <input 
            type="text" 
            placeholder="Your name"
            className={`w-full bg-slate-900 border-2 border-slate-800 rounded-2xl px-6 py-4 text-white focus:border-indigo-600 outline-none transition-all placeholder:text-slate-700 font-bold text-lg`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.target as HTMLInputElement).value.trim()) {
                setUserName((e.target as HTMLInputElement).value.trim());
                setView('terms');
              }
            }}
          />
          <User className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within:text-indigo-500 transition-colors" size={20} />
        </div>
        
        <button 
          onClick={() => {
            const input = document.querySelector('input') as HTMLInputElement;
            if (input.value.trim()) {
              setUserName(input.value.trim());
              setView('terms');
            }
          }}
          className={`w-full ${activeTheme.class} hover:opacity-90 text-white font-black py-4 rounded-2xl shadow-xl ${activeTheme.shadow} active:scale-95 transition-all`}
        >
          Proceed to Dojo
        </button>
      </div>
    </div>
  );

  const renderTerms = (showBack = false) => (
    <div className="flex flex-col min-h-screen bg-slate-950 p-6 pb-24">
      <header className="flex items-center gap-4 mb-8">
        {showBack && (
          <button onClick={() => setView('settings')} className="p-2 -ml-2 text-slate-400">
            <ArrowLeft />
          </button>
        )}
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl ${activeTheme.class}`}>
            <ShieldAlert size={20} className="text-white" />
          </div>
          <h2 className="text-xl font-black text-white tracking-tight">Legal Dojo Agreement</h2>
        </div>
      </header>

      <div className="flex-1 bg-slate-900/60 border border-slate-800 rounded-3xl p-6 overflow-y-auto no-scrollbar mb-6">
        <div className="space-y-4 text-slate-300 text-sm leading-relaxed whitespace-pre-line font-medium">
          <div className="flex items-center gap-2 text-rose-400 font-black uppercase text-[10px] tracking-widest mb-4">
            <Scale size={14} /> Safety Disclaimer
          </div>
          {TERMS_CONTENT}
        </div>
      </div>

      {!showBack && (
        <button 
          onClick={() => {
            setTermsAccepted(true);
            setView('dashboard');
          }}
          className={`w-full ${activeTheme.class} text-white font-black py-4 rounded-2xl shadow-xl ${activeTheme.shadow} active:scale-95 transition-all flex items-center justify-center gap-2`}
        >
          <CheckCircle2 size={20} /> I Accept & Enter Dojo
        </button>
      )}
    </div>
  );

  const renderDashboard = () => (
    <div className="p-4 space-y-6 pb-24 animate-slide-up">
      <header className="flex justify-between items-start mb-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tighter leading-tight">
            Schopfer's <br/><span className={activeTheme.text}>Dojo</span>
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">{userName}'s Dojo</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setView('settings')}
            className="bg-slate-900 p-3 rounded-2xl border border-slate-800 text-slate-400 active:scale-95 transition-all shadow-lg"
          >
            <Settings size={20} />
          </button>
          <button 
            onClick={() => setView('scheduler')}
            className={`bg-slate-900 p-3 rounded-2xl border border-slate-800 ${activeTheme.text} active:scale-95 transition-all shadow-lg`}
          >
            <Calendar size={20} />
          </button>
        </div>
      </header>

      <div className="space-y-4">
        <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
          <Clock size={12} className={activeTheme.text} />
          Today's Routine
        </h2>
        {todayTemplate ? (
          <div className={`bg-gradient-to-br from-indigo-600 to-indigo-800 p-6 rounded-[2rem] shadow-2xl shadow-indigo-950/40 relative overflow-hidden group`} style={{ background: `linear-gradient(135deg, ${activeTheme.class.replace('bg-', '')}, #0f172a)` }}>
             <div className="absolute -bottom-8 -right-8 opacity-10 rotate-12 group-hover:scale-110 transition-transform">
               <Dumbbell size={160} />
             </div>
             <div className="relative z-10">
              <div className="flex items-center justify-between">
                <span className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest text-white border border-white/20">Target Session</span>
                <span className="text-white/70 text-[10px] font-bold">{todayTemplate.exercises.length} Exercises</span>
              </div>
              <h3 className="text-2xl font-black text-white mt-3 leading-tight">{todayTemplate.dayName}</h3>
              <p className="text-white/60 text-xs mt-1 font-medium">{todayTemplate.description || 'No description provided.'}</p>
              <button 
                onClick={() => startWorkout(todayTemplate)}
                className="mt-6 w-full bg-white text-slate-900 font-black py-4 rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-all shadow-xl shadow-indigo-950/20"
              >
                Start Workout <ChevronRight size={18} />
              </button>
            </div>
          </div>
        ) : (
          <div className={`bg-slate-900/40 p-8 rounded-[2rem] border-2 border-dashed border-slate-800 text-center group cursor-pointer hover:${activeTheme.border.replace('/50', '')}/50 transition-all`} onClick={() => setView('scheduler')}>
            <p className="text-slate-500 text-sm font-medium">Rest day? Or set your schedule.</p>
            <div className={`mt-3 flex items-center justify-center gap-1 ${activeTheme.text} text-[10px] font-black uppercase tracking-wider group-hover:underline`}>
              Set Planner <ChevronRight size={12} />
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
          <LayoutGrid size={12} className={activeTheme.text} />
          Your Training Plans
        </h2>
        
        {templates.length === 0 ? (
          <div className="p-8 text-center bg-slate-900/30 rounded-3xl border border-slate-800/50">
            <p className="text-slate-500 text-xs font-medium mb-4">No plans defined yet.</p>
            <button onClick={createNewTemplate} className={`${activeTheme.text} text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 mx-auto`}>
              <PlusCircle size={16} /> Create Plan
            </button>
          </div>
        ) : (
          <div className="grid gap-3">
            {templates.map(t => (
              <div key={t.id} className="relative group">
                <button 
                  onClick={() => startWorkout(t)}
                  className={`w-full bg-slate-900/60 p-4 rounded-2xl border border-slate-800/50 flex items-center justify-between hover:${activeTheme.border.replace('/50', '')}/30 transition-all active:scale-[0.98] text-left`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center ${activeTheme.text} border border-slate-700`}>
                      {t.exercises.some(e => e.type === 'cardio') ? <Heart size={18} /> : <Dumbbell size={18} />}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-200 text-sm">{t.dayName}</h3>
                      <p className="text-[9px] text-slate-500 mt-0.5 uppercase tracking-wider font-bold">
                        {t.exercises.length} Exercises • {t.exercises.filter(e => e.type === 'cardio').length} Cardio
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="text-slate-700" size={16} />
                </button>
                <div className="absolute right-12 top-1/2 -translate-y-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button 
                    onClick={(e) => { e.stopPropagation(); setEditingTemplate(t); setView('templateEditor'); }}
                    className={`p-2 text-slate-600 hover:${activeTheme.text}`}
                  >
                    <Edit2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="p-4 space-y-6 pb-24 animate-slide-up">
      <header className="flex items-center gap-4">
        <button onClick={() => setView('dashboard')} className="p-2 -ml-2 text-slate-400"><ArrowLeft /></button>
        <h2 className="text-xl font-black text-white">Settings</h2>
      </header>

      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Change Name</label>
          <input 
            type="text"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 text-white focus:border-indigo-500 outline-none font-bold"
            placeholder="Your Name"
          />
        </div>

        <div className="space-y-4">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
            <Palette size={12} /> App Dojo Theme
          </label>
          <div className="grid grid-cols-3 gap-3">
            {THEME_COLORS.map(color => (
              <button 
                key={color.name}
                onClick={() => setThemeColor(color.name)}
                className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all ${themeColor === color.name ? color.class.replace('bg-', 'border-') + ' bg-slate-900 shadow-lg' : 'border-slate-800 bg-slate-900/40'}`}
              >
                <div className={`w-8 h-8 rounded-full ${color.class}`} />
                <span className={`text-[9px] font-black uppercase tracking-widest ${themeColor === color.name ? color.text : 'text-slate-500'}`}>{color.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 pt-4 border-t border-slate-800/50">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Legal</label>
          <button 
            onClick={() => setView('terms')}
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 flex items-center justify-between text-slate-300 hover:text-white transition-colors"
          >
            <div className="flex items-center gap-3">
              <FileText size={18} className={activeTheme.text} />
              <span className="font-bold text-sm">Terms & Conditions</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">Accepted</span>
              <ChevronRight size={16} />
            </div>
          </button>
        </div>

        <button 
          onClick={() => setView('dashboard')}
          className={`w-full ${activeTheme.class} text-white font-black py-4 rounded-2xl shadow-xl ${activeTheme.shadow} active:scale-95 transition-all mt-8`}
        >
          Save Changes
        </button>
      </div>
    </div>
  );

  const renderLogging = () => {
    const sessionToLog = activeSession || history.find(s => s.id === editingHistorySessionId);
    if (!sessionToLog) return null;
    const template = templates.find(t => t.id === sessionToLog.templateId);
    if (!template) return null;

    return (
      <div className="flex flex-col min-h-screen bg-slate-950 pb-24 animate-slide-up no-scrollbar">
        <div className="sticky top-0 z-20 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 p-4 flex items-center justify-between">
          <button onClick={() => setView('dashboard')} className="p-2 -ml-2 text-slate-400"><ArrowLeft /></button>
          <div className="text-center px-2 flex-1">
            <h2 className="text-sm font-bold text-white truncate">{template.dayName}</h2>
            <div className={`flex items-center justify-center gap-1 text-[8px] ${activeTheme.text} uppercase font-black tracking-widest`}>
               <Timer size={10} /> {activeSession ? 'Live Dojo Log' : 'Editing Record'}
            </div>
          </div>
          <button onClick={finishWorkout} className={`${activeTheme.class} px-4 py-1.5 rounded-full text-white text-xs font-black shadow-lg ${activeTheme.shadow} active:scale-95`}>
            {activeSession ? 'Finish' : 'Save'}
          </button>
        </div>

        <div className="p-4 space-y-6 flex-grow">
          {template.exercises.map((ex, idx) => (
            <div 
                key={ex.id} 
                draggable
                onDragStart={() => handleDragStart(idx)}
                onDragOver={(e) => handleDragOver(e, idx, true)}
                onDragEnd={() => setDraggedIndex(null)}
                className={`space-y-3 transition-all duration-200 ${draggedIndex === idx ? 'opacity-40 scale-95 border-2 border-dashed border-slate-700 rounded-3xl p-2' : 'opacity-100 scale-100'}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`cursor-grab active:cursor-grabbing w-8 h-8 rounded-lg flex items-center justify-center font-bold border ${ex.type === 'cardio' ? 'bg-rose-900/40 text-rose-400 border-rose-500/30' : `bg-indigo-900/40 ${activeTheme.text} ${activeTheme.border}/30`}`}>
                    <GripVertical size={14} className="opacity-50" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm leading-tight flex items-center gap-2">
                      {ex.name}
                      {ex.type === 'cardio' && <Heart size={12} className="text-rose-500" />}
                    </h3>
                    <p className="text-[10px] text-slate-500 uppercase tracking-tight">
                      {ex.type === 'strength' ? (
                        `${ex.workingSets} Sets • ${ex.targetReps} Reps`
                      ) : (
                        `Cardio • Target: ${ex.targetDuration} mins`
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                   <button 
                    onClick={() => moveExercise(idx, 'up', true)}
                    className="p-2 bg-slate-900 rounded-lg text-slate-500 disabled:opacity-30"
                    disabled={idx === 0}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button 
                    onClick={() => moveExercise(idx, 'down', true)}
                    className="p-2 bg-slate-900 rounded-lg text-slate-500 disabled:opacity-30"
                    disabled={idx === template.exercises.length - 1}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button 
                    onClick={() => setSelectedExerciseId(selectedExerciseId === ex.id ? null : ex.id)}
                    className={`p-2 rounded-lg transition-colors ${selectedExerciseId === ex.id ? activeTheme.class + ' text-white' : 'bg-slate-800 text-slate-400'}`}
                  >
                    <Info size={16} />
                  </button>
                </div>
              </div>

              {selectedExerciseId === ex.id && (
                <InfoTab exercise={ex} history={history} />
              )}

              <div className="space-y-2">
                {sessionToLog.logs[ex.id]?.map((set, setIdx) => (
                  <div key={setIdx} className={`flex items-center gap-2 p-2 rounded-xl transition-all ${set.completed ? `bg-${activeTheme.text.replace('text-', '').replace('-400', '')}-500/10 border ${activeTheme.border}/20` : 'bg-slate-900/50 border border-slate-800'}`}>
                    {ex.type === 'strength' && (
                      <div className="w-6 text-center text-xs font-black text-slate-700">{setIdx + 1}</div>
                    )}
                    
                    <div className="flex-grow">
                      {ex.type === 'strength' ? (
                        <div className="grid grid-cols-2 gap-2">
                          <div className="relative">
                            <input 
                              type="number" 
                              placeholder="0"
                              value={set.weight}
                              onChange={(e) => updateSet(ex.id, setIdx, 'weight', e.target.value)}
                              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-center text-white focus:border-indigo-500 outline-none text-xs font-bold"
                            />
                            <span className="absolute right-2 top-2.5 text-[8px] text-slate-500 font-black uppercase pointer-events-none">kg</span>
                          </div>
                          <div className="relative">
                            <input 
                              type="number" 
                              placeholder="0"
                              value={set.reps}
                              onChange={(e) => updateSet(ex.id, setIdx, 'reps', e.target.value)}
                              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-center text-white focus:border-indigo-500 outline-none text-xs font-bold"
                            />
                            <span className="absolute right-2 top-2.5 text-[8px] text-slate-500 font-black uppercase pointer-events-none">reps</span>
                          </div>
                        </div>
                      ) : (
                        <div className="relative">
                          <input 
                            type="number" 
                            placeholder="Minutes"
                            value={set.durationMinutes}
                            onChange={(e) => updateSet(ex.id, setIdx, 'durationMinutes', e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 text-center text-white focus:border-indigo-500 outline-none text-sm font-bold"
                          />
                          <span className="absolute right-4 top-2 text-[10px] text-slate-500 font-black uppercase pointer-events-none">mins</span>
                        </div>
                      )}
                    </div>

                    <button 
                      onClick={() => updateSet(ex.id, setIdx, 'completed', !set.completed)}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${set.completed ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-700'}`}
                    >
                      <CheckCircle2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderTemplateEditor = () => {
    if (!editingTemplate) return null;
    return (
      <div className="p-4 space-y-6 pb-40 animate-slide-up no-scrollbar">
        <header className="flex items-center justify-between sticky top-0 bg-slate-950/90 backdrop-blur z-20 py-2">
          <div className="flex items-center gap-4">
            <button onClick={() => { setView('dashboard'); setEditingTemplate(null); }} className="p-2 -ml-2 text-slate-400"><ArrowLeft /></button>
            <h2 className="text-xl font-black text-white">Edit Dojo Plan</h2>
          </div>
          <button onClick={saveTemplate} className={`${activeTheme.class} text-white p-3 rounded-2xl shadow-lg active:scale-95`}><Save size={20} /></button>
        </header>

        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Plan Name</label>
            <input 
              value={editingTemplate.dayName}
              onChange={(e) => setEditingTemplate({...editingTemplate, dayName: e.target.value})}
              className={`w-full bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 text-white focus:${activeTheme.border.replace('/50', '')} outline-none font-bold`}
              placeholder="e.g. Chest & Triceps"
            />
          </div>
          
          <div className="flex justify-between items-center pt-4 sticky top-16 bg-slate-950/90 backdrop-blur z-20 py-2">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Exercises</h3>
            <div className="flex gap-2">
              <button onClick={() => addExerciseToTemplate('strength')} className={`${activeTheme.class} text-white text-[10px] font-black uppercase px-3 py-1.5 rounded-full flex items-center gap-1 shadow-lg ${activeTheme.shadow}`}>
                <Dumbbell size={12} /> +Strength
              </button>
              <button onClick={() => addExerciseToTemplate('cardio')} className="bg-rose-600 text-white text-[10px] font-black uppercase px-3 py-1.5 rounded-full flex items-center gap-1 shadow-lg shadow-rose-900/20">
                <Heart size={12} /> +Cardio
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {editingTemplate.exercises.map((ex, idx) => (
              <div 
                key={ex.id} 
                draggable
                onDragStart={() => handleDragStart(idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDragEnd={() => setDraggedIndex(null)}
                className={`bg-slate-900/60 border border-slate-800 rounded-3xl p-5 space-y-4 transition-all duration-200 ${draggedIndex === idx ? `opacity-40 scale-95 ${activeTheme.border.replace('/50', '')}` : 'opacity-100 scale-100'}`}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="cursor-grab active:cursor-grabbing p-1 text-slate-700 hover:text-slate-400">
                      <GripVertical size={20} />
                    </div>
                    <span className={`w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-black ${activeTheme.text}`}>{idx + 1}</span>
                    <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full border ${ex.type === 'cardio' ? 'text-rose-400 border-rose-400/30 bg-rose-400/10' : `${activeTheme.text} ${activeTheme.border}/30 ${activeTheme.class}/20`}`}>
                      {ex.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => moveExercise(idx, 'up')} className="p-1 text-slate-600 hover:text-white" disabled={idx === 0}>
                      <ArrowUp size={16} />
                    </button>
                    <button onClick={() => moveExercise(idx, 'down')} className="p-1 text-slate-600 hover:text-white" disabled={idx === editingTemplate.exercises.length - 1}>
                      <ArrowDown size={16} />
                    </button>
                    <button onClick={() => {
                      const newExs = editingTemplate.exercises.filter(e => e.id !== ex.id);
                      setEditingTemplate({...editingTemplate, exercises: newExs});
                    }} className="text-slate-600 hover:text-red-500 ml-2">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="relative">
                   <input 
                    value={ex.name}
                    onChange={(e) => {
                      const newExs = [...editingTemplate.exercises];
                      newExs[idx].name = e.target.value;
                      setEditingTemplate({...editingTemplate, exercises: newExs});
                    }}
                    className={`w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:${activeTheme.border.replace('/50', '')} outline-none font-bold text-sm`}
                    placeholder={`${ex.type === 'strength' ? 'Exercise Name' : 'Cardio Activity'}`}
                  />
                </div>

                {ex.type === 'strength' ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-1">
                          <RotateCcw size={10}/> Warmup Sets
                        </label>
                        <input 
                          value={ex.warmUpSets}
                          onChange={(e) => {
                            const newExs = [...editingTemplate.exercises];
                            newExs[idx].warmUpSets = e.target.value;
                            setEditingTemplate({...editingTemplate, exercises: newExs});
                          }}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white text-xs font-bold"
                          placeholder="e.g. 2"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-1">
                          <Target size={10}/> Working Sets
                        </label>
                        <input 
                          type="number"
                          value={ex.workingSets}
                          onChange={(e) => {
                            const newExs = [...editingTemplate.exercises];
                            newExs[idx].workingSets = parseInt(e.target.value) || 0;
                            setEditingTemplate({...editingTemplate, exercises: newExs});
                          }}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white text-xs font-bold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Reps</label>
                        <input 
                          value={ex.targetReps}
                          onChange={(e) => {
                            const newExs = [...editingTemplate.exercises];
                            newExs[idx].targetReps = e.target.value;
                            setEditingTemplate({...editingTemplate, exercises: newExs});
                          }}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-white text-xs text-center"
                          placeholder="8-12"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">RPE</label>
                        <input 
                          value={ex.rpe}
                          onChange={(e) => {
                            const newExs = [...editingTemplate.exercises];
                            newExs[idx].rpe = e.target.value;
                            setEditingTemplate({...editingTemplate, exercises: newExs});
                          }}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-white text-xs text-center"
                          placeholder="8"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Rest (m)</label>
                        <input 
                          value={ex.restMinutes}
                          onChange={(e) => {
                            const newExs = [...editingTemplate.exercises];
                            newExs[idx].restMinutes = e.target.value;
                            setEditingTemplate({...editingTemplate, exercises: newExs});
                          }}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2 py-2 text-white text-xs text-center"
                          placeholder="2"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-1">
                        <RotateCcw size={10} className="text-amber-500"/> Substitution 1
                      </label>
                      <input 
                        value={ex.substitute1}
                        onChange={(e) => {
                          const newExs = [...editingTemplate.exercises];
                          newExs[idx].substitute1 = e.target.value;
                          setEditingTemplate({...editingTemplate, exercises: newExs});
                        }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white text-xs italic"
                        placeholder="Alternative exercise..."
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-1">
                        <RotateCcw size={10} className="text-amber-500"/> Substitution 2
                      </label>
                      <input 
                        value={ex.substitute2}
                        onChange={(e) => {
                          const newExs = [...editingTemplate.exercises];
                          newExs[idx].substitute2 = e.target.value;
                          setEditingTemplate({...editingTemplate, exercises: newExs});
                        }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white text-xs italic"
                        placeholder="Second alternative..."
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">Target Duration (Minutes)</label>
                    <input 
                      type="number"
                      value={ex.targetDuration}
                      onChange={(e) => {
                        const newExs = [...editingTemplate.exercises];
                        newExs[idx].targetDuration = e.target.value;
                        setEditingTemplate({...editingTemplate, exercises: newExs});
                      }}
                      className={`w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:${activeTheme.border.replace('/50', '')} outline-none font-bold text-sm`}
                      placeholder="e.g. 30"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <button 
          onClick={saveTemplate}
          className={`w-full ${activeTheme.class} text-white font-black py-4 rounded-2xl shadow-xl ${activeTheme.shadow} active:scale-95 transition-all mt-4`}
        >
          Save Plan to Dojo
        </button>
      </div>
    );
  };

  const renderScheduler = () => (
    <div className="p-4 space-y-6 pb-24 animate-slide-up no-scrollbar">
      <header className="flex items-center gap-4">
        <button onClick={() => setView('dashboard')} className="p-2 -ml-2 text-slate-400"><ArrowLeft /></button>
        <h2 className="text-xl font-black text-white">Dojo Planner</h2>
      </header>

      <div className="space-y-4">
        {DAYS_OF_WEEK.map((day, index) => (
          <div key={day} className={`bg-slate-900/40 p-4 rounded-2xl border transition-all ${currentDayIndex === index ? `${activeTheme.border} bg-slate-900` : 'border-slate-800'} flex items-center justify-between`}>
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{day}</p>
              <h3 className="text-sm font-bold text-slate-200 mt-0.5">
                {templates.find(t => t.id === weeklySchedule[index])?.dayName || 'Rest Day'}
              </h3>
            </div>
            
            <select 
              value={weeklySchedule[index] || ''} 
              onChange={(e) => updateSchedule(index, e.target.value || null)}
              className="bg-slate-800 border border-slate-700 rounded-lg text-xs font-bold text-slate-300 px-3 py-2 focus:border-indigo-500 outline-none"
            >
              <option value="">Rest Day</option>
              {templates.map(t => (
                <option key={t.id} value={t.id}>{t.dayName}</option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <button 
        onClick={() => setView('dashboard')}
        className={`w-full ${activeTheme.class} text-white font-black py-4 rounded-2xl shadow-xl ${activeTheme.shadow} active:scale-95 transition-all mt-4`}
      >
        Done Planning
      </button>
    </div>
  );

  const renderHistory = () => (
    <div className="p-4 space-y-6 pb-24 animate-slide-up no-scrollbar">
      <header className="flex items-center gap-4">
        <button onClick={() => setView('dashboard')} className="p-2 -ml-2 text-slate-400"><ArrowLeft /></button>
        <h2 className="text-xl font-black text-white">Records</h2>
      </header>
      
      {history.length === 0 ? (
        <div className="bg-slate-900/30 p-16 rounded-[2.5rem] border border-slate-800/50 text-center flex flex-col items-center">
          <HistoryIcon className="text-slate-800 mb-4" size={48} />
          <p className="text-slate-500 font-bold text-sm">Your legend starts here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map(session => {
            const template = templates.find(t => t.id === session.templateId);
            return (
              <div key={session.id} className="bg-slate-900/40 p-5 rounded-3xl border border-slate-800 shadow-sm relative group">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-black text-slate-200">{template?.dayName || 'Completed Session'}</h4>
                    <span className="text-[10px] text-slate-500 font-bold uppercase">{new Date(session.date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => { setEditingHistorySessionId(session.id); setView('logging'); }}
                      className={`p-2 bg-slate-800 rounded-lg text-slate-400 hover:${activeTheme.text}`}
                    >
                      <Edit2 size={14} />
                    </button>
                    <CheckCircle2 className="text-emerald-500" size={18} />
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {Object.entries(session.logs).map(([exId, logs]) => {
                    const ex = template?.exercises.find(e => e.id === exId);
                    if (!ex) return null;
                    const maxWeight = Math.max(...logs.map(l => parseFloat(l.weight) || 0));
                    const totalMins = logs.reduce((acc, l) => acc + (parseFloat(l.durationMinutes || '0')), 0);
                    
                    if (ex.type === 'cardio' && totalMins > 0) {
                      return (
                         <span key={exId} className="text-[9px] font-black bg-rose-500/10 text-rose-400 px-2.5 py-1 rounded-full border border-rose-500/20 uppercase tracking-tighter">
                          {ex.name}: {totalMins}m
                        </span>
                      )
                    }
                    
                    if (maxWeight === 0) return null;
                    return (
                      <span key={exId} className={`text-[9px] font-black ${activeTheme.text.replace('text-', 'bg-')}/10 ${activeTheme.text} px-2.5 py-1 rounded-full border ${activeTheme.border}/20 uppercase tracking-tighter`}>
                        {ex.name}: {maxWeight}kg
                      </span>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  );

  if (view === 'onboarding') return renderOnboarding();
  if (view === 'terms') return renderTerms(!termsAccepted);

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-950 text-slate-100 shadow-2xl relative overflow-x-hidden pb-safe">
      {view === 'dashboard' && renderDashboard()}
      {view === 'logging' && renderLogging()}
      {view === 'templateEditor' && renderTemplateEditor()}
      {view === 'scheduler' && renderScheduler()}
      {view === 'history' && renderHistory()}
      {view === 'settings' && renderSettings()}
      
      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-slate-900/95 backdrop-blur-xl border-t border-slate-800/50 px-10 py-5 flex justify-between items-center safe-bottom z-30">
        <button onClick={() => setView('dashboard')} className={`flex flex-col items-center gap-1.5 transition-all ${view === 'dashboard' ? activeTheme.text : 'text-slate-600'}`}>
          <LayoutGrid size={22} strokeWidth={2.5} />
          <span className="text-[8px] font-black uppercase tracking-widest">Dojo</span>
        </button>
        <button className="flex flex-col items-center -mt-10 group" onClick={() => { setEditingTemplate(null); createNewTemplate(); }}>
          <div className={`${activeTheme.class} text-white rounded-[1.25rem] p-4 shadow-2xl ${activeTheme.shadow} active:scale-90 transition-transform border-4 border-slate-950 group-hover:opacity-90`}>
            <Plus size={24} strokeWidth={3} />
          </div>
        </button>
        <button onClick={() => setView('history')} className={`flex flex-col items-center gap-1.5 transition-all ${view === 'history' ? activeTheme.text : 'text-slate-600'}`}>
          <HistoryIcon size={22} strokeWidth={2.5} />
          <span className="text-[8px] font-black uppercase tracking-widest">Records</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
