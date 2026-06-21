import React, { useState } from "react";
import { FOODS_DB, MEAL_KEYS, dateToKey, formatDateKo } from "../data";
import { DailyTrackerLog, DailyMealData, MealItem } from "../types";
import { ChevronLeft, ChevronRight, Plus, Trash2, Coffee, Utensils, Moon, Apple } from "lucide-react";

interface MealPlannerProps {
  logs: Record<string, DailyTrackerLog>;
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  onUpdateLog: (dateKey: string, updatedLog: DailyTrackerLog) => void;
  targets: {
    kcal: number;
    protein: number;
    leucine: number;
    iron: number;
    calcium: number;
  };
}

export function MealPlanner({
  logs,
  selectedDate,
  onDateChange,
  onUpdateLog,
  targets,
}: MealPlannerProps) {
  const dateKey = dateToKey(selectedDate);
  const currentLogs = logs[dateKey] || {};
  
  // Initialize meals safely
  const meals: DailyMealData = currentLogs.meals || {
    breakfast: [],
    lunch: [],
    dinner: [],
    snack: [],
  };

  const [selectedFoodIds, setSelectedFoodIds] = useState<Record<string, string>>({
    breakfast: FOODS_DB[0].id,
    lunch: FOODS_DB[0].id,
    dinner: FOODS_DB[0].id,
    snack: FOODS_DB[0].id,
  });

  const changeDay = (days: number) => {
    const nextDate = new Date(selectedDate);
    nextDate.setDate(nextDate.getDate() + days);
    onDateChange(nextDate);
  };

  const getMealIcon = (iconName: string) => {
    switch (iconName) {
      case "Coffee": return <Coffee size={18} className="text-[#C9A84C]" />;
      case "Utensils": return <Utensils size={18} className="text-[#C9A84C]" />;
      case "Moon": return <Moon size={18} className="text-[#C9A84C]" />;
      case "Apple": return <Apple size={18} className="text-[#C9A84C]" />;
      default: return <Utensils size={18} className="text-[#C9A84C]" />;
    }
  };

  const addFoodToMeal = (mealKey: "breakfast" | "lunch" | "dinner" | "snack") => {
    const foodId = selectedFoodIds[mealKey];
    if (!foodId) return;

    const updatedMealList = [...meals[mealKey], { id: foodId, g: 100 }];
    const updatedMeals = {
      ...meals,
      [mealKey]: updatedMealList,
    };

    onUpdateLog(dateKey, {
      ...currentLogs,
      meal: true,
      meals: updatedMeals,
    });
  };

  const removeFoodFromMeal = (
    mealKey: "breakfast" | "lunch" | "dinner" | "snack",
    itemIndex: number
  ) => {
    const updatedMealList = meals[mealKey].filter((_, idx) => idx !== itemIndex);
    const updatedMeals = {
      ...meals,
      [mealKey]: updatedMealList,
    };

    // Calculate if there are any meals left
    const hasAnyMeals = Object.values(updatedMeals).some((m) => m && m.length > 0);

    onUpdateLog(dateKey, {
      ...currentLogs,
      meal: hasAnyMeals,
      meals: updatedMeals,
    });
  };

  const updateFoodGrams = (
    mealKey: "breakfast" | "lunch" | "dinner" | "snack",
    itemIndex: number,
    gramsStr: string
  ) => {
    const gVal = parseInt(gramsStr) || 0;
    const updatedMealList = meals[mealKey].map((item, idx) =>
      idx === itemIndex ? { ...item, g: Math.max(0, gVal) } : item
    );

    const updatedMeals = {
      ...meals,
      [mealKey]: updatedMealList,
    };

    onUpdateLog(dateKey, {
      ...currentLogs,
      meals: updatedMeals,
    });
  };

  // Compute calculated nutrition totals for the current active day
  const dailyEaten = React.useMemo(() => {
    let kcal = 0;
    let pro = 0;
    let leu = 0;
    let fe = 0;
    let ca = 0;

    Object.values(meals).forEach((items) => {
      if (!items) return;
      items.forEach((item) => {
        const food = FOODS_DB.find((f) => f.id === item.id);
        if (!food) return;

        const ratio = item.g / 100;
        kcal += Math.round(food.kcal100 * ratio);
        pro += Math.round(food.p100 * ratio);
        leu += Math.round(food.leu100 * ratio);
        fe += food.fe100 * ratio;
        ca += food.ca100 * ratio;
      });
    });

    return {
      kcal,
      protein: pro,
      leucine: leu,
      iron: Math.round(fe * 10) / 10,
      calcium: Math.round(ca),
    };
  }, [meals]);

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <div className="text-center md:text-left">
        <h2 className="font-sans text-3xl font-extrabold text-[#1A1A18] leading-tight">식단 플래너</h2>
        <p className="text-[#9B9A95] font-sans text-sm mt-1">
          로마 검투사(Hordearii)들의 강인함을 지탱하던 고대 비건 영양학의 현대적 식사 기록.
        </p>
      </div>

      {/* Date Switcher */}
      <div className="flex items-center justify-between border-b border-border-subtle pb-4 mt-6">
        <button
          type="button"
          onClick={() => changeDay(-1)}
          className="material-symbols-outlined text-primary hover:bg-surface-container-high rounded-full p-2 transition-all cursor-pointer border border-border-subtle bg-white"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="font-sans text-base font-bold text-primary tracking-wide uppercase">
          {formatDateKo(selectedDate).toUpperCase()}
        </span>
        <button
          type="button"
          onClick={() => changeDay(1)}
          className="material-symbols-outlined text-primary hover:bg-surface-container-high rounded-full p-2 transition-all cursor-pointer border border-border-subtle bg-white"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Quick Target VS Eaten Progress */}
      <div className="bg-[#FCF9F5] border border-border-subtle rounded-xl p-5 shadow-inner">
        <p className="font-sans text-[11px] text-[#9B9A95] tracking-[0.1em] font-semibold uppercase mb-4">
          TODAY'S ACCUMULATED TARGET METRICS
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
          <div className="bg-white p-3.5 rounded-lg border border-border-subtle text-center">
            <p className="font-sans text-[10px] text-[#9B9A95] uppercase font-bold">CALORIES</p>
            <p className="font-hero text-2xl text-primary mt-1">
              {dailyEaten.kcal} / <span className="text-text-secondary font-sans text-xs font-normal">{targets.kcal} kcal</span>
            </p>
          </div>
          <div className="bg-white p-3.5 rounded-lg border border-border-subtle text-center">
            <p className="font-sans text-[10px] text-[#9B9A95] uppercase font-bold">PROTEIN</p>
            <p className="font-hero text-2xl text-primary mt-1">
              {dailyEaten.protein}g / <span className="text-text-secondary font-sans text-xs font-normal">{targets.protein}g</span>
            </p>
          </div>
          <div className="bg-white p-3.5 rounded-lg border border-border-subtle text-center">
            <p className="font-sans text-[10px] text-[#9B9A95] uppercase font-bold">LEUCINE</p>
            <p className="font-hero text-2xl text-primary mt-1">
              {dailyEaten.leucine.toLocaleString()} / <span className="text-text-secondary font-sans text-xs font-normal">{targets.leucine}mg</span>
            </p>
          </div>
          <div className="bg-white p-3.5 rounded-lg border border-border-subtle text-center">
            <p className="font-sans text-[10px] text-[#9B9A95] uppercase font-bold">IRON</p>
            <p className="font-hero text-2xl text-primary mt-1">
              {dailyEaten.iron}mg / <span className="text-text-secondary font-sans text-xs font-normal">{targets.iron}mg</span>
            </p>
          </div>
        </div>

        {/* Dynamic target bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-[#9B9A95] font-semibold">
            <span>CALORIE GOAL PROGRESSIVE FILL</span>
            <span>{targets.kcal > 0 ? Math.min(100, Math.round((dailyEaten.kcal / targets.kcal) * 100)) : 0}%</span>
          </div>
          <div className="h-2 bg-border-subtle rounded-full overflow-hidden">
            <div
              className="h-full bg-secondary transition-all duration-300"
              style={{
                width: `${targets.kcal > 0 ? Math.min(100, (dailyEaten.kcal / targets.kcal) * 100) : 0}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Meal segments cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {MEAL_KEYS.map((m) => {
          const items = meals[m.key] || [];
          const mealKcalTotal = items.reduce((sum, item) => {
            const food = FOODS_DB.find((f) => f.id === item.id);
            return sum + (food ? Math.round((food.kcal100 * item.g) / 100) : 0);
          }, 0);

          return (
            <div
              key={m.key}
              className="bg-white border border-border-subtle rounded-xl p-6 shadow-sm flex flex-col justify-between"
              style={{ borderTop: "3.5px solid #C9A84C" }}
            >
              <div>
                {/* Segment Header */}
                <div className="flex justify-between items-center mb-5 border-b border-border-subtle pb-2">
                  <div className="flex items-center gap-2">
                    {getMealIcon(m.icon)}
                    <span className="font-sans text-base font-extrabold text-primary tracking-wide">
                      {m.label}
                    </span>
                  </div>
                  <span className="font-hero text-xl text-secondary">{mealKcalTotal} KCAL</span>
                </div>

                {/* Added Food List */}
                <div className="space-y-3 mb-6 min-h-[40px]">
                  {items.length === 0 ? (
                    <p className="text-xs text-[#9B9A95] italic font-sans py-2">
                      식사를 추가해 주세요.
                    </p>
                  ) : (
                    <div className="divide-y divide-border-subtle/40">
                      {items.map((item, idx) => {
                        const food = FOODS_DB.find((f) => f.id === item.id);
                        if (!food) return null;
                        const calories = Math.round((food.kcal100 * item.g) / 100);

                        return (
                          <div key={idx} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                            <div className="flex-1 min-w-0">
                              <p className="font-sans text-[13px] font-bold text-[#1A1A18] truncate">
                                {food.name}
                              </p>
                              <span className="bg-secondary/10 text-primary text-[9px] font-semibold px-1 py-0.5 rounded">
                                {food.tag}
                              </span>
                            </div>

                            {/* Weight Gram Input */}
                            <div className="flex items-center gap-1.5 shrink-0">
                              <input
                                id={`g-input-${m.key}-${idx}`}
                                aria-label="Grams"
                                type="number"
                                value={item.g}
                                onChange={(e) => updateFoodGrams(m.key, idx, e.target.value)}
                                className="w-16 h-8 text-center rounded-md border border-border-subtle text-xs p-0 focus:border-primary focus:ring-0 focus:outline-none font-mono"
                              />
                              <span className="text-[11px] text-[#9B9A95] font-sans font-medium">{food.unit}</span>
                            </div>

                            {/* Kcal value */}
                            <span className="text-[12px] text-text-secondary font-mono w-16 text-right shrink-0">
                              {calories} kcal
                            </span>

                            {/* Deletion icon */}
                            <button
                              type="button"
                              onClick={() => removeFoodFromMeal(m.key, idx)}
                              className="text-[#9B9A95] hover:text-red-700 transition-colors p-1"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Add selection sector */}
              <div className="flex gap-2.5 pt-4 border-t border-border-subtle/50 mt-auto">
                <select
                  aria-label="Add Food"
                  value={selectedFoodIds[m.key]}
                  onChange={(e) =>
                    setSelectedFoodIds({
                      ...selectedFoodIds,
                      [m.key]: e.target.value,
                    })
                  }
                  className="flex-1 h-10 px-2 border border-border-subtle rounded-md bg-white focus:border-primary focus:outline-none text-xs text-[#1A1A18] font-sans"
                >
                  {FOODS_DB.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} (Pro: {f.p100}g / 100{f.unit})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => addFoodToMeal(m.key)}
                  className="bg-primary hover:bg-primary/95 text-white h-10 px-4 rounded-md font-sans text-xs uppercase font-extrabold tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus size={14} />
                  추가
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
