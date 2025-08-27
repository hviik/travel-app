import { useState } from 'react';
import { Calendar, MapPin, Users, Plane, Building, Car, ShoppingBag, Check, Square } from 'lucide-react';
import styles from '../styles/BookingGateways.module.css';

interface BookingGatewaysProps {
  isOpen: boolean;
  onClose: () => void;
  itinerary?: any;
}

interface BookingOption {
  id: string;
  type: 'flight' | 'hotel' | 'rental' | 'activity';
  title: string;
  description: string;
  price: string;
  provider: string;
  image?: string;
  rating?: number;
  isBooked?: boolean;
}

export default function BookingGateways({ isOpen, onClose, itinerary }: BookingGatewaysProps) {
  const [activeTab, setActiveTab] = useState<'flights' | 'hotels' | 'rentals' | 'activities'>('flights');
  const [selectedOptions, setSelectedOptions] = useState<BookingOption[]>([]);
  const [bookedItems, setBookedItems] = useState<Set<string>>(new Set());
  const [showChecklist, setShowChecklist] = useState(false);

  // Mock booking options - will be replaced with real API data
  const mockBookingOptions: Record<string, BookingOption[]> = {
    flights: [
      {
        id: 'f1',
        type: 'flight',
        title: 'Emirates EK 123',
        description: 'Direct flight • 8h 30m',
        price: '$1,250',
        provider: 'Emirates',
        rating: 4.8
      },
      {
        id: 'f2',
        type: 'flight',
        title: 'Qatar Airways QR 456',
        description: '1 stop • 12h 15m',
        price: '$980',
        provider: 'Qatar Airways',
        rating: 4.7
      }
    ],
    hotels: [
      {
        id: 'h1',
        type: 'hotel',
        title: 'Grand Palace Hotel',
        description: '5-star luxury • City Center',
        price: '$320/night',
        provider: 'Booking.com',
        rating: 4.9
      },
      {
        id: 'h2',
        type: 'hotel',
        title: 'Boutique Garden Inn',
        description: '4-star boutique • Near attractions',
        price: '$180/night',
        provider: 'Hotels.com',
        rating: 4.6
      }
    ],
    rentals: [
      {
        id: 'r1',
        type: 'rental',
        title: 'Toyota Camry',
        description: 'Full-size sedan • Automatic',
        price: '$45/day',
        provider: 'Hertz',
        rating: 4.5
      },
      {
        id: 'r2',
        type: 'rental',
        title: 'BMW X3',
        description: 'Premium SUV • GPS included',
        price: '$85/day',
        provider: 'Avis',
        rating: 4.7
      }
    ],
    activities: [
      {
        id: 'a1',
        type: 'activity',
        title: 'City Walking Tour',
        description: '3 hours • Small group',
        price: '$65/person',
        provider: 'GetYourGuide',
        rating: 4.8
      },
      {
        id: 'a2',
        type: 'activity',
        title: 'Cooking Class Experience',
        description: '4 hours • Includes meal',
        price: '$120/person',
        provider: 'Viator',
        rating: 4.9
      }
    ]
  };

  const tabConfig = [
    { id: 'flights', icon: Plane, label: 'Flights' },
    { id: 'hotels', icon: Building, label: 'Hotels' },
    { id: 'rentals', icon: Car, label: 'Car Rentals' },
    { id: 'activities', icon: ShoppingBag, label: 'Activities' }
  ];

  const handleSelectOption = (option: BookingOption) => {
    setSelectedOptions(prev => 
      prev.find(item => item.id === option.id)
        ? prev.filter(item => item.id !== option.id)
        : [...prev, option]
    );
  };

  const handleBookSelected = () => {
    // This will integrate with actual booking APIs
    console.log('Booking selected options:', selectedOptions);
    alert(`Booking ${selectedOptions.length} items. This will integrate with real booking APIs.`);
    setSelectedOptions([]);
  };

  const handleBookIndividual = (option: BookingOption) => {
    // Simulate booking process
    const newBookedItems = new Set(bookedItems);
    newBookedItems.add(option.id);
    setBookedItems(newBookedItems);
    
    // Remove from selected if it was selected
    setSelectedOptions(prev => prev.filter(item => item.id !== option.id));
    
    console.log('Booked individual item:', option);
    alert(`Successfully booked: ${option.title}`);
  };

  const isItemBooked = (itemId: string) => bookedItems.has(itemId);

  if (!isOpen) return null;

  return (
    <div className={styles.bookingOverlay}>
      <div className={styles.bookingContainer}>
        <div className={styles.bookingHeader}>
          <h2>Book Your Trip</h2>
          <button onClick={onClose} className={styles.closeButton}>×</button>
        </div>

        <div className={styles.tabNavigation}>
          {tabConfig.map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setShowChecklist(false);
              }}
              className={`${styles.tabButton} ${activeTab === tab.id && !showChecklist ? styles.active : ''}`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
          <button
            onClick={() => setShowChecklist(true)}
            className={`${styles.tabButton} ${showChecklist ? styles.active : ''}`}
          >
            <Check size={18} />
            Checklist ({bookedItems.size})
          </button>
        </div>

        <div className={styles.bookingContent}>
          <div className={styles.optionsList}>
            {showChecklist ? (
              // Checklist View
              <div className={styles.checklistView}>
                <h3 className={styles.checklistTitle}>Your Booking Checklist</h3>
                {bookedItems.size === 0 ? (
                  <div className={styles.emptyChecklist}>
                    <Check size={48} className={styles.emptyIcon} />
                    <p>No items booked yet. Start by selecting and booking items from the tabs above.</p>
                  </div>
                ) : (
                  <div className={styles.checklistItems}>
                    {Array.from(bookedItems).map(itemId => {
                      // Find the booked item across all categories
                      const allOptions = Object.values(mockBookingOptions).flat();
                      const bookedItem = allOptions.find(option => option.id === itemId);
                      
                      if (!bookedItem) return null;
                      
                      return (
                        <div key={itemId} className={styles.checklistItem}>
                          <div className={styles.checklistIcon}>
                            <Check size={20} className={styles.checkIcon} />
                          </div>
                          <div className={styles.checklistInfo}>
                            <h4>{bookedItem.title}</h4>
                            <p>{bookedItem.description}</p>
                            <span className={styles.checklistProvider}>{bookedItem.provider}</span>
                          </div>
                          <div className={styles.checklistPrice}>{bookedItem.price}</div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              // Booking Options View
              mockBookingOptions[activeTab]?.map(option => (
                <div
                  key={option.id}
                  className={`${styles.optionCard} ${
                    selectedOptions.find(item => item.id === option.id) ? styles.selected : ''
                  } ${isItemBooked(option.id) ? styles.booked : ''}`}
                >
                  <div className={styles.optionInfo}>
                    <h3>{option.title}</h3>
                    <p>{option.description}</p>
                    <div className={styles.optionMeta}>
                      <span className={styles.provider}>{option.provider}</span>
                      {option.rating && (
                        <span className={styles.rating}>★ {option.rating}</span>
                      )}
                    </div>
                  </div>
                  <div className={styles.optionActions}>
                    <div className={styles.optionPrice}>{option.price}</div>
                    {isItemBooked(option.id) ? (
                      <div className={styles.bookedBadge}>
                        <Check size={16} />
                        Booked
                      </div>
                    ) : (
                      <div className={styles.optionButtons}>
                        <button
                          onClick={() => handleSelectOption(option)}
                          className={`${styles.selectButton} ${
                            selectedOptions.find(item => item.id === option.id) ? styles.selected : ''
                          }`}
                        >
                          {selectedOptions.find(item => item.id === option.id) ? (
                            <Check size={16} />
                          ) : (
                            <Square size={16} />
                          )}
                        </button>
                        <button
                          onClick={() => handleBookIndividual(option)}
                          className={styles.bookNowButton}
                        >
                          Book Now
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {selectedOptions.length > 0 && (
            <div className={styles.bookingFooter}>
              <div className={styles.selectedCount}>
                {selectedOptions.length} item{selectedOptions.length > 1 ? 's' : ''} selected
              </div>
              <button onClick={handleBookSelected} className={styles.bookButton}>
                Book Selected Items
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
