import React, {useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import ExerciseImage from '../components/ExerciseImage';
import {colors, radius, ui} from '../theme';
import {Exercise, Playlist, PlaylistItem} from '../types';
import LibraryScreen from './LibraryScreen';

interface Props {
  playlist: Playlist;
  onChange: (p: Playlist) => void;
  onBack: () => void;
  onPlay: () => void;
}

const uid = () => Math.random().toString(36).slice(2, 10);

function Stepper({
  label,
  value,
  step,
  min,
  onChange,
}: {
  label: string;
  value: number;
  step: number;
  min: number;
  onChange: (v: number) => void;
}) {
  return (
    <View style={styles.stepper}>
      <Text style={ui.muted}>{label}</Text>
      <View style={[ui.pill, {marginLeft: 8}]}>
        <Pressable
          onPress={() => onChange(Math.max(min, value - step))}
          style={styles.stepBtn}
          hitSlop={6}>
          <Text style={styles.stepSym}>−</Text>
        </Pressable>
        <Text style={styles.stepValue}>{value}s</Text>
        <Pressable onPress={() => onChange(value + step)} style={styles.stepBtn} hitSlop={6}>
          <Text style={styles.stepSym}>＋</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function PlaylistEditScreen({playlist, onChange, onBack, onPlay}: Props) {
  const [picking, setPicking] = useState(false);
  const [customName, setCustomName] = useState('');

  const setItems = (items: PlaylistItem[]) => onChange({...playlist, items});
  const update = (i: number, patch: Partial<PlaylistItem>) =>
    setItems(playlist.items.map((it, idx) => (idx === i ? {...it, ...patch} : it)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= playlist.items.length) {
      return;
    }
    const items = [...playlist.items];
    [items[i], items[j]] = [items[j], items[i]];
    setItems(items);
  };

  const add = (e: Exercise) =>
    setItems([
      ...playlist.items,
      {
        uid: uid(),
        exerciseId: e.id,
        name: e.name,
        category: e.category,
        duration: e.duration,
        rest: 10,
        instruction: e.instruction,
        images: e.images,
        emoji: e.emoji,
      },
    ]);

  const addCustom = () => {
    if (!customName.trim()) {
      return;
    }
    add({
      id: 'custom_' + uid(),
      name: customName.trim(),
      category: 'custom',
      duration: 30,
      instruction: '',
      images: [],
      emoji: '⭐',
    });
    setCustomName('');
  };

  if (picking) {
    return (
      <View style={ui.screen}>
        <View style={[ui.row, ui.pad, styles.pickHeader]}>
          <Text style={ui.text}>Add exercises</Text>
          <Pressable onPress={() => setPicking(false)} style={ui.btn}>
            <Text style={ui.btnText}>Done · {playlist.items.length}</Text>
          </Pressable>
        </View>
        <LibraryScreen onPick={add} />
      </View>
    );
  }

  const empty = playlist.items.length === 0;

  return (
    <ScrollView style={ui.screen} contentContainerStyle={[ui.pad, {paddingBottom: 40}]}>
      <Pressable onPress={onBack} hitSlop={8}>
        <Text style={styles.back}>← All playlists</Text>
      </Pressable>

      <TextInput
        style={styles.nameInput}
        value={playlist.name}
        onChangeText={name => onChange({...playlist, name})}
        placeholder="Playlist name"
        placeholderTextColor={colors.muted}
      />

      <View style={[ui.row, {marginBottom: 12}]}>
        <Pressable
          onPress={() => setPicking(true)}
          style={({pressed}) => [ui.btnGhost, styles.half, pressed && {opacity: 0.8}]}>
          <Text style={ui.btnGhostText}>＋ Add exercises</Text>
        </Pressable>
        <Pressable
          disabled={empty}
          onPress={onPlay}
          style={({pressed}) => [ui.btn, styles.half, empty && {opacity: 0.4}, pressed && {opacity: 0.85}]}>
          <Text style={ui.btnText}>▶ Start</Text>
        </Pressable>
      </View>

      <View style={[ui.row, {marginBottom: 20}]}>
        <TextInput
          style={[ui.input, {flex: 1, marginRight: 8}]}
          placeholder="Custom exercise name"
          placeholderTextColor={colors.muted}
          value={customName}
          onChangeText={setCustomName}
          onSubmitEditing={addCustom}
          returnKeyType="done"
        />
        <Pressable onPress={addCustom} style={ui.btnGhost}>
          <Text style={ui.btnGhostText}>Add</Text>
        </Pressable>
      </View>

      {empty ? (
        <Text style={[ui.muted, {textAlign: 'center', marginTop: 24}]}>
          Empty playlist. Add exercises to get started.
        </Text>
      ) : (
        <Text style={ui.sectionTitle}>{playlist.items.length} in order</Text>
      )}

      {playlist.items.map((it, i) => (
        <View key={it.uid} style={ui.card}>
          <View style={ui.row}>
            <ExerciseImage images={it.images} emoji={it.emoji} size={52} animate={false} />
            <Text style={[ui.text, styles.itemName]} numberOfLines={2}>
              {i + 1}. {it.name}
            </Text>
            <Pressable onPress={() => move(i, -1)} hitSlop={8} style={styles.iconBtn}>
              <Text style={styles.iconText}>▲</Text>
            </Pressable>
            <Pressable onPress={() => move(i, 1)} hitSlop={8} style={styles.iconBtn}>
              <Text style={styles.iconText}>▼</Text>
            </Pressable>
            <Pressable
              onPress={() => setItems(playlist.items.filter((_, k) => k !== i))}
              hitSlop={8}
              style={styles.iconBtn}>
              <Text style={[styles.iconText, {color: colors.danger}]}>✕</Text>
            </Pressable>
          </View>
          <View style={styles.steppers}>
            <Stepper label="Work" value={it.duration} step={5} min={5} onChange={v => update(i, {duration: v})} />
            <Stepper label="Rest" value={it.rest} step={5} min={0} onChange={v => update(i, {rest: v})} />
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  back: {color: colors.primary, fontSize: 15, fontWeight: '700', marginBottom: 12},
  nameInput: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
    paddingVertical: 4,
    marginBottom: 16,
  },
  half: {flex: 1, marginRight: 8, borderRadius: radius.md},
  pickHeader: {justifyContent: 'space-between', paddingBottom: 8},
  itemName: {flex: 1, marginLeft: 12, marginRight: 4},
  iconBtn: {paddingHorizontal: 6, paddingVertical: 6},
  iconText: {color: colors.text, fontSize: 14},
  steppers: {flexDirection: 'row', flexWrap: 'wrap', marginTop: 12, gap: 12},
  stepper: {flexDirection: 'row', alignItems: 'center'},
  stepBtn: {width: 30, height: 30, alignItems: 'center', justifyContent: 'center'},
  stepSym: {color: colors.text, fontSize: 18, fontWeight: '700'},
  stepValue: {color: colors.text, fontWeight: '800', minWidth: 42, textAlign: 'center'},
});
