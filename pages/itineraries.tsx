import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { MapPin, Calendar, Users, Heart, Plus } from 'lucide-react';
import styles from '../styles/Itineraries.module.css';

export default function Itineraries() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <p>Loading your itineraries...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Load itineraries from localStorage (in a real app, this would be from a database)
  const [itineraries, setItineraries] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      const saved = localStorage.getItem(`itineraries_${user.uid}`);
      if (saved) {
        setItineraries(JSON.parse(saved));
      }
    }
  }, [user]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1>My Itineraries</h1>
          <p>Plan, organize, and track your travel adventures</p>
        </div>
        <button className={styles.createButton}>
          <Plus size={20} />
          Create New Itinerary
        </button>
      </div>

      <div className={styles.itinerariesGrid}>
        {itineraries.map((itinerary) => (
          <div key={itinerary.id} className={styles.itineraryCard}>
            <div className={styles.cardImage}>
              <div className={styles.statusBadge}>
                {itinerary.status}
              </div>
            </div>
            <div className={styles.cardContent}>
              <h3>{itinerary.title}</h3>
              <div className={styles.destination}>
                <MapPin size={16} />
                <span>{itinerary.destination}</span>
              </div>
              <div className={styles.details}>
                <div className={styles.detail}>
                  <Calendar size={16} />
                  <span>{itinerary.duration}</span>
                </div>
                <div className={styles.detail}>
                  <Users size={16} />
                  <span>{itinerary.travelers} traveler{itinerary.travelers > 1 ? 's' : ''}</span>
                </div>
              </div>
              <div className={styles.cardActions}>
                <button className={styles.viewButton}>View Details</button>
                <button className={styles.editButton}>Edit</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {itineraries.length === 0 && (
        <div className={styles.emptyState}>
          <MapPin size={64} />
          <h3>No itineraries yet</h3>
          <p>Start planning your next adventure by creating your first itinerary!</p>
          <button className={styles.createButton}>
            <Plus size={20} />
            Create Your First Itinerary
          </button>
        </div>
      )}
    </div>
  );
}
