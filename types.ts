export enum AppStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING', // Processing the file locally
  GENERATING = 'GENERATING', // Calling Gemini API
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export enum ArtStyle {
  CLASSIC_INK = 'Classic Ink (水墨)',
  COLOR_SPLASH = 'Color Splash (潑彩)',
  ABSTRACT_ZEN = 'Abstract Zen (寫意)'
}

export interface GenerationResult {
  imageUrl: string;
  originalPrompt: string;
}

export interface ErrorState {
  hasError: boolean;
  message: string;
}