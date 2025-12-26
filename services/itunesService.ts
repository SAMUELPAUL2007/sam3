
import { Song } from "../types";

export const searchMusic = async (query: string): Promise<Song[]> => {
  try {
    const encodedQuery = encodeURIComponent(query);
    const response = await fetch(`https://itunes.apple.com/search?term=${encodedQuery}&entity=song&limit=40`);
    const data = await response.json();
    return data.results as Song[];
  } catch (error) {
    console.error("iTunes API Error:", error);
    return [];
  }
};

export const getInitialSongs = async (): Promise<Song[]> => {
  try {
    // Fetch some popular/trending terms to populate the homepage
    const response = await fetch(`https://itunes.apple.com/search?term=popular&entity=song&limit=15`);
    const data = await response.json();
    return data.results as Song[];
  } catch (error) {
    console.error("iTunes Initial Songs Error:", error);
    return [];
  }
};

export const formatDuration = (ms: number): string => {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};
