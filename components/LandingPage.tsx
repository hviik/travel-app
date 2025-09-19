import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useChatStore } from '../store/chatStore';
import { useAuth } from '../contexts/AuthContext';
import styles from '../styles/LandingPage.module.css';
import chatStyles from '../styles/ChatSystem.module.css';
import { 
  Heart, 
  Backpack, 
  Briefcase, 
  Users, 
  Sparkles, 
  Plane, 
  Building, 
  Map,
  Send,
  X,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  MessageCircle
} from 'lucide-react';
import SmartChatSystem from './SmartChatSystem';
import UserMenu from './UserMenu';

const placeholderTexts = [
  "I'd love to explore Sri Lanka with my family in November...",
  "Looking for a romantic getaway to Paris for 5 days...",
  "I'm dreaming of a solo adventure in Japan, love culture and food...",
  "Planning a relaxing group trip to Thailand, we love beaches...",
  "I want to see Iceland's northern lights this winter...",
  "Family vacation to Dubai with kids, what activities do you suggest?"
];

const destinations = [
  { name: 'Sri Lanka', subtitle: 'Culture & Wildlife', imageId: '1506905925346-21168ba23d2e' },
  { name: 'Paris', subtitle: 'Romance & Art', imageId: '1502602898536-47ad22581b52' },
  { name: 'Japan', subtitle: 'Tradition & Innovation', imageId: '1493976040374-85c8e12f0c0e' },
  { name: 'Thailand', subtitle: 'Beaches & Adventure', imageId: '1506665531195-3566af2b4dfa' }
];

// Better image sources with fallbacks
const getImageUrl = (imageId: string, width: number = 600, height: number = 400) => {
  return `https://images.unsplash.com/photo-${imageId}?w=${width}&h=${height}&fit=crop&crop=center&q=80`;
};

const itineraryPreviews = {
  'paris': {
    title: 'Romantic Paris Getaway',
    duration: '5 Days',
    days: [
      { day: 1, title: 'Arrival & Seine River', activities: ['Airport transfer', 'Seine cruise', 'Eiffel Tower sunset'] },
      { day: 2, title: 'Art & Culture', activities: ['Louvre Museum', 'Montmartre district', 'Sacré-Cœur'] },
      { day: 3, title: 'Royal Versailles', activities: ['Palace of Versailles', 'Gardens tour', 'Marie Antoinette estate'] }
    ]
  },
  'orlando': {
    title: 'Magical Orlando Adventure',
    duration: '7 Days',
    days: [
      { day: 1, title: 'Magic Kingdom', activities: ['Disney character breakfast', 'Classic attractions', 'Fireworks show'] },
      { day: 2, title: 'EPCOT Discovery', activities: ['World Showcase', 'Future World', 'Cultural dining'] },
      { day: 3, title: 'Universal Studios', activities: ['Harry Potter world', 'Thrill rides', 'City Walk'] }
    ]
  },
  'japan': {
    title: 'Japan Discovery Journey',
    duration: '10 Days',
    days: [
      { day: 1, title: 'Tokyo Arrival', activities: ['Shibuya crossing', 'Senso-ji temple', 'Sushi dinner'] },
      { day: 2, title: 'Modern Tokyo', activities: ['Harajuku district', 'Meiji shrine', 'Robot restaurant'] },
      { day: 3, title: 'Mt. Fuji & Hakone', activities: ['Lake Ashi cruise', 'Hot springs', 'Traditional ryokan'] }
    ]
  },
  'bali': {
    title: 'Bali Beach & Adventure',
    duration: '6 Days',
    days: [
      { day: 1, title: 'Seminyak Beach', activities: ['Beach club', 'Sunset cocktails', 'Local seafood'] },
      { day: 2, title: 'Ubud Culture', activities: ['Rice terraces', 'Monkey forest', 'Traditional spa'] },
      { day: 3, title: 'Island Hopping', activities: ['Nusa Penida tour', 'Snorkeling', 'Beach picnic'] }
    ]
  }
};

