import Text from '@/components/CustomText';
import { LayoutGrid, Heart, Zap, Crown } from 'lucide-react-native';
import { Tabs } from 'expo-router';
import React from 'react';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#000000',
        tabBarInactiveTintColor: '#A0A0A0',
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
          height: 70,
          paddingTop: 10,
          paddingBottom: 12,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: '일상 측정',
          tabBarIcon: ({ color, focused }) => <LayoutGrid size={32} color={color} strokeWidth={2.5} fill={focused ? '#000000' : 'transparent'} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: '캐릭터 스탯',
          tabBarIcon: ({ color, focused }) => <Heart size={32} color={color} strokeWidth={2.5} fill={focused ? '#000000' : 'transparent'} />,
        }}
      />
      <Tabs.Screen
        name="status"
        options={{
          title: '태스크 현황',
          tabBarIcon: ({ color, focused }) => <Zap size={32} color={color} strokeWidth={2.5} fill={focused ? '#000000' : 'transparent'} />,
        }}
      />
      <Tabs.Screen
        name="achievements"
        options={{
          title: '업적',
          tabBarIcon: ({ color, focused }) => <Crown size={32} color={color} strokeWidth={2.5} fill={focused ? '#000000' : 'transparent'} />,
        }}
      />
    </Tabs>
  );
}
