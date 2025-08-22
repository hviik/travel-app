# Usha Travel - AI-Powered Travel Planning Platform

A conversational travel planning platform that uses AI chatbot technology to create personalized itineraries through natural language interaction.

## Features

- 🤖 **AI-Powered Chat Interface** - Natural conversation with OpenAI GPT
- ⚡ **Instant Itinerary Generation** - Get personalized travel plans in seconds
- 🎯 **Smart Recommendations** - Tailored suggestions based on preferences
- 📱 **Mobile-First Design** - Optimized for all devices
- 🌍 **Guest Mode** - Full functionality without registration

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd usha-travel
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` and add your OpenAI API key:
```
OPENAI_API_KEY=your_openai_api_key_here
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
usha-travel/
├── components/          # React components
│   ├── LandingPage.tsx  # Main landing page
│   ├── ChatInterface.tsx # Chat UI component
│   └── LoginForm.tsx    # Authentication form
├── pages/               # Next.js pages
│   ├── api/chat/        # Chat API endpoints
│   ├── index.tsx        # Home page
│   ├── chat.tsx         # Chat interface page
│   └── login.tsx        # Login page
├── store/               # State management
│   └── chatStore.ts     # Chat state with Zustand
├── styles/              # CSS modules
└── public/              # Static assets
```

## Usage

1. **Start Planning**: Visit the homepage and describe your travel plans
2. **Chat Naturally**: Tell the AI about your destination, dates, and preferences
3. **Get Recommendations**: Receive personalized itinerary suggestions
4. **Refine Plans**: Continue chatting to customize your trip

## Technology Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: CSS Modules
- **State Management**: Zustand
- **AI Integration**: OpenAI GPT-3.5-turbo
- **Deployment**: Vercel

## Development Roadmap

### Phase 1: MVP ✅
- [x] Basic chat interface
- [x] OpenAI integration
- [x] Landing page
- [x] State management

### Phase 2: Enhancement (In Progress)
- [ ] Itinerary generation and display
- [ ] Travel API integrations (hotels, flights)
- [ ] User authentication
- [ ] Data persistence

### Phase 3: Advanced Features
- [ ] Social media content integration
- [ ] PDF export functionality
- [ ] Booking affiliate links
- [ ] Mobile app