export default function LandingPage() {
  const [currentPlaceholder, setCurrentPlaceholder] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [selectedTravelType, setSelectedTravelType] = useState<string | null>(null);
  const [hoveredFeature, setHoveredFeature] = useState<string | null>(null);
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [showChatSystem, setShowChatSystem] = useState(false);
  const [pendingMessage, setPendingMessage] = useState('');
  const [chatMinimized, setChatMinimized] = useState(false);
  const [hasActiveChat, setHasActiveChat] = useState(false);
  const [lastChatPreview, setLastChatPreview] = useState('');
  const [hoveredItinerary, setHoveredItinerary] = useState<string | null>(null);
  
  const router = useRouter();
  const { user } = useAuth();
  const { sendMessage } = useChatStore();

  const travelTypes = [
    { id: 'couples', label: 'Romantic', icon: Heart, theme: 'romantic' },
    { id: 'solo', label: 'Solo', icon: Backpack, theme: 'adventure' },
    { id: 'business', label: 'Business', icon: Briefcase, theme: 'professional' },
    { id: 'family', label: 'Family', icon: Users, theme: 'family' }
  ];

  const features = [
    {
      id: 'inspiration',
      title: 'Inspiration',
      icon: Sparkles,
      description: 'I can suggest amazing destinations that match your style, interests, and budget perfectly'
    },
    {
      id: 'flights',
      title: 'Flights',
      icon: Plane,
      description: 'I\'ll help you find the best flight options with great prices and convenient timings'
    },
    {
      id: 'hotels',
      title: 'Hotels',
      icon: Building,
      description: 'Let me recommend beautiful places to stay that suit your preferences and budget'
    },
    {
      id: 'trips',
      title: 'Trips',
      icon: Map,
      description: 'I\'ll create complete day-by-day itineraries with activities, dining, and experiences'
    }
  ];

  useEffect(() => {
    const currentText = placeholderTexts[currentPlaceholder];
    let index = 0;

    if (isTyping) {
      const typeInterval = setInterval(() => {
        if (index < currentText.length) {
          setDisplayText(currentText.slice(0, index + 1));
          index++;
        } else {
          setIsTyping(false);
          setTimeout(() => {
            setIsTyping(true);
            setDisplayText('');
            setCurrentPlaceholder((prev) => (prev + 1) % placeholderTexts.length);
          }, 2000);
          clearInterval(typeInterval);
        }
      }, 50);

      return () => clearInterval(typeInterval);
    }
  }, [currentPlaceholder, isTyping]);

  // Check for existing chat history and itinerary on mount
  useEffect(() => {
    const savedMessages = localStorage.getItem('tia-chat-history');
    const savedItinerary = localStorage.getItem('tia-itinerary');
    
    if (savedMessages) {
      try {
        const messages = JSON.parse(savedMessages);
        if (messages.length > 1) { // More than just the initial greeting
          setHasActiveChat(true);
          // Get the last user or assistant message for preview
          const lastMessage = messages[messages.length - 1];
          if (lastMessage) {
            const preview = lastMessage.content.substring(0, 50) + (lastMessage.content.length > 50 ? '...' : '');
            setLastChatPreview(preview);
          }
        }
      } catch (error) {
        console.error('Failed to load chat history:', error);
      }
    }
    
    // If there's a saved itinerary, make sure chat is active
    if (savedItinerary) {
      try {
        const itinerary = JSON.parse(savedItinerary);
        if (itinerary && itinerary.title) {
          setHasActiveChat(true);
          if (!lastChatPreview) {
            setLastChatPreview(`Itinerary: ${itinerary.title}`);
          }
        }
      } catch (error) {
        console.error('Failed to load itinerary:', error);
      }
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 100);
      
      // Clear travel type selection when scrolled away
      if (scrollY > 800 && selectedTravelType) {
        setSelectedTravelType(null);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [selectedTravelType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      setPendingMessage(message.trim());
      setMessage('');
      if (chatMinimized) {
        setChatMinimized(false);
      }
      setShowChatSystem(true);
      setHasActiveChat(true);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault(); 
      handleSubmit(e as any);
    }
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      console.log('Newsletter signup:', email);
      setEmail('');
      alert('Thank you for subscribing!');
    }
  };

  const handleTravelTypeSelect = (typeId: string) => {
    setSelectedTravelType(typeId);
    const type = travelTypes.find(t => t.id === typeId);
    if (type) {
      const themeMessage = `I'm planning a ${type.label.toLowerCase()} trip`;
      setMessage(themeMessage);
    }
  };

  const handleDestinationClick = (destination: any) => {
    const destinationMessage = `Tell me more about ${destination.name}`;
    setMessage(destinationMessage);
  };

  return (
    <div className={styles.container}>
      {/* Floating background elements */}
      <div className={styles.backgroundElements}>
        <div className={styles.floatingElement1}></div>
        <div className={styles.floatingElement2}></div>
        <div className={styles.floatingElement3}></div>
      </div>

      <div className={styles.hero}>
        <div className={styles.content}>
          {/* Navigation */}
          <nav className={styles.navigation}>
            <div className={styles.logo}>
              <img src="/bbLogo.svg" alt="blubeez logo" className={styles.logoIcon} />
              <span className={styles.logoText}>blubeez</span>
            </div>
            <div className={styles.navLinks}>
              {user ? (
                <UserMenu />
              ) : (
                <button 
                  className={styles.signInBtn}
                  onClick={() => router.push('/auth')}
                >
                  Sign In
                </button>
              )}
            </div>
          </nav>

          <div className={styles.header}>
            <h1 className={styles.title}>
              Plan Your Perfect Trip with blubeez
            </h1>
            <p className={styles.description}>
              <strong>Pure conversation, perfect itineraries.</strong>
            </p>
          </div>

          {/* Message Bar and Actions */}
          <div className={styles.bottomChat}>
            <form onSubmit={handleSubmit} className={styles.bottomChatForm}>
              <div className={styles.inputWrapper}>
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={displayText}
                  className={styles.bottomChatInput}
                />
                <button type="submit" className={styles.bottomChatButton}>
                  <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="currentColor">
                    <path d="M120-160v-240l320-80-320-80v-240l760 320-760 320Z"/>
                  </svg>
                </button>
              </div>
            </form>
            
            {/* Suggested Actions */}
            <div className={styles.suggestedActions}>
              <button 
                className={styles.actionButton}
                onClick={() => {
                  setMessage("Create a new trip");
                  handleSubmit(new Event('submit') as any);
                }}
              >
                <div className={styles.actionIcon}>🌍</div>
                <span>Create a new trip</span>
              </button>
              
              <button 
                className={styles.actionButton}
                onClick={() => {
                  setMessage("Inspire me where to go");
                  handleSubmit(new Event('submit') as any);
                }}
              >
                <div className={styles.actionIcon}>🗺️</div>
                <span>Inspire me where to go</span>
              </button>
              
              <button 
                className={styles.actionButton}
                onClick={() => {
                  setMessage("Weekend getaways");
                  handleSubmit(new Event('submit') as any);
                }}
              >
                <div className={styles.actionIcon}>👥</div>
                <span>Weekend getaways</span>
              </button>
              
              <button 
                className={styles.actionButton}
                onClick={() => {
                  setMessage("Beautiful hotel in Dubai");
                  handleSubmit(new Event('submit') as any);
                }}
              >
                <div className={styles.actionIcon}>📋</div>
                <span>Beautiful hotel in Dubai</span>
              </button>
            </div>
            
            {/* Help Link */}
            <div className={styles.helpLink}>
              <span>Not sure where to start? </span>
              <button 
                className={styles.helpButton}
                onClick={() => {
                  // Scroll to How It Works section
                  const howItWorksSection = document.querySelector('[data-section="how-it-works"]');
                  if (howItWorksSection) {
                    howItWorksSection.scrollIntoView({ 
                      behavior: 'smooth',
                      block: 'start'
                    });
                  }
                }}
              >
                <strong>See how it works</strong> ↓
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Travel Types */}
      <div className={styles.travelTypeSection}>
        <div className={styles.sectionContent}>
          <h3 className={styles.travelTypeTitle}>What kind of trip are you dreaming of?</h3>
          <div className={styles.travelTypes}>
            {travelTypes.map((type) => (
              <button
                key={type.id}
                className={`${styles.travelType} ${selectedTravelType === type.id ? styles.selected : ''}`}
                onClick={() => handleTravelTypeSelect(type.id)}
              >
                <type.icon className={styles.travelTypeIcon} size={24} />
                <span className={styles.travelTypeLabel}>{type.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

             {/* Features */}
       <div className={styles.featuresSection}>
         <div className={styles.sectionContent}>
           <h3 className={styles.featuresTitle}>I'm here to help you with</h3>
           <div className={styles.featuresList}>
             {features.map((feature) => (
               <div
                 key={feature.id}
                 className={styles.featureItem}
                 onMouseEnter={() => setHoveredFeature(feature.id)}
                 onMouseLeave={() => setHoveredFeature(null)}
               >
                 <feature.icon className={styles.featureIcon} size={20} />
                 <span className={styles.featureTitle}>{feature.title}</span>
                 {hoveredFeature === feature.id && (
                   <div className={styles.featureTooltip}>
                     {feature.description}
                   </div>
                 )}
               </div>
             ))}
           </div>
         </div>
       </div>

       

             {/* How It Works */}
       <div className={styles.howItWorks} data-section="how-it-works">
        <div className={styles.sectionContent}>
          <h2>How I'll help you plan the perfect trip</h2>
          <div className={styles.steps}>
            <div className={styles.step}>
              <div className={styles.stepNumber}>⊙</div>
              <h3>Share Your Dreams</h3>
              <p>Tell me about your ideal trip in your own words. I love hearing about your travel dreams and preferences.</p>
            </div>
            <div className={styles.step}>
              <div className={styles.stepNumber}>⊚</div>
              <h3>Get Personalized Ideas</h3>
              <p>I'll create beautiful itineraries just for you, perfectly tailored to your style and interests.</p>
            </div>
            <div className={styles.step}>
              <div className={styles.stepNumber}>⊛</div>
              <h3>Refine Together</h3>
              <p>We'll work together to perfect your plan, and I'll help you find the best deals when you're ready to book.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Example Itineraries */}
      <div className={styles.exampleItineraries}>
        <div className={styles.sectionContent}>
          <h2>Curated Itineraries for Every Traveler</h2>
          <p className={styles.sectionSubtitle}>Discover handcrafted journeys tailored to your travel style</p>
          
          <div className={styles.itineraryGrid}>
            {/* Couple Itinerary */}
            <div className={styles.itineraryCard}>
                          <div className={styles.itineraryImage}>
              <img 
                src="https://images.unsplash.com/photo-1502602898536-47ad22581b52?w=600&h=400&fit=crop&crop=center&q=80"
                alt="Romantic Paris Getaway"
                className={styles.itineraryImg}
                loading="lazy"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  target.nextElementSibling?.classList.add(styles.imageFallback);
                }}
              />
              <div className={styles.imageFallback}>
                <div className={styles.fallbackIcon}>🗼</div>
                <div className={styles.fallbackText}>Paris</div>
              </div>
              <div className={styles.itineraryTag}>
                <Heart size={14} />
                <span>Couple</span>
              </div>
            </div>
              <div className={styles.itineraryContent}>
                <h3>Romantic Paris Getaway</h3>
                <p>5 days of romance, culture, and culinary delights in the City of Love</p>
                <div className={styles.itineraryMeta}>
                  <span className={styles.duration}>5 Days</span>
                  <span className={styles.price}>From $2,800</span>
                </div>
                <button className={styles.itineraryButton} onClick={() => {
                  setMessage("I'm interested in the Romantic Paris Getaway itinerary");
                  handleSubmit(new Event('submit') as any);
                }}>
                  Customize This Trip
                </button>
              </div>
              
              {/* Preview Button */}
              <button 
                className={styles.previewButton}
                onClick={(e) => {
                  e.stopPropagation();
                  setHoveredItinerary('paris');
                }}
              >
                View Details
              </button>
            </div>

            {/* Family Itinerary */}
            <div className={styles.itineraryCard}>
                          <div className={styles.itineraryImage}>
              <img 
                src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&h=400&fit=crop&crop=center&q=80"
                alt="Magical Orlando Adventure"
                className={styles.itineraryImg}
                loading="lazy"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  target.nextElementSibling?.classList.add(styles.imageFallback);
                }}
              />
              <div className={styles.imageFallback}>
                <div className={styles.fallbackIcon}>🎢</div>
                <div className={styles.fallbackText}>Orlando</div>
              </div>
              <div className={styles.itineraryTag}>
                <Users size={14} />
                <span>Family</span>
              </div>
            </div>
              <div className={styles.itineraryContent}>
                <h3>Magical Orlando Adventure</h3>
                <p>7 days of family fun with theme parks, attractions, and memorable experiences</p>
                <div className={styles.itineraryMeta}>
                  <span className={styles.duration}>7 Days</span>
                  <span className={styles.price}>From $4,200</span>
                </div>
                <button className={styles.itineraryButton} onClick={() => {
                  setMessage("I'm interested in the Magical Orlando Adventure itinerary");
                  handleSubmit(new Event('submit') as any);
                }}>
                  Customize This Trip
                </button>
              </div>
              
              <button 
                className={styles.previewButton}
                onClick={(e) => {
                  e.stopPropagation();
                  setHoveredItinerary('orlando');
                }}
              >
                View Details
              </button>
            </div>

            {/* Solo Itinerary */}
            <div className={styles.itineraryCard}>
              <div className={styles.itineraryImage}>
                <img 
                  src="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&h=400&fit=crop&crop=center&q=80"
                  alt="Japan Discovery Journey"
                  className={styles.itineraryImg}
                  loading="lazy"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    target.nextElementSibling?.classList.add(styles.imageFallback);
                  }}
                />
                <div className={styles.imageFallback}>
                  <div className={styles.fallbackIcon}>🗾</div>
                  <div className={styles.fallbackText}>Japan</div>
                </div>
                <div className={styles.itineraryTag}>
                  <Backpack size={14} />
                  <span>Solo</span>
                </div>
              </div>
              <div className={styles.itineraryContent}>
                <h3>Japan Discovery Journey</h3>
                <p>10 days exploring culture, cuisine, and traditions from Tokyo to Kyoto</p>
                <div className={styles.itineraryMeta}>
                  <span className={styles.duration}>10 Days</span>
                  <span className={styles.price}>From $3,500</span>
                </div>
                <button className={styles.itineraryButton} onClick={() => {
                  setMessage("I'm interested in the Japan Discovery Journey itinerary");
                  handleSubmit(new Event('submit') as any);
                }}>
                  Customize This Trip
                </button>
              </div>
              
              <button 
                className={styles.previewButton}
                onClick={(e) => {
                  e.stopPropagation();
                  setHoveredItinerary('japan');
                }}
              >
                View Details
              </button>
            </div>

            {/* Friends Itinerary */}
            <div className={styles.itineraryCard}>
              <div className={styles.itineraryImage}>
                <img 
                  src="https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=600&h=400&fit=crop&crop=center&q=80"
                  alt="Bali Beach & Adventure"
                  className={styles.itineraryImg}
                  loading="lazy"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    target.nextElementSibling?.classList.add(styles.imageFallback);
                  }}
                />
                <div className={styles.imageFallback}>
                  <div className={styles.fallbackIcon}>🏝️</div>
                  <div className={styles.fallbackText}>Bali</div>
                </div>
                <div className={styles.itineraryTag}>
                  <Users size={14} />
                  <span>Friends</span>
                </div>
              </div>
              <div className={styles.itineraryContent}>
                <h3>Bali Beach & Adventure</h3>
                <p>6 days of beaches, temples, and nightlife perfect for groups of friends</p>
                <div className={styles.itineraryMeta}>
                  <span className={styles.duration}>6 Days</span>
                  <span className={styles.price}>From $1,800</span>
                </div>
                <button className={styles.itineraryButton} onClick={() => {
                  setMessage("I'm interested in the Bali Beach & Adventure itinerary");
                  handleSubmit(new Event('submit') as any);
                }}>
                  Customize This Trip
                </button>
              </div>
              
              <button 
                className={styles.previewButton}
                onClick={(e) => {
                  e.stopPropagation();
                  setHoveredItinerary('bali');
                }}
              >
                View Details
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Destinations */}
      <div className={styles.examples}>
        <div className={styles.sectionContent}>
          <h2>Popular Destinations</h2>
          <p className={styles.sectionSubtitle}>Click any destination to start planning your perfect trip there</p>
          <div className={styles.destinationGrid}>
            {destinations.map((destination, index) => (
              <div 
                key={index} 
                className={styles.destination}
                onClick={() => handleDestinationClick(destination)}
              >
                                <div className={styles.destinationImage}>
                  <img
                    src={getImageUrl(destination.imageId, 600, 400)}
                    alt={destination.name}
                    className={styles.destinationImg}
                    loading="lazy"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      target.nextElementSibling?.classList.add(styles.imageFallback);
                    }}
                  />
                  <div className={styles.imageFallback}>
                    <div className={styles.fallbackIcon}>🌍</div>
                    <div className={styles.fallbackText}>{destination.name}</div>
                  </div>
                </div>
                <h3>{destination.name}</h3>
                <p>{destination.subtitle}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className={styles.ctaSection}>
        <div className={styles.sectionContent}>
          <div className={styles.ctaCard}>
            <h2>Ready to Start Your Journey?</h2>
            <p>Join thousands of happy travelers who've discovered the joy of effortless trip planning</p>
            <button className={styles.ctaButton} onClick={() => {
              setShowChatSystem(true);
              setHasActiveChat(true);
            }}>Start Planning Now</button>
          </div>
        </div>
      </div>

             {/* Discord Community */}
       <div className={styles.discordSection}>
         <div className={styles.sectionContent}>
           <div className={styles.discordCard}>
             <div className={styles.discordIcon}>
               <MessageCircle size={32} />
             </div>
             <h3>Join a Community of Travelers</h3>
             <p>Connect with fellow adventurers, share travel stories, and get insider tips from our global community</p>
             <button 
               className={styles.discordButton}
               onClick={() => window.open('https://discord.gg/blubeez', '_blank')}
             >
               <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                 <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0786-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0786.0105c.1202.099.246.1981.3718.2914a.077.077 0 01-.0066.1277c-.598.3428-1.2194.6447-1.8722.8923a.0766.0766 0 00-.0417.1057c.3604.698.7719 1.3628 1.225 1.9942a.076.076 0 00.0842.0276c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0562c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419-.019 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1568 2.4189Z"/>
               </svg>
               Join Discord Server
             </button>
           </div>
         </div>
       </div>

       {/* Newsletter */}
       <div className={styles.newsletterSection}>
         <div className={styles.sectionContent}>
           <div className={styles.newsletterCard}>
             <h2>Stay Updated</h2>
             <p>Get the latest travel tips, destination guides, and exclusive offers delivered to your inbox</p>
             <form onSubmit={handleNewsletterSubmit} className={styles.newsletterForm}>
               <div className={styles.newsletterInputWrapper}>
                 <input
                   type="email"
                   value={email}
                   onChange={(e) => setEmail(e.target.value)}
                   placeholder="Enter your email address"
                   className={styles.newsletterInput}
                   required
                 />
                 <button type="submit" className={styles.newsletterButton}>
                   Subscribe
                 </button>
               </div>
             </form>
             <p className={styles.newsletterDisclaimer}>
               No spam, unsubscribe at any time. We respect your privacy.
             </p>
           </div>
         </div>
       </div>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <div className={styles.footerGrid}>
            <div className={styles.footerBrand}>
              <div className={styles.footerLogo}>
                <img src="/bbLogo.svg" alt="blubeez logo" className={styles.logoIcon} />
                <span className={styles.logoText}>blubeez</span>
              </div>
              <p className={styles.footerDescription}>
                AI-powered travel planning that creates personalized itineraries through natural conversation. 
                Plan your perfect trip in minutes, not hours.
              </p>
                             <div className={styles.socialLinks}>
                 <a href="#" className={styles.socialLink}><Facebook size={18} /></a>
                 <a href="#" className={styles.socialLink}><Twitter size={18} /></a>
                 <a href="#" className={styles.socialLink}><Instagram size={18} /></a>
                 <a href="#" className={styles.socialLink}><Linkedin size={18} /></a>
                 <a 
                   href="https://discord.gg/blubeez" 
                   target="_blank" 
                   rel="noopener noreferrer" 
                   className={styles.socialLink}
                 >
                   <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                     <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0786-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0786.0105c.1202.099.246.1981.3718.2914a.077.077 0 01-.0066.1277c-.598.3428-1.2194.6447-1.8722.8923a.0766.0766 0 00-.0417.1057c.3604.698.7719 1.3628 1.225 1.9942a.076.076 0 00.0842.0276c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0562c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419-.019 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1568 2.4189Z"/>
                   </svg>
                 </a>
               </div>
            </div>
            
            <div className={styles.footerColumn}>
              <h3>Product</h3>
              <ul>
                <li><a href="#">How it Works</a></li>
                <li><a href="#">Features</a></li>
                <li><a href="#">Pricing</a></li>
                <li><a href="#">API</a></li>
              </ul>
            </div>
            
            <div className={styles.footerColumn}>
              <h3>Destinations</h3>
              <ul>
                <li><a href="#">Asia</a></li>
                <li><a href="#">Europe</a></li>
                <li><a href="#">Americas</a></li>
                <li><a href="#">Africa</a></li>
              </ul>
            </div>
            
            <div className={styles.footerColumn}>
              <h3>Support</h3>
              <ul>
                <li><a href="#">Help Center</a></li>
                <li><a href="#">Contact Us</a></li>
                <li><a href="#">Privacy Policy</a></li>
                <li><a href="#">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          
          <div className={styles.footerBottom}>
            <p>&copy; 2025 blubeez. All rights reserved.</p>
            <p>Made with <Heart size={16} className={styles.heartIcon} /> for travelers worldwide</p>
          </div>
        </div>
      </footer>

      {/* Smart Chat System */}
      <SmartChatSystem 
        isOpen={showChatSystem}
        onClose={() => {
          setShowChatSystem(false);
          setPendingMessage('');
        }}
        initialMessage={pendingMessage}
      />

      {/* Floating Chat Widget */}
      {hasActiveChat && !showChatSystem && (
        <div className={chatStyles.floatingChatWidget} onClick={() => {
          setShowChatSystem(true);
          setChatMinimized(false);
        }}>
          <div className={chatStyles.widgetAvatar}>
            <img src="/favicon.png" alt="blubeez" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <div className={chatStyles.widgetContent}>
            <span className={chatStyles.widgetText}>blubeez</span>
            <div className={chatStyles.widgetDot}></div>
          </div>
        </div>
      )}



      {/* Itinerary Preview Modal */}
      {hoveredItinerary && (
        <div className={styles.itineraryPreview} onClick={() => setHoveredItinerary(null)}>
          <div className={styles.previewModal} onClick={(e) => e.stopPropagation()}>
            <button 
              className={styles.previewClose}
              onClick={() => setHoveredItinerary(null)}
            >
              ×
            </button>
            <div className={styles.previewHeader}>
              <h4>{itineraryPreviews[hoveredItinerary as keyof typeof itineraryPreviews]?.title}</h4>
              <span>{itineraryPreviews[hoveredItinerary as keyof typeof itineraryPreviews]?.duration}</span>
            </div>
            <div className={styles.previewDays}>
              {itineraryPreviews[hoveredItinerary as keyof typeof itineraryPreviews]?.days.map((day: any, index: number) => (
                <div key={index} className={styles.previewDay}>
                  <div className={styles.dayNumber}>{day.day}</div>
                  <div className={styles.dayInfo}>
                    <h5>{day.title}</h5>
                    <ul>
                      {day.activities.map((activity: string, actIndex: number) => (
                        <li key={actIndex}>{activity}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
