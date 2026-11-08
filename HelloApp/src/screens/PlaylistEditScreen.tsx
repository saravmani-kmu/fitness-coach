import React, {useState} from 'react';
import {ScrollView, Text, TextInput, TouchableOpacity, View} from 'react-native';
import ExerciseImage from '../components/ExerciseImage';
import {colors, ui} from '../theme';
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
    <View style={[ui.row, {marginRight: 14}]}>
      <Text style={ui.muted}>{label} </Text>
      <TouchableOpacity style={ui.btnGhost} onPress={() => onChange(Math.max(min, value - step))}>
        <Text style={{color: colors.text}}>−</Text>
      </TouchableOpacity>
      <Text style={[ui.text, {marginHorizontal: 8}]}>{value}s</Text>
      <TouchableOpacity style={ui.btnGhost} onPress={() => onChange(value + step)}>
        <Text style={{color: colors.text}}>＋</Text>
      </TouchableOpacity>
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
        <View style={[ui.row, ui.pad]}>
          <TouchableOpacity onPress={() => setPicking(false)}>
            <Text style={{color: colors.primary, fontSize: 16}}>✓ Done ({playlist.items.length} added)</Text>
          </TouchableOpacity>
        </View>
        <LibraryScreen onPick={add} />
      </View>
    );
  }

  return (
    <ScrollView style={ui.screen} contentContainerStyle={ui.pad}>
      <TouchableOpacity onPress={onBack}>
        <Text style={{color: colors.primary, fontSize: 16}}>← Back</Text>
      </TouchableOpacity>
      <TextInput
        style={[ui.input, {marginVertical: 12, fontWeight: '700'}]}
        value={playlist.name}
        onChangeText={name => onChange({...playlist, name})}
      />
      <View style={[ui.row, {marginBottom: 14}]}>
        <TouchableOpacity style={[ui.btn, {flex: 1, marginRight: 8}]} onPress={() => setPicking(true)}>
          <Text style={ui.btnText}>＋ Add exercises</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[ui.btn, {flex: 1, opacity: playlist.items.length ? 1 : 0.4}]}
          disabled={!playlist.items.length}
          onPress={onPlay}>
          <Text style={ui.btnText}>▶ Start</Text>
        </TouchableOpacity>
      </View>
      <View style={[ui.row, {marginBottom: 14}]}>
        <TextInput
          style={[ui.input, {flex: 1, marginRight: 8}]}
          placeholder="Custom exercise name"
          placeholderTextColor={colors.muted}
          value={customName}
          onChangeText={setCustomName}
          onSubmitEditing={addCustom}
        />
        <TouchableOpacity style={ui.btnGhost} onPress={addCustom}>
          <Text style={{color: colors.text}}>Add</Text>
        </TouchableOpacity>
      </View>
      {playlist.items.map((it, i) => (
        <View key={it.uid} style={ui.card}>
          <View style={ui.row}>
            <ExerciseImage images={it.images} emoji={it.emoji} size={48} animate={false} />
            <Text style={[ui.text, {flex: 1, marginLeft: 12}]}>
              {i + 1}. {it.name}
            </Text>
            <TouchableOpacity onPress={() => move(i, -1)} style={{padding: 6}}>
              <Text style={{color: colors.text}}>▲</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => move(i, 1)} style={{padding: 6}}>
              <Text style={{color: colors.text}}>▼</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setItems(playlist.items.filter((_, k) => k !== i))} style={{padding: 6}}>
              <Text style={{color: colors.danger}}>✕</Text>
            </TouchableOpacity>
          </View>
          <View style={[ui.row, {marginTop: 10, flexWrap: 'wrap'}]}>
            <Stepper label="Work" value={it.duration} step={5} min={5} onChange={v => update(i, {duration: v})} />
            <Stepper label="Rest" value={it.rest} step={5} min={0} onChange={v => update(i, {rest: v})} />
          </View>
        </View>
      ))}
      {playlist.items.length === 0 && <Text style={ui.muted}>Empty playlist. Add some exercises.</Text>}
    </ScrollView>
  );
}
