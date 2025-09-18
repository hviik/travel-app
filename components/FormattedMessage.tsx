import { useState } from 'react';
import { ChevronDown, ChevronUp, MapPin, Users } from 'lucide-react';
import styles from '../styles/FormattedMessage.module.css';

interface FormattedMessageProps {
  content: string;
  itinerary?: any;
}

export default function FormattedMessage({ content, itinerary }: FormattedMessageProps) {
  const [expandedCard, setExpandedCard] = useState(false);
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' && window.innerWidth < 768);

  // Parse bold text and create cards
  const parseContent = (text: string) => {
    const parts = [];
    let currentIndex = 0;
    
    // Find bold text patterns
    const boldPattern = /\*\*(.*?)\*\*/g;
    let match;
    
    while ((match = boldPattern.exec(text)) !== null) {
      // Add text before bold
      if (match.index > currentIndex) {
        parts.push({
          type: 'text',
          content: text.slice(currentIndex, match.index)
        });
      }
      
      // Add bold text as card
      parts.push({
        type: 'card',
        content: match[1]
      });
      
      currentIndex = match.index + match[0].length;
    }
    
    // Add remaining text
    if (currentIndex < text.length) {
      parts.push({
        type: 'text',
        content: text.slice(currentIndex)
      });
    }
    
    return parts;
  };

  // Parse numbered lists
  const parseNumberedList = (text: string) => {
    const lines = text.split('\n');
    const listItems = [];
    let regularText = [];
    let listCounter = 1;
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (/^\d+\./.test(trimmed)) {
        // If we have regular text before this list item, add it
        if (regularText.length > 0) {
          listItems.push({
            type: 'text',
            content: regularText.join('\n')
          });
          regularText = [];
        }
        
        listItems.push({
          type: 'listItem',
          content: trimmed.replace(/^\d+\.\s*/, ''),
          number: listCounter++
        });
      } else if (trimmed) {
        regularText.push(trimmed);
      }
    }
    
    // Add any remaining regular text
    if (regularText.length > 0) {
      listItems.push({
        type: 'text',
        content: regularText.join('\n')
      });
    }
    
    return listItems;
  };

  const renderContent = () => {
    // First parse numbered lists
    const listParts = parseNumberedList(content);
    
    return listParts.map((part, index) => {
      if (part.type === 'listItem') {
        return (
          <div key={index} className={styles.listItem}>
            <span className={styles.listNumber}>{part.number}.</span>
            <span className={styles.listContent}>{part.content}</span>
          </div>
        );
      } else {
        // Parse bold text within regular text
        const boldParts = parseContent(part.content);
        return boldParts.map((boldPart, boldIndex) => {
          if (boldPart.type === 'card') {
            return (
              <div key={`${index}-${boldIndex}`} className={styles.inlineCard}>
                <div className={styles.cardContent}>
                  {boldPart.content}
                </div>
              </div>
            );
          } else {
            return (
              <span key={`${index}-${boldIndex}`}>
                {boldPart.content}
              </span>
            );
          }
        });
      }
    });
  };

  return (
    <div className={styles.formattedMessage}>
      {renderContent()}
      
      {/* Inline Itinerary Card */}
      {itinerary && (
        <div className={styles.inlineItinerary}>
          <div className={styles.itineraryHeader}>
            <h4>{itinerary.title}</h4>
            {!isMobile && (
              <button 
                onClick={() => setExpandedCard(!expandedCard)}
                className={styles.expandButton}
              >
                {expandedCard ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            )}
          </div>
          
          <div className={`${styles.itineraryPreview} ${expandedCard ? styles.expanded : ''}`}>
            {itinerary.days?.slice(0, expandedCard ? undefined : 2).map((day: any, index: number) => (
              <div key={day.day || index} className={styles.dayPreview}>
                <div className={styles.dayHeader}>
                  <span className={styles.dayNumber}>Day {day.day}</span>
                  <span className={styles.dayTitle}>{day.title}</span>
                </div>
                
                <div className={styles.dayActivities}>
                  {day.activities?.slice(0, 2).map((activity: any, idx: number) => (
                    <div key={idx} className={styles.activityPreview}>
                      <MapPin size={12} />
                      <span>{typeof activity === 'string' ? activity : activity.name}</span>
                    </div>
                  ))}
                  
                  {day.accommodation && (
                    <div className={styles.accommodationPreview}>
                      <Users size={12} />
                      <span>{typeof day.accommodation === 'string' ? day.accommodation : day.accommodation.name}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {!expandedCard && itinerary.days?.length > 2 && (
              <div className={styles.moreIndicator}>
                +{itinerary.days.length - 2} more days
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}