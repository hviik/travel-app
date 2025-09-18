export class TravelInfoExtractor {
  extractTravelInfo(message: string): any {
    const extracted: any = {};
    const lowerMessage = message.toLowerCase();

    // Extract name
    const name = this.extractName(message);
    if (name) {
      extracted.name = name;
    }

    // Extract destinations
    const destinations = this.extractDestinations(lowerMessage);
    if (destinations.length > 0) {
      extracted.destinations = destinations;
    }

    // Extract dates
    const dateInfo = this.extractDates(message);
    if (dateInfo) {
      extracted.dates = dateInfo;
    }

    // Extract traveler information
    const travelerInfo = this.extractTravelers(lowerMessage);
    if (travelerInfo) {
      extracted.travelers = travelerInfo;
    }

    // Extract budget information
    const budgetInfo = this.extractBudget(lowerMessage);
    if (budgetInfo) {
      extracted.budget = budgetInfo;
    }

    // Extract preferences
    const preferences = this.extractPreferences(lowerMessage);
    if (preferences) {
      extracted.preferences = preferences;
    }

    // Extract special requirements
    const specialReqs = this.extractSpecialRequirements(lowerMessage);
    if (specialReqs.length > 0) {
      extracted.specialRequirements = specialReqs;
    }

    // Extract trip type
    const tripType = this.extractTripType(lowerMessage);
    if (tripType) {
      extracted.tripType = tripType;
    }

    return extracted;
  }

  private extractDestinations(message: string): string[] {
    const destinations: string[] = [];
    
    // Common destination patterns
    const patterns = [
      /(?:visit|go to|travel to|trip to|vacation in|holiday in|explore|see|experience|discover)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/g,
      /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+(?:sounds|looks|seems)\s+(?:amazing|great|wonderful|beautiful)/g,
      /\bI(?:'ve|\s+have)\s+always\s+wanted\s+to\s+(?:visit|see|go to)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/g
    ];

    patterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(message)) !== null) {
        const destination = match[1].trim();
        if (destination.length > 2 && !destinations.includes(destination)) {
          destinations.push(destination);
        }
      }
    });

    return destinations;
  }

  private extractName(message: string): string | null {
    const namePatterns = [
      /(?:my name is|i'm|i am|call me)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i,
      /(?:hi|hello),?\s+i'm\s+([A-Z][a-z]+)/i,
      /(?:this is|it's)\s+([A-Z][a-z]+)/i
    ];

    for (const pattern of namePatterns) {
      const match = message.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
    return null;
  }

  private extractDates(message: string): any {
    const dateInfo: any = {};
    
    // Extract months
    const monthPattern = /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/gi;
    const months = message.match(monthPattern);
    if (months) {
      dateInfo.preferredMonths = months.map(m => m.toLowerCase());
    }

    // Extract specific date patterns
    const datePatterns = [
      { pattern: /\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g, format: 'MM/DD/YYYY' },
      { pattern: /\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g, format: 'YYYY-MM-DD' },
      { pattern: /\b(\d{1,2})\s+(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{4})\b/gi, format: 'DD Month YYYY' }
    ];

    for (const { pattern, format } of datePatterns) {
      let match;
      while ((match = pattern.exec(message)) !== null) {
        try {
          let date: Date;
          if (format === 'MM/DD/YYYY') {
            date = new Date(parseInt(match[3]), parseInt(match[1]) - 1, parseInt(match[2]));
          } else if (format === 'YYYY-MM-DD') {
            date = new Date(parseInt(match[1]), parseInt(match[2]) - 1, parseInt(match[3]));
          } else if (format === 'DD Month YYYY') {
            const monthNames = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
            const monthIndex = monthNames.indexOf(match[2].toLowerCase());
            date = new Date(parseInt(match[3]), monthIndex, parseInt(match[1]));
          } else {
            continue;
          }
          
          if (!dateInfo.start || date < dateInfo.start) {
            dateInfo.start = date;
          }
          if (!dateInfo.end || date > dateInfo.end) {
            dateInfo.end = date;
          }
        } catch (e) {
          // Invalid date, continue
        }
      }
    }

    // Extract flexibility indicators
    if (/flexible|any time|whenever|open to/.test(message.toLowerCase())) {
      dateInfo.flexible = true;
    }

    return Object.keys(dateInfo).length > 0 ? dateInfo : null;
  }

  private extractTravelers(message: string): any {
    const travelers: any = { adults: 1, children: 0, ages: [] };

    if (/\b(solo|alone|by myself|just me)\b/i.test(message)) {
      travelers.adults = 1;
      return travelers;
    }

    if (/\b(couple|two of us|my partner|my spouse|my husband|my wife)\b/i.test(message)) {
      travelers.adults = 2;
      return travelers;
    }

    const familyMatch = message.match(/\b(?:family|kids?|children)\b/i);
    if (familyMatch) {
      travelers.adults = 2;
      const kidMatch = message.match(/(\d+)\s*(?:kids?|children)/i);
      if (kidMatch) {
        travelers.children = parseInt(kidMatch[1]);
      } else {
        travelers.children = 1;
      }
      return travelers;
    }

    const groupMatch = message.match(/(\d+)\s*(?:people|friends|of us)/i);
    if (groupMatch) {
      travelers.adults = parseInt(groupMatch[1]);
      return travelers;
    }

    return null;
  }

  private extractBudget(message: string): any {
    const budget: any = { currency: 'USD' };

    const amountPattern = /\$?(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/g;
    const amounts = message.match(amountPattern);
    if (amounts) {
      const numericAmounts = amounts.map(a => parseFloat(a.replace(/[$,]/g, '')));
      budget.amount = Math.max(...numericAmounts);
    }

    if (/\b(budget|cheap|affordable|low.cost)\b/i.test(message)) {
      budget.flexibility = 'strict';
    } else if (/\b(luxury|premium|high.end|expensive)\b/i.test(message)) {
      budget.flexibility = 'unlimited';
    } else if (/\b(flexible|around|approximately|roughly)\b/i.test(message)) {
      budget.flexibility = 'flexible';
    }

    return Object.keys(budget).length > 1 ? budget : null;
  }

  private extractPreferences(message: string): any {
    const preferences: any = { activities: [], accommodation: [], transportation: [], dining: [] };

    const activityKeywords = {
      'adventure': ['adventure', 'hiking', 'climbing', 'extreme', 'adrenaline'],
      'culture': ['culture', 'museum', 'history', 'art', 'heritage', 'traditional'],
      'relaxation': ['relax', 'spa', 'beach', 'peaceful', 'quiet', 'calm'],
      'nightlife': ['nightlife', 'bars', 'clubs', 'party', 'entertainment'],
      'food': ['food', 'cuisine', 'restaurant', 'dining', 'culinary', 'local food']
    };

    Object.entries(activityKeywords).forEach(([category, keywords]) => {
      if (keywords.some(keyword => message.toLowerCase().includes(keyword))) {
        preferences.activities.push(category);
      }
    });

    const accommodationKeywords = {
      'hotel': ['hotel', 'resort'],
      'hostel': ['hostel', 'backpacker'],
      'airbnb': ['airbnb', 'apartment', 'rental'],
      'luxury': ['luxury', 'five star', '5 star', 'premium']
    };

    Object.entries(accommodationKeywords).forEach(([type, keywords]) => {
      if (keywords.some(keyword => message.toLowerCase().includes(keyword))) {
        preferences.accommodation.push(type);
      }
    });

    return Object.values(preferences).some((arr: any) => Array.isArray(arr) && arr.length > 0) ? preferences : null;
  }

  private extractSpecialRequirements(message: string): string[] {
    const requirements: string[] = [];
    
    const specialNeedsKeywords = [
      'wheelchair', 'disability', 'accessible', 'mobility',
      'allergy', 'allergic', 'dietary', 'vegetarian', 'vegan', 'gluten-free',
      'medical', 'medication', 'condition'
    ];

    specialNeedsKeywords.forEach(keyword => {
      if (message.toLowerCase().includes(keyword)) {
        requirements.push(keyword);
      }
    });

    return requirements;
  }

  private extractTripType(message: string): string | null {
    const tripTypes = {
      'honeymoon': ['honeymoon', 'romantic getaway', 'romantic trip'],
      'family': ['family trip', 'family vacation', 'with kids', 'children'],
      'business': ['business trip', 'work travel', 'conference', 'meeting'],
      'adventure': ['adventure', 'hiking', 'trekking', 'extreme sports'],
      'relaxation': ['relaxing', 'spa', 'wellness', 'peaceful'],
      'cultural': ['cultural', 'heritage', 'history', 'museums'],
      'beach': ['beach', 'seaside', 'coastal', 'tropical'],
      'city': ['city break', 'urban', 'metropolitan', 'sightseeing'],
      'nature': ['nature', 'wildlife', 'national park', 'outdoors']
    };

    for (const [type, keywords] of Object.entries(tripTypes)) {
      if (keywords.some(keyword => message.includes(keyword))) {
        return type;
      }
    }
    return null;
  }

  determineIntent(message: string): string {
    const lowerMessage = message.toLowerCase();
    
    if (/\b(hi|hello|hey|greetings)\b/.test(lowerMessage)) {
      return 'greeting';
    }
    
    if (/\b(plan|planning|trip|travel|vacation|holiday)\b/.test(lowerMessage)) {
      return 'trip_planning';
    }
    
    if (/\b(book|booking|reserve|reservation)\b/.test(lowerMessage)) {
      return 'booking';
    }
    
    if (/\b(change|modify|update|different)\b/.test(lowerMessage)) {
      return 'modification';
    }
    
    if (/\b(cost|price|budget|expensive|cheap)\b/.test(lowerMessage)) {
      return 'budget_inquiry';
    }
    
    return 'general_inquiry';
  }
}