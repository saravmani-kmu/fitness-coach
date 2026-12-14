import React, {memo, useCallback, useMemo, useState} from 'react';
import {FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import ExerciseImage from '../components/ExerciseImage';
import {colors, radius, ui} from '../theme';
import {Category, Exercise} from '../types';
import data from '../data/exercises.json';

const ALL = data as Exercise[];
const CATS: (Category | 'all')[] = ['all', 'yoga', 'strength', 'stretching', 'cardio'];

interface RowProps {
  exercise: Exercise;
  expanded: boolean;
  onToggle: (id: string) => void;
  onPick?: (e: Exercise) => void;
}

const Row = memo(function Row({exercise: e, expanded, onToggle, onPick}: RowProps) {
  return (
    <Pressable
      onPress={() => (onPick ? onPick(e) : onToggle(e.id))}
      style={({pressed}) => [ui.card, pressed && {opacity: 0.85}]}>
      <View style={ui.row}>
        <ExerciseImage images={e.images} emoji={e.emoji} size={64} animate={false} />
        <View style={styles.rowText}>
          <Text style={ui.text} numberOfLines={1}>
            {e.name}
          </Text>
          <Text style={ui.muted}>
            {e.category} · {e.duration}s
          </Text>
        </View>
        {onPick ? (
          <View style={styles.addBadge}>
            <Text style={styles.addText}>＋</Text>
          </View>
        ) : null}
      </View>
      {!onPick && expanded ? <Text style={styles.instruction}>{e.instruction}</Text> : null}
    </Pressable>
  );
});

interface Props {
  onPick?: (e: Exercise) => void; // when set, tapping adds the exercise to a playlist
}

export default function LibraryScreen({onPick}: Props) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Category | 'all'>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return ALL.filter(
      e => (cat === 'all' || e.category === cat) && e.name.toLowerCase().includes(needle),
    );
  }, [q, cat]);

  const onToggle = useCallback((id: string) => setOpenId(cur => (cur === id ? null : id)), []);

  return (
    <View style={ui.screen}>
      <View style={ui.pad}>
        <TextInput
          style={ui.input}
          placeholder="Search exercises"
          placeholderTextColor={colors.muted}
          value={q}
          onChangeText={setQ}
          autoCorrect={false}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
          {CATS.map(c => {
            const active = cat === c;
            return (
              <Pressable
                key={c}
                onPress={() => setCat(c)}
                style={[ui.chip, active && ui.chipActive]}>
                <Text style={[ui.chipText, active && ui.chipTextActive]}>{c}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
      <FlatList
        data={list}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <Row
            exercise={item}
            expanded={openId === item.id}
            onToggle={onToggle}
            onPick={onPick}
          />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={ui.muted}>No exercises found.</Text>}
        initialNumToRender={12}
        windowSize={7}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  chips: {marginTop: 12, marginBottom: 4},
  list: {paddingHorizontal: 16, paddingTop: 12, paddingBottom: 32},
  rowText: {flex: 1, marginLeft: 12},
  addBadge: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {color: colors.primaryText, fontSize: 22, fontWeight: '700', marginTop: -2},
  instruction: {color: colors.muted, marginTop: 12, lineHeight: 20},
});
