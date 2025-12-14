export interface VideoState {
  isLoading: boolean;
  statusMessage: string;
  videoUrl: string | null;
  error: string | null;
}

export enum AspectRatio {
  LANDSCAPE = '16:9',
  PORTRAIT = '9:16'
}

export interface VideoConfig {
  prompt: string;
  aspectRatio: AspectRatio;
}