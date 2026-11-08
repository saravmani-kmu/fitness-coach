import AsyncStorage from '@react-native-async-storage/async-storage';
import {Playlist} from '../types';

const KEY = 'fitnesscoach.playlists.v1';

export async function loadPlaylists(): Promise<Playlist[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Playlist[]) : [];
  } catch {
    return [];
  }
}

export async function savePlaylists(playlists: Playlist[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(playlists));
  } catch {
    // storage unavailable; keep in-memory state only
  }
}
