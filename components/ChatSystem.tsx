import { useState, useRef, useEffect } from 'react';
import { Send, X, Minimize2, Maximize2, MapPin, Clock, Users, DollarSign, ShoppingBag } from 'lucide-react';
import styles from '../styles/ChatSystem.module.css';
import BookingGateways from './BookingGateways';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ItineraryDay {
  day: number;
  title: string;
  activities: string[];
  accommodation: string;
  highlights: string[];
}

interface Itinerary {
  title: string;
  days: ItineraryDay[];
}

interface ChatSystemProps {
  isOpen: boolean;
  onClose: () => void;
  initialMessage?: string;
}

export default function ChatSystem({ isOpen, onClose, initialMessage }: ChatSystemProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [showItinerary, setShowItinerary] = useState(false);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const [showBookingGateway, setShowBookingGateway] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chat history from localStorage on component mount
  useEffect(() => {
    const savedMessages = localStorage.getItem('tia-chat-history');
    if (savedMessages) {
      try {
        setMessages(JSON.parse(savedMessages));
      } catch (error) {
        console.error('Failed to load chat history:', error);
        setMessages([
          { role: 'assistant', content: 'Hi! I\'m blubeez, your personal travel agent. I\'d love to help you plan the perfect trip. Tell me about your travel dreams!' }
        ]);
      }
    } else {
      setMessages([
        { role: 'assistant', content: 'Hi! I\'m blubeez, your personal travel agent. I\'d love to help you plan the perfect trip. Tell me about your travel dreams!' }
      ]);
    }
  }, []);

  // Save messages to localStorage whenever messages change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('tia-chat-history', JSON.stringify(messages));
    }
  }, [messages]);

  // Load and save itinerary to localStorage
  useEffect(() => {
    const savedItinerary = localStorage.getItem('tia-itinerary');
    if (savedItinerary) {
      try {
        const parsedItinerary = JSON.parse(savedItinerary);
        setItinerary(parsedItinerary);
        setShowItinerary(true);
      } catch (error) {
        console.error('Failed to load itinerary:', error);
      }
    }
  }, []);

  useEffect(() => {
    if (itinerary) {
      localStorage.setItem('tia-itinerary', JSON.stringify(itinerary));
    }
  }, [itinerary]);

  useEffect(() => {
    if (initialMessage && initialMessage.trim()) {
      const messageToSend = initialMessage.trim();
      setTimeout(() => {
        handleSendMessage(messageToSend);
      }, 100);
    }
  }, [initialMessage]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (messageText?: string) => {
    const message = messageText || inputMessage.trim();
    if (!message || isLoading) return;

    // Add user message immediately
    const userMessage = { role: 'user' as const, content: message };
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      console.log('Sending message:', message);
      
      const response = await fetch('/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          conversationHistory: messages
        }),
      });

      const data = await response.json();
      console.log('API response:', data);
      
      if (!response.ok) {
        throw new Error(data.error || data.details || 'API request failed');
      }

      if (data.reply) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      }

      if (data.itinerary) {
        setItinerary(data.itinerary);
        setShowItinerary(true);
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `I'm sorry, I'm having trouble connecting right now. ${error instanceof Error ? error.message : 'Please try again in a moment.'}` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && inputMessage.trim()) {
        handleSendMessage();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.chatSystemOverlay}>
      {/* Chat Interface */}
      <div className={styles.chatContainer}>
        <div className={styles.chatHeader}>
          <div className={styles.headerInfo}>
            <div className={styles.tiaAvatar}>
              <img src="/favicon.png" alt="blubeez" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>
            <div>
              <h3>Chat with blubeez</h3>
              <span className={styles.status}>Your Travel Agent</span>
            </div>
          </div>
          <div className={styles.headerActions}>
            {itinerary && (
              <button 
                onClick={() => setShowItinerary(!showItinerary)}
                className={styles.itineraryToggle}
                title={showItinerary ? 'Hide Itinerary' : 'Show Itinerary'}
              >
                {showItinerary ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
              </button>
            )}
            <button onClick={onClose} className={styles.closeButton}>
              <Minimize2 size={20} />
            </button>
          </div>
        </div>

        <div className={styles.chatContent}>
          <div className={styles.messagesContainer}>
            {messages.map((msg, index) => (
              <div key={index} className={`${styles.message} ${styles[msg.role]}`}>
                {msg.role === 'assistant' && <div className={styles.messageAvatar}>
                  <img src="/favicon.png" alt="blubeez" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>}
                <div className={styles.messageContent}>{msg.content}</div>
              </div>
            ))}
            {isLoading && (
              <div className={`${styles.message} ${styles.assistant}`}>
                <div className={styles.messageAvatar}>
                  <img src="/favicon.png" alt="blubeez" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <div className={styles.typingIndicator}>
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className={styles.inputContainer}>
            <div className={styles.inputWrapper}>
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Tell me about your dream trip..."
                className={styles.messageInput}
                rows={1}
                disabled={isLoading}
              />
              <button 
                onClick={() => handleSendMessage()}
                disabled={!inputMessage.trim() || isLoading}
                className={styles.sendButton}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Itinerary Deck */}
      {itinerary && showItinerary && (
        <div className={styles.itineraryDeck}>
          <div className={styles.itineraryHeader}>
            <h3>{itinerary.title}</h3>
            <div className={styles.itineraryActions}>
              <button 
                onClick={() => setShowBookingGateway(true)}
                className={styles.bookingButton}
                title="Book this trip"
              >
                <ShoppingBag size={16} />
              </button>
              <button 
                onClick={() => setShowItinerary(false)}
                className={styles.minimizeButton}
              >
                <Minimize2 size={16} />
              </button>
            </div>
          </div>
          
          <div className={styles.itineraryContent}>
            {itinerary.days.map((day) => (
              <div 
                key={day.day}
                className={styles.dayCard}
              >
                <div className={styles.dayHeader}>
                  <span className={styles.dayNumber}>Day {day.day}</span>
                  <h4 className={styles.dayTitle}>{day.title}</h4>
                </div>
                
                <div className={styles.dayContent}>
                  <div className={styles.activities}>
                    {day.activities.map((activity, idx) => (
                      <div key={idx} className={styles.activity}>
                        <MapPin size={14} />
                        <span>{activity}</span>
                      </div>
                    ))}
                  </div>
                  
                  {day.accommodation && (
                    <div className={styles.accommodation}>
                      <Users size={14} />
                      <span>{day.accommodation}</span>
                    </div>
                  )}
                </div>

                {expandedDay === day.day && (
                  <div className={styles.dayExpanded}>
                    <div className={styles.highlights}>
                      <h5>Highlights</h5>
                      {day.highlights.map((highlight, idx) => (
                        <div key={idx} className={styles.highlight}>
                          <span>{highlight}</span>
                        </div>
                      ))}
                    </div>
                    <div className={styles.imagePreview}>
                      <div className={styles.placeholderImage}>
                        📸 View Photos
                      </div>
                    </div>
                  </div>
                )}
                
                <button 
                  className={styles.expandButton}
                  onClick={() => setExpandedDay(expandedDay === day.day ? null : day.day)}
                >
                  {expandedDay === day.day ? 'Show Less' : 'View Highlights'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Booking Gateway */}
      <BookingGateways 
        isOpen={showBookingGateway}
        onClose={() => setShowBookingGateway(false)}
        itinerary={itinerary}
      />
    </div>
  );
}