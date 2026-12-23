import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { resolveAvailability, type PresetAvailability } from '../../domain/encoders';
import { PRESETS, type Preset, type PresetId } from '../../domain/presets';
import { color, radius, spacing, touchTarget, type, weight } from '../tokens';

export interface PresetSelectorProps {
  selectedId: PresetId;
  onSelect: (id: PresetId) => void;
  /**
   * Encoders the bundled engine reported, or `null` until that list arrives.
   * An unknown build leaves every tile tappable; a known gap disables one.
   */
  buildEncoders?: readonly string[] | null;
  buildMuxers?: readonly string[] | null;
  inputHasVideo?: boolean | null;
  inputHasAudio?: boolean | null;
  disabled?: boolean;
}

/**
 * The output-format grid: every preset stays visible so the matrix never
 * changes shape. A preset this build cannot write is disabled and says so in
 * words; selection is also shown with a check mark, never by colour alone
 * (TR-20).
 */
export function PresetSelector({
  selectedId,
  onSelect,
  buildEncoders = null,
  buildMuxers = null,
  inputHasVideo = null,
  inputHasAudio = null,
  disabled = false,
}: PresetSelectorProps): React.JSX.Element {
  return (
    <View style={styles.groups} accessibilityRole="radiogroup">
      {(
        [
          ['video', 'Video formats'],
          ['audio', 'Audio formats'],
          ['gif', ''],
        ] as const
      ).map(([kind, label]) => (
        <View key={kind} style={styles.group}>
          {label ? (
            <Text style={styles.groupLabel} accessibilityRole="header">
              {label}
            </Text>
          ) : null}
          <View style={styles.grid}>
            {PRESETS.filter((preset) => (preset.id === 'gif' ? kind === 'gif' : preset.kind === kind)).map(
              (preset) => {
                const resolvedAvailability = resolveAvailability(preset, buildEncoders, {
                  hasVideo: inputHasVideo,
                  hasAudio: inputHasAudio,
                });
                const availability =
                  preset.id === 'gif' && (buildMuxers === null || !buildMuxers.includes('gif'))
                    ? { available: false, reason: 'This build cannot write the GIF container.' }
                    : resolvedAvailability;
                return (
                  <PresetTile
                    key={preset.id}
                    preset={preset}
                    availability={availability}
                    selected={preset.id === selectedId}
                    disabled={disabled || !availability.available}
                    onSelect={onSelect}
                  />
                );
              },
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

interface PresetTileProps {
  preset: Preset;
  availability: PresetAvailability;
  selected: boolean;
  disabled: boolean;
  onSelect: (id: PresetId) => void;
}

function PresetTile({
  preset,
  availability,
  selected,
  disabled,
  onSelect,
}: PresetTileProps): React.JSX.Element {
  const accessibilityLabel = availability.available
    ? `${preset.label}, ${preset.detail}`
    : `${preset.label}, ${preset.detail}. Unavailable: ${availability.reason}`;

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPress={() => onSelect(preset.id)}
      style={({ pressed }) => [
        styles.tile,
        preset.id === 'gif' || !availability.available ? { flexBasis: '100%' } : null,
        selected ? styles.tileSelected : null,
        pressed && !disabled ? styles.tilePressed : null,
      ]}
    >
      <View style={styles.tileHeader}>
        <Text
          style={[
            styles.tileLabel,
            selected ? styles.tileLabelSelected : null,
            disabled ? styles.tileLabelDisabled : null,
          ]}
          allowFontScaling
        >
          {preset.id === 'gif' ? 'Animated GIF   >' : preset.label}
        </Text>
      </View>

      {!availability.available ? (
        <Text style={styles.tileNote} allowFontScaling>
          {availability.reason}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  groups: {
    gap: spacing.md,
  },
  group: {
    gap: spacing.sm,
  },
  groupLabel: {
    color: color.textSecondary,
    fontSize: type.label.fontSize,
    lineHeight: type.label.lineHeight,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    flexBasis: '21%',
    flexGrow: 1,
    minWidth: 68,
    minHeight: touchTarget,
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: color.border,
    backgroundColor: color.surface,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  tileSelected: {
    borderColor: color.accent,
    backgroundColor: color.accent,
  },
  tilePressed: {
    backgroundColor: color.surfaceRaised,
  },
  tileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  tileLabel: {
    flexShrink: 1,
    fontSize: type.body.fontSize,
    lineHeight: type.body.lineHeight,
    fontWeight: weight.title,
    color: color.textPrimary,
  },
  tileLabelSelected: { color: color.accentInk },
  tileLabelDisabled: {
    color: color.textSecondary,
  },
  check: {
    fontSize: type.body.fontSize,
    lineHeight: type.body.lineHeight,
    color: color.accent,
  },
  tileDetail: {
    fontSize: type.caption.fontSize,
    lineHeight: type.caption.lineHeight,
    color: color.textSecondary,
  },
  tileNote: {
    fontSize: type.caption.fontSize,
    lineHeight: type.caption.lineHeight,
    color: color.warning,
  },
});
