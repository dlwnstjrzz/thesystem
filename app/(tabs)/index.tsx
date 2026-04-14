import Text from '@/components/CustomText';
import { ATTRIBUTE_LABELS, AttributeCategory, Habit, useHabitStore } from '@/store/useHabitStore';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import { Image, ImageBackground, Modal, SafeAreaView, ScrollView, TextInput, TouchableOpacity, View } from 'react-native';
import { GestureHandlerRootView, Swipeable } from 'react-native-gesture-handler';
import { Calendar } from 'react-native-calendars';
const CHARACTER_OPTIONS = [
  require('../../assets/images/character1.jpg'),
  require('../../assets/images/character2.jpg'),
  require('../../assets/images/character3.png'),
  require('../../assets/images/character4.png'),
];

const ATTRIBUTE_OPTIONS: AttributeCategory[] = ['STR', 'INT', 'CHA', 'AGI', 'VIT'];

const formatTime = (totalSeconds: number) => {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  
  const mStr = m.toString().padStart(2, '0');
  const sStr = s.toString().padStart(2, '0');
  
  if (h > 0) return `${h}:${mStr}:${sStr}`;
  return `${mStr}:${sStr}`;
};

const formatTimestamp = (timestamp: number) =>
  new Date(timestamp).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
  });

const HabitCard = ({ habit, selectedDate, now, actions }: { habit: Habit, selectedDate: string, now: number, actions: any }) => {
  const swipeableRef = React.useRef<Swipeable>(null);
  const isTimer = habit.type === 'timer';
  const isRunning = !!habit.timerStartedAt;
  
  const isCompleted = habit.completedDates?.[selectedDate] ?? habit.completed ?? false;
  const baseTrackedTime = habit.trackedTimeDates?.[selectedDate] ?? habit.trackedTime ?? 0;
  
  const currentTrackedTime = isRunning ? baseTrackedTime + Math.floor((now - habit.timerStartedAt!) / 1000) : baseTrackedTime;

  const renderLeftActions = () => {
    if (isCompleted) return null;
    
    if (!isTimer) {
      return (
        <View className="flex-row h-56 w-48 mb-4 items-center">
          <TouchableOpacity 
            activeOpacity={0.8}
            onPress={() => {
               swipeableRef.current?.close();
               actions.deleteHabit(habit.id);
            }}
            className="bg-red-500 flex-1 h-full rounded-l-2xl justify-center items-center border-r border-white/20"
          >
            <Ionicons name="trash" size={30} color="white" />
            <Text className="text-white font-bold mt-1 text-xs">Delete</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            activeOpacity={0.8}
            onPress={() => {
               swipeableRef.current?.close();
               if (actions.openEditModal) actions.openEditModal(habit);
            }}
            className="bg-gray-500 flex-1 h-full rounded-r-2xl justify-center items-center"
          >
            <Ionicons name="pencil" size={30} color="white" />
            <Text className="text-white font-bold mt-1 text-xs">Edit</Text>
          </TouchableOpacity>
        </View>
      );
    }
    
    return (
      <View className="flex-row h-56 w-72 mb-4 items-center pt-2">
        <TouchableOpacity 
          activeOpacity={0.8}
          onPress={() => {
             swipeableRef.current?.close();
             actions.deleteHabit(habit.id);
          }}
          className="bg-red-500 rounded-l-2xl flex-1 h-full justify-center items-center border-r border-white/20"
        >
          <Ionicons name="trash" size={30} color="white" />
          <Text className="text-white font-bold mt-1 text-xs">Delete</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          activeOpacity={0.8}
          onPress={() => {
             swipeableRef.current?.close();
             if (actions.openEditModal) actions.openEditModal(habit);
          }}
          className="bg-gray-500 flex-1 h-full justify-center items-center border-r border-white/20"
        >
          <Ionicons name="pencil" size={30} color="white" />
          <Text className="text-white font-bold mt-1 text-xs">Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          activeOpacity={0.8}
          onPress={() => {
             swipeableRef.current?.close();
             if (isRunning) actions.stopTimer(habit.id);
             actions.toggleCheckin(habit.id);
          }}
          className="bg-green-500 rounded-r-2xl flex-1 h-full justify-center items-center"
        >
          <Ionicons name="checkmark-circle" size={30} color="white" />
          <Text className="text-white font-bold mt-1 text-xs">Complete</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderRightActions = () => {
    if (!isTimer || isCompleted || isRunning) return null;
    return (
      <View className="bg-blue-500 rounded-2xl w-full h-56 mb-4 justify-center items-end pr-8">
        <View className="items-center">
          <Ionicons name="play" size={40} color="white" />
          <Text className="text-white font-bold mt-2">Start Timer</Text>
        </View>
      </View>
    );
  };

  return (
    <Swipeable
      ref={swipeableRef}
      key={habit.id}
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}
      friction={1.5}
      leftThreshold={40}
      rightThreshold={60}
      containerStyle={{ overflow: 'visible' }}
      onSwipeableOpen={(direction) => {
        if (direction === 'right') {
          // Left swipe (opens right)
          if (isTimer && !isRunning) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            actions.startTimer(habit.id);
            swipeableRef.current?.close();
          }
        }
      }}
    >
      <TouchableOpacity 
        activeOpacity={0.8}
        onPress={() => {
          if (!isTimer) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            actions.toggleCheckin(habit.id);
          } else if (isRunning) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            actions.stopTimer(habit.id);
          }
        }}
        className={`rounded-2xl overflow-hidden mb-4 shadow-sm border border-gray-200 h-56 ${isCompleted ? 'opacity-50' : ''} bg-white`}
      >
        <ImageBackground 
          source={habit.imageIndex !== undefined ? CHARACTER_OPTIONS[habit.imageIndex] : { uri: habit.imageUrl }} 
          className="w-full h-full justify-between p-4 bg-gray-400"
          imageStyle={{ borderRadius: 16 }}
        >
          <View className={`absolute inset-0 ${isRunning ? 'bg-black/60' : 'bg-black/40'} rounded-2xl`} />
          
          <View className="flex-row justify-between items-start">
            {isTimer && !isCompleted && !isRunning && (
               <View className="bg-black/60 px-2 py-1 rounded-md mb-2">
                 <Text className="text-white text-xs font-bold">Swipe left to start</Text>
               </View>
            )}
            {/* Removed the isRunning text badge completely as requested */}
            {!isTimer && !isCompleted && (
               <View className="bg-black/60 px-2 py-1 rounded-md mb-2">
                 <Text className="text-white text-xs font-bold">Tap to complete</Text>
               </View>
            )}
            <View className="flex-1 items-end">
              <View className="bg-white px-2 py-1 rounded-md">
                <Text className="text-black text-[10px] font-bold">
                  {ATTRIBUTE_LABELS[habit.attribute]}
                </Text>
              </View>
            </View>
          </View>

          <View className={isRunning ? 'items-center justify-center flex-1' : ''}>
            {isRunning ? (
              <View className="items-center">
                <Text className="text-white text-5xl font-extrabold shadow-sm tracking-widest">{formatTime(currentTrackedTime)}</Text>
                <Text className="text-white/80 font-bold mt-2 text-lg">{habit.title}</Text>
              </View>
            ) : (
              <>
                <Text className="text-white text-xl font-bold mb-1 shadow-sm">{habit.title}</Text>
                <View className="flex-row items-center">
                  <Ionicons name="sync" size={14} color="rgba(255,255,255,0.8)" />
                  <Text className="text-white/80 text-xs ml-1 shadow-sm">
                    {isTimer && currentTrackedTime > 0 ? `${formatTime(currentTrackedTime)} tracked | ` : ''}
                    {habit.description || 'Daily'}
                  </Text>
                </View>
              </>
            )}
          </View>
        </ImageBackground>
      </TouchableOpacity>
    </Swipeable>
  );
};


