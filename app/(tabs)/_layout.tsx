import { Tabs } from 'expo-router';
import { Icon } from '../../src/ui/components/Design';
import { Platform, StyleSheet, Text, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getQueueBadge, subscribeQueueBadge } from '../../src/ui/navigation/queueBadge';
import { color, layout, spacing, type } from '../../src/ui/tokens';
import { useSyncExternalStore } from 'react';

const tabs = [
  { name: 'index', title: 'Home', icon: '\u2302' },
  { name: 'convert', title: 'Convert', icon: '\u21bb' },
  { name: 'queue', title: 'Queue', icon: '\u2261' },
  { name: 'results', title: 'Results', icon: '\u25a3' },
  { name: 'settings', title: 'Settings', icon: '\u2699' },
] as const;

/** The root conversion controller stays mounted while this navigator changes tabs. */
export default function MainTabs() {
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const pending = useSyncExternalStore(subscribeQueueBadge, getQueueBadge, getQueueBadge);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: 'transparent' },
        tabBarStyle: [styles.bar, { height: layout.tabBarHeight + insets.bottom, paddingBottom: Math.max(insets.bottom, spacing.xs) }],
        tabBarItemStyle: styles.item,
        tabBarActiveTintColor: color.accent,
        tabBarInactiveTintColor: color.textSecondary,
        tabBarLabelStyle: styles.label,
        tabBarHideOnKeyboard: true,
      }}
    >
      {tabs.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            // Render the label ourselves so React Navigation cannot truncate it
            // at the 200% system text setting; accessibility still uses title.
            tabBarLabel: ({ color: tint }) => (
              <Text allowFontScaling={false} numberOfLines={1} style={[styles.label, { color: tint, fontSize: Math.min(Math.max(fontScale, 1), 1.25) * type.caption.fontSize }]}>
                {title}
              </Text>
            ),
            ...(name === 'queue' && pending > 0 ? {
              tabBarBadge: pending > 99 ? '99+' : pending,
              tabBarBadgeStyle: styles.badge,
            } : {}),
            tabBarIcon: ({ color: tint, focused }) => (
              <Icon name={name === 'index' ? 'home' : name} tint={focused ? color.accent : color.textPrimary} size={22} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    backgroundColor: color.surface, borderTopColor: color.border,
    paddingTop: Platform.OS === 'android' ? 5 : spacing.xs,
  },
  item: { minHeight: 48 },
  icon: { fontSize: 21, lineHeight: 24 },
  label: { fontSize: type.caption.fontSize, lineHeight: 18, marginTop: -2 },
  badge: { backgroundColor: color.accent, color: color.accentInk, fontSize: 10, lineHeight: 14 },
});
