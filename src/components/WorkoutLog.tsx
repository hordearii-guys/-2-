import React, { useState, useEffect } from "react";
import { WORKOUTS, dateToKey } from "../data";
import { DailyTrackerLog, DailyWorkoutLog } from "../types";
import { Flame, Dumbbell } from "lucide-react";

interface WorkoutLogProps {
  logs: Record<string, DailyTrackerLog>;
  onUpdateLog: (dateKey: string, updatedLog: DailyTrackerLog) => void;
  defaultWeight: number;
}

export function WorkoutLog({ logs, onUpdateLog, defaultWeight }: WorkoutLogProps) {
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<string>("run");
  const [duration, setDuration] = useState<number>(45);
  const [weight, setWeight] = useState<string>(defaultWeight.toString());
  
  const dateKey = dateToKey(new Date()); // log workouts for today
  const currentLogs = logs[dateKey] || {};

  // Sync with defaultWeight when it changes (since defaultWeight might load asynchronously from calculator inputs)
  useEffect(() => {
    if (defaultWeight) {
      setWeight(defaultWeight.toString());
    }
  }, [defaultWeight]);

  const selectedWorkout = WORKOUTS.find((w) => w.id === selectedWorkoutId) || WORKOUTS[0];
  const weightNum = parseFloat(weight) || 70;
  
  // MET * Weight (kg) * Duration (hours)
  const calculatedEnergy = Math.round(selectedWorkout.met * weightNum * (duration / 60));

  const saveWorkout = () => {
    const updatedWorkoutLog: DailyWorkoutLog = {
      workoutId: selectedWorkoutId,
      duration,
      weight: weightNum,
      burnedKcal: calculatedEnergy,
    };

    onUpdateLog(dateKey, {
      ...currentLogs,
      workout: true,
      workoutKcal: calculatedEnergy,
      workoutLog: updatedWorkoutLog,
    });
  };

  // Re-calculate live whenever parameters change
  useEffect(() => {
    // Automatically flag as logged in parent of today when user tweaks parameters
    const updatedWorkoutLog: DailyWorkoutLog = {
      workoutId: selectedWorkoutId,
      duration,
      weight: weightNum,
      burnedKcal: calculatedEnergy,
    };

    onUpdateLog(dateKey, {
      ...currentLogs,
      workout: true,
      workoutKcal: calculatedEnergy,
      workoutLog: updatedWorkoutLog,
    });
  }, [selectedWorkoutId, duration, weight]);

  const recoveryFuels = [
    { label: "FAST DIGEST", name: "바나나 1개", detail: "훈련 즉시 당 공급" },
    { label: "PROTEIN HIT", name: "에다마메 150g", detail: "합성을 위한 식물성 L-류신" },
    { label: "RECOVERY", name: "두부 200g (+렌틸콩)", detail: "손상된 고밀도 근섬유 복원" },
  ];

  return (
    <div className="space-y-6">
      <div className="text-center md:text-left">
        <h2 className="font-sans text-3xl font-extrabold text-[#1A1A18] leading-tight">운동 기록</h2>
        <p className="text-[#9B9A95] font-sans text-sm mt-1">
          수행한 훈련 강도(MET)를 측정하고 손상된 단백 동화 상태를 복원할 맞춤 회복 비건 식단을 산출합니다.
        </p>
      </div>

      {/* Select workout grids */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
        {WORKOUTS.map((w) => {
          const isSelected = selectedWorkoutId === w.id;
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => setSelectedWorkoutId(w.id)}
              className={`p-4 rounded-xl border text-center transition-all cursor-pointer bg-white shadow-sm flex flex-col justify-between ${
                isSelected
                  ? "border-primary border-l-[4px] border-l-secondary ring-1 ring-primary/20"
                  : "border-border-subtle hover:border-text-secondary"
              }`}
            >
              <span className="font-hero text-2xl text-primary tracking-wide block">
                {w.abbr}
              </span>
              <span className="font-sans text-[13px] font-bold text-[#1A1A18] leading-tight mt-1.5 line-clamp-1">
                {w.name.split(" ")[0]}
              </span>
              <span className="font-sans text-[11px] text-[#9B9A95] font-medium mt-1">
                MET {w.met}
              </span>
            </button>
          );
        })}
      </div>

      <div className="bg-white border border-border-subtle rounded-xl p-6 md:p-8 space-y-8 shadow-sm">
        {/* Duration Slider */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label htmlFor="duration-slider" className="font-sans text-xs text-[#9B9A95] tracking-widest uppercase font-bold">
              훈련 기간 (DURATION)
            </label>
            <span className="font-hero text-2xl text-[#1A1A18]">
              {duration} MIN
            </span>
          </div>
          <input
            id="duration-slider"
            type="range"
            min="10"
            max="120"
            step="5"
            value={duration}
            onChange={(e) => setDuration(parseInt(e.target.value) || 45)}
            className="w-full cursor-pointer h-1.5 focus:outline-none"
          />
        </div>

        {/* Current weight */}
        <div className="flex flex-col gap-1.5 max-w-[220px]">
          <label htmlFor="w-workout-input" className="font-sans text-xs text-[#9B9A95] tracking-widest uppercase font-bold">
            현재 체중 (KG)
          </label>
          <input
            id="w-workout-input"
            type="number"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="70"
            className="h-12 px-4 rounded-lg border border-border-subtle focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none text-[15px] font-sans font-medium"
          />
        </div>
      </div>

      {/* Results Dynamic display */}
      <div className="bg-primary p-6 md:p-8 rounded-xl text-center text-white space-y-6 shadow-md relative overflow-hidden">
        <div className="absolute inset-0 noise-texture pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <p className="font-sans text-[10px] text-white/50 tracking-[0.2em] font-bold">
            ESTIMATED ENERGY EXPENDITURE
          </p>
          <span className="font-hero text-[72px] sm:text-[96px] text-secondary leading-none block">
            {calculatedEnergy.toLocaleString()}
          </span>
          <p className="font-sans text-xs text-white/60 uppercase">
            {selectedWorkout.name} • {duration}분 기준 칼로리 소모량
          </p>
        </div>

        <div className="border-t border-white/10 pt-6 relative z-10">
          <h4 className="font-sans text-xs text-white/80 font-bold uppercase tracking-widest mb-4 flex items-center justify-center gap-1.5">
            <Flame size={14} className="text-secondary" />
            RECOVERY FUEL REQUIRED (비건 단백 동화 상태 복원 식품)
          </h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {recoveryFuels.map((f, i) => (
              <div key={i} className="bg-white/5 p-4 rounded-lg border border-white/5 text-center">
                <p className="font-sans text-[9px] text-white/40 uppercase tracking-widest font-bold">
                  {f.label}
                </p>
                <p className="font-sans text-[14px] font-bold text-secondary mt-1">
                  {f.name}
                </p>
                <p className="font-sans text-[10px] text-white/50 mt-0.5">
                  {f.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
