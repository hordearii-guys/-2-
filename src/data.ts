import { Food, WorkoutType } from "./types";

export const FOODS_DB: Food[] = [
  { id: "tofu", name: "두부", unit: "g", p100: 8, leu100: 650, fe100: 1.5, ca100: 120, kcal100: 72, tag: "고단백·저칼" },
  { id: "lentil", name: "렌틸콩", unit: "g", p100: 26, leu100: 1870, fe100: 7.5, ca100: 56, kcal100: 352, tag: "류신 최강" },
  { id: "edamame", name: "에다마메", unit: "g", p100: 11, leu100: 790, fe100: 1.8, ca100: 60, kcal100: 122, tag: "완전단백질" },
  { id: "chick", name: "병아리콩", unit: "g", p100: 15, leu100: 1180, fe100: 4.7, ca100: 105, kcal100: 364, tag: "철분·칼슘" },
  { id: "quinoa", name: "퀴노아", unit: "g", p100: 14, leu100: 680, fe100: 4.6, ca100: 47, kcal100: 368, tag: "완전단백질" },
  { id: "tempeh", name: "템페", unit: "g", p100: 19, leu100: 1390, fe100: 2.7, ca100: 111, kcal100: 193, tag: "발효 고단백" },
  { id: "seitan", name: "세이탄 (밀고기)", unit: "g", p100: 75, leu100: 5400, fe100: 5.2, ca100: 142, kcal100: 370, tag: "단백질 끝판왕" },
  { id: "hemp", name: "햄프시드", unit: "g", p100: 33, leu100: 2270, fe100: 7.0, ca100: 70, kcal100: 553, tag: "류신·오메가3" },
  { id: "oat", name: "오트밀", unit: "g", p100: 13, leu100: 930, fe100: 4.7, ca100: 52, kcal100: 389, tag: "복합탄수화물" },
  { id: "soymilk", name: "두유", unit: "ml", p100: 3.5, leu100: 260, fe100: 0.4, ca100: 120, kcal100: 45, tag: "칼슘·단백질" },
  { id: "broc", name: "브로콜리", unit: "g", p100: 2.8, leu100: 140, fe100: 0.7, ca100: 47, kcal100: 34, tag: "비타민C·철분" },
  { id: "spinach", name: "시금치", unit: "g", p100: 2.9, leu100: 160, fe100: 2.7, ca100: 99, kcal100: 23, tag: "비타민K·철분" },
  { id: "banana", name: "바나나", unit: "g", p100: 1.1, leu100: 60, fe100: 0.3, ca100: 5, kcal100: 89, tag: "운동전 에너지" },
  { id: "avocado", name: "냉동 아보카도", unit: "g", p100: 2, leu100: 140, fe100: 0.6, ca100: 12, kcal100: 160, tag: "건강한 지방" },
  { id: "peanut", name: "땅콩버터", unit: "g", p100: 25, leu100: 1900, fe100: 1.9, ca100: 49, kcal100: 598, tag: "류신·건강지방" },
  { id: "chia", name: "치아시드", unit: "g", p100: 17, leu100: 1100, fe100: 7.7, ca100: 631, kcal100: 486, tag: "오메가3·칼슘" }
];

export const WORKOUTS: WorkoutType[] = [
  { id: "run", abbr: "RUN", name: "RUNNING (러닝)", met: 9.8 },
  { id: "lift", abbr: "LFT", name: "STRENGTH (웨이트 트레이닝)", met: 6.0 },
  { id: "hiit", abbr: "HT", name: "HIIT (고강도 인터벌)", met: 12.0 },
  { id: "cycle", abbr: "CYC", name: "CYCLING (사이클)", met: 8.0 },
  { id: "swim", abbr: "SWM", name: "SWIMMING (수영)", met: 10.0 },
  { id: "yoga", abbr: "YOG", name: "YOGA (요가/필라테스)", met: 3.0 },
  { id: "walk", abbr: "WLK", name: "WALKING (빠르게 걷기)", met: 4.5 },
  { id: "box", abbr: "BOX", name: "BOXING (복싱/격투훈련)", met: 10.5 }
];

export const MEAL_KEYS = [
  { key: "breakfast", label: "BREAKFAST", time: "07:00", icon: "Coffee" },
  { key: "lunch", label: "LUNCH", time: "12:00", icon: "Utensils" },
  { key: "dinner", label: "DINNER", time: "18:00", icon: "Moon" },
  { key: "snack", label: "SNACK", time: "FREE", icon: "Apple" }
] as const;

export function dateToKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatDateKo(date: Date): string {
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  return `${date.getMonth() + 1}월 ${date.getDate()}일 (${days[date.getDay()]})`;
}
