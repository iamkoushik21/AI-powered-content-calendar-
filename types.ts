
export type Platform = 'YouTube' | 'Instagram' | 'LinkedIn' | 'TikTok' | 'Twitter' | 'Facebook';
export type Tone = 'Neutral' | 'Witty' | 'Serious' | 'Inspirational' | 'Educational' | 'Controversial';
export type Frequency = 'Daily' | '3x/Week' | 'Weekly';
export type PostStatus = 'Draft' | 'Review' | 'Scheduled' | 'Posted';

export interface PendingRefill {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  coins: number;
  amount: number;
  transactionId: string;
  timestamp: string;
  status: 'pending' | 'verified' | 'rejected';
}

export interface User {
  name: string;
  email: string;
  avatar: string;
  id: string;
  coins: number;
  maxCoins: number;
  pendingRefills?: PendingRefill[];
  role?: 'user' | 'admin';
}

export interface CalendarPost {
  id: string;
  date: string;
  platform: Platform;
  title: string;
  short_script: string;
  caption: string;
  hashtags: string[];
  thumbnail_prompt: string;
  thumbnail_url?: string; // For external links
  thumbnail_data?: string; // For uploaded base64 images
  post_time: string;
  status: PostStatus;
}

export interface Calendar {
  id: string;
  name: string;
  niche: string;
  tone: Tone;
  platform_preference: Platform[];
  posts: CalendarPost[];
  createdAt: string;
}

export interface GenerationOptions {
  name?: string;
  niche: string;
  tone: Tone;
  platforms: Platform[];
  frequency: Frequency;
  audience: string;
  targetCountry: string;
  targetAge: string;
  additionalInfo?: string;
}
