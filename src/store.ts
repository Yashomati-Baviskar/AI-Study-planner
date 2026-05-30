import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Topic {
  id: string;
  title: string;
  description: string;
  examples: string[];
  completed: boolean;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
}

export interface DailyPlan {
  day: number;
  date: string;
  topics: Topic[];
  quizCompleted: boolean;
  score?: number;
  flashcards?: Flashcard[];
}


export interface StudyPlan {
  title: string;
  syllabus: string;
  dailyPlans: DailyPlan[];
  createdAt: string;
}

interface UserState {
  streak: number;
  lastActive: string | null;
  rewards: string[];
  currentPlan: StudyPlan | null;
  xp: number;
  level: number;
  addXP: (amount: number) => void;
  setSyllabusPlan: (plan: StudyPlan) => void;
  markTopicCompleted: (dayIndex: number, topicId: string) => void;
  completeDailyQuiz: (dayIndex: number, score: number) => void;
  apiKey: string | null;
  setApiKey: (key: string | null) => void;
  modelName: string;
  setModelName: (name: string) => void;
  setFlashcardsForDay: (dayIndex: number, flashcards: Flashcard[]) => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
  updateStreak: () => void;
  clearPlan: () => void;
  resetProgress: () => void;
}

export const useStore = create<UserState>()(
  persist(
    (set, get) => ({
      streak: 0, // Streak starts at 0 initially
      lastActive: null,
      rewards: [],
      currentPlan: null,
      xp: 0,
      level: 1,
      theme: 'dark',
      apiKey: null,
      modelName: 'gemini-1.5-pro',

      setApiKey: (key) => set({ apiKey: key }),
      setModelName: (name) => set({ modelName: name }),

      setFlashcardsForDay: (dayIndex, flashcards) => set((state) => {
        if (!state.currentPlan) return state;
        const newPlan = { ...state.currentPlan };
        if (newPlan.dailyPlans[dayIndex]) {
          newPlan.dailyPlans[dayIndex].flashcards = flashcards;
        }
        return { currentPlan: newPlan };
      }),


      addXP: (amount) => set((state) => {
        const newXP = state.xp + amount;
        const newLevel = Math.floor(newXP / 500) + 1;
        return { xp: newXP, level: newLevel };
      }),

      setTheme: (theme) => {
        document.documentElement.setAttribute('data-theme', theme);
        set({ theme });
      },

      toggleTheme: () => set((state) => {
        const newTheme = state.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        return { theme: newTheme };
      }),

      setSyllabusPlan: (plan) => set({ currentPlan: plan }),

      clearPlan: () => set({ currentPlan: null }),

      resetProgress: () => set({ streak: 0, rewards: [], currentPlan: null, lastActive: null, xp: 0, level: 1, apiKey: null, modelName: 'gemini-1.5-pro' }),

      markTopicCompleted: (dayIndex, topicId) => {
        let justCompleted = false;
        set((state) => {
          if (!state.currentPlan) return state;
          const newPlan = { ...state.currentPlan };
          const dayPlan = newPlan.dailyPlans[dayIndex];
          if (dayPlan) {
            const topic = dayPlan.topics.find(t => t.id === topicId);
            if (topic && !topic.completed) {
              topic.completed = true;
              justCompleted = true;
            }
          }
          return { currentPlan: newPlan };
        });
        if (justCompleted) get().addXP(10);
      },

      completeDailyQuiz: (dayIndex, score) => {
        set((state) => {
          if (!state.currentPlan) return state;
          const newPlan = { ...state.currentPlan };
          if (newPlan.dailyPlans[dayIndex]) {
            newPlan.dailyPlans[dayIndex].quizCompleted = true;
            newPlan.dailyPlans[dayIndex].score = score;
          }
          return { currentPlan: newPlan };
        });
        // Award XP: 10 per correct answer + 20 completion bonus
        get().addXP((score * 10) + 20);
        get().updateStreak();
      },

      updateStreak: () => set((state) => {
        const today = new Date().toDateString();
        if (state.lastActive === today) {
          return state; // Already updated today
        }
        
        let newStreak = state.streak;
        let newRewards = [...state.rewards];

        if (state.lastActive) {
          const lastDate = new Date(state.lastActive);
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          
          if (lastDate.toDateString() === yesterday.toDateString()) {
            newStreak += 1;
          } else {
            // Streak broken, reset to 0 or 1 depending on rules. Let's say 1 since they studied today.
            newStreak = 1; 
          }
        } else {
          // First time they complete something (like a quiz), streak becomes 1
          newStreak = 1;
        }

        // Logic for rewards based on streak
        if (newStreak === 3 && !newRewards.includes('3_DAY_STREAK')) newRewards.push('3_DAY_STREAK');
        if (newStreak === 7 && !newRewards.includes('7_DAY_STREAK')) newRewards.push('7_DAY_STREAK');
        if (newStreak === 30 && !newRewards.includes('30_DAY_STREAK')) newRewards.push('30_DAY_STREAK');

        return {
          streak: newStreak,
          lastActive: today,
          rewards: newRewards
        };
      })
    }),
    {
      name: 'ai-study-planner-storage',
    }
  )
);
