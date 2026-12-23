import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import brand from '../../../assets/brand-mark.png';
import { Icon, kit } from './Design';
import { color, type } from '../tokens';

export function BrandMark() {
  return <Image accessible={false} source={brand} style={{ width: 36, height: 36 }} />;
}

export function BrandHeader({ onActivity }: { onActivity: () => void }) {
  return (
    <View style={kit.horizontal}>
      <BrandMark />
      <Text style={{ ...type.title, fontSize:26, lineHeight:32, fontWeight: '800', color: color.textPrimary, flex: 1 }}>Transmute</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open notifications"
        onPress={onActivity}
        style={[
          kit.group,
          {
            width: 48,
            minHeight: 48,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: color.bg,
          },
        ]}
      >
        <Icon name="bell" size={21} />
      </Pressable>
    </View>
  );
}
