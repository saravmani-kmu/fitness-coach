import React, {useCallback, useEffect, useState} from 'react';
import {Pressable, StatusBar, StyleSheet, Text, View} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import LibraryScreen from './src/screens/LibraryScreen';
import PlayerScreen from './src/screens/PlayerScreen';
import PlaylistEditScreen from './src/screens/PlaylistEditScreen';
import PlaylistsScreen from './src/screens/PlaylistsScreen';
import {loadPlaylists, savePlaylists} from './src/storage/playlists';
import {colors, radius, ui} from './src/theme';
import {Playlist} from './src/types';

type Route = {name: 'tabs'} | {name: 'edit'; id: string} | {name: 'play'; id: string};
type Tab = 'playlists' | 'library';

export default function App() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<Tab>('playlists');
  const [route, setRoute] = useState<Route>({name: 'tabs'});

  useEffect(() => {
    loadPlaylists().then(p => {
      setPlaylists(p);
      setLoaded(true);
    });
  }, []);

  const persist = useCallback((next: Playlist[]) => {
    setPlaylists(next);
    savePlaylists(next);
  }, []);

  const current = route.name === 'tabs' ? undefined : playlists.find(p => p.id === route.id);

  let body: React.ReactNode;
  if (route.name === 'edit' && current) {
    body = (
      <PlaylistEditScreen
        playlist={current}
        onChange={p => persist(playlists.map(x => (x.id === p.id ? p : x)))}
        onBack={() => setRoute({name: 'tabs'})}
        onPlay={() => setRoute({name: 'play', id: current.id})}
      />
    );
  } else if (route.name === 'play' && current) {
    body = <PlayerScreen playlist={current} onExit={() => setRoute({name: 'tabs'})} />;
  } else {
    body = (
      <View style={ui.screen}>
        <View style={ui.pad}>
          <Text style={ui.title}>FitnessCoach</Text>
          <Text style={ui.subtitle}>Build a routine, then follow it step by step.</Text>
        </View>

        <View style={styles.segment}>
          {(['playlists', 'library'] as const).map(t => {
            const active = tab === t;
            return (
              <Pressable
                key={t}
                onPress={() => setTab(t)}
                style={[styles.segBtn, active && styles.segActive]}>
                <Text style={[styles.segText, active && styles.segTextActive]}>
                  {t === 'playlists' ? 'My Playlists' : 'Exercises'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {tab === 'playlists' ? (
          loaded ? (
            <PlaylistsScreen
              playlists={playlists}
              onCreate={name => {
                const id = Math.random().toString(36).slice(2, 10);
                persist([...playlists, {id, name, items: []}]);
                setRoute({name: 'edit', id});
              }}
              onOpen={id => setRoute({name: 'edit', id})}
              onPlay={id => setRoute({name: 'play', id})}
              onDelete={id => persist(playlists.filter(p => p.id !== id))}
            />
          ) : null
        ) : (
          <LibraryScreen />
        )}
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={ui.screen} edges={['top', 'bottom']}>
        <StatusBar barStyle="light-content" />
        {body}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  segment: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 12,
    padding: 4,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
  },
  segBtn: {flex: 1, paddingVertical: 10, borderRadius: radius.sm, alignItems: 'center'},
  segActive: {backgroundColor: colors.primary},
  segText: {color: colors.muted, fontWeight: '700', fontSize: 14},
  segTextActive: {color: colors.primaryText},
});
