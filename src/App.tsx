/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { FOODS_DB, MEAL_KEYS, dateToKey } from "./data";
import { DailyTrackerLog } from "./types";
import { PerformanceCalculator } from "./components/PerformanceCalculator";
import { MealPlanner } from "./components/MealPlanner";
import { WorkoutLog } from "./components/WorkoutLog";
import { TrackingCalendar } from "./components/TrackingCalendar";
import { motion, AnimatePresence } from "motion/react";
import { 
  Menu, 
  Dumbbell, 
  Utensils, 
  Flame, 
  Calendar as CalendarIcon, 
  Github, 
  ChevronDown 
} from "lucide-react";

export default function App() {
  const [currentTab, setCurrentTab] = useState<"home" | "meal" | "workout" | "calendar">("home");
  const [mealSelectedDate, setMealSelectedDate] = useState<Date>(new Date());
  
  // Persisted state 1: Daily activity logs
  const [logs, setLogs] = useState<Record<string, DailyTrackerLog>>(() => {
    try {
      const saved = localStorage.getItem("hordearii_user_logs");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Persisted state 2: Calculated physical data
  const [physicalData, setPhysicalData] = useState(() => {
    try {
      const saved = localStorage.getItem("hordearii_physical");
      return saved ? JSON.parse(saved) : {
        weight: 70,
        height: 175,
        age: 28,
        gender: "m" as "m" | "f",
        intensity: 1.375,
        goal: "m" as "m" | "c" | "b"
      };
    } catch {
      return {
        weight: 70,
        height: 175,
        age: 28,
        gender: "m" as "m" | "f",
        intensity: 1.375,
        goal: "m" as "m" | "c" | "b"
      };
    }
  });

  // Persisted state 3: Calculated targets
  const [targets, setTargets] = useState(() => {
    try {
      const saved = localStorage.getItem("hordearii_targets");
      return saved ? JSON.parse(saved) : {
        kcal: 2000,
        protein: 100,
        leucine: 7500,
        iron: 15,
        calcium: 1000
      };
    } catch {
      return {
        kcal: 2000,
        protein: 100,
        leucine: 7500,
        iron: 15,
        calcium: 1000
      };
    }
  });

  // Watchers to write updates directly back into LocalStorage
  useEffect(() => {
    localStorage.setItem("hordearii_user_logs", JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem("hordearii_physical", JSON.stringify(physicalData));
  }, [physicalData]);

  useEffect(() => {
    localStorage.setItem("hordearii_targets", JSON.stringify(targets));
  }, [targets]);

  const handleCalculate = (data: {
    weight: number;
    height: number;
    age: number;
    gender: "m" | "f";
    intensity: number;
    goal: "m" | "c" | "b";
    kcal: number;
    protein: number;
    leucine: number;
    iron: number;
    calcium: number;
  }) => {
    setPhysicalData({
      weight: data.weight,
      height: data.height,
      age: data.age,
      gender: data.gender,
      intensity: data.intensity,
      goal: data.goal
    });

    setTargets({
      kcal: data.kcal,
      protein: data.protein,
      leucine: data.leucine,
      iron: data.iron,
      calcium: data.calcium
    });
  };

  const handleUpdateLog = (dateKey: string, updatedLog: DailyTrackerLog) => {
    setLogs((prev) => ({
      ...prev,
      [dateKey]: updatedLog
    }));
  };

  // Compute live meal tracker metrics for current mealDate
  const currentDateKey = dateToKey(mealSelectedDate);
  const todaysMeals = logs[currentDateKey]?.meals || {
    breakfast: [],
    lunch: [],
    dinner: [],
    snack: []
  };

  const mealSummary = React.useMemo(() => {
    let kcal = 0;
    let pro = 0;
    let leu = 0;
    let fe = 0;

    const mealLists = [
      todaysMeals.breakfast || [],
      todaysMeals.lunch || [],
      todaysMeals.dinner || [],
      todaysMeals.snack || []
    ];

    mealLists.forEach((items) => {
      items.forEach((item) => {
        const food = FOODS_DB.find((f) => f.id === item.id);
        if (!food) return;

        const ratio = item.g / 100;
        kcal += Math.round(food.kcal100 * ratio);
        pro += Math.round(food.p100 * ratio);
        leu += Math.round(food.leu100 * ratio);
        fe += food.fe100 * ratio;
      });
    });

    return {
      kcal,
      protein: pro,
      leucine: leu,
      iron: Math.round(fe * 10) / 10
    };
  }, [todaysMeals]);

  return (
    <div className="min-h-screen bg-[#fcf9f5] text-on-surface flex flex-col justify-between selection:bg-secondary/30 selection:text-primary pb-16 md:pb-0">
      
      {/* 1. TOP HEADER NAVIGATION - STAYS FIXED */}
      <header className="fixed top-0 w-full z-50 bg-primary border-b border-white/10 shadow-md">
        <div className="max-w-[800px] mx-auto flex justify-between items-center px-6 h-[64px]">
          
          {/* Logo / Title Area */}
          <div className="flex items-center gap-2">
            <Menu size={20} className="text-white md:hidden" />
            <h1 className="font-hero text-2xl text-secondary tracking-tighter uppercase font-medium">
              HORDEARII
            </h1>
          </div>

          {/* Desktop Nav Items */}
          <nav aria-label="Desktop Navigation" className="hidden md:flex items-center gap-2">
            {[
              { id: "home", label: "영양 계산" },
              { id: "meal", label: "식단 플래너" },
              { id: "workout", label: "운동 플래너" },
              { id: "calendar", label: "캘린더" }
            ].map((tab) => {
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCurrentTab(tab.id as any)}
                  className={`px-4 py-2 rounded-lg text-xs tracking-wider font-semibold transition-all cursor-pointer ${
                    isActive 
                      ? "text-secondary bg-white/5 font-extrabold" 
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

        </div>
      </header>

      {/* 2. MAIN WORKSPACE CONTENT */}
      <main className="mt-[64px] flex-grow flex flex-col">
        
        {/* Ambient Dark Hero Header, displayed on HOME tab purely */}
        {currentTab === "home" && (
          <div className="relative min-h-[50vh] bg-primary-container bg-[#0A3318] flex flex-col items-center justify-center text-center px-6 py-20 overflow-hidden">
            <div className="absolute inset-0 noise-texture pointer-events-none" />
            
            <div className="z-10 space-y-2">
              <p className="font-sans text-xs text-secondary mb-4 uppercase tracking-[0.2em] font-medium">
                Botanical Athletic Performance
              </p>
              <h2 className="font-hero text-[42px] sm:text-[68px] text-white uppercase leading-none tracking-wide select-none">
                검투사처럼 먹고
              </h2>
              <h2 className="font-hero text-[42px] sm:text-[68px] text-secondary uppercase leading-none tracking-wide select-none">
                검투사처럼 살아라
              </h2>
              <p className="pt-6 text-white/60 max-w-[460px] mx-auto font-sans text-sm leading-relaxed">
                최정예 전사들의 주식이었던 보리와 콩의 힘. 현대 스포츠 과학을 입힌 비건 퍼포먼스 가이드를 경험하세요.
              </p>
            </div>

            <div className="absolute bottom-6 animate-bounce">
              <ChevronDown size={22} className="text-secondary" />
            </div>
          </div>
        )}

        <div className="max-w-[800px] w-full mx-auto px-6 py-12 flex-grow">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="flex-grow"
            >
              {currentTab === "home" && (
                <PerformanceCalculator
                  initialWeight={physicalData.weight}
                  initialHeight={physicalData.height}
                  initialAge={physicalData.age}
                  initialGender={physicalData.gender}
                  initialIntensity={physicalData.intensity}
                  initialGoal={physicalData.goal}
                  onCalculate={handleCalculate}
                />
              )}

              {currentTab === "meal" && (
                <MealPlanner
                  logs={logs}
                  selectedDate={mealSelectedDate}
                  onDateChange={setMealSelectedDate}
                  onUpdateLog={handleUpdateLog}
                  targets={targets}
                />
              )}

              {currentTab === "workout" && (
                <WorkoutLog
                  logs={logs}
                  onUpdateLog={handleUpdateLog}
                  defaultWeight={physicalData.weight}
                />
              )}

              {currentTab === "calendar" && (
                <TrackingCalendar logs={logs} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

      </main>

      {/* 3. FLOATING SUMMARY BAR - SHOWN EXCLUSIVELY ON THE PLANNER VIEW */}
      {currentTab === "meal" && (
        <div className="fixed bottom-[64px] md:bottom-0 left-0 w-full z-[45] bg-primary h-[84px] border-t border-white/10 shadow-lg transition-all duration-300">
          <div className="max-w-[800px] mx-auto h-full flex items-center justify-around px-6 text-white">
            
            <div className="text-center">
              <p className="font-hero text-2xl text-secondary leading-none">
                {mealSummary.kcal.toLocaleString()}
              </p>
              <p className="font-sans text-[9px] uppercase tracking-widest text-white/50 font-semibold mt-1">
                KCAL
              </p>
            </div>

            <div className="text-center">
              <p className="font-hero text-2xl text-secondary leading-none">
                {mealSummary.protein}G
              </p>
              <p className="font-sans text-[9px] uppercase tracking-widest text-white/50 font-semibold mt-1">
                PROTEIN
              </p>
            </div>

            <div className="text-center">
              <p className="font-hero text-2xl text-secondary leading-none">
                {mealSummary.leucine.toLocaleString()}
              </p>
              <p className="font-sans text-[9px] uppercase tracking-widest text-white/50 font-semibold mt-1">
                LEU (MG)
              </p>
            </div>

            <div className="text-center">
              <p className="font-hero text-2xl text-secondary leading-none">
                {mealSummary.iron}
              </p>
              <p className="font-sans text-[9px] uppercase tracking-widest text-white/50 font-semibold mt-1">
                IRON (MG)
              </p>
            </div>

          </div>
        </div>
      )}

      {/* 4. PERSISTENT GLOBAL MOBILE BOTTOM BAR */}
      <nav aria-label="Mobile Bottom Navigation" className="md:hidden fixed bottom-0 left-0 w-full z-50 h-[64px] bg-primary border-t border-white/10 flex justify-around items-center shadow-lg">
        {[
          { id: "home", label: "Training", icon: Dumbbell },
          { id: "meal", label: "Nutrition", icon: Utensils },
          { id: "workout", label: "Progress", icon: Flame },
          { id: "calendar", label: "Calendar", icon: CalendarIcon }
        ].map((item) => {
          const isActive = currentTab === item.id;
          const IconComponent = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrentTab(item.id as any)}
              className={`flex flex-col items-center justify-center h-full px-4 border-t-2 transition-all cursor-pointer ${
                isActive
                  ? "text-secondary border-secondary font-bold font-extrabold"
                  : "text-white/55 border-transparent"
              }`}
            >
              <IconComponent size={18} />
              <span className="font-sans text-[9px] uppercase tracking-widest mt-1">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* 5. FOOTER COMPONENT */}
      <footer className="bg-primary bg-[#0A3318] py-16 px-6 text-center border-t border-white/5 relative z-10">
        <div className="max-w-[800px] mx-auto space-y-6">
          <h2 className="font-hero text-[#C9A84C] tracking-tighter text-[36px] select-none text-secondary">
            HORDEARII
          </h2>
          <p className="text-white/40 font-sans text-xs italic tracking-wider">
            Eat like a gladiator, Live like a gladiator.
          </p>
          
          <div className="flex justify-center gap-8 pt-4">
            <span className="text-secondary/70 hover:text-secondary font-sans text-xs cursor-pointer tracking-widest font-semibold transition-colors">
              INSTAGRAM
            </span>
            <span className="text-secondary/70 hover:text-secondary font-sans text-xs cursor-pointer tracking-widest font-semibold transition-colors">
              YOUTUBE
            </span>
            <span className="text-secondary/70 hover:text-secondary font-sans text-xs cursor-pointer tracking-widest font-semibold transition-colors">
              BLOG
            </span>
          </div>

          <p className="text-white/10 text-[10px] mt-8 uppercase tracking-widest font-mono">
            © 2024 HORDEARII GUYS. PERFORMANCE VEGANISM.
          </p>
        </div>
      </footer>

    </div>
  );
}
