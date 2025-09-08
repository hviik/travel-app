import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../contexts/AuthContext';
import { User, LogOut, Settings, MapPin, Heart, Calendar } from 'lucide-react';
import styles from '../styles/UserMenu.module.css';

export default function UserMenu() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      setIsOpen(false);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (!user) return null;

  return (
    <div className={styles.userMenu} ref={menuRef}>
      <button 
        className={styles.userButton}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="User menu"
      >
        <div className={styles.userAvatar}>
          <User size={20} />
        </div>
        <span className={styles.userName}>
          {user.displayName || user.email?.split('@')[0] || 'User'}
        </span>
      </button>

      {isOpen && (
        <div className={styles.dropdown}>
          <div className={styles.userInfo}>
            <div className={styles.userDetails}>
              <div className={styles.userInfoAvatar}>
                <User size={24} />
              </div>
              <div>
                <div className={styles.userDisplayName}>
                  {user.displayName || 'User'}
                </div>
                <div className={styles.userEmail}>
                  {user.email}
                </div>
              </div>
            </div>
          </div>

          <div className={styles.menuItems}>
            <button 
              className={styles.menuItem}
              onClick={() => {
                router.push('/itineraries');
                setIsOpen(false);
              }}
            >
              <MapPin size={18} />
              <span>My Itineraries</span>
            </button>
            
            <button 
              className={styles.menuItem}
              onClick={() => {
                router.push('/saved-trips');
                setIsOpen(false);
              }}
            >
              <Heart size={18} />
              <span>Saved Trips</span>
            </button>
            
            <button 
              className={styles.menuItem}
              onClick={() => {
                router.push('/travel-history');
                setIsOpen(false);
              }}
            >
              <Calendar size={18} />
              <span>Travel History</span>
            </button>
            
            <button 
              className={styles.menuItem}
              onClick={() => {
                router.push('/account-settings');
                setIsOpen(false);
              }}
            >
              <Settings size={18} />
              <span>Account Settings</span>
            </button>
            
            <div className={styles.menuDivider} />
            
            <button 
              className={`${styles.menuItem} ${styles.signOutItem}`}
              onClick={handleSignOut}
            >
              <LogOut size={18} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
