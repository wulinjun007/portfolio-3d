import { create } from 'zustand'

export type BackgroundTheme = 'black' | 'olive' | 'gradient'

interface BackgroundState {
  theme: BackgroundTheme
  setTheme: (theme: BackgroundTheme) => void
}

// Default intentionally resets on a fresh visit.
export const useBackgroundTheme = create<BackgroundState>((set) => ({
  theme: 'black',
  setTheme: (theme) => set({ theme }),
}))
