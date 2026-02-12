
import React, { useEffect, useState } from 'react';
import { History, Zap, Info, Clock } from 'lucide-react';
import { Exercise, WorkoutSession, SetLog } from './types';
import { getSmartSubstitutionAdvice } from './geminiService';

interface InfoTabProps {
  exercise: Exercise;
  history: WorkoutSession[];
}

const InfoTab: React.FC<InfoTabProps> = ({ exercise, history }) => {
  const [advice, setAdvice] = useState<string>('');
  const [loading, setLoading] = useState(false);

  // Find last performance for this specific exercise name
  const lastSessionWithExercise = [...history]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .find(s => s.logs[exercise.id]);

  const lastLogs = lastSessionWithExercise?.logs[exercise.id];

  useEffect(() => {
    const fetchAdvice = async () => {
      setLoading(true);
      const res = await getSmartSubstitutionAdvice(exercise.name);
      setAdvice(res || '');
      setLoading(false);
    };
    fetchAdvice();
  }, [exercise.name]);

  const isCardio = exercise.type === 'cardio';

  return (
    <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 mt-2 space-y-4 animate-in fade-in slide-in-from-top-2">
      <div className="flex items-center gap-2 text-indigo-400 font-semibold">
        <History size={18} />
        <h3>Last Session Performance</h3>
      </div>

      {lastLogs && lastLogs.length > 0 ? (
        <div className="space-y-2">
          {isCardio ? (
            <div className="bg-slate-900/50 p-3 rounded-lg border border-rose-500/20">
              <span className="text-xs text-slate-400 block">Duration</span>
              <span className="text-sm font-black text-rose-400">{lastLogs[0].durationMinutes || '0'} Minutes</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {lastLogs.map((set, idx) => (
                <div key={idx} className="bg-slate-900/50 p-2 rounded-lg border border-slate-700/50">
                  <span className="text-xs text-slate-400 block">Set {idx + 1}</span>
                  <span className="text-sm font-medium">{set.weight || '0'}kg × {set.reps || '0'}</span>
                </div>
              ))}
            </div>
          )}
          <div className="text-xs text-slate-500 italic px-1">
            Completed on {new Date(lastSessionWithExercise!.date).toLocaleDateString()}
          </div>
        </div>
      ) : (
        <div className="text-sm text-slate-500 bg-slate-900/30 p-3 rounded-lg text-center">
          No previous Dojo data for this activity.
        </div>
      )}

      <div className="pt-2 border-t border-slate-700/50">
        <div className="flex items-center gap-2 text-emerald-400 font-semibold mb-2">
          <Info size={18} />
          <h3>Target & Notes</h3>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm">
          {isCardio ? (
            <div className="text-slate-400 col-span-2 flex items-center gap-1">
               <Clock size={14} /> Target Time: <span className="text-slate-200">{exercise.targetDuration} mins</span>
            </div>
          ) : (
            <>
              <div className="text-slate-400">Target Reps: <span className="text-slate-200">{exercise.targetReps}</span></div>
              <div className="text-slate-400">Target RPE: <span className="text-slate-200">{exercise.rpe}</span></div>
              <div className="text-slate-400">Rest: <span className="text-slate-200">{exercise.restMinutes}m</span></div>
              <div className="text-slate-400">Warmups: <span className="text-slate-200">{exercise.warmUpSets}</span></div>
            </>
          )}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-700/50">
        <div className="flex items-center gap-2 text-amber-400 font-semibold mb-2">
          <Zap size={18} />
          <h3>AI Dojo Insight</h3>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed italic">
          {loading ? 'Consulting Dojo master...' : advice}
        </p>
      </div>
      
      {!isCardio && (exercise.substitute1 || exercise.substitute2) && (
        <div className="flex flex-col gap-2 pt-2">
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Substitutions</h4>
          <div className="flex gap-2">
            {exercise.substitute1 && <span className="px-2 py-1 bg-slate-700 rounded text-[10px] text-slate-200">{exercise.substitute1}</span>}
            {exercise.substitute2 && <span className="px-2 py-1 bg-slate-700 rounded text-[10px] text-slate-200">{exercise.substitute2}</span>}
          </div>
        </div>
      )}
    </div>
  );
};

export default InfoTab;
