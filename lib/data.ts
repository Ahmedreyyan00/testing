// Shared in-memory data store
// In production, replace this with a database (MongoDB, PostgreSQL, etc.)

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  isAdmin?: boolean;
}

export interface WatchHistoryItem {
  userId: string;
  videoId: string;
  title: string;
  reward: number;
  date: string;
}

export interface ServiceSettings {
  [key: number]: {
    videoId: string;
    price: string;
  };
}

// In-memory stores
export const users: User[] = [];
export const watchHistory: WatchHistoryItem[] = [];

// Mutable service settings object
let _serviceSettings: ServiceSettings = {
  1: { videoId: 'CGhGAVH2GqY', price: '$500 USD' },
  2: { videoId: 'vB0V3iCSzQw', price: '80,000 RS' },
  3: { videoId: 'p83GhYgo7A0', price: 'Custom Quote' }
};

export const serviceSettings = _serviceSettings;

// Helper function to update service settings
export function updateServiceSettings(serviceNum: number, videoId: string, price: string) {
  _serviceSettings[serviceNum] = { videoId, price };
}

