export interface ProductAnalysis {
  name: string;
  description: string;
  category: string;
  keywords: string[];
  colors: string[];
  vibe: string;
}

export interface ProductImage {
  id: string;
  rawImage: string; // base64
  imagePreview: string; // url
}

export interface ProductSession {
  id: string;
  analysis: ProductAnalysis;
  images: ProductImage[]; // Array of images
  selectedImageId: string; // The currently active image for generation
  timestamp: number;
}

export type KnowledgeType = 'text' | 'image';

export interface KnowledgeItem {
  id: string;
  type: KnowledgeType;
  name: string;
  content: string; // text content or base64 image
}

export type MessageRole = 'user' | 'model' | 'system';

export type MediaType = 'image' | 'video' | 'none';

export interface MediaContent {
  type: MediaType;
  url: string; // Base64 data URL or remote URL
  mimeType: string;
}

// New UI States for the message bubble workflow
export type MessageUIState = 
  | 'display_image'       // Initial state: Show image + "Validate" button
  | 'select_platform'     // Show platform icons
  | 'connect_account'     // Show "Connect to [Platform]" button
  | 'ready_to_generate'   // Account connected, show "Generate Caption"
  | 'review_draft'        // Show text draft + "Publish" button
  | 'published';          // Final state

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  media?: MediaContent;
  isThinking?: boolean;
  
  // Workflow fields
  uiState?: MessageUIState; 
  selectedPlatform?: Platform;
  connectedAccount?: string; // e.g., "@mybrand_official"
}

export interface AgentAction {
  type: 'generate_image' | 'generate_video' | 'chat';
  prompt: string;
  thinking: string;
}

export enum Platform {
  Instagram = 'Instagram',
  Facebook = 'Facebook',
  TikTok = 'TikTok',
  Twitter = 'Twitter',
  LinkedIn = 'LinkedIn'
}

export enum Tone {
  Professional = 'Professionnel',
  Casual = 'Décontracté',
  Humorous = 'Humoristique',
  Enthusiastic = 'Enthousiaste',
  Minimalist = 'Minimaliste'
}

export interface SocialPost {
  id: string;
  platform: Platform;
  content: string;
  image: string;
  hashtags: string[];
  status: 'draft' | 'published';
  timestamp: number;
}