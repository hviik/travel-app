import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Calendar, MapPin, Users, Star, Plane, Camera, Heart } from 'lucide-react';
import styles from '../styles/TravelHistory.module.css';

export default function TravelHistory() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [travelHistory, setTravelHistory] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalTrips: 0,
    countriesVisited: 0,
    citiesVisited: 0,
    totalDays: 0
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth');
    }
  }, [user, loading, router]);

  // Load travel history from localStorage (in a real app, this would be from a database)
  useEffect(() => {
    if (user) {
      const history = localStorage.getItem(`travelHistory_${user.uid}`);
      if (history) {
        const parsedHistory = JSON.parse(history);
        setTravelHistory(parsedHistory);
        
        // Calculate stats
        const totalTrips = parsedHistory.length;
        const countries = new Set(parsedHistory.map((trip: any) => trip.country)).size;
        const cities = new Set(parsedHistory.map((trip: any) => trip.city)).size;
        const totalDays = parsedHistory.reduce((sum: number, trip: any) => sum + trip.duration, 0);
        
        setStats({
          totalTrips,
          countriesVisited: countries,
          citiesVisited: cities,
          totalDays
        });
      }
    }
  }, [user]);

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <p>Loading your travel history...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Travel History</h1>
        <p>Your journey around the world</p>
      </div>

      {/* Stats Section */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <Plane size={24} />
          </div>
          <div className={styles.statContent}>
            <h3>{stats.totalTrips}</h3>
            <p>Total Trips</p>
          </div>
        </div>
        
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <MapPin size={24} />
          </div>
          <div className={styles.statContent}>
            <h3>{stats.countriesVisited}</h3>
            <p>Countries Visited</p>
          </div>
        </div>
        
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <Calendar size={24} />
          </div>
          <div className={styles.statContent}>
            <h3>{stats.citiesVisited}</h3>
            <p>Cities Explored</p>
          </div>
        </div>
        
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <Star size={24} />
          </div>
          <div className={styles.statContent}>
            <h3>{stats.totalDays}</h3>
            <p>Days Traveling</p>
          </div>
        </div>
      </div>

      {/* Timeline */}
      {travelHistory.length > 0 ? (
        <div className={styles.timeline}>
          <h2>Your Travel Timeline</h2>
          <div className={styles.timelineContainer}>
            {travelHistory
              .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
              .map((trip, index) => (
                <div key={trip.id} className={styles.timelineItem}>
                  <div className={styles.timelineMarker}>
                    <div className={styles.markerDot}></div>
                    {index < travelHistory.length - 1 && <div className={styles.timelineLine}></div>}
                  </div>
                  
                  <div className={styles.timelineContent}>
                    <div className={styles.tripCard}>
                      <div className={styles.tripHeader}>
                        <div className={styles.tripInfo}>
                          <h3>{trip.title}</h3>
                          <div className={styles.tripLocation}>
                            <MapPin size={16} />
                            <span>{trip.city}, {trip.country}</span>
                          </div>
                        </div>
                        <div className={styles.tripDate}>
                          {new Date(trip.startDate).toLocaleDateString()}
                        </div>
                      </div>
                      
                      <div className={styles.tripDetails}>
                        <div className={styles.detail}>
                          <Calendar size={16} />
                          <span>{trip.duration} days</span>
                        </div>
                        <div className={styles.detail}>
                          <Users size={16} />
                          <span>{trip.travelers} traveler{trip.travelers > 1 ? 's' : ''}</span>
                        </div>
                        <div className={styles.detail}>
                          <Star size={16} />
                          <span>{trip.rating}/5</span>
                        </div>
                      </div>
                      
                      {trip.highlights && trip.highlights.length > 0 && (
                        <div className={styles.tripHighlights}>
                          <h4>Highlights:</h4>
                          <ul>
                            {trip.highlights.map((highlight: string, idx: number) => (
                              <li key={idx}>{highlight}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      <div className={styles.tripActions}>
                        <button className={styles.actionButton}>
                          <Camera size={16} />
                          View Photos
                        </button>
                        <button className={styles.actionButton}>
                          <Heart size={16} />
                          Add to Favorites
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      ) : (
        <div className={styles.emptyState}>
          <Plane size={64} />
          <h3>No travel history yet</h3>
          <p>Start planning your first trip and it will appear here!</p>
          <button 
            className={styles.planButton}
            onClick={() => router.push('/')}
          >
            Plan Your First Trip
          </button>
        </div>
      )}
    </div>
  );
}
