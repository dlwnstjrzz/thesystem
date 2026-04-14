import React from 'react';
import { Text as RNText, TextProps } from 'react-native';

export default function Text(props: TextProps) {
  const { style, ...rest } = props;
  
  // If a specific font is already provided (like BruceForever), respect it.
  // Otherwise, inject Pretendard globally.
  const hasCustomFont = 
    (Array.isArray(style) && style.some(s => s && (s as any).fontFamily)) || 
    (style && !Array.isArray(style) && (style as any).fontFamily);

  const customStyle = hasCustomFont ? style : [{ fontFamily: 'Pretendard' }, style];
  
  return <RNText style={customStyle} {...rest} />;
}
