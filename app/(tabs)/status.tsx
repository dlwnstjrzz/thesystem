import Text from '@/components/CustomText';
import { ATTRIBUTE_LABELS, getLocalDateString, useHabitStore } from '@/store/useHabitStore';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useState, useEffect } from 'react';
import { ScrollView, View, TouchableOpacity, SafeAreaView } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

const DailyActivityChart = ({ habits, todayStr }: { habits: any[], todayStr: string }) => {
  const SIZE = 240;
  const STROKE_WIDTH = 24;
  const RADIUS = (SIZE - STROKE_WIDTH) / 2;
  const CENTER = SIZE / 2;

  const getPathData = (startAngle: number, endAngle: number) => {
    const r = RADIUS;
    const startRad = (startAngle - 90) * Math.PI / 180;
    const endRad = (endAngle - 90) * Math.PI / 180;

    const x1 = CENTER + r * Math.cos(startRad);
    const y1 = CENTER + r * Math.sin(startRad);
    
    // adjust if full circle to avoid rendering bug
    const eRad = endAngle - startAngle >= 360 ? endRad - 0.001 : endRad;
    const x2 = CENTER + r * Math.cos(eRad);
    const y2 = CENTER + r * Math.sin(eRad);
    
    const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
    
    return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArcFlag} 1 ${x2} ${y2}`;
  };

  const getAngle = (timestamp: number) => {
    const d = new Date(timestamp);
    const msSinceMidnight = d.getHours() * 3600000 + d.getMinutes() * 60000 + d.getSeconds() * 1000;
    return (msSinceMidnight / 86400000) * 360;
  };

  const logs = habits.flatMap(h => {
     const dayLogs = h.timeLogs?.[todayStr] || [];
     let arr = [...dayLogs];
     // Handle active currently running timer for today
     if (h.timerStartedAt && new Date(h.timerStartedAt).getDate() === new Date(todayStr).getDate()) {
       arr.push({ start: h.timerStartedAt, end: Date.now() });
     }
     return arr.map(l => ({ ...l, color: h.color || '#000000' }));
  });

  return (
    <View className="items-center mt-4 mb-8 bg-white p-6 rounded-[32px] border-2 border-black" style={{
      shadowColor: '#000',
      shadowOffset: { width: -4, height: -4 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 8,
    }}>
      <Text className="text-black font-bold mb-6 text-center tracking-widest text-lg" style={{ fontFamily: 'BruceForever' }}>ACTIVITY MAP</Text>
      <View className="w-60 h-60 relative items-center justify-center">
        <Svg width={SIZE} height={SIZE}>
           {/* Background empty track */}
           <Circle cx={CENTER} cy={CENTER} r={RADIUS} stroke="#E5E7EB" strokeWidth={STROKE_WIDTH} fill="none" />
           
           {/* Logged active segments */}
           {logs.map((log, i) => {
              const startAngle = getAngle(log.start);
              const endAngle = getAngle(log.end);
              // Minimum visible thickness of ~1 degree if very short tracking
              const effectiveEndAngle = Math.max(endAngle, startAngle + 1);
              
              const d = getPathData(startAngle, effectiveEndAngle);
              return <Path key={i} d={d} stroke={log.color} strokeWidth={STROKE_WIDTH} fill="none" strokeLinecap="butt" />;
           })}
        </Svg>
        {/* Inside Overlay Clock info */}
        <View className="absolute inset-0 items-center justify-center pointer-events-none">
           <Text className="text-black/50 text-xs font-bold absolute top-6">12</Text>
           <Text className="text-black/50 text-xs font-bold absolute bottom-6">6</Text>
           <Text className="text-black/50 text-xs font-bold absolute left-6">9</Text>
           <Text className="text-black/50 text-xs font-bold absolute right-6">3</Text>
           <View className="w-14 h-14 bg-gray-100 rounded-full border-2 border-black items-center justify-center mt-2" style={{
             shadowColor: '#000', shadowOffset: { width: -2, height: -2 }, shadowOpacity: 1, shadowRadius: 0
           }}>
             <Text className="text-black font-extrabold text-[10px]" style={{ fontFamily: 'BruceForever' }}>DAY</Text>
             <Text className="text-black font-extrabold text-sm">{todayStr.substring(8)}</Text>
           </View>
        </View>
      </View>
    </View>
  );
};

const TaskDistributionChart = ({
  habits,
  dates,
  activeDate,
  now,
  title,
  emptyText,
  description,
}: {
  habits: any[];
  dates: string[];
  activeDate: string;
  now: number;
  title: string;
  emptyText: string;
  description: string;
}) => {
  const formatTimeInfo = (seconds: number) => {
    if (seconds === 0) return '0초';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);

    if (h > 0) return `${h}시간 ${m}분`;
    if (m > 0) return `${m}분 ${s}초`;
    return `${s}초`;
  };

  const timerBreakdown = habits
    .filter((habit) => habit.type === 'timer')
    .map((habit) => {
      let totalSeconds = dates.reduce((sum, date) => sum + (habit.trackedTimeDates?.[date] || 0), 0);

      if (habit.timerStartedAt && dates.includes(activeDate)) {
        totalSeconds += Math.floor((now - habit.timerStartedAt) / 1000);
      }

      return {
        id: habit.id,
        title: habit.title,
        color: habit.color || '#000000',
        totalSeconds,
      };
    })
    .filter((habit) => habit.totalSeconds > 0)
    .sort((a, b) => b.totalSeconds - a.totalSeconds);

  const totalTrackedSeconds = timerBreakdown.reduce((sum, habit) => sum + habit.totalSeconds, 0);

  if (totalTrackedSeconds === 0) {
    return (
      <View
        className="bg-white rounded-[32px] border-2 border-black p-6 mb-8"
        style={{
          shadowColor: '#000',
          shadowOffset: { width: -4, height: -4 },
          shadowOpacity: 1,
          shadowRadius: 0,
          elevation: 8,
        }}
      >
        <Text style={{ fontFamily: 'BruceForever' }} className="text-black text-lg text-center mb-4">
          {title}
        </Text>
        <Text className="text-black/40 text-center font-bold">
          {emptyText}
        </Text>
      </View>
    );
  }

  return (
    <View
      className="bg-white rounded-[32px] border-2 border-black p-6 mb-8"
      style={{
        shadowColor: '#000',
        shadowOffset: { width: -4, height: -4 },
        shadowOpacity: 1,
        shadowRadius: 0,
        elevation: 8,
      }}
      >
      <Text style={{ fontFamily: 'BruceForever' }} className="text-black text-lg text-center mb-2">
        {title}
      </Text>
      <Text className="text-black/50 text-center text-xs font-bold mb-5">
        {description}
      </Text>

      <View className="h-5 w-full rounded-full overflow-hidden border-2 border-black flex-row mb-5">
        {timerBreakdown.map((habit) => (
          <View
            key={habit.id}
            style={{
              width: `${(habit.totalSeconds / totalTrackedSeconds) * 100}%`,
              backgroundColor: habit.color,
            }}
          />
        ))}
      </View>

      <View className="gap-y-3">
        {timerBreakdown.map((habit) => (
          <View key={habit.id} className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1 pr-3">
              <View
                className="w-3 h-3 rounded-full mr-3 border border-black/20"
                style={{ backgroundColor: habit.color }}
              />
              <Text className="text-black font-bold flex-1" numberOfLines={1}>
                {habit.title}
              </Text>
            </View>
            <View className="items-end">
              <Text className="text-black font-bold text-xs">
                {formatTimeInfo(habit.totalSeconds)}
              </Text>
              <Text className="text-black/40 text-[11px] font-bold">
                {Math.round((habit.totalSeconds / totalTrackedSeconds) * 100)}%
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const CHARACTER_OPTIONS = [
  require('../../assets/images/character1.jpg'),
  require('../../assets/images/character2.jpg'),
  require('../../assets/images/character3.png'),
  require('../../assets/images/character4.png'),
];

export default function StatusScreen() {
  const habits = useHabitStore((state) => state.habits);
  const [timeView, setTimeView] = useState<'daily'|'weekly'|'monthly'>('daily');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const hasActiveTimer = habits.some(h => h.timerStartedAt);
    if (!hasActiveTimer) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [habits]);

  const todayStr = getLocalDateString();
  const currentYearMonth = todayStr.substring(0, 7);
  
  const getWeekDates = () => {
    const dates = [];
    // Parse local date safely without timezone shifting
    const [y, m, d] = todayStr.split('-').map(Number);
    const today = new Date(y, m - 1, d);
    
    let day = today.getDay(); // 0 (Sun) to 6 (Sat)
    const diffToMonday = day === 0 ? -6 : 1 - day;
    
    const monday = new Date(today);
    monday.setDate(today.getDate() + diffToMonday);
    
    for (let i = 0; i < 7; i++) {
        const weekDay = new Date(monday);
        weekDay.setDate(monday.getDate() + i);
        const wy = weekDay.getFullYear();
        const wm = String(weekDay.getMonth() + 1).padStart(2, '0');
        const wd = String(weekDay.getDate()).padStart(2, '0');
        dates.push(`${wy}-${wm}-${wd}`);
    }
    return dates;
  };
  
  const weekDates = getWeekDates();
  const [y, m, d] = todayStr.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const monthDates = Array.from({ length: daysInMonth }, (_, index) => {
    const day = String(index + 1).padStart(2, '0');
    return `${currentYearMonth}-${day}`;
  });

  const formatTimeInfo = (seconds: number) => {
    if (seconds === 0) return '0초';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    
    if (h > 0) return `${h}시간 ${m}분`;
    if (m > 0) return `${m}분 ${s}초`;
    return `${s}초`;
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="pt-4 pb-4 px-6 border-b-2 border-black relative z-10 bg-white">
        <Text style={{ fontFamily: 'BruceForever' }} className="text-black text-2xl tracking-widest text-center shadow-sm">
          SYSTEM LOGS
        </Text>

        {/* Time View Switcher Tabs (Light Mode) */}
        <View className="flex-row mt-4 bg-gray-200 p-1 rounded-xl border-2 border-black">
          {(['daily', 'weekly', 'monthly'] as const).map(tab => (
            <TouchableOpacity 
              key={tab}
              onPress={() => setTimeView(tab)}
              className={`flex-1 py-2.5 items-center rounded-lg ${timeView === tab ? 'bg-black' : 'bg-transparent'}`}
            >
              <Text style={{ fontFamily: 'BruceForever' }} className={`text-[10px] ${timeView === tab ? 'text-white' : 'text-black/50'}`}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView className="flex-1 px-6 pt-6 bg-[#F5F5F7]" showsVerticalScrollIndicator={false}>
        {habits.length === 0 ? (
          <View className="items-center justify-center mt-20">
            <Ionicons name="scan-outline" size={48} color="rgba(0,0,0,0.2)" />
            <Text className="text-black/40 mt-4 text-center font-bold">데이터가 없습니다</Text>
          </View>
        ) : (
          <View className="pb-24 gap-y-4">
            {habits.map(habit => {
              const isTimer = habit.type === 'timer';
              
              let val = 0;
              let valStr = '';
              let targetOrAvgStr = '';
              if (isTimer) {
                 const tTime = habit.targetTime;
                 if (timeView === 'daily') {
                    val = habit.trackedTimeDates?.[todayStr] || 0;
                    if (habit.timerStartedAt) { val += Math.floor((now - habit.timerStartedAt) / 1000); }
                    valStr = formatTimeInfo(val);
                    targetOrAvgStr = tTime ? formatTimeInfo(tTime) : '목표 없음';
                 } else if (timeView === 'weekly') {
                    val = weekDates.reduce((sum, d) => sum + (habit.trackedTimeDates?.[d] || 0), 0);
                    if (habit.timerStartedAt && weekDates.includes(todayStr)) { val += Math.floor((now - habit.timerStartedAt) / 1000); }
                    valStr = formatTimeInfo(val);
                    targetOrAvgStr = tTime ? formatTimeInfo(tTime * 7) : '목표 없음';
                 } else { 
                    val = Object.keys(habit.trackedTimeDates || {}).filter(d => d.startsWith(currentYearMonth)).reduce((sum, d) => sum + (habit.trackedTimeDates![d]), 0);
                    if (habit.timerStartedAt && todayStr.startsWith(currentYearMonth)) { val += Math.floor((now - habit.timerStartedAt) / 1000); }
                    valStr = formatTimeInfo(val);
                    targetOrAvgStr = tTime ? formatTimeInfo(tTime * daysInMonth) : '목표 없음';
                 }
              } else {
                 if (timeView === 'daily') {
                    val = habit.completedDates?.[todayStr] ? 1 : 0;
                    valStr = val ? '완료' : '미완료';
                    targetOrAvgStr = '1회';
                 } else if (timeView === 'weekly') {
                    val = weekDates.reduce((sum, d) => sum + (habit.completedDates?.[d] ? 1 : 0), 0);
                    valStr = `${val}회`;
                    targetOrAvgStr = '7회';
                 } else { 
                    val = Object.keys(habit.completedDates || {}).filter(d => d.startsWith(currentYearMonth) && habit.completedDates![d]).length;
                    valStr = `${val}회`;
                    targetOrAvgStr = `${daysInMonth}회`;
                 }
              }

              return (
                <View 
                  key={habit.id} 
                  className="bg-white border-2 border-black rounded-2xl overflow-hidden p-4 relative"
                  style={{
                    shadowColor: '#000',
                    shadowOffset: { width: -4, height: -4 },
                    shadowOpacity: 1,
                    shadowRadius: 0,
                    elevation: 8,
                    marginBottom: 8
                  }}
                >
                  <View className="flex-row items-center">
                    <View className="w-16 h-16 rounded-full border-2 border-black overflow-hidden bg-gray-100 mr-4 items-center justify-center">
                      <Image 
                         source={habit.imageIndex !== undefined ? CHARACTER_OPTIONS[habit.imageIndex] : { uri: habit.imageUrl }} 
                         style={{ width: '90%', height: '90%', borderRadius: 100 }}
                         contentFit="contain"
                      />
                    </View>

                    <View className="flex-1 justify-center">
                      <View className="flex-row justify-between items-center mb-2">
                        <View className="flex-1 pr-2">
                          <Text className="text-black text-xs font-bold" numberOfLines={1}>
                            {habit.title}
                          </Text>
                        </View>
                        <View className="bg-black px-2.5 py-1 rounded">
                          <Text className="text-white text-[9px] font-bold">
                            {ATTRIBUTE_LABELS[habit.attribute]}
                          </Text>
                        </View>
                      </View>

                      <View className="flex-row justify-between mb-1 mt-1">
                        <View>
                          <Text className="text-black/50 text-[9px] font-bold tracking-widest">
                            {timeView === 'daily' ? '일간 기록' : timeView === 'weekly' ? '주간 기록' : '월간 기록'}
                          </Text>
                          <Text className={`text-sm mt-1 font-bold ${val > 0 ? 'text-black' : 'text-gray-400'}`}>
                            {valStr}
                          </Text>
                        </View>
                        <View className="items-end">
                          <Text className="text-black/50 text-[9px] font-bold tracking-widest">목표</Text>
                          <Text className="text-black/40 text-[10px] mt-1 font-bold">
                            {targetOrAvgStr}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                  
                  <View className="h-2 w-full bg-gray-200 mt-4 rounded-full overflow-hidden border border-black/10">
                     <View 
                       className="h-full"
                       style={{ width: '100%', backgroundColor: habit.color || '#000000' }} 
                     />
                  </View>
                </View>
              );
            })}
            
            {/* Daily SVG Chart Map */}
            {timeView === 'daily' && <DailyActivityChart habits={habits} todayStr={todayStr} />}
            {timeView === 'weekly' && (
              <TaskDistributionChart
                habits={habits}
                dates={weekDates}
                activeDate={todayStr}
                now={now}
                title="WEEKLY FOCUS"
                emptyText="이번 주에 기록된 타이머 태스크가 없습니다"
                description="이번 주 태스크별 시간 분포"
              />
            )}
            {timeView === 'monthly' && (
              <TaskDistributionChart
                habits={habits}
                dates={monthDates}
                activeDate={todayStr}
                now={now}
                title="MONTHLY FOCUS"
                emptyText="이번 달에 기록된 타이머 태스크가 없습니다"
                description="이번 달 태스크별 시간 분포"
              />
            )}
            
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
