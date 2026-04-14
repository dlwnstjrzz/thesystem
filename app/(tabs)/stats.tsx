import Text from '@/components/CustomText';
import { ATTRIBUTE_LABELS, createEmptyAttributeStats, useHabitStore } from '@/store/useHabitStore';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { SafeAreaView, ScrollView, View } from 'react-native';

const CHARACTER_OPTIONS = [
  require('../../assets/images/character1.jpg'),
  require('../../assets/images/character2.jpg'),
  require('../../assets/images/character3.png'),
  require('../../assets/images/character4.png'),
];

const BASE_ATTRIBUTE_STATS = {
  STR: 18,
  INT: 14,
  CHA: 12,
  AGI: 16,
  VIT: 20,
} as const;

export default function StatsScreen() {
  const characterIndex = useHabitStore((state) => state.characterIndex);
  const companionImageUrl = useHabitStore((state) => state.companionImageUrl);
  const dailySettlements = useHabitStore((state) => state.dailySettlements);

  const stats = Object.values(dailySettlements).reduce((acc, settlement) => {
    acc.STR += settlement.stats.STR;
    acc.INT += settlement.stats.INT;
    acc.CHA += settlement.stats.CHA;
    acc.AGI += settlement.stats.AGI;
    acc.VIT += settlement.stats.VIT;
    return acc;
  }, { ...createEmptyAttributeStats() });

  stats.STR += BASE_ATTRIBUTE_STATS.STR;
  stats.INT += BASE_ATTRIBUTE_STATS.INT;
  stats.CHA += BASE_ATTRIBUTE_STATS.CHA;
  stats.AGI += BASE_ATTRIBUTE_STATS.AGI;
  stats.VIT += BASE_ATTRIBUTE_STATS.VIT;

  const totalExp = Object.values(dailySettlements).reduce((sum, settlement) => sum + settlement.totalExp, 0);
  const level = Math.max(1, Math.floor(totalExp / 150) + 1);
  const statCap = level * 30;

  const companionSource = characterIndex === -1 && companionImageUrl
    ? { uri: companionImageUrl }
    : characterIndex !== null && characterIndex >= 0
      ? CHARACTER_OPTIONS[characterIndex]
      : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F5F5F7' }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, paddingBottom: 40 }}>
        {/* LV Header */}
        <Text style={{ fontFamily: 'BruceForever' }} className="text-black text-4xl mb-6 text-center tracking-widest font-extrabold">
          LV. {level}
        </Text>

        <Text className="text-center text-black/50 font-bold mb-6">
          누적 경험치 {totalExp} EXP
        </Text>

        {/* Companion Image - cover fit, no padding */}
        <View style={{ 
          width: '100%', 
          flex: 1,
          borderRadius: 20, 
          overflow: 'hidden', 
          backgroundColor: '#EBEBED', 
          marginBottom: 24,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          {companionSource ? (
            <Image 
              source={companionSource} 
              style={{ width: '100%', height: '100%' }} 
              contentFit="cover"
            />
          ) : (
            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="person-outline" size={64} color="rgba(0,0,0,0.1)" />
              <Text className="text-black/30 mt-4 font-bold">선택된 동반자가 없습니다</Text>
            </View>
          )}
        </View>

        {/* Stats Bars */}
        <View style={{ gap: 24, width: '100%', maxWidth: 360, alignSelf: 'center' }}>
          {(['STR', 'INT', 'AGI', 'VIT', 'CHA'] as const).map(attr => {
            const rawValue = stats[attr] || 0;
            const displayedValue = Math.min(rawValue, statCap);
            const percent = displayedValue === 0 ? 0 : Math.max(1, (displayedValue / statCap) * 100);

            return (
              <View key={attr} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text 
                  style={{ width: 64, fontSize: 14, color: 'rgba(0,0,0,0.7)' }}
                  className="font-bold"
                >
                  {ATTRIBUTE_LABELS[attr]}
                </Text>
                
                <View style={{ flex: 1, marginHorizontal: 16 }}>
                  <View style={{ height: 6, backgroundColor: 'rgba(0,0,0,0.08)', borderRadius: 100, overflow: 'hidden' }}>
                    <View 
                      style={{ 
                        height: '100%', 
                        width: `${percent}%`, 
                        backgroundColor: '#000000',
                        borderRadius: 100,
                      }}
                    />
                  </View>
                </View>

                <Text style={{ fontFamily: 'BruceForever', width: 78, textAlign: 'right', fontSize: 11, color: '#000000' }}>
                  {displayedValue}/{statCap}
                </Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
