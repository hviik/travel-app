// IndexedDB storage for trip data
export interface TripData {
  TripId: string;
  Version: number;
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
  Status: "Draft" | "Save";
  LastEdited: string;
  Days: TripDay[];
}

export interface TripDay {
  Day: number;
  Flights: {
    Type: "Travel" | "None";
    Price: number;
    Details: {
      Overview: string;
      BookingLink: string;
    };
    Self: {
      IsSelfDrive: boolean;
    };
  };
  Hotel: {
    Price: number;
    Details: {
      Overview: string;
      BookingLink: string;
    };
  };
  Activities: Array<{
    Price: number;
    Details: {
      Overview: string;
      BookingLink: string;
    };
  }>;
  CarRental: {
    Price: number;
    Details: {
      Overview: string;
      BookingLink: string;
    };
  };
  TourPackage: {
    Price: number;
    Details: {
      Overview: string;
      BookingLink: string;
    };
  };
}

class TripStorageService {
  private dbName = 'UshaTravelDB';
  private version = 1;
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    if (typeof window === 'undefined' || !window.indexedDB) {
      console.warn('IndexedDB not available');
      return;
    }
    
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains('trips')) {
          db.createObjectStore('trips', { keyPath: 'TripId' });
        }
      };
    });
  }

  async saveTripDraft(tripData: TripData): Promise<void> {
    if (!this.db) await this.init();
    if (!this.db) return; // Skip if IndexedDB not available
    
    const transaction = this.db.transaction(['trips'], 'readwrite');
    const store = transaction.objectStore('trips');
    
    tripData.Status = "Draft";
    tripData.LastEdited = new Date().toISOString();
    
    return new Promise((resolve, reject) => {
      const request = store.put(tripData);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getTripDraft(tripId: string): Promise<TripData | null> {
    if (!this.db) await this.init();
    if (!this.db) return null; // Return null if IndexedDB not available
    
    const transaction = this.db.transaction(['trips'], 'readonly');
    const store = transaction.objectStore('trips');
    
    return new Promise((resolve, reject) => {
      const request = store.get(tripId);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllDrafts(): Promise<TripData[]> {
    if (!this.db) await this.init();
    
    const transaction = this.db!.transaction(['trips'], 'readonly');
    const store = transaction.objectStore('trips');
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result.filter(trip => trip.Status === "Draft"));
      request.onerror = () => reject(request.error);
    });
  }

  async deleteTripDraft(tripId: string): Promise<void> {
    if (!this.db) await this.init();
    
    const transaction = this.db!.transaction(['trips'], 'readwrite');
    const store = transaction.objectStore('trips');
    
    return new Promise((resolve, reject) => {
      const request = store.delete(tripId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  generateTripId(): string {
    return `trip_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  createEmptyTrip(): TripData {
    return {
      TripId: this.generateTripId(),
      Version: 1,
      "Trip Name": "",
      StartDate: "",
      EndDate: "",
      Type: "",
      NumberOfPeople: 0,
      Preferences: [],
      Budget: {
        Currency: "USD",
        Total: 0,
        Notes: ""
      },
      Status: "Draft",
      LastEdited: new Date().toISOString(),
      Days: []
    };
  }

  createEmptyDay(dayNumber: number): TripDay {
    return {
      Day: dayNumber,
      Flights: {
        Type: "None",
        Price: 0,
        Details: {
          Overview: "",
          BookingLink: ""
        },
        Self: {
          IsSelfDrive: false
        }
      },
      Hotel: {
        Price: 0,
        Details: {
          Overview: "",
          BookingLink: ""
        }
      },
      Activities: [],
      CarRental: {
        Price: 0,
        Details: {
          Overview: "",
          BookingLink: ""
        }
      },
      TourPackage: {
        Price: 0,
        Details: {
          Overview: "",
          BookingLink: ""
        }
      }
    };
  }
}

export const tripStorage = new TripStorageService();