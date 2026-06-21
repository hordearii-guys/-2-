import React, { useState } from "react";
import { DailyTrackerLog } from "../types";
import { dateToKey, WORKOUTS } from "../data";
import { ChevronLeft, ChevronRight, Award, Utensils, Flame, CalendarRange } from "lucide-react";

interface TrackingCalendarProps {
  logs: Record<string, DailyTrackerLog>;
}

export function TrackingCalendar({ logs }: TrackingCalendarProps) {
  const [calDate, setCalDate] = useState<Date>(new Date());
  const [selectedLogKey, setSelectedLogKey] = useState<string>(dateToKey(new Date()));
  const [selectedNum, setSelectedNum] = useState<number>(new Date().getDate());

  const year = calDate.getFullYear();
  const month = calDate.getMonth();

  const months = [
    "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
  ];

  const changeMonth = (offset: number) => {
    const newDate = new Date(calDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setCalDate(newDate);
  };

  const getDaysInMonth = () => {
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const blanks = Array(firstDayIndex).fill(null);
    const days = Array.from({ length: totalDays }, (_, idx) => idx + 1);

    return { blanks, days };
  };

  const { blanks, days } = getDaysInMonth();

  const handleDaySelect = (dayNum: number) => {
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
    setSelectedLogKey(key);
    setSelectedNum(dayNum);
  };

  // Determine weekly streak (current week SUN to SAT)
  const getWeeklyStreak = () => {
    const today = new Date();
    const currentDayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday etc.
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - currentDayOfWeek);

    const weekDays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

    return weekDays.map((day, idx) => {
      const targetDate = new Date(startOfWeek);
      targetDate.setDate(startOfWeek.getDate() + idx);
      const key = dateToKey(targetDate);
      const log = logs[key];

      return {
        label: day,
        key,
        isActive: !!log,
        completedBoth: log && log.meal && log.workout,
      };
    });
  };

  const weeklyStreak = getWeeklyStreak();
  const targetLog = logs[selectedLogKey];

  return (
    <div className="space-y-6">
      <div className="text-center md:text-left">
        <h2 className="font-sans text-3xl font-extrabold text-[#1A1A18] leading-tight">달력 및 주간 기록</h2>
        <p className="text-[#9B9A95] font-sans text-sm mt-1">
          훈련(Training)과 건강 식사(Nutrition) 달성률을 체크하여 전사들의 일일 루틴 완성도를 모니터링합니다.
        </p>
      </div>

      {/* Weekly target streak */}
      <div className="space-y-3 p-4 bg-white border border-border-subtle rounded-xl shadow-sm">
        <p className="font-sans text-xs text-[#9B9A95] tracking-widest uppercase font-bold flex items-center gap-1.5">
          <Award size={14} className="text-secondary" />
          WEEKLY OVERVIEW STREAK (이번주 달성도)
        </p>
        <div className="flex gap-2 h-10">
          {weeklyStreak.map((day, idx) => (
            <div
              key={idx}
              className={`flex-1 rounded-md flex flex-col items-center justify-center text-[10px] uppercase font-bold text-white transition-all ${
                day.isActive
                  ? day.completedBoth
                    ? "bg-[#C9A84C]" // gold = completed meal + workout
                    : "bg-[#0A3318]" // green = completed one
                  : "bg-border-subtle text-text-secondary"
              }`}
            >
              <span>{day.label}</span>
              {day.isActive && (
                <div className="w-1 h-1 rounded-full bg-white mt-0.5" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Calendar layout card */}
      <div className="bg-white border border-border-subtle rounded-xl p-6 shadow-sm">
        {/* Header calendar navigation */}
        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            className="text-primary hover:bg-surface-container-high rounded-full p-2 transition-all cursor-pointer border border-border-subtle"
          >
            <ChevronLeft size={16} />
          </button>
          
          <h3 className="font-hero text-2xl text-primary uppercase tracking-wider">
            {months[month]} {year}
          </h3>

          <button
            type="button"
            onClick={() => changeMonth(1)}
            className="text-primary hover:bg-surface-container-high rounded-full p-2 transition-all cursor-pointer border border-border-subtle"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Days of week titles */}
        <div className="grid grid-cols-7 gap-1 text-center mb-2 font-sans text-xs font-bold text-[#9B9A95] tracking-widest">
          {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((d) => (
            <div key={d} className="py-2">{d}</div>
          ))}
        </div>

        {/* Calendar day grid cells */}
        <div className="grid grid-cols-7 gap-1">
          {/* Empty cells representing starting day offset */}
          {blanks.map((_, idx) => (
            <div key={`blank-${idx}`} className="aspect-square bg-transparent" />
          ))}

          {/* Real day items */}
          {days.map((d) => {
            const tempKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
            const log = logs[tempKey];
            
            // Check if selected cell matches this cell
            const isSelected = selectedLogKey === tempKey;
            
            // Check if cell is specifically today's real date
            const today = new Date();
            const isToday =
              today.getFullYear() === year &&
              today.getMonth() === month &&
              today.getDate() === d;

            let indicatorClass = "bg-transparent";
            if (log) {
              indicatorClass = log.meal && log.workout ? "bg-secondary" : "bg-primary";
            }

            return (
              <button
                key={`day-${d}`}
                type="button"
                onClick={() => handleDaySelect(d)}
                className={`aspect-square border border-transparent rounded-lg flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-surface-container-low ${
                  isSelected 
                    ? "border-secondary font-bold text-primary bg-secondary/10" 
                    : isToday 
                    ? "bg-primary text-white font-bold" 
                    : "text-on-surface"
                }`}
              >
                <span className="font-sans text-xs">{d}</span>
                {log && (
                  <div className={`w-1.5 h-1.5 rounded-full mt-1 ${indicatorClass}`} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected day log details panels */}
      <div className="bg-white border border-border-subtle rounded-xl p-6 shadow-sm">
        <p className="font-sans text-xs text-[#9B9A95] tracking-widest font-bold uppercase border-b border-border-subtle pb-2 mb-4 flex items-center gap-1.5">
          <CalendarRange size={14} className="text-[#C9A84C]" />
          {month + 1}월 {selectedNum}일 — PERFORMANCE LOG DETAIL
        </p>

        {!targetLog || (!targetLog.meal && !targetLog.workout) ? (
          <div className="text-center py-8">
            <p className="font-sans text-xs text-[#9B9A95] tracking-widest uppercase italic">
              아직 해당 날짜의 훈련 및 식사 기록 데이터가 존재하지 않습니다.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {targetLog.meal && (
              <div className="flex items-center gap-4 bg-surface-container-lowest p-3 rounded-lg border border-border-subtle/50">
                <div className="p-2.5 bg-secondary/10 text-secondary rounded-lg shrink-0">
                  <Utensils size={18} />
                </div>
                <div>
                  <p className="font-sans text-xs font-bold text-primary uppercase">
                    NUTRITION LOGGED
                  </p>
                  <p className="font-sans text-[11px] text-[#9B9A95] mt-0.5">
                    식단 구성 및 칼로리 타겟 매칭 데이터가 완료되었습니다.
                  </p>
                </div>
              </div>
            )}

            {targetLog.workout && (
              <div className="flex items-center gap-4 bg-surface-container-lowest p-3 rounded-lg border border-border-subtle/50">
                <div className="p-2.5 bg-primary/10 text-primary rounded-lg shrink-0">
                  <Flame size={18} />
                </div>
                <div>
                  <p className="font-sans text-xs font-bold text-primary uppercase">
                    TRAINING COMPLETED
                  </p>
                  <p className="font-sans text-[11px] text-text-secondary mt-0.5">
                    {targetLog.workoutKcal ? `${targetLog.workoutKcal} kcal` : "계산된"} 에너지가 소모되었으며, 회복이 제안되었습니다.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
