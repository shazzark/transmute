import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { color, radius, spacing, type, touchTarget } from '../tokens';
import home from '../../../assets/ui/home.png';
import convert from '../../../assets/ui/convert.png';
import queue from '../../../assets/ui/queue.png';
import results from '../../../assets/ui/results.png';
import settings from '../../../assets/ui/settings.png';
import bell from '../../../assets/ui/bell.png';
import video from '../../../assets/ui/video.png';
import audio from '../../../assets/ui/audio.png';
import gif from '../../../assets/ui/gif.png';
import subtitles from '../../../assets/ui/subtitles.png';
import folder from '../../../assets/ui/folder.png';
import info from '../../../assets/ui/info.png';
import privacy from '../../../assets/ui/privacy.png';
import code from '../../../assets/ui/code.png';
import mail from '../../../assets/ui/mail.png';
const icons = {
  home,
  convert,
  queue,
  results,
  settings,
  bell,
  video,
  audio,
  gif,
  subtitles,
  folder,
  info,
  privacy,
  code,
  mail,
};
export type IconName = keyof typeof icons;

export function Icon({
  name,
  tint = color.textPrimary,
  size = 24,
}: {
  name: IconName;
  tint?: string;
  size?: number;
}) {
  return (
    <Image accessible={false} source={icons[name]} style={{ width: size, height: size, tintColor: tint }} />
  );
}

export function Setting({
  name,
  label,
  detail,
  onPress,
  accessibilityLabel = label,
}: {
  name: IconName;
  label: string;
  detail?: string;
  onPress: () => void;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={kit.row}
    >
      <Icon name={name} />
      <View style={{ flex: 1 }}>
        <Text style={kit.label}>{label}</Text>
        {detail ? <Text style={kit.meta}>{detail}</Text> : null}
      </View>
      <Text style={kit.label}>{'\u203a'}</Text>
    </Pressable>
  );
}

export function MediaTile({ mime, uri, fullWidth }: { mime?: string | null; uri?: string; fullWidth?: boolean }) {
  const kind = mime?.startsWith('audio/')
    ? 'audio'
    : mime === 'image/gif'
      ? 'gif'
      : mime?.startsWith('text/') || mime?.includes('subrip')
        ? 'subtitles'
        : 'video';
  return (
    <View style={[kit.tile,fullWidth && {width:'100%',flex:1}]}>
      {kind === 'gif' && uri ? (
        <Image accessible={false} source={{ uri }} style={StyleSheet.absoluteFill} />
      ) : (
        <Icon name={kind} size={32} tint={kind === 'audio' ? color.brandAmber : color.textSecondary} />
      )}
    </View>
  );
}

export const kit = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: touchTarget,
    padding: spacing.md,
    borderBottomColor: color.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  group: {
    backgroundColor: color.surface,
    borderColor: color.border,
    borderWidth: 1,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  label: { ...type.bodyLarge, color: color.textPrimary, fontWeight: '700', flexShrink: 1 },
  meta: { ...type.body, color: color.textSecondary },
  tile: {
    width: '35%',
    maxWidth: 130,
    minHeight: 72,
    alignSelf: 'stretch',
    backgroundColor: color.bg,
    borderRadius: 8,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  horizontal: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
  link: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 8 },
  linkText: { ...type.body, color: color.accent, fontWeight: '600' },
  shortcut: {
    flexGrow: 1,
    flexBasis: '21%',
    minWidth: 68,
    minHeight: 82,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 6,
  },
  action: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: color.textSecondary,
    flexGrow: 1,
  },
});
