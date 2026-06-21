import React, { useState, useEffect } from "react";
import { FOODS_DB } from "../data";
import { Dumbbell, Info } from "lucide-react";

interface PerformanceCalculatorProps {
  initialWeight?: number;
  initialHeight?: number;
  initialAge?: number;
  initialGender?: "m" | "f";
  initialIntensity?: number;
  initialGoal?: "m" | "c" | "b";
  onCalculate: (data: {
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
  }) => void;
}

export function PerformanceCalculator({
  initialWeight = 70,
  initialHeight = 175,
  initialAge = 28,
  initialGender = "m",
  initialIntensity = 1.375,
  initialGoal = "m",
  onCalculate,
}: PerformanceCalculatorProps) {
  const [weight, setWeight] = useState<string>(initialWeight.toString());
  const [height, setHeight] = useState<string>(initialHeight.toString());
  const [age, setAge] = useState<string>(initialAge.toString());
  const [gender, setGender] = useState<"m" | "f">(initialGender);
  const [intensity, setIntensity] = useState<number>(initialIntensity);
  const [goal, setGoal] = useState<"m" | "c" | "b">(initialGoal);

  const [results, setResults] = useState<{
    kcal: number;
    protein: number;
    leucine: number;
    iron: number;
    calcium: number;
  } | null>(null);

  // Auto calculate when mounting if there are valid inputs
  useEffect(() => {
    if (initialWeight && initialHeight && initialAge) {
      calculate(false);
    }
  }, []);

  const calculate = (triggerScroll = true) => {
    const wNum = parseFloat(weight);
    const hNum = parseFloat(height);
    const aNum = parseFloat(age);

    if (isNaN(wNum) || isNaN(hNum) || isNaN(aNum) || wNum <= 0 || hNum <= 0 || aNum <= 0) {
      alert("올바른 신체 데이터를 입력해 주세요.");
      return;
    }

    // Mifflin-St Jeor Equation
    const bmr = gender === "m" 
      ? 10 * wNum + 6.25 * hNum - 5 * aNum + 5 
      : 10 * wNum + 6.25 * hNum - 5 * aNum - 161;

    const tdee = Math.round(bmr * intensity);
    
    // Adjust based on goal
    let kcal = tdee;
    if (goal === "c") kcal = tdee - 300;
    if (goal === "b") kcal = tdee + 300;

    // Protein Target: higher active needs more
    const protRate = intensity >= 1.725 ? 2.0 : intensity >= 1.55 ? 1.8 : 1.6;
    const protein = Math.round(wNum * protRate);
    
    // Leucine Target (75mg/kg of weight, or ratio to protein)
    const leucine = Math.max(Math.round(protein * 75), 7500);

    // Iron Target (Iron recommendations for vegans are 1.8x higher due to bioavailability, as in prompt list)
    const iron = Math.round((gender === "f" ? 18 : 8) * 1.8);
    const calcium = 1000; // standard 1000mg target

    const newResults = { kcal, protein, leucine, iron, calcium };
    setResults(newResults);

    onCalculate({
      weight: wNum,
      height: hNum,
      age: aNum,
      gender,
      intensity,
      goal,
      ...newResults,
    });

    if (triggerScroll) {
      setTimeout(() => {
        const resultsEl = document.getElementById("performance-tracker-results");
        if (resultsEl) {
          resultsEl.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    }
  };

  const getTipText = () => {
    if (!results) return "";
    const formattedKcal = results.kcal.toLocaleString();
    switch (goal) {
      case "m":
        return `유지 칼로리 <b>${formattedKcal} kcal</b> 목표. 신체 퍼포먼스 극대화와 지속적인 운동 능력을 병행하는 균형적 비건 식단입니다.`;
      case "c":
        return `지방 연소 모드. 하루 <b>${formattedKcal} kcal</b> 섭취. 근 손실 방지를 위해 단백질 및 류신 섭취 목표량을 엄격히 준수하세요.`;
      case "b":
        return `매스 증가 모드. 하루 <b>${formattedKcal} kcal</b> 섭취. 고강도 오버로드 훈련과 충분한 류신 결합 단백질 공급으로 비건 머슬 매스 업을 타겟팅합니다.`;
    }
  };

  // Get food options sorted or highlighted for high protein
  const recommendedFoods = [...FOODS_DB]
    .sort((a, b) => b.p100 - a.p100)
    .slice(0, 4);

  return (
    <div className="space-y-12">
      {/* 1. INPUT CARD */}
      <div className="space-y-4">
        <p className="font-sans text-xs text-[#9B9A95] tracking-[0.15em] font-semibold uppercase">
          01 — PHYSICAL DATA
        </p>
        
        <div className="bg-white border border-border-subtle rounded-xl p-6 md:p-8 shadow-sm border-t-4 border-secondary">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {/* Weight */}
            <div className="flex flex-col gap-1.5 align-middle">
              <label htmlFor="w-input" className="font-sans text-xs text-[#9B9A95] tracking-wider uppercase font-semibold">
                체중 (KG)
              </label>
              <input
                id="w-input"
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="70"
                className="h-12 px-4 rounded-lg border border-border-subtle focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none text-[15px] font-sans font-medium"
              />
            </div>

            {/* Height */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="h-input" className="font-sans text-xs text-[#9B9A95] tracking-wider uppercase font-semibold">
                키 (CM)
              </label>
              <input
                id="h-input"
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="175"
                className="h-12 px-4 rounded-lg border border-border-subtle focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none text-[15px] font-sans font-medium"
              />
            </div>

            {/* Age */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="a-input" className="font-sans text-xs text-[#9B9A95] tracking-wider uppercase font-semibold">
                나이
              </label>
              <input
                id="a-input"
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="28"
                className="h-12 px-4 rounded-lg border border-border-subtle focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none text-[15px] font-sans font-medium"
              />
            </div>

            {/* Gender */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="g-input" className="font-sans text-xs text-[#9B9A95] tracking-wider uppercase font-semibold">
                성별
              </label>
              <select
                id="g-input"
                value={gender}
                onChange={(e) => setGender(e.target.value as "m" | "f")}
                className="h-12 px-4 rounded-lg border border-border-subtle bg-white focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none text-[15px] font-sans font-medium"
              >
                <option value="m">남성 (Hordearii)</option>
                <option value="f">여성 (Gladiatrix)</option>
              </select>
            </div>
          </div>

          {/* Activity Intensity */}
          <div className="mt-8 space-y-3">
            <span className="block font-sans text-xs text-[#9B9A95] tracking-wider uppercase font-semibold">
              활동 강도
            </span>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {[
                { label: "비활동", value: 1.2, desc: "운동 부족, 주로 앉아 지냄" },
                { label: "저강도", value: 1.375, desc: "주 1-3일 가벼운 운동" },
                { label: "중강도", value: 1.55, desc: "주 3-5일 격렬한 훈련" },
                { label: "고강도", value: 1.725, desc: "매일 격렬한 글래디에이터식 훈련" },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setIntensity(item.value)}
                  className={`py-3 px-4 rounded-lg border text-left transition-all relative ${
                    intensity === item.value
                      ? "border-primary bg-primary text-white"
                      : "border-border-subtle hover:border-gray-400 bg-transparent text-on-surface"
                  }`}
                >
                  <p className="font-sans text-xs font-semibold uppercase">{item.label}</p>
                  <p className={`text-[10px] mt-1 ${intensity === item.value ? "text-white/70" : "text-text-secondary"}`}>
                    {item.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Goal Select */}
          <div className="mt-6 flex flex-col gap-1.5">
            <label htmlFor="goal-input" className="font-sans text-xs text-[#9B9A95] tracking-wider uppercase font-semibold">
              훈련 목표
            </label>
            <select
              id="goal-input"
              value={goal}
              onChange={(e) => setGoal(e.target.value as "m" | "c" | "b")}
              className="h-12 px-4 rounded-lg border border-border-subtle bg-white focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none text-[15px] font-sans font-medium"
            >
              <option value="m">체중 유지 (Performance)</option>
              <option value="c">체지방 감량 (Cut)</option>
              <option value="b">근육 증가 (Mass)</option>
            </select>
          </div>

          {/* Action Button */}
          <button
            type="button"
            onClick={() => calculate(true)}
            className="mt-8 w-full h-[54px] bg-secondary hover:bg-secondary/90 text-primary font-bold text-[16px] uppercase tracking-wider rounded-lg transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
          >
            <Dumbbell size={18} />
            목표량 산출하기
          </button>
        </div>
      </div>

      {/* 2. RESULTS CONTAINER */}
      {results && (
        <div id="performance-tracker-results" className="space-y-8 scroll-mt-24">
          <p className="font-sans text-xs text-[#9B9A95] tracking-[0.15em] font-semibold uppercase">
            02 — PERFORMANCE TARGETS
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-border-subtle rounded-xl p-6 text-center shadow-sm">
              <span className="font-hero text-[58px] text-primary leading-none block">
                {results.kcal.toLocaleString()}
              </span>
              <p className="font-sans text-xs text-[#9B9A95] tracking-widest uppercase font-semibold mt-1">
                KCAL / DAY
              </p>
            </div>

            <div className="bg-white border border-border-subtle rounded-xl p-6 text-center shadow-sm">
              <span className="font-hero text-[58px] text-primary leading-none block">
                {results.protein}
              </span>
              <p className="font-sans text-xs text-[#9B9A95] tracking-widest uppercase font-semibold mt-1">
                PROTEIN (G)
              </p>
            </div>

            <div className="bg-white border border-border-subtle rounded-xl p-6 text-center shadow-sm">
              <span className="font-hero text-[58px] text-primary leading-none block">
                {results.leucine.toLocaleString()}
              </span>
              <p className="font-sans text-xs text-[#9B9A95] tracking-widest uppercase font-semibold mt-1">
                LEUCINE (MG)
              </p>
            </div>
          </div>

          {/* Tips block */}
          <div className="bg-white border border-border-subtle rounded-xl p-6 card-accent shadow-sm flex gap-4 items-start">
            <div className="p-2 bg-secondary/10 text-secondary rounded-lg shrink-0">
              <Info size={18} />
            </div>
            <p
              className="text-sans text-sm text-on-surface leading-relaxed"
              dangerouslySetInnerHTML={{ __html: getTipText() }}
            />
          </div>

          {/* Micro chart ratios */}
          <div className="bg-white border border-border-subtle rounded-xl p-6 md:p-8 shadow-sm border-t-2 border-secondary">
            <p className="font-sans text-xs text-[#9B9A95] tracking-[0.1em] font-semibold uppercase mb-6">
              MICRONUTRIENT RATIO FOR ATHLETIC EFFICIENCY
            </p>
            
            <div className="space-y-5">
              {[
                { name: "PROTEIN", label: `${results.protein} g`, percent: 100, color: "bg-primary" },
                { name: "LEUCINE (류신)", label: `${results.leucine.toLocaleString()} mg`, percent: 90, color: "bg-blue-600" },
                { name: "IRON (철분 - 활성 흡수 조절)", label: `${results.iron} mg`, percent: 75, color: "bg-red-700" },
                { name: "CALCIUM (칼슘 - 전해질 조절)", label: "1,000 mg", percent: 60, color: "bg-amber-600" },
              ].map((n, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between font-sans text-xs text-text-secondary font-medium tracking-wider">
                    <span>{n.name}</span>
                    <span className="font-mono text-xs">{n.label}</span>
                  </div>
                  <div className="h-1.5 bg-border-subtle rounded-full overflow-hidden">
                    <div
                      className={`h-full ${n.color} transition-all duration-1000`}
                      style={{ width: `${n.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Standard recommended foods */}
          <div className="space-y-4 pt-4">
            <p className="font-sans text-xs text-[#9B9A95] tracking-[0.1em] font-semibold uppercase">
              03 — RECOMMENDED ANCIENT FOODS
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {recommendedFoods.map((f) => (
                <div key={f.id} className="bg-white border border-border-subtle rounded-xl p-5 card-accent shadow-sm flex flex-col justify-between">
                  <div>
                    <h5 className="font-sans text-[16px] font-bold text-primary mb-1">
                      {f.name}
                    </h5>
                    <p className="text-[#9B9A95] font-sans text-xs">
                      Pro: {f.p100}g | Leu: {f.leu100}mg
                    </p>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <span className="bg-secondary/15 text-primary text-[10px] font-bold px-2 py-0.5 rounded border border-secondary/20">
                      {f.tag}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
