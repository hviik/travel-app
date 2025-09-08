import { useState, useRef, useEffect } from 'react';
import { Send, X, Minimize2, Maximize2, MapPin, Users, ShoppingBag, Brain, Lightbulb } from 'lucide-react';
import { useSmartChatStore } from '../store/smartChatStore';
import styles from '../styles/ChatSystem.module.css';
import BookingGateways from './BookingGateways';

interface SmartChatSystemProps {
  isOpen: boolean;
  onClose: () => void;
  initialMessage?: string;
}

export default function SmartChatSystem({ isOpen, onClose, initialMessage }: SmartChatSystemProps) {
  const [inputMessage, setInputMessage] = useState('');
  const [showItinerary, setShowItinerary] = useState(false);
  const [showBookingGateway, setShowBookingGateway] = useState(false);
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    messages,
    isLoading,
    currentItinerary,
    conversationPhase,
    suggestedActions,
    extractedInfo,
    sendSmartMessage,
    setUserId
  } = useSmartChatStore();

  // Initialize user ID on mount
  useEffect(() => {
    const existingUserId = localStorage.getItem('smart-chat-user-id');
    if (existingUserId) {
      setUserId(existingUserId);
    } else {
      const newUserId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('smart-chat-user-id', newUserId);
      setUserId(newUserId);
    }
  }, [setUserId]);

  // Handle initial message
  useEffect(() => {
    if (initialMessage && initialMessage.trim()) {
      const messageToSend = initialMessage.trim();
      setTimeout(() => {
        handleSendMessage(messageToSend);
      }, 100);
    }
  }, [initialMessage]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Show itinerary when available
  useEffect(() => {
    if (currentItinerary) {
      setShowItinerary(true);
    }
  }, [currentItinerary]);

  const handleSendMessage = async (messageText?: string) => {
    const message = messageText || inputMessage.trim();
    if (!message || isLoading) return;

    setInputMessage('');
    await sendSmartMessage(message);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && inputMessage.trim()) {
        handleSendMessage();
      }
    }
  };

  const handleSuggestedAction = (action: string) => {
    setInputMessage(action);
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
              <h3>Smart blubeez</h3>
              <span className={styles.status}>
                <Brain size={14} style={{ marginRight: '4px' }} />
                {conversationPhase} • AI-Powered
              </span>
            </div>
          </div>
          <div className={styles.headerActions}>
            {currentItinerary && (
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
          {/* Extracted Info Display */}
          {Object.keys(extractedInfo).length > 0 && (
            <div className={styles.extractedInfo}>
              <div className={styles.infoHeader}>
                <Lightbulb size={16} />
                <span>What I understand so far:</span>
              </div>
              <div className={styles.infoContent}>
                {extractedInfo.destinations && extractedInfo.destinations.length > 0 && (
                  <div className={styles.infoItem}>
                    <MapPin size={14} />
                    <span>Destinations: {extractedInfo.destinations.join(', ')}</span>
                  </div>
                )}
                {extractedInfo.travelers && (
                  <div className={styles.infoItem}>
                    <Users size={14} />
                    <span>
                      {extractedInfo.travelers.adults} adults
                      {extractedInfo.travelers.children && extractedInfo.travelers.children > 0 && `, ${extractedInfo.travelers.children} children`}
                    </span>
                  </div>
                )}
                {extractedInfo.budget?.amount && (
                  <div className={styles.infoItem}>
                    <span>Budget: {extractedInfo.budget.currency} {extractedInfo.budget.amount}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className={styles.messagesContainer}>
            {messages.length === 0 && (
              <div className={`${styles.message} ${styles.assistant}`}>
                <div className={styles.messageAvatar}>
                  <img src="/favicon.png" alt="blubeez" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <div className={styles.messageContent}>
                  Hi! I'm blubeez, your smart AI travel agent. I learn from our conversation to create personalized travel experiences just for you. Tell me about your dream trip!
                </div>
              </div>
            )}
            
            {messages.map((msg, index) => (
              <div key={msg.id || index} className={`${styles.message} ${styles[msg.role]}`}>
                {msg.role === 'assistant' && (
                  <div className={styles.messageAvatar}>
                    <img src="/favicon.png" alt="blubeez" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </div>
                )}
                <div className={styles.messageContent}>
                  {msg.content}
                  {msg.confidence && msg.confidence > 0.7 && (
                    <div className={styles.confidenceIndicator}>
                      <Brain size={12} />
                      <span>High confidence</span>
                    </div>
                  )}
                </div>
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

          {/* Suggested Actions */}
          {suggestedActions.length > 0 && !isLoading && (
            <div className={styles.suggestedActions}>
              {suggestedActions.slice(0, 3).map((action, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestedAction(action)}
                  className={styles.suggestionButton}
                >
                  {action}
                </button>
              ))}
            </div>
          )}

          <div className={styles.inputContainer}>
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

      {/* Floating Itinerary Deck */}
      {currentItinerary && showItinerary && (
        <div className={styles.itineraryDeck}>
          <div className={styles.itineraryHeader}>
            <h3>{currentItinerary.title}</h3>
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
            {currentItinerary.days.map((day) => (
              <div key={day.day} className={styles.dayCard}>
                <div className={styles.dayHeader}>
                  <span className={styles.dayNumber}>Day {day.day}</span>
                  <h4 className={styles.dayTitle}>{day.title}</h4>
                </div>
                
                <div className={styles.dayContent}>
                  <div className={styles.activities}>
                    {day.activities?.map((activity, idx) => (
                      <div key={idx} className={styles.activity}>
                        <MapPin size={14} />
                        <span>{typeof activity === 'string' ? activity : activity.name}</span>
                      </div>
                    ))}
                  </div>
                  
                  {day.accommodation && (
                    <div className={styles.accommodation}>
                      <Users size={14} />
                      <span>{typeof day.accommodation === 'string' ? day.accommodation : day.accommodation.name}</span>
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
        itinerary={currentItinerary}
      />
    </div>
  );
}