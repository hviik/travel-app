import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, Settings, MapPin, Heart, Calendar } from 'lucide-react';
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
          <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor">
            <path d="M480-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM160-160v-112q0-34 17.5-62.5T224-378q62-31 126-46.5T480-440q66 0 130 15.5T736-378q29 15 46.5 43.5T800-272v112H160Zm80-80h480v-32q0-11-5.5-20T700-306q-54-27-109-40.5T480-360q-56 0-111 13.5T260-306q-9 5-14.5 14t-5.5 20v32Zm240-320q33 0 56.5-23.5T560-640q0-33-23.5-56.5T480-720q-33 0-56.5 23.5T400-640q0 33 23.5 56.5T480-560Zm0-80Zm0 400Z"/>
          </svg>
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
                <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="currentColor">
                  <path d="M480-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM160-160v-112q0-34 17.5-62.5T224-378q62-31 126-46.5T480-440q66 0 130 15.5T736-378q29 15 46.5 43.5T800-272v112H160Zm80-80h480v-32q0-11-5.5-20T700-306q-54-27-109-40.5T480-360q-56 0-111 13.5T260-306q-9 5-14.5 14t-5.5 20v32Zm240-320q33 0 56.5-23.5T560-640q0-33-23.5-56.5T480-720q-33 0-56.5 23.5T400-640q0 33 23.5 56.5T480-560Zm0-80Zm0 400Z"/>
                </svg>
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
