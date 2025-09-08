import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { User, Mail, Calendar, Shield, Bell, Globe, Save, Edit3 } from 'lucide-react';
import styles from '../styles/AccountSettings.module.css';

export default function AccountSettings() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    bio: '',
    location: '',
    travelPreferences: {
      budget: 'medium',
      accommodation: 'hotel',
      transportation: 'flight',
      activities: ['culture', 'nature']
    },
    notifications: {
      email: true,
      push: true,
      marketing: false
    }
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        displayName: user.displayName || '',
        email: user.email || ''
      }));
    }
  }, [user]);

  const handleInputChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof typeof prev] as any),
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleSave = async () => {
    // In a real app, this would update the user profile in Firebase
    console.log('Saving profile:', formData);
    setIsEditing(false);
    // Show success message
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <p>Loading your account settings...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Account Settings</h1>
        <p>Manage your profile and preferences</p>
      </div>

      <div className={styles.settingsGrid}>
        {/* Profile Section */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>
              <User size={20} />
              Profile Information
            </h2>
            <button 
              className={styles.editButton}
              onClick={() => setIsEditing(!isEditing)}
            >
              <Edit3 size={16} />
              {isEditing ? 'Cancel' : 'Edit'}
            </button>
          </div>
          
          <div className={styles.profileCard}>
            <div className={styles.avatarSection}>
              <div className={styles.avatar}>
                {user.photoURL ? (
                  <img src={user.photoURL} alt="Profile" />
                ) : (
                  <User size={32} />
                )}
              </div>
              <div className={styles.avatarInfo}>
                <h3>{user.displayName || 'User'}</h3>
                <p>Member since {new Date().toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label>Display Name</label>
            <input
              type="text"
              value={formData.displayName}
              onChange={(e) => handleInputChange('displayName', e.target.value)}
              disabled={!isEditing}
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              disabled
              className={`${styles.input} ${styles.disabled}`}
            />
            <small>Email cannot be changed</small>
          </div>

          <div className={styles.formGroup}>
            <label>Bio</label>
            <textarea
              value={formData.bio}
              onChange={(e) => handleInputChange('bio', e.target.value)}
              disabled={!isEditing}
              className={styles.textarea}
              placeholder="Tell us about yourself..."
              rows={3}
            />
          </div>

          <div className={styles.formGroup}>
            <label>Location</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
              disabled={!isEditing}
              className={styles.input}
              placeholder="Your current location"
            />
          </div>
        </div>

        {/* Travel Preferences */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>
              <Globe size={20} />
              Travel Preferences
            </h2>
          </div>

          <div className={styles.formGroup}>
            <label>Budget Range</label>
            <select
              value={formData.travelPreferences.budget}
              onChange={(e) => handleInputChange('travelPreferences.budget', e.target.value)}
              disabled={!isEditing}
              className={styles.select}
            >
              <option value="budget">Budget</option>
              <option value="medium">Medium</option>
              <option value="luxury">Luxury</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Preferred Accommodation</label>
            <select
              value={formData.travelPreferences.accommodation}
              onChange={(e) => handleInputChange('travelPreferences.accommodation', e.target.value)}
              disabled={!isEditing}
              className={styles.select}
            >
              <option value="hotel">Hotel</option>
              <option value="hostel">Hostel</option>
              <option value="airbnb">Airbnb</option>
              <option value="resort">Resort</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Transportation</label>
            <select
              value={formData.travelPreferences.transportation}
              onChange={(e) => handleInputChange('travelPreferences.transportation', e.target.value)}
              disabled={!isEditing}
              className={styles.select}
            >
              <option value="flight">Flight</option>
              <option value="train">Train</option>
              <option value="bus">Bus</option>
              <option value="car">Car</option>
            </select>
          </div>
        </div>

        {/* Notifications */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>
              <Bell size={20} />
              Notifications
            </h2>
          </div>

          <div className={styles.checkboxGroup}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={formData.notifications.email}
                onChange={(e) => handleInputChange('notifications.email', e.target.checked)}
                disabled={!isEditing}
              />
              <span>Email notifications</span>
            </label>

            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={formData.notifications.push}
                onChange={(e) => handleInputChange('notifications.push', e.target.checked)}
                disabled={!isEditing}
              />
              <span>Push notifications</span>
            </label>

            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={formData.notifications.marketing}
                onChange={(e) => handleInputChange('notifications.marketing', e.target.checked)}
                disabled={!isEditing}
              />
              <span>Marketing emails</span>
            </label>
          </div>
        </div>

        {/* Security */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>
              <Shield size={20} />
              Security
            </h2>
          </div>

          <div className={styles.securityActions}>
            <button className={styles.securityButton}>
              Change Password
            </button>
            <button className={styles.securityButton}>
              Two-Factor Authentication
            </button>
            <button className={styles.securityButton}>
              Connected Accounts
            </button>
          </div>
        </div>
      </div>

      {isEditing && (
        <div className={styles.saveActions}>
          <button className={styles.saveButton} onClick={handleSave}>
            <Save size={16} />
            Save Changes
          </button>
        </div>
      )}
    </div>
  );
}
