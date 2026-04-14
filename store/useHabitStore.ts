import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export const getLocalDateString = (d: Date = new Date()) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export type HabitType = 'checkin' | 'timer';
export type AttributeCategory = 'STR' | 'INT' | 'CHA' | 'AGI' | 'VIT';
export type AttributeStats = Record<AttributeCategory, number>;

export const ATTRIBUTE_LABELS: Record<AttributeCategory, string> = {
  STR: '힘',
  INT: '지능',
  CHA: '매력',
  AGI: '민첩',
  VIT: '체력',
};

export const createEmptyAttributeStats = (): AttributeStats => ({
  STR: 0,
  INT: 0,
  CHA: 0,
  AGI: 0,
  VIT: 0,
});

export interface DailySettlement {
  date: string;
  totalExp: number;
  checkinExp: number;
  timerExp: number;
  leisurePenalty: number;
  stats: AttributeStats;
  settledAt: number;
}

export interface Habit {
  id: string;
  type: HabitType;
  title: string;
  description?: string;
  attribute: AttributeCategory;
  
  // Backwards compatibility
  completed?: boolean;
  trackedTime?: number;
  
  // History tracking per date ('YYYY-MM-DD')
  completedDates?: Record<string, boolean>;
  trackedTimeDates?: Record<string, number>;
  timeLogs?: Record<string, Array<{start: number, end: number}>>;
  
  targetTime?: number;
  timerStartedAt?: number;

  imageUrl?: string;
  imageIndex?: number;
  color?: string;
  createdAt: number;
}

interface HabitState {
  habits: Habit[];
  characterIndex: number | null;
  companionImageUrl: string | null;
  selectedDate: string;
  dailySettlements: Record<string, DailySettlement>;

  // Actions
  setCharacterIndex: (index: number) => void;
  setSelectedDate: (date: string) => void;
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt' | 'completed' | 'trackedTime' | 'completedDates' | 'trackedTimeDates'>) => void;
  toggleCheckin: (id: string) => void;
  updateTrackedTime: (id: string, seconds: number) => void;
  startTimer: (id: string) => void;
  stopTimer: (id: string) => void;
  deleteHabit: (id: string) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  settleDay: (date?: string) => void;
  resetDaily: () => void;
}

export const useHabitStore = create<HabitState>()(
  persist(
    (set, get) => ({
      characterIndex: null,
      companionImageUrl: null,
      selectedDate: getLocalDateString(),
      habits: [],
      dailySettlements: {},

      setCharacterIndex: (index) => set(() => ({ characterIndex: index })),
      setSelectedDate: (date) => set(() => ({ selectedDate: date })),

      addHabit: (habit) => set((state) => ({
        habits: [
          ...state.habits,
          {
            ...habit,
            id: Math.random().toString(36).substring(2, 9),
            completedDates: {},
            trackedTimeDates: {},
            color: '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0'),
            createdAt: Date.now(),
          }
        ]
      })),

      toggleCheckin: (id) => set((state) => {
        const date = state.selectedDate;
        return {
          habits: state.habits.map(h => {
             if (h.id === id) {
               const newCompleted = !(h.completedDates?.[date] ?? h.completed ?? false);
               return { ...h, completedDates: { ...(h.completedDates || {}), [date]: newCompleted } };
             }
             return h;
          })
        };
      }),

      updateTrackedTime: (id, seconds) => set((state) => {
        const date = state.selectedDate;
        return {
          habits: state.habits.map(h => {
            if (h.id === id && h.type === 'timer') {
              const prev = h.trackedTimeDates?.[date] ?? h.trackedTime ?? 0;
              return { ...h, trackedTimeDates: { ...(h.trackedTimeDates || {}), [date]: prev + seconds } };
            }
            return h;
          })
        };
      }),

      startTimer: (id) => set((state) => ({
        habits: state.habits.map(h => 
          h.id === id && h.type === 'timer' && !h.timerStartedAt
            ? { ...h, timerStartedAt: Date.now() } 
            : h
        )
      })),

      stopTimer: (id) => set((state) => {
        const date = state.selectedDate;
        return {
          habits: state.habits.map(h => {
            if (h.id === id && h.type === 'timer' && h.timerStartedAt) {
              const endTime = Date.now();
              const elapsed = Math.floor((endTime - h.timerStartedAt) / 1000);
              const prev = h.trackedTimeDates?.[date] ?? h.trackedTime ?? 0;
              
              const newLog = { start: h.timerStartedAt, end: endTime };
              const currentLogs = h.timeLogs?.[date] || [];

              return { 
                ...h, 
                trackedTimeDates: { ...(h.trackedTimeDates || {}), [date]: prev + elapsed }, 
                timeLogs: { ...(h.timeLogs || {}), [date]: [...currentLogs, newLog] },
                timerStartedAt: undefined 
              };
            }
            return h;
          })
        };
      }),

      deleteHabit: (id) => set((state) => ({
        habits: state.habits.filter(h => h.id !== id)
      })),

      updateHabit: (id, updates) => set((state) => ({
        habits: state.habits.map(h => h.id === id ? { ...h, ...updates } : h)
      })),

      settleDay: (date) => {
        const targetDate = date ?? get().selectedDate;
        const stats = createEmptyAttributeStats();
        let checkinExp = 0;
        let timerExp = 0;

        get().habits.forEach((habit) => {
          if (habit.completedDates?.[targetDate]) {
            checkinExp += 5;
            stats[habit.attribute] += 5;
          }

          const trackedSeconds = habit.trackedTimeDates?.[targetDate] ?? 0;
          if (trackedSeconds > 0) {
            const habitTimerExp = Math.floor(trackedSeconds / 60);
            timerExp += habitTimerExp;
            stats[habit.attribute] += habitTimerExp;
          }
        });

        const settlement: DailySettlement = {
          date: targetDate,
          totalExp: checkinExp + timerExp,
          checkinExp,
          timerExp,
          leisurePenalty: 0,
          stats,
          settledAt: Date.now(),
        };

        set((state) => ({
          dailySettlements: {
            ...state.dailySettlements,
            [targetDate]: settlement,
          },
        }));
      },

      resetDaily: () => set((state) => ({
        // No longer needed as dates handle this naturally, but kept for compatibility interfaces
        habits: state.habits
      }))
    }),
    {
      name: 'life-reset-habits-storage',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        habits: state.habits,
        characterIndex: state.characterIndex,
        companionImageUrl: state.companionImageUrl,
        dailySettlements: state.dailySettlements,
      }),
    }
  )
);
