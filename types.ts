
export enum View {
  HOME = 'HOME',
  CHAT = 'CHAT',
  MUSIC = 'MUSIC',
  GAMES = 'GAMES'
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface Song {
  trackId: number;
  trackName: string;
  artistName: string;
  artworkUrl100: string;
  previewUrl: string;
  trackTimeMillis: number;
  collectionName: string;
}

export interface GameState {
  score: number;
  highScore: number;
  isPlaying: boolean;
  timeLeft: number;
}
