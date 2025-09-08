import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Heart, MapPin, Calendar, Users, Star, ExternalLink, Trash2 } from 'lucide-react';
import styles from '../styles/SavedTrips.module.css';

export default function SavedTrips() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [savedTrips, setSavedTrips] = useState<any[]>([]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth');
    }
  }, [user, loading, router]);

  // Load saved trips from localStorage (in a real app, this would be from a database)
  useEffect(() => {
    if (user) {
      const saved = localStorage.getItem(`savedTrips_${user.uid}`);
      if (saved) {
        setSavedTrips(JSON.parse(saved));
      }
    }
  }, [user]);

  const removeSavedTrip = (tripId: string) => {
    const updated = savedTrips.filter(trip => trip.id !== tripId);
    setSavedTrips(updated);
    if (user) {
      localStorage.setItem(`savedTrips_${user.uid}`, JSON.stringify(updated));
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <p>Loading your saved trips...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1>Saved Trips</h1>
          <p>Your favorite destinations and travel ideas</p>
        </div>
      </div>

      {savedTrips.length > 0 ? (
        <div className={styles.tripsGrid}>
          {savedTrips.map((trip) => (
            <div key={trip.id} className={styles.tripCard}>
              <div className={styles.cardImage}>
                <div className={styles.tripType}>
                  {trip.type}
                </div>
                <button 
                  className={styles.removeButton}
                  onClick={() => removeSavedTrip(trip.id)}
                  title="Remove from saved"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className={styles.cardContent}>
                <h3>{trip.title}</h3>
                <div className={styles.destination}>
                  <MapPin size={16} />
                  <span>{trip.destination}</span>
                </div>
                <div className={styles.details}>
                  <div className={styles.detail}>
                    <Calendar size={16} />
                    <span>{trip.duration}</span>
                  </div>
                  <div className={styles.detail}>
                    <Users size={16} />
                    <span>{trip.travelers} traveler{trip.travelers > 1 ? 's' : ''}</span>
                  </div>
                </div>
                <div className={styles.rating}>
                  <Star size={16} />
                  <span>{trip.rating}/5</span>
                </div>
                <div className={styles.cardActions}>
                  <button className={styles.viewButton}>
                    <ExternalLink size={16} />
                    View Details
                  </button>
                  <button className={styles.planButton}>
                    Plan This Trip
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <Heart size={64} />
          <h3>No saved trips yet</h3>
          <p>Start exploring destinations and save the ones you love!</p>
          <button 
            className={styles.exploreButton}
            onClick={() => router.push('/')}
          >
            Explore Destinations
          </button>
        </div>
      )}
    </div>
  );
}
