export interface UserProfile {
  id: string;
  email?: string;
  name?: string;
  preferences: TravelPreferences;
  demographics: UserDemographics;
  travelHistory: TravelExperience[];
  behaviorData: BehaviorData;
  createdAt: Date;
  updatedAt: Date;
}

export interface TravelPreferences {
  destinations: string[];
  travelStyle: 'budget' | 'mid-range' | 'luxury';
  activityTypes: string[];
  accommodationTypes: string[];
  transportationModes: string[];
  foodPreferences: string[];
  dietaryRestrictions: string[];
  budgetRange: {
    min: number;
    max: number;
    currency: string;
  };
  tripDuration: {
    preferred: number;
    flexible: boolean;
  };
}

export interface UserDemographics {
  ageGroup: 'young-adult' | 'adult' | 'middle-aged' | 'senior';
  travelGroup: 'solo' | 'couple' | 'family' | 'friends' | 'business';
  groupSize: number;
  specialNeeds: string[];
  languages: string[];
}

export interface TravelExperience {
  destination: string;
  duration: number;
  rating: number;
  highlights: string[];
  dislikes: string[];
  date: Date;
}

export interface BehaviorData {
  communicationStyle: string;
  decisionSpeed: 'quick' | 'moderate' | 'deliberate';
  planningStyle: 'detailed' | 'flexible' | 'spontaneous';
  responsePatterns: string[];
  engagementLevel: number;
}

export interface ConversationContext {
  userId: string;
  sessionId: string;
  currentIntent: string;
  extractedInfo: ExtractedTravelInfo;
  conversationPhase: 'greeting' | 'gathering' | 'planning' | 'refining' | 'booking';
  lastActivity: Date;
  messageCount: number;
}

export interface ExtractedTravelInfo {
  destinations: string[];
  dates: {
    start?: Date;
    end?: Date;
    flexible: boolean;
    preferredMonths: string[];
  };
  travelers: {
    adults: number;
    children: number;
    ages: number[];
  };
  budget: {
    amount?: number;
    currency: string;
    flexibility: 'strict' | 'flexible' | 'unlimited';
  };
  preferences: {
    activities: string[];
    accommodation: string[];
    transportation: string[];
    dining: string[];
  };
  specialRequirements: string[];
}

export interface TravelSession {
  id: string;
  userId: string;
  startTime: Date;
  lastActivity: Date;
  context: ConversationContext;
  messages: SessionMessage[];
  currentItinerary?: Itinerary;
  status: 'active' | 'completed' | 'abandoned';
}

export interface SessionMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  extractedData?: Partial<ExtractedTravelInfo>;
  intent?: string;
  confidence?: number;
}

export interface Itinerary {
  id: string;
  title: string;
  destination: string;
  duration: number;
  totalCost?: number;
  currency: string;
  days: ItineraryDay[];
  createdAt: Date;
  userId: string;
  status: 'draft' | 'finalized' | 'booked';
}

export interface ItineraryDay {
  day: number;
  title: string;
  activities: Activity[];
  accommodation?: Accommodation;
  transportation?: Transportation[];
  meals?: Meal[];
  highlights: string[];
  estimatedCost?: number;
}

export interface Activity {
  name: string;
  type: string;
  location: string;
  duration: number;
  cost?: number;
  description: string;
  bookingRequired: boolean;
}

export interface Accommodation {
  name: string;
  type: string;
  location: string;
  rating?: number;
  pricePerNight?: number;
  amenities: string[];
}

export interface Transportation {
  mode: string;
  from: string;
  to: string;
  duration: number;
  cost?: number;
  bookingInfo?: string;
}

export interface Meal {
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  restaurant?: string;
  cuisine: string;
  estimatedCost?: number;
}

export interface AgentResponse {
  reply: string;
  itinerary?: Itinerary;
  extractedInfo?: Partial<ExtractedTravelInfo>;
  intent: string;
  confidence: number;
  suggestedActions: string[];
  conversationPhase: string;
}