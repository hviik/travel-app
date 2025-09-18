import { create } from 'zustand';
import { SessionMessage, ExtractedTravelInfo, Itinerary } from '../types/travel-agent';
import { tripStorage, TripData } from '../services/trip-storage';
import { firebaseTripService } from '../services/firebase-trip-service';
import { messageStorage } from '../services/message-storage';

interface SmartChatState {
  messages: SessionMessage[];
  isLoading: boolean;
  userId: string | null;
  sessionId: string | null;
  currentItinerary: Itinerary | null;
  extractedInfo: Partial<ExtractedTravelInfo>;
  conversationPhase: string;
  suggestedActions: string[];
  currentTripId: string | null;
  currentTripData: TripData | null;
  
  // Actions
  setUserId: (userId: string) => void;
  setSessionId: (sessionId: string) => void;
  addMessage: (message: Omit<SessionMessage, 'id' | 'timestamp'>) => void;
  setLoading: (loading: boolean) => void;
  clearChat: () => void;
  sendSmartMessage: (content: string) => Promise<void>;
  updateExtractedInfo: (info: Partial<ExtractedTravelInfo>) => void;
  setItinerary: (itinerary: Itinerary | null) => void;
  saveTripToFirebase: () => Promise<void>;
  loadTripFromFirebase: (tripId: string) => Promise<void>;
  getCurrentTripData: () => Promise<TripData | null>;
  loadMessages: () => Promise<void>;
}

export const useSmartChatStore = create<SmartChatState>((set, get) => ({
  messages: [],
  isLoading: false,
  userId: null,
  sessionId: null,
  currentItinerary: null,
  extractedInfo: {},
  conversationPhase: 'greeting',
  suggestedActions: [],
  currentTripId: null,
  currentTripData: null,

  setUserId: (userId) => set({ userId }),
  
  setSessionId: (sessionId) => set({ sessionId }),

  addMessage: (message) => {
    const newMessage: SessionMessage = {
      ...message,
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
    };
    set((state) => ({
      messages: [...state.messages, newMessage],
    }));
  },

  setLoading: (loading) => set({ isLoading: loading }),

  clearChat: () => set({ 
    messages: [], 
    sessionId: null, 
    currentItinerary: null,
    extractedInfo: {},
    conversationPhase: 'greeting',
    suggestedActions: []
  }),

  updateExtractedInfo: (info) => set((state) => ({
    extractedInfo: { ...state.extractedInfo, ...info }
  })),

  setItinerary: (itinerary) => set({ currentItinerary: itinerary }),

  sendSmartMessage: async (content: string) => {
    const { addMessage, setLoading, messages, userId, sessionId } = get();
    
    // Add user message immediately
    addMessage({ 
      role: 'user', 
      content,
      extractedData: {},
      intent: 'general_inquiry',
      confidence: 0.5
    });
    setLoading(true);

    try {
      const response = await fetch('/api/chat/smart-message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: content,
          userId,
          sessionId,
          conversationHistory: messages,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const data = await response.json();
      
      // Update state with response data
      set({
        userId: data.userId,
        extractedInfo: { ...get().extractedInfo, ...data.extractedInfo },
        conversationPhase: data.conversationPhase,
        suggestedActions: data.suggestedActions || [],
        currentItinerary: data.itinerary || get().currentItinerary,
        messages: data.conversationHistory || [...messages, {
          id: `msg_assistant_${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          timestamp: new Date()
        }]
      });
      
      // Update current trip data
      await get().getCurrentTripData();
      
    } catch (error) {
      console.error('Error sending smart message:', error);
      addMessage({ 
        role: 'assistant', 
        content: 'Sorry, I encountered an error. Please try again.',
        extractedData: {},
        intent: 'error',
        confidence: 0
      });
    } finally {
      setLoading(false);
    }
  },

  saveTripToFirebase: async () => {
    const { userId, currentTripId } = get();
    if (!userId || !currentTripId) return;
    
    try {
      const tripData = await tripStorage.getTripDraft(currentTripId);
      if (tripData) {
        await firebaseTripService.saveUserTrip(userId, tripData);
        console.log('Trip saved to Firebase successfully');
      }
    } catch (error) {
      console.error('Error saving trip to Firebase:', error);
    }
  },

  loadTripFromFirebase: async (tripId: string) => {
    const { userId } = get();
    if (!userId) return;
    
    try {
      const tripData = await firebaseTripService.getUserTrip(userId, tripId);
      if (tripData) {
        await tripStorage.saveTripDraft(tripData);
        set({ 
          currentTripId: tripData.TripId,
          currentTripData: tripData
        });
      }
    } catch (error) {
      console.error('Error loading trip from Firebase:', error);
    }
  },

  getCurrentTripData: async () => {
    const { currentTripId } = get();
    if (!currentTripId) return null;
    
    try {
      await tripStorage.init();
      const tripData = await tripStorage.getTripDraft(currentTripId);
      set({ currentTripData: tripData });
      return tripData;
    } catch (error) {
      console.error('Error getting current trip data:', error);
      return null;
    }
  },

  loadMessages: async () => {
    const { userId } = get();
    if (!userId) return;
    
    try {
      const messages = await messageStorage.getMessages(userId);
      set({ messages });
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  },
}));