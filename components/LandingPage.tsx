import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useChatStore } from '../store/chatStore';
import styles from '../styles/LandingPage.module.css';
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
  Linkedin
} from 'lucide-react';

const placeholderTexts = [
  "I'd love to explore Sri Lanka with my family in November...",
  "Looking for a romantic getaway to Paris for 5 days...",
  "I'm dreaming of a solo adventure in Japan, love culture and food...",
  "Planning a relaxing group trip to Thailand, we love beaches...",
  "I want to see Iceland's northern lights this winter...",
  "Family vacation to Dubai with kids, what activities do you suggest?"
];

const destinations = [
  { name: 'Sri Lanka', subtitle: 'Culture & Wildlife', icon: '🏝️' },
  { name: 'Paris', subtitle: 'Romance & Art', icon: '🏛️' },
  { name: 'Japan', subtitle: 'Tradition & Innovation', icon: '⛰️' },
  { name: 'Thailand', subtitle: 'Beaches & Adventure', icon: '🌊' }
];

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
  const [chatMinimized, setChatMinimized] = useState(false);
  
  const router = useRouter();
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

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 100);
      
      // Clear travel type selection when scrolled away
      if (scrollY > 800 && selectedTravelType) {
        setSelectedTravelType(null);
      }
      
      // Minimize chat when scrolled away from hero
      if (scrollY > 600 && showChat && !chatMinimized) {
        setChatMinimized(true);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [selectedTravelType, showChat, chatMinimized]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      setShowChat(true);
      setChatMessages(prev => [...prev, { role: 'user', content: message.trim() }]);
      setTimeout(() => {
        setChatMessages(prev => [...prev, { 
          role: 'assistant', 
          content: `I'd be happy to help you plan that! Let me create some personalized options for you. What's your budget range and preferred travel dates?` 
        }]);
      }, 1000);
      setMessage('');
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
              <div className={styles.logoIcon}>Tia</div>
              <span className={styles.logoText}>TravelAI</span>
            </div>
            <div className={styles.navLinks}>
              <button className={styles.signInBtn}>Sign In</button>
            </div>
          </nav>

          <div className={styles.header}>
            <h1 className={styles.title}>
              Plan Your Perfect Trip with Tia
            </h1>
            <p className={styles.description}>
              <strong>Pure conversation, perfect itineraries.</strong>
            </p>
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
      <div className={styles.howItWorks}>
        <div className={styles.sectionContent}>
          <h2>How I'll help you plan the perfect trip</h2>
          <div className={styles.steps}>
            <div className={styles.step}>
              <div className={styles.stepNumber}>1</div>
              <h3>Share Your Dreams</h3>
              <p>Tell me about your ideal trip in your own words. I love hearing about your travel dreams and preferences.</p>
            </div>
            <div className={styles.step}>
              <div className={styles.stepNumber}>2</div>
              <h3>Get Personalized Ideas</h3>
              <p>I'll create beautiful itineraries just for you, perfectly tailored to your style and interests.</p>
            </div>
            <div className={styles.step}>
              <div className={styles.stepNumber}>3</div>
              <h3>Refine Together</h3>
              <p>We'll work together to perfect your plan, and I'll help you find the best deals when you're ready to book.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Destinations */}
      <div className={styles.examples}>
        <div className={styles.sectionContent}>
          <h2>Destinations I love helping with</h2>
          <p className={styles.sectionSubtitle}>Click any destination to start planning your perfect trip there</p>
          <div className={styles.destinationGrid}>
            {destinations.map((destination, index) => (
              <div 
                key={index} 
                className={styles.destination}
                onClick={() => handleDestinationClick(destination)}
              >
                <div className={styles.destinationImage}>
                  <span className={styles.destinationIcon}>{destination.icon}</span>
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
            <button className={styles.ctaButton} onClick={() => setShowChat(true)}>Start Planning Now</button>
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
                <div className={styles.logoIcon}>Tia</div>
                <span className={styles.logoText}>TravelAI</span>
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
            <p>&copy; 2025 TravelAI. All rights reserved.</p>
            <p>Made with <Heart size={16} className={styles.heartIcon} /> for travelers worldwide</p>
          </div>
        </div>
      </footer>

      {/* Chat Interface */}
      {showChat && !chatMinimized && (
        <div className={styles.chatOverlay}>
          <div className={styles.chatContainer}>
            <div className={styles.chatHeader}>
              <h3>Chat with Tia</h3>
              <button onClick={() => setShowChat(false)} className={styles.closeChat}>
                <X size={20} />
              </button>
            </div>
            <div className={styles.chatMessages}>
              {chatMessages.map((msg, index) => (
                <div key={index} className={`${styles.message} ${styles[msg.role]}`}>
                  {msg.content}
                </div>
              ))}
            </div>
            <form onSubmit={handleSubmit} className={styles.chatInputForm}>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message..."
                className={styles.chatInput}
              />
              <button type="submit" className={styles.chatSendButton}>
                <Send size={20} />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Chat Tab (minimized) */}
      {showChat && chatMinimized && (
        <div className={styles.chatTab} onClick={() => setChatMinimized(false)}>
          <div className={styles.chatTabContent}>
            <span>Chat with Tia</span>
            <div className={styles.chatTabDot}></div>
          </div>
        </div>
      )}

      {/* Bottom Chat Box */}
      <div className={styles.bottomChat}>
        <form onSubmit={handleSubmit} className={styles.bottomChatForm}>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={displayText}
            className={styles.bottomChatInput}
          />
          <button type="submit" className={styles.bottomChatButton}>
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}
