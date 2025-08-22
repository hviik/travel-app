# Technical Architecture Document
## Usha Travel Platform

### System Overview
Modern web application built with Next.js, featuring AI-powered conversational interface, real-time data integration, and scalable cloud infrastructure.

### Technology Stack

#### Frontend
- **Framework**: Next.js 14 (React 18)
- **Styling**: Tailwind CSS + CSS Modules
- **State Management**: Zustand
- **UI Components**: Headless UI + Custom components
- **Chat Interface**: Custom WebSocket implementation
- **Maps**: Google Maps API
- **Media**: Next.js Image optimization

#### Backend
- **Runtime**: Node.js with Next.js API routes
- **Database**: PostgreSQL (Primary) + Redis (Cache)
- **Authentication**: NextAuth.js
- **AI/NLP**: OpenAI GPT-4 API
- **File Storage**: AWS S3
- **Email**: SendGrid API

#### External APIs
- **Travel Data**: Amadeus API, Booking.com API
- **Activities**: GetYourGuide API, Viator API
- **Social Media**: YouTube Data API, Instagram Basic Display
- **Payments**: Stripe (future premium features)

#### Infrastructure
- **Hosting**: Vercel (Frontend) + AWS (Backend services)
- **CDN**: Vercel Edge Network
- **Monitoring**: Vercel Analytics + Sentry
- **CI/CD**: GitHub Actions

### Database Schema

```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE,
  name VARCHAR(255),
  provider VARCHAR(50),
  provider_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Conversations table
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  session_id VARCHAR(255),
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Itineraries table
CREATE TABLE itineraries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES conversations(id),
  title VARCHAR(255),
  destination VARCHAR(255),
  start_date DATE,
  end_date DATE,
  traveler_count INTEGER,
  preferences JSONB,
  days_plan JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Bookings table (for tracking affiliate clicks)
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_id UUID REFERENCES itineraries(id),
  provider VARCHAR(100),
  booking_type VARCHAR(50),
  external_id VARCHAR(255),
  amount DECIMAL(10,2),
  commission DECIMAL(10,2),
  status VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);
```

### API Architecture

#### Core Endpoints
```
POST /api/chat/message          # Process chat messages
GET  /api/itinerary/:id         # Get itinerary details
PUT  /api/itinerary/:id         # Update itinerary
POST /api/itinerary/export      # Export to PDF
GET  /api/activities/:location  # Get activities for location
GET  /api/hotels/:location      # Get hotels for location
POST /api/auth/login           # User authentication
```

#### Chat Processing Flow
1. User message → WebSocket → Message queue
2. NLP processing → Intent extraction
3. API calls to travel providers
4. Response generation → User interface update

### Security Considerations

#### Data Protection
- JWT tokens for authentication
- API rate limiting (100 requests/minute)
- Input sanitization and validation
- HTTPS enforcement
- CORS configuration

#### Privacy Compliance
- GDPR compliant data handling
- User consent management
- Data retention policies (2 years)
- Right to deletion implementation

### Performance Optimization

#### Frontend
- Next.js SSR/SSG for SEO
- Image optimization and lazy loading
- Code splitting and dynamic imports
- Service worker for offline functionality

#### Backend
- Redis caching for API responses (TTL: 1 hour)
- Database query optimization
- CDN for static assets
- API response compression

#### Monitoring
- Real-time error tracking (Sentry)
- Performance monitoring (Vercel Analytics)
- API response time tracking
- User behavior analytics

### Deployment Strategy

#### Development Environment
```bash
npm run dev          # Local development
npm run test         # Run test suite
npm run build        # Production build
npm run start        # Production server
```

#### Production Deployment
- Automated deployment via Vercel
- Environment variable management
- Database migrations
- Health checks and rollback procedures

### Scalability Plan

#### Phase 1: MVP (0-1K users)
- Single Vercel deployment
- Shared PostgreSQL instance
- Basic Redis cache

#### Phase 2: Growth (1K-10K users)
- Database read replicas
- Dedicated Redis cluster
- API rate limiting implementation

#### Phase 3: Scale (10K+ users)
- Microservices architecture
- Load balancing
- Database sharding
- Advanced caching strategies

### Integration Specifications

#### Travel APIs
```javascript
// Example API integration
const getHotels = async (location, dates) => {
  const response = await fetch('/api/booking/hotels', {
    method: 'POST',
    body: JSON.stringify({
      destination: location,
      checkin: dates.start,
      checkout: dates.end,
      adults: travelerCount
    })
  });
  return response.json();
};
```

#### AI Chat Processing
```javascript
// Chat message processing
const processMessage = async (message, context) => {
  const response = await openai.chat.completions.create({
    model: "gpt-4",
    messages: [
      { role: "system", content: TRAVEL_ASSISTANT_PROMPT },
      { role: "user", content: message }
    ],
    functions: TRAVEL_FUNCTIONS,
    temperature: 0.7
  });
  return response.choices[0].message;
};
```

### Testing Strategy

#### Unit Tests
- Component testing with Jest + React Testing Library
- API endpoint testing
- Utility function testing

#### Integration Tests
- End-to-end user flows with Playwright
- API integration testing
- Database operation testing

#### Performance Tests
- Load testing with Artillery
- API response time benchmarks
- Frontend performance audits

---

**Document Version**: 1.0  
**Last Updated**: January 2025  
**Owner**: Engineering Team