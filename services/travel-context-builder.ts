import { db } from '../lib/firebaseServices';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, orderBy, limit as firestoreLimit, getDocs } from 'firebase/firestore';

export class TravelContextBuilder {
  private checkDbConnection(): boolean {
    if (!db) {
      console.warn('Firestore is not initialized. Please check your Firebase configuration.');
      return false;
    }
    return true;
  }

  async getUserProfile(userId: string): Promise<any> {
    if (!this.checkDbConnection()) return null;
    
    try {
      const userDoc = await getDoc(doc(db!, 'users', userId));
      return userDoc.exists() ? userDoc.data() : null;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    }
  }

  async createOrUpdateUserProfile(userId: string, profileData: any): Promise<void> {
    if (!this.checkDbConnection()) return;
    
    try {
      const userRef = doc(db!, 'users', userId);
      const existingProfile = await this.getUserProfile(userId);
      
      if (existingProfile) {
        await updateDoc(userRef, {
          ...profileData,
          updatedAt: new Date()
        });
      } else {
        await setDoc(userRef, {
          id: userId,
          preferences: {
            destinations: [],
            travelStyle: 'mid-range',
            activityTypes: [],
            accommodationTypes: [],
            transportationModes: [],
            foodPreferences: [],
            dietaryRestrictions: [],
            budgetRange: { min: 0, max: 0, currency: 'USD' },
            tripDuration: { preferred: 7, flexible: true }
          },
          demographics: {
            ageGroup: 'adult',
            travelGroup: 'solo',
            groupSize: 1,
            specialNeeds: [],
            languages: ['English']
          },
          travelHistory: [],
          behaviorData: {
            communicationStyle: 'friendly',
            decisionSpeed: 'moderate',
            planningStyle: 'flexible',
            responsePatterns: [],
            engagementLevel: 0.5
          },
          createdAt: new Date(),
          updatedAt: new Date(),
          ...profileData
        });
      }
    } catch (error) {
      console.error('Error updating user profile:', error);
    }
  }

  async getConversationHistory(userId: string, limitCount: number = 10): Promise<any[]> {
    if (!this.checkDbConnection()) return [];
    
    try {
      const sessionsQuery = query(
        collection(db!, 'sessions'),
        where('userId', '==', userId),
        orderBy('lastActivity', 'desc'),
        firestoreLimit(5)
      );
      
      const sessionsSnapshot = await getDocs(sessionsQuery);
      const allMessages: any[] = [];
      
      sessionsSnapshot.forEach(doc => {
        const session = doc.data();
        if (session.messages) {
          allMessages.push(...session.messages);
        }
      });
      
      return allMessages.slice(0, limitCount);
    } catch (error) {
      console.error('Error fetching conversation history:', error);
      return [];
    }
  }

  async buildPersonalizedContext(userId: string, currentMessage: string, extractedInfo: any): Promise<string> {
    const userProfile = await this.getUserProfile(userId);
    const conversationHistory = await this.getConversationHistory(userId, 5);
    
    let context = '';
    
    if (userProfile) {
      context += `USER PROFILE:\n`;
      context += `- Travel Style: ${userProfile.preferences?.travelStyle || 'mid-range'}\n`;
      context += `- Previous Destinations: ${userProfile.preferences?.destinations?.join(', ') || 'None'}\n`;
      context += `- Preferred Activities: ${userProfile.preferences?.activityTypes?.join(', ') || 'None'}\n`;
      context += `- Group Type: ${userProfile.demographics?.travelGroup || 'solo'}\n`;
    }
    
    if (conversationHistory.length > 0) {
      context += `\nRECENT CONVERSATION:\n`;
      conversationHistory.slice(-3).forEach(msg => {
        context += `${msg.role}: ${msg.content}\n`;
      });
    }
    
    if (extractedInfo && Object.keys(extractedInfo).length > 0) {
      context += `\nCURRENT TRIP DETAILS:\n`;
      
      if (extractedInfo.destinations?.length) {
        context += `- Destinations: ${extractedInfo.destinations.join(', ')}\n`;
      }
      
      if (extractedInfo.travelers) {
        context += `- Travelers: ${extractedInfo.travelers.adults || 1} adults`;
        if (extractedInfo.travelers.children > 0) {
          context += `, ${extractedInfo.travelers.children} children`;
        }
        context += `\n`;
      }
      
      if (extractedInfo.budget?.amount) {
        context += `- Budget: ${extractedInfo.budget.currency} ${extractedInfo.budget.amount}\n`;
      }
    }
    
    return context;
  }

  async saveSession(session: any): Promise<void> {
    if (!this.checkDbConnection()) return;
    
    try {
      await setDoc(doc(db!, 'sessions', session.id), {
        ...session,
        lastActivity: new Date()
      });
    } catch (error) {
      console.error('Error saving session:', error);
    }
  }

  async updateUserPreferencesFromExtraction(userId: string, extractedInfo: any): Promise<void> {
    const userProfile = await this.getUserProfile(userId);
    if (!userProfile) return;
    
    const updates: any = { updatedAt: new Date() };
    
    if (extractedInfo.destinations?.length) {
      const newDestinations = Array.from(new Set([
        ...(userProfile.preferences?.destinations || []),
        ...extractedInfo.destinations
      ]));
      updates.preferences = {
        ...userProfile.preferences,
        destinations: newDestinations
      };
    }
    
    if (extractedInfo.preferences?.activities?.length) {
      const newActivities = Array.from(new Set([
        ...(userProfile.preferences?.activityTypes || []),
        ...extractedInfo.preferences.activities
      ]));
      updates.preferences = {
        ...updates.preferences,
        ...userProfile.preferences,
        activityTypes: newActivities
      };
    }
    
    if (Object.keys(updates).length > 1) {
      await this.createOrUpdateUserProfile(userId, updates);
    }
  }

  generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  generateUserId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  determineConversationPhase(extractedInfo: any, messageCount: number): string {
    if (messageCount <= 2) return 'greeting';
    
    const hasDestination = (extractedInfo.destinations?.length ?? 0) > 0;
    const hasDates = (extractedInfo.dates?.preferredMonths?.length ?? 0) > 0 || !!extractedInfo.dates?.start;
    const hasTravelers = (extractedInfo.travelers?.adults ?? 0) > 0;
    const hasBudget = (extractedInfo.budget?.amount ?? 0) > 0;
    const hasPreferences = (extractedInfo.preferences?.activities?.length ?? 0) > 0;
    
    const completionScore = [hasDestination, hasDates, hasTravelers, hasBudget, hasPreferences].filter(Boolean).length;
    
    if (completionScore < 2) return 'gathering';
    if (completionScore < 4) return 'planning';
    return 'refining';
  }
}