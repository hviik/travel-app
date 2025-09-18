import { db } from '../lib/firebaseServices';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { TripData } from './trip-storage';

// Server-side Firebase Admin - only import when needed
let adminDb: any = null;
if (typeof window === 'undefined') {
  try {
    adminDb = require('../lib/firebaseAdmin').adminDb;
  } catch (e) {
    console.warn('Firebase Admin not available');
  }
}

export interface FirebaseUserData {
  User: {
    UID: string;
    Auth: {
      Name: string;
      Email: string;
      Sensitivities: string[];
    };
    Trips: {
      [tripId: string]: {
        "Trip Name": string;
        StartDate: string;
        EndDate: string;
        Type: string;
        NumberOfPeople: number;
        Preferences: string[];
        Budget: {
          Currency: string;
          Total: number;
          Notes: string;
        };
        Days: any[];
      };
    };
  };
}

class FirebaseTripService {
  private getServerDb() {
    return adminDb;
  }

  private getClientDb() {
    return db;
  }

  async saveUserTrip(userId: string, tripData: TripData, userName?: string, userEmail?: string, sensitivities?: string[]): Promise<void> {
    try {
      const server = this.getServerDb();
      const client = this.getClientDb();
      
      // Prepare trip data for Firebase (remove local-only fields)
      const { TripId, Version, Status, LastEdited, ...firebaseTripData } = tripData;
      
      const userData: FirebaseUserData = {
        User: {
          UID: userId,
          Auth: {
            Name: userName || "",
            Email: userEmail || "",
            Sensitivities: sensitivities || []
          },
          Trips: {
            [TripId]: firebaseTripData
          }
        }
      };

      if (server) {
        const userRef = server.collection('users').doc(userId);
        const existing = await userRef.get();
        
        if (existing.exists) {
          await userRef.update({
            [`User.Trips.${TripId}`]: firebaseTripData
          });
        } else {
          await userRef.set(userData);
        }
      } else if (client) {
        const userRef = doc(client, 'users', userId);
        const existing = await getDoc(userRef);
        
        if (existing.exists()) {
          await updateDoc(userRef, {
            [`User.Trips.${TripId}`]: firebaseTripData
          });
        } else {
          await setDoc(userRef, userData);
        }
      }
    } catch (error) {
      console.error('Error saving trip to Firebase:', error);
      throw error;
    }
  }

  async getUserTrip(userId: string, tripId: string): Promise<TripData | null> {
    try {
      const server = this.getServerDb();
      const client = this.getClientDb();
      
      let userData: any = null;
      
      if (server) {
        const userDoc = await server.collection('users').doc(userId).get();
        userData = userDoc.exists ? userDoc.data() : null;
      } else if (client) {
        const userDoc = await getDoc(doc(client, 'users', userId));
        userData = userDoc.exists() ? userDoc.data() : null;
      }
      
      if (userData?.User?.Trips?.[tripId]) {
        const tripData = userData.User.Trips[tripId];
        return {
          TripId: tripId,
          Version: 1, // Reset to version 1 when loading from Firebase
          Status: "Draft", // Always start as draft when loading
          LastEdited: new Date().toISOString(),
          ...tripData
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error loading trip from Firebase:', error);
      return null;
    }
  }

  async getUserTrips(userId: string): Promise<{ tripId: string; tripName: string; startDate: string; endDate: string }[]> {
    try {
      const server = this.getServerDb();
      const client = this.getClientDb();
      
      let userData: any = null;
      
      if (server) {
        const userDoc = await server.collection('users').doc(userId).get();
        userData = userDoc.exists ? userDoc.data() : null;
      } else if (client) {
        const userDoc = await getDoc(doc(client, 'users', userId));
        userData = userDoc.exists() ? userDoc.data() : null;
      }
      
      if (userData?.User?.Trips) {
        return Object.entries(userData.User.Trips).map(([tripId, trip]: [string, any]) => ({
          tripId,
          tripName: trip["Trip Name"] || "Untitled Trip",
          startDate: trip.StartDate || "",
          endDate: trip.EndDate || ""
        }));
      }
      
      return [];
    } catch (error) {
      console.error('Error loading user trips:', error);
      return [];
    }
  }

  async updateUserAuth(userId: string, name?: string, email?: string, sensitivities?: string[]): Promise<void> {
    try {
      const server = this.getServerDb();
      const client = this.getClientDb();
      
      const authUpdate: any = {};
      if (name) authUpdate['User.Auth.Name'] = name;
      if (email) authUpdate['User.Auth.Email'] = email;
      if (sensitivities) authUpdate['User.Auth.Sensitivities'] = sensitivities;
      
      if (server) {
        const userRef = server.collection('users').doc(userId);
        await userRef.update(authUpdate);
      } else if (client) {
        const userRef = doc(client, 'users', userId);
        await updateDoc(userRef, authUpdate);
      }
    } catch (error) {
      console.error('Error updating user auth:', error);
    }
  }
}

export const firebaseTripService = new FirebaseTripService();