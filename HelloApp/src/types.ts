export type Category = 'yoga' | 'strength' | 'stretching' | 'cardio' | 'custom';

export interface Exercise {
  id: string;
  name: string;
  category: Category;
  duration: number; // default seconds
  instruction: string;
  images: string[];
  emoji?: string;
}

export interface PlaylistItem {
  uid: string;
  exerciseId: string;
  name: string;
  category: Category;
  duration: number; // seconds
  rest: number; // seconds of rest after this item
  instruction: string;
  images: string[];
  emoji?: string;
}

export interface Playlist {
  id: string;
  name: string;
  items: PlaylistItem[];
}
