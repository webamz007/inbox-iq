export type Sentiment = 'positive' | 'neutral' | 'negative' | 'angry';
export type Urgency = 'low' | 'medium' | 'high' | 'critical';
export type Category =
  | 'sales_inquiry'
  | 'support_request'
  | 'complaint'
  | 'billing'
  | 'feedback'
  | 'spam'
  | 'other';

export interface TriageResult {
  sentiment: Sentiment;
  urgency: Urgency;
  category: Category;
  intent: string;
  routeTo: string;
  estimatedResponseMinutes: number;
  language: string;
  confidence: number;
  keyPoints: string[];
  redFlags: string[];
}
