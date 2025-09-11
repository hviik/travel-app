import { db } from '../lib/firebaseServices';
import { adminDb } from '../lib/firebaseAdmin';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, orderBy, limit as firestoreLimit, getDocs } from 'firebase/firestore';

export class TravelContextBuilder {
  private getServerDb() {
    return adminDb;
  }

  private getClientDb() {
    return db;
  }

  private hasDb(): boolean {
    return !!this.getServerDb() || !!this.getClientDb();
  }

  async getUserProfile(userId?: string): Promise<any> {
    if (!userId) {
      return this.getFallbackUserProfile('anonymous');
    }
    if (!this.hasDb()) {
      console.warn('Firestore offline - using fallback user profile');
      return this.getFallbackUserProfile(userId);
    }
    
    try {
      const server = this.getServerDb();
      if (server) {
        const snap = await server.collection('users').doc(userId).get();
        return snap.exists ? snap.data() : this.getFallbackUserProfile(userId);
      }
      const client = this.getClientDb();
      const userDoc = await getDoc(doc(client!, 'users', userId));
      return userDoc.exists() ? userDoc.data() : this.getFallbackUserProfile(userId);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      console.warn('Using fallback user profile due to error');
      return this.getFallbackUserProfile(userId);
    }
  }

  private getFallbackUserProfile(userId: string): any {
    return {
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
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  async createOrUpdateUserProfile(userId: string | undefined, profileData: any): Promise<void> {
    if (!userId) {
      console.warn('No authenticated user - skipping profile update');
      return;
    }
    if (!this.hasDb()) {
      console.warn('Firestore offline - skipping profile update');
      return;
    }
    
    try {
      const server = this.getServerDb();
      if (server) {
        const userRef = server.collection('users').doc(userId);
        const existing = await userRef.get();
        if (existing.exists) {
          await userRef.update({
            ...profileData,
            updatedAt: new Date()
          });
        } else {
          await userRef.set({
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
        return;
      }
      const client = this.getClientDb();
      const userRef = doc(client!, 'users', userId);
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
      console.warn('Continuing without profile update due to error');
    }
  }

  async getConversationHistory(userId?: string, limitCount: number = 10): Promise<any[]> {
    if (!userId) {
      return [];
    }
    if (!this.hasDb()) {
      console.warn('Firestore offline - returning empty conversation history');
      return [];
    }
    
    try {
      const server = this.getServerDb();
      let allMessages: any[] = [];
      if (server) {
        const snapshot = await server
          .collection('sessions')
          .where('userId', '==', userId)
          .orderBy('lastActivity', 'desc')
          .limit(5)
          .get();
        snapshot.forEach((s: any) => {
          const session = s.data();
          if (session.messages) allMessages.push(...(session.messages || []).map((m: any) => ({
            ...m,
            extractedData: m?.extractedData ?? null,
          })));
        });
      } else {
        const client = this.getClientDb();
        const sessionsQuery = query(
          collection(client!, 'sessions'),
          where('userId', '==', userId),
          orderBy('lastActivity', 'desc'),
          firestoreLimit(5)
        );
        const sessionsSnapshot = await getDocs(sessionsQuery);
        sessionsSnapshot.forEach(docSnap => {
          const session = docSnap.data();
          if (session.messages) allMessages.push(...session.messages);
        });
      }
      
      return allMessages.slice(0, limitCount);
    } catch (error) {
      console.error('Error fetching conversation history:', error);
      console.warn('Returning empty conversation history due to error');
      return [];
    }
  }

  async buildPersonalizedContext(userId: string | undefined, currentMessage: string, extractedInfo: any): Promise<string> {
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
    if (!session?.userId) {
      console.warn('No authenticated user - skipping session save');
      return;
    }
    if (!this.hasDb()) {
      console.warn('Firestore offline - skipping session save');
      return;
    }
    
    try {
      const server = this.getServerDb();
      if (server) {
        const sanitized = {
          ...session,
          messages: (session.messages || []).map((m: any) => ({
            ...m,
            extractedData: m?.extractedData ?? null,
          })),
          lastActivity: new Date(),
        };
        await server.collection('sessions').doc(session.id).set(sanitized);
        return;
      }
      const client = this.getClientDb();
      const sanitizedClient = {
        ...session,
        messages: (session.messages || []).map((m: any) => ({
          ...m,
          extractedData: m?.extractedData ?? null,
        })),
        lastActivity: new Date(),
      };
      await setDoc(doc(client!, 'sessions', session.id), sanitizedClient);
    } catch (error) {
      console.error('Error saving session:', error);
      console.warn('Continuing without session save due to error');
    }
  }

  async updateUserPreferencesFromExtraction(userId: string | undefined, extractedInfo: any): Promise<void> {
    if (!userId) return;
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