export default function HomeScreen() {
  const habits = useHabitStore((state) => state.habits);
  const selectedDate = useHabitStore((state) => state.selectedDate);
  const setSelectedDate = useHabitStore((state) => state.setSelectedDate);
  const characterIndex = useHabitStore((state) => state.characterIndex);
  const companionImageUrl = useHabitStore((state) => state.companionImageUrl);
  const dailySettlements = useHabitStore((state) => state.dailySettlements);
  const settleDay = useHabitStore((state) => state.settleDay);
  const setCharacterIndex = useHabitStore((state) => state.setCharacterIndex);
  const [activeTab, setActiveTab] = useState<'todo' | 'completed'>('todo');
  const [modalVisible, setModalVisible] = useState(false);
  const [charModalVisible, setCharModalVisible] = useState(false);
  const [calendarModalVisible, setCalendarModalVisible] = useState(false);
  const [settlementModalVisible, setSettlementModalVisible] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [editingTask, setEditingTask] = useState<Habit | null>(null);

  const actions = {
    addHabit: useHabitStore((state) => state.addHabit),
    updateHabit: useHabitStore((state) => state.updateHabit),
    toggleCheckin: useHabitStore((state) => state.toggleCheckin),
    deleteHabit: useHabitStore((state) => state.deleteHabit),
    startTimer: useHabitStore((state) => state.startTimer),
    stopTimer: useHabitStore((state) => state.stopTimer),
    openEditModal: (habit: Habit) => {
      setNewTaskTitle(habit.title);
      setNewTaskType(habit.type);
      setNewTaskAttribute(habit.attribute);
      if (habit.imageUrl && !habit.imageIndex && habit.imageIndex !== 0) {
        setNewTaskImageIndex(null);
        setNewTaskCustomImage(habit.imageUrl);
      } else {
        setNewTaskImageIndex(habit.imageIndex ?? 0);
        setNewTaskCustomImage(null);
      }
      setEditingTask(habit);
      setModalVisible(true);
    }
  };

  React.useEffect(() => {
    const hasActiveTimer = habits.some(h => h.timerStartedAt);
    if (!hasActiveTimer) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [habits]);
  
  // New Task Form
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskImageIndex, setNewTaskImageIndex] = useState<number | null>(0);
  const [newTaskCustomImage, setNewTaskCustomImage] = useState<string | null>(null);
  const [newTaskType, setNewTaskType] = useState<'checkin' | 'timer'>('checkin');
  const [newTaskAttribute, setNewTaskAttribute] = useState<AttributeCategory>('STR');

  const pickImage = async (callback: (uri: string) => void) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      callback(result.assets[0].uri);
    }
  };

  const today = new Date(selectedDate);
  const dayNamesEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNamesEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dateString = `${monthNamesEn[today.getMonth()]} ${today.getDate()}, ${dayNamesEn[today.getDay()]}`;
  const selectedSettlement = dailySettlements[selectedDate];

  const getRecentDates = () => {
    const dates = [];
    const base = new Date();
    for (let i = -14; i <= 7; i++) {
        const d = new Date(base);
        d.setDate(base.getDate() + i);
        dates.push(d);
    }
    return dates;
  };


  const handleAddTask = () => {
    if (!newTaskTitle.trim()) return;
    
    const imgData = newTaskCustomImage
      ? { imageUrl: newTaskCustomImage, imageIndex: undefined }
      : { imageIndex: newTaskImageIndex ?? 0, imageUrl: undefined };

    if (editingTask) {
      actions.updateHabit(editingTask.id, {
        title: newTaskTitle,
        type: newTaskType,
        attribute: newTaskAttribute,
        ...imgData,
        description: newTaskType === 'timer' ? 'Timer Task' : 'Check-in',
      });
      setEditingTask(null);
    } else {
      actions.addHabit({
        type: newTaskType,
        title: newTaskTitle,
        description: newTaskType === 'timer' ? 'Timer Task' : 'Check-in',
        attribute: newTaskAttribute,
        ...imgData,
      });
    }
    
    setNewTaskTitle('');
    setNewTaskCustomImage(null);
    setNewTaskAttribute('STR');
    setModalVisible(false);
  };

  const renderTopBadge = (icon: string, text: string) => (
    <View className="bg-white px-2 py-1 rounded-lg flex-row items-center border border-gray-200 shadow-sm mr-2">
      <Text className="text-sm">{icon}</Text>
      <Text className="text-black font-bold ml-1">{text}</Text>
    </View>
  );





  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView className="flex-1 bg-[#F5F5F7]">
      <ScrollView className="flex-1 p-5">
        
        {/* Top Badges - Temporarily disabled
        <View className="flex-row justify-between items-center mb-6 mt-2">
          <View className="flex-row">
            {renderTopBadge('🔥', '1')}
            {renderTopBadge('🏆', '7')}
            {renderTopBadge('✨', '39')}
            {renderTopBadge('🛡️', 'V')}
          </View>
          <TouchableOpacity className="bg-gray-200 p-2 rounded-lg">
            <Ionicons name="settings-sharp" size={20} color="black" />
          </TouchableOpacity>
        </View>
        */}

        {/* Level / Day Header */}
        <View className="flex-row justify-between items-center mb-2">
          <Text style={{ fontFamily: 'BruceForever' }} className="text-3xl font-extrabold text-black">
            {dateString}
          </Text>
          <View className="flex-row gap-x-2">
            <TouchableOpacity 
              onPress={() => setCalendarModalVisible(true)}
              className="bg-white border-2 border-black p-2 flex items-center justify-center"
              style={{ 
                borderTopRightRadius: 8,
                borderBottomLeftRadius: 8,
                shadowColor: '#000',
                shadowOffset: { width: -4, height: -4 },
                shadowOpacity: 1,
                shadowRadius: 0,
                elevation: 8,
              }}
            >
              <Ionicons name="calendar-number-outline" size={20} color="black" />
            </TouchableOpacity>
          </View>
        </View>
        {/* Character Image Section */}
        <TouchableOpacity 
          onPress={() => setCharModalVisible(true)}
          activeOpacity={0.9}
          className="w-full h-[400px] rounded-[32px] mb-6 overflow-hidden relative shadow-lg bg-gray-900 border-2 border-white"
        >
          {characterIndex !== null && characterIndex >= 0 ? (
            <>
              <Image 
                source={CHARACTER_OPTIONS[characterIndex]} 
                className="w-full h-full" 
                resizeMode="cover" 
              />
              <View className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 to-transparent p-6 justify-end">
                <Text style={{ fontFamily: 'BruceForever' }} className="text-white text-xl font-bold">My Companion</Text>
              </View>
            </>
          ) : characterIndex === -1 && companionImageUrl ? (
            <>
              <Image 
                source={{ uri: companionImageUrl }} 
                className="w-full h-full opacity-90" 
                resizeMode="cover" 
              />
              <View className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 to-transparent p-6 justify-end">
                <Text style={{ fontFamily: 'BruceForever' }} className="text-white text-xl font-bold">My Companion</Text>
              </View>
            </>
          ) : (
            <View className="flex-1 items-center justify-center bg-gray-800 p-6">
              <View className="bg-white/10 p-4 rounded-full mb-4">
                <Ionicons name="person-add" size={48} color="white" />
              </View>
              <Text style={{ fontFamily: 'BruceForever' }} className="text-white font-bold text-xl text-center">Select Companion</Text>
              <Text className="text-white/60 text-sm mt-2 text-center mt-2">Choose a companion for your journey</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setSettlementModalVisible(true)}
          className="bg-white border-2 border-black rounded-[24px] p-4 mb-6 flex-row items-center justify-between"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: -4, height: -4 },
            shadowOpacity: 1,
            shadowRadius: 0,
            elevation: 8,
          }}
        >
          <View className="flex-1 pr-4">
            <Text style={{ fontFamily: 'BruceForever' }} className="text-black text-sm mb-1">
              DAILY SETTLEMENT
            </Text>
            <Text className="text-black/60 text-xs">
              경험치 정산 내용을 확인하고 확정합니다.
            </Text>
          </View>
          <View className="bg-black px-4 py-3 rounded-xl">
            <Text className="text-white font-bold text-xs">경험치 정산</Text>
          </View>
        </TouchableOpacity>

        {/* Filter Bar */}
        <View className="flex-row justify-between items-center mb-6">
          <View className="flex-row gap-x-4">
            <TouchableOpacity 
              onPress={() => setActiveTab('todo')}
              className={`px-6 py-2 items-center justify-center border-2 border-black ${activeTab === 'todo' ? 'bg-black' : 'bg-white'}`}
              style={{ 
                borderTopRightRadius: 8,
                borderBottomLeftRadius: 8,
                shadowColor: '#000',
                shadowOffset: { width: -4, height: -4 },
                shadowOpacity: 1,
                shadowRadius: 0,
                elevation: 8,
              }}
            >
              <Text style={{ fontFamily: 'BruceForever' }} className={`text-[10px] mt-1 ${activeTab === 'todo' ? 'text-white' : 'text-black font-bold'}`}>
                To Do {habits.filter(h => !(h.completedDates?.[selectedDate] ?? h.completed ?? false)).length}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => setActiveTab('completed')}
              className={`px-6 py-2 items-center justify-center border-2 border-black ${activeTab === 'completed' ? 'bg-black' : 'bg-white'}`}
              style={{ 
                borderTopRightRadius: 8,
                borderBottomLeftRadius: 8,
                shadowColor: '#000',
                shadowOffset: { width: -4, height: -4 },
                shadowOpacity: 1,
                shadowRadius: 0,
                elevation: 8,
              }}
            >
              <Text style={{ fontFamily: 'BruceForever' }} className={`text-[10px] mt-1 ${activeTab === 'completed' ? 'text-white' : 'text-black font-bold'}`}>
                Completed {habits.filter(h => h.completedDates?.[selectedDate] ?? h.completed ?? false).length}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            onPress={() => {
              setEditingTask(null);
              setNewTaskTitle('');
              setNewTaskType('checkin');
              setNewTaskAttribute('STR');
              setNewTaskImageIndex(0);
              setModalVisible(true);
            }}
            className="bg-white border-2 border-black w-9 h-9 flex items-center justify-center"
            style={{ 
              borderTopRightRadius: 8,
              borderBottomLeftRadius: 8,
              shadowColor: '#000',
              shadowOffset: { width: -4, height: -4 },
              shadowOpacity: 1,
              shadowRadius: 0,
              elevation: 8,
            }}
          >
            <Ionicons name="add" size={24} color="black" />
          </TouchableOpacity>
        </View>

        {/* Habit List */}
        <View className="pb-10">
          {(() => {
            const filteredHabits = habits.filter(h => {
              const hCompleted = h.completedDates?.[selectedDate] ?? h.completed ?? false;
              if (activeTab === 'todo') return !hCompleted;
              if (activeTab === 'completed') return hCompleted;
              return false;
            });

            if (filteredHabits.length === 0) {
              return (
                <View className="items-center justify-center mt-20">
                  <Text className="text-gray-400 mb-6 text-center text-lg font-medium">
                    아직 태스크가 없습니다.{'\n'}새 태스크를 추가하세요.
                  </Text>
                  <TouchableOpacity 
                    onPress={() => {
                      setEditingTask(null);
                      setNewTaskTitle('');
                      setNewTaskType('checkin');
                      setNewTaskAttribute('STR');
                      setNewTaskImageIndex(0);
                      setModalVisible(true);
                    }}
                    className="bg-white w-14 h-14 border-2 border-black items-center justify-center"
                    style={{ 
                      borderTopRightRadius: 16,
                      borderBottomLeftRadius: 16,
                      shadowColor: '#000',
                      shadowOffset: { width: -6, height: -6 },
                      shadowOpacity: 1,
                      shadowRadius: 0,
                      elevation: 10,
                    }}
                  >
                    <Ionicons name="add" size={32} color="black" />
                  </TouchableOpacity>
                </View>
              );
            }

            return filteredHabits.map((habit) => (
              <HabitCard 
                key={habit.id} 
                habit={habit} 
                selectedDate={selectedDate}
                now={now} 
                actions={actions}
              />
            ));
          })()}
        </View>

      </ScrollView>

      {/* Add Task Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6 min-h-[60%]">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-bold">{editingTask ? '태스크 수정' : '새 태스크 추가'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color="black" />
              </TouchableOpacity>
            </View>

            <Text className="text-gray-600 font-bold mb-2">태스크 이름</Text>
            <TextInput 
              value={newTaskTitle}
              onChangeText={setNewTaskTitle}
              placeholder="예: 30분 독서, 물 1.2L 마시기"
              className="bg-gray-100 p-4 rounded-xl mb-6 text-base border border-gray-200 font-bold"
            />

            <Text className="text-gray-600 font-bold mb-2">태스크 유형</Text>
            <View className="flex-row gap-x-2 mb-6">
              <TouchableOpacity 
                onPress={() => setNewTaskType('checkin')}
                className={`flex-1 p-3 rounded-lg border-2 items-center ${newTaskType === 'checkin' ? 'border-black bg-black' : 'border-gray-200 bg-white'}`}
              >
                <Text className={`font-bold ${newTaskType === 'checkin' ? 'text-white' : 'text-gray-600'}`}>체크인</Text>
                <Text className={`text-xs mt-1 ${newTaskType === 'checkin' ? 'text-white/80' : 'text-gray-400'}`}>탭해서 완료</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => setNewTaskType('timer')}
                className={`flex-1 p-3 rounded-lg border-2 items-center ${newTaskType === 'timer' ? 'border-black bg-black' : 'border-gray-200 bg-white'}`}
              >
                <Text className={`font-bold ${newTaskType === 'timer' ? 'text-white' : 'text-gray-600'}`}>타이머</Text>
                <Text className={`text-xs mt-1 ${newTaskType === 'timer' ? 'text-white/80' : 'text-gray-400'}`}>스와이프로 시작</Text>
              </TouchableOpacity>
            </View>

            <Text className="text-gray-600 font-bold mb-2">능력치 카테고리</Text>
            <View className="flex-row flex-wrap gap-x-[3.5%] gap-y-3 mb-6">
              {ATTRIBUTE_OPTIONS.map((attribute) => (
                <TouchableOpacity
                  key={attribute}
                  onPress={() => setNewTaskAttribute(attribute)}
                  className={`w-[31%] px-3 py-3 rounded-lg border-2 items-center justify-center ${
                    newTaskAttribute === attribute ? 'border-black bg-black' : 'border-gray-200 bg-white'
                  }`}
                >
                  <Text
                    className={`${newTaskAttribute === attribute ? 'text-white' : 'text-gray-600'} text-sm font-bold`}
                  >
                    {ATTRIBUTE_LABELS[attribute]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text className="text-gray-600 font-bold mb-2">커버 이미지</Text>
            <View className="flex-row flex-wrap justify-between gap-y-4 mb-8">
              {CHARACTER_OPTIONS.map((img, idx) => (
                <TouchableOpacity 
                  key={idx} 
                  onPress={() => { setNewTaskImageIndex(idx); setNewTaskCustomImage(null); }}
                  className={`w-[48%] h-24 rounded-xl overflow-hidden border-2 flex items-center justify-center ${newTaskImageIndex === idx && !newTaskCustomImage ? 'border-black' : 'border-transparent'}`}
                >
                  <Image source={img} className="w-full h-full" resizeMode="cover" />
                  {newTaskImageIndex === idx && !newTaskCustomImage && (
                    <View className="absolute inset-0 bg-black/40 items-center justify-center">
                      <Ionicons name="checkmark-circle" size={30} color="white" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
              {/* Custom image from gallery */}
              <TouchableOpacity 
                onPress={() => pickImage((uri) => { setNewTaskCustomImage(uri); setNewTaskImageIndex(null); })}
                className={`w-[48%] h-24 rounded-xl overflow-hidden border-2 flex items-center justify-center ${newTaskCustomImage ? 'border-black' : 'border-dashed border-gray-300'}`}
              >
                {newTaskCustomImage ? (
                  <>
                    <Image source={{ uri: newTaskCustomImage }} className="w-full h-full" resizeMode="cover" />
                    <View className="absolute inset-0 bg-black/40 items-center justify-center">
                      <Ionicons name="checkmark-circle" size={30} color="white" />
                    </View>
                  </>
                ) : (
                  <View className="items-center justify-center">
                    <Ionicons name="image-outline" size={28} color="#9CA3AF" />
                    <Text className="text-gray-400 text-[10px] mt-1 font-bold">갤러리</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              onPress={handleAddTask}
              className={`p-4 rounded-xl items-center ${newTaskTitle.trim() ? 'bg-black' : 'bg-gray-300'}`}
              disabled={!newTaskTitle.trim()}
            >
              <Text className="text-white font-bold text-lg">{editingTask ? '변경사항 저장' : '태스크 추가'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={settlementModalVisible}
        onRequestClose={() => setSettlementModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6 min-h-[42%]">
            <View className="flex-row justify-between items-center mb-6">
              <Text style={{ fontFamily: 'BruceForever' }} className="text-xl font-bold">
                DAILY SETTLEMENT
              </Text>
              <TouchableOpacity onPress={() => setSettlementModalVisible(false)}>
                <Ionicons name="close" size={28} color="black" />
              </TouchableOpacity>
            </View>

            <Text className="text-black/60 text-sm mb-4">
              체크인과 타이머 기록을 현재 날짜의 경험치로 확정합니다.
            </Text>

            {selectedSettlement ? (
              <View className="border border-gray-200 rounded-2xl p-4 mb-5">
                <View className="flex-row justify-between items-center mb-2">
                  <Text className="text-black font-bold">총 경험치</Text>
                  <Text style={{ fontFamily: 'BruceForever' }} className="text-black text-lg">
                    {selectedSettlement.totalExp} EXP
                  </Text>
                </View>
                <View className="flex-row justify-between items-center mb-3">
                  <Text className="text-black/60 text-xs">체크인 EXP {selectedSettlement.checkinExp}</Text>
                  <Text className="text-black/60 text-xs">타이머 EXP {selectedSettlement.timerExp}</Text>
                </View>
                <View className="flex-row flex-wrap gap-2 mb-2">
                  {(Object.keys(selectedSettlement.stats) as AttributeCategory[]).map((attribute) => (
                    <View key={attribute} className="bg-gray-100 px-3 py-2 rounded-lg">
                      <Text className="text-black text-xs font-bold">
                        {ATTRIBUTE_LABELS[attribute]} +{selectedSettlement.stats[attribute]}
                      </Text>
                    </View>
                  ))}
                </View>
                <Text className="text-black/40 text-[11px]">
                  최근 정산 {formatTimestamp(selectedSettlement.settledAt)}
                </Text>
              </View>
            ) : (
              <View className="border border-dashed border-gray-300 rounded-2xl p-4 mb-5">
                <Text className="text-black/40 text-sm">
                  아직 이 날짜는 정산되지 않았습니다.
                </Text>
              </View>
            )}

            <TouchableOpacity
              onPress={() => {
                settleDay();
              }}
              className="bg-black p-4 rounded-xl items-center"
            >
              <Text className="text-white font-bold text-base">
                {selectedSettlement ? '다시 정산하기' : '정산하기'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Character Selection Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={charModalVisible}
        onRequestClose={() => setCharModalVisible(false)}
      >
        <View className="flex-1 justify-center bg-black/80 p-6">
          <View className="bg-white rounded-[32px] p-6 max-h-[90%]">
            <View className="flex-row justify-between items-center mb-6">
              <Text style={{ fontFamily: 'BruceForever' }} className="text-2xl font-bold">Select Companion</Text>
              <TouchableOpacity onPress={() => setCharModalVisible(false)} className="bg-gray-100 p-2 rounded-full">
                <Ionicons name="close" size={24} color="black" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ gap: 16 }} showsVerticalScrollIndicator={false}>
              {CHARACTER_OPTIONS.map((img, idx) => (
                <TouchableOpacity 
                  key={idx} 
                  onPress={() => {
                    setCharacterIndex(idx);
                    setCharModalVisible(false);
                  }}
                  activeOpacity={0.8}
                  className={`w-full aspect-[4/5] rounded-[24px] overflow-hidden border-4 ${characterIndex === idx ? 'border-black' : 'border-transparent'}`}
                >
                  <Image source={img} className="w-full h-full" resizeMode="cover" />
                  {characterIndex === idx && (
                    <View className="absolute inset-0 bg-black/20 items-center justify-center">
                      <View className="bg-white rounded-full p-2">
                        <Ionicons name="checkmark" size={32} color="black" />
                      </View>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
              {/* Custom companion from gallery */}
              <TouchableOpacity 
                onPress={() => {
                  pickImage((uri) => {
                    // Store custom companion URI in characterIndex as -1, and save URI
                    // For now, we'll use the habit store to track companion image URL
                    // by setting characterIndex to a special value
                    useHabitStore.setState({ characterIndex: -1 });
                    useHabitStore.setState((state) => ({ ...state, companionImageUrl: uri }));
                    setCharModalVisible(false);
                  });
                }}
                activeOpacity={0.8}
                className="w-full aspect-[4/5] rounded-[24px] overflow-hidden border-4 border-dashed border-gray-300 items-center justify-center bg-gray-50"
              >
                <Ionicons name="image-outline" size={48} color="#9CA3AF" />
                <Text className="text-gray-400 font-bold mt-2">갤러리에서 선택</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Calendar Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={calendarModalVisible}
        onRequestClose={() => setCalendarModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6 min-h-[50%] max-h-[70%]">
            <View className="flex-row justify-between items-center mb-6">
              <Text style={{ fontFamily: 'BruceForever' }} className="text-xl font-bold">Select Date</Text>
              <TouchableOpacity onPress={() => setCalendarModalVisible(false)}>
                <Ionicons name="close" size={28} color="black" />
              </TouchableOpacity>
            </View>

            <Calendar
              current={selectedDate}
              onDayPress={(day: any) => {
                setSelectedDate(day.dateString);
                setCalendarModalVisible(false);
              }}
              theme={{
                backgroundColor: '#ffffff',
                calendarBackground: '#ffffff',
                textSectionTitleColor: '#000000',
                selectedDayBackgroundColor: '#000000',
                selectedDayTextColor: '#ffffff',
                todayTextColor: '#3b82f6',
                dayTextColor: '#000000',
                textDisabledColor: '#d9e1e8',
                arrowColor: '#000000',
                monthTextColor: '#000000',
                textMonthFontFamily: 'Pretendard',
                textDayFontFamily: 'Pretendard',
                textDayHeaderFontFamily: 'Pretendard',
                textDayFontWeight: 'bold',
                textDayHeaderFontWeight: 'bold',
                textMonthFontWeight: 'bold',
              }}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
    </GestureHandlerRootView>
  );
}
