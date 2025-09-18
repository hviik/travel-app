import { db } from '../lib/firebaseServices';
import { doc, setDoc, getDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

export interface StoredItinerary {
  id: string;
  title: string;
  days: any[];
  createdAt: Date;
  userId: string;
  status: 'draft' | 'saved';
  currency: string;
}

class ItineraryStorageService {
  async saveItinerary(userId: string, itinerary: StoredItinerary): Promise<void> {
    if (!db || !userId) return;
    
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      const itineraryData = {
        ...itinerary,
        createdAt: new Date().toISOString(),
        userId
      };
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        let itineraries = userData.recentItineraries || [];
        
        // Remove if already exists
        itineraries = itineraries.filter((item: any) => item.id !== itinerary.id);
        
        // Add to beginning
        itineraries.unshift(itineraryData);
        
        // Keep only last 10
        if (itineraries.length > 10) {
          itineraries = itineraries.slice(0, 10);
        }
        
        await updateDoc(userRef, {
          recentItineraries: itineraries,
          lastUpdated: new Date().toISOString()
        });
      } else {
        await setDoc(userRef, {
          userId,
          recentItineraries: [itineraryData],
          createdAt: new Date().toISOString(),
          lastUpdated: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Error saving itinerary:', error);
    }
  }
  
  async getRecentItineraries(userId: string): Promise<StoredItinerary[]> {
    if (!db || !userId) return [];
    
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        return userData.recentItineraries || [];
      }
      
      return [];
    } catch (error) {
      console.error('Error getting recent itineraries:', error);
      return [];
    }
  }
  
  async deleteItinerary(userId: string, itineraryId: string): Promise<void> {
    if (!db || !userId) return;
    
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        const itineraries = userData.recentItineraries || [];
        const filtered = itineraries.filter((item: any) => item.id !== itineraryId);
        
        await updateDoc(userRef, {
          recentItineraries: filtered,
          lastUpdated: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Error deleting itinerary:', error);
    }
  }
}

export const itineraryStorage = new ItineraryStorageService();