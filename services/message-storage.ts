import { db } from '../lib/firebaseServices';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  itinerary?: any;
}

class MessageStorageService {
  async saveMessages(userId: string, messages: ChatMessage[]): Promise<void> {
    if (!db || !userId) return;
    
    try {
      const userRef = doc(db, 'users', userId);
      const recentMessages = messages.slice(-10); // Keep last 10 messages
      
      await setDoc(userRef, {
        recentMessages: recentMessages.map(msg => ({
          ...msg,
          timestamp: msg.timestamp.toISOString()
        }))
      }, { merge: true });
    } catch (error) {
      console.error('Error saving messages:', error);
    }
  }
  
  async getMessages(userId: string): Promise<ChatMessage[]> {
    if (!db || !userId) return [];
    
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (userDoc.exists()) {
        const data = userDoc.data();
        return (data.recentMessages || []).map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
      }
      
      return [];
    } catch (error) {
      console.error('Error getting messages:', error);
      return [];
    }
  }
}

export const messageStorage = new MessageStorageService();