import React from 'react';
import { SafeAreaView, View } from 'react-native';
import Text from '@/components/CustomText';
import { Ionicons } from '@expo/vector-icons';

export default function AchievementsScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F5F5F7' }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <View style={{
          width: 80,
          height: 80,
          borderRadius: 40,
          backgroundColor: '#EBEBED',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 24,
        }}>
          <Ionicons name="construct-outline" size={36} color="#A0A0A0" />
        </View>
        <Text style={{ fontFamily: 'BruceForever', fontSize: 18, color: '#000', textAlign: 'center', marginBottom: 12 }}>
          COMING SOON
        </Text>
        <Text style={{ fontSize: 14, color: '#999', textAlign: 'center', lineHeight: 22 }}>
          업적 시스템은 현재 업데이트 예정입니다.{'\n'}조금만 기다려 주세요!
        </Text>
      </View>
    </SafeAreaView>
  );
}
