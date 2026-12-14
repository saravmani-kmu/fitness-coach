import React, {useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {colors, radius, ui} from '../theme';
import {Playlist} from '../types';

interface Props {
  playlists: Playlist[];
  onCreate: (name: string) => void;
  onOpen: (id: string) => void;
  onPlay: (id: string) => void;
  onDelete: (id: string) => void;
}

const minutes = (p: Playlist) =>
  Math.max(1, Math.ceil(p.items.reduce((s, i) => s + i.duration + i.rest, 0) / 60));

export default function PlaylistsScreen({playlists, onCreate, onOpen, onPlay, onDelete}: Props) {
  const [name, setName] = useState('');
  const submit = () => {
    if (name.trim()) {
      onCreate(name.trim());
      setName('');
    }
  };

  return (
    <ScrollView style={ui.screen} contentContainerStyle={[ui.pad, {paddingBottom: 32}]}>
      <View style={[ui.row, styles.createRow]}>
        <TextInput
          style={[ui.input, styles.createInput]}
          placeholder="New playlist, e.g. Morning Yoga"
          placeholderTextColor={colors.muted}
          value={name}
          onChangeText={setName}
          onSubmitEditing={submit}
          returnKeyType="done"
        />
        <Pressable onPress={submit} style={({pressed}) => [ui.btn, pressed && {opacity: 0.85}]}>
          <Text style={ui.btnText}>Create</Text>
        </Pressable>
      </View>

      {playlists.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🧘</Text>
          <Text style={ui.text}>No playlists yet</Text>
          <Text style={[ui.muted, styles.emptyText]}>
            Name one above, then add yoga poses or workouts to it.
          </Text>
        </View>
      ) : (
        <Text style={ui.sectionTitle}>Your playlists</Text>
      )}

      {playlists.map(p => {
        const empty = p.items.length === 0;
        return (
          <View key={p.id} style={ui.card}>
            <Pressable onPress={() => onOpen(p.id)}>
              <Text style={styles.playlistName}>{p.name}</Text>
              <Text style={ui.muted}>
                {p.items.length} exercises · about {minutes(p)} min
              </Text>
            </Pressable>
            <View style={[ui.row, styles.actions]}>
              <Pressable
                disabled={empty}
                onPress={() => onPlay(p.id)}
                style={({pressed}) => [
                  ui.btn,
                  styles.startBtn,
                  empty && {opacity: 0.4},
                  pressed && {opacity: 0.85},
                ]}>
                <Text style={ui.btnText}>▶ Start</Text>
              </Pressable>
              <Pressable onPress={() => onOpen(p.id)} style={ui.btnGhost}>
                <Text style={ui.btnGhostText}>Edit</Text>
              </Pressable>
              <Pressable onPress={() => onDelete(p.id)} style={[ui.btnGhost, {marginLeft: 8}]}>
                <Text style={[ui.btnGhostText, {color: colors.danger}]}>Delete</Text>
              </Pressable>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  createRow: {marginBottom: 20},
  createInput: {flex: 1, marginRight: 8},
  empty: {alignItems: 'center', paddingVertical: 40},
  emptyIcon: {fontSize: 48, marginBottom: 8},
  emptyText: {textAlign: 'center', marginTop: 4, maxWidth: 260},
  playlistName: {color: colors.text, fontSize: 18, fontWeight: '800', marginBottom: 2},
  actions: {marginTop: 14},
  startBtn: {flex: 1, marginRight: 8, borderRadius: radius.md},
});
