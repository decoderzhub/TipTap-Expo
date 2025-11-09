# TipTap

**Every tap counts**

TipTap is a social platform for families to share educational milestones and receive contributions for their children's future. Built with React Native and Expo, TipTap combines the engaging experience of social media with meaningful support for children's education savings.

## Features

### Core Functionality

- **Milestone Feed** - TikTok-style vertical scrolling feed showcasing children's achievements and special moments
- **Social Engagement** - Like, comment, and contribute to milestones directly from the feed
- **Family Profiles** - Manage children, track savings goals, and share achievements
- **Discover Families** - Find and follow families to stay updated on their educational journey
- **Contributions** - Support children's education through direct contributions, recurring gifts, or special occasion gifts
- **Educational Savings** - Integration with 529 plans and educational savings tracking
- **Analytics** - View contribution history and savings progress

### Technical Features

- **Authentication** - Secure email/password authentication via Supabase
- **Real-time Updates** - Live feed updates and engagement metrics
- **Offline Support** - AsyncStorage for local data persistence
- **Beautiful Animations** - Smooth transitions using React Native Reanimated
- **Responsive Design** - Optimized for iOS, Android, and web platforms

## Tech Stack

- **Framework**: [Expo](https://expo.dev/) v54
- **Language**: TypeScript
- **UI Library**: React Native
- **Navigation**: Expo Router (file-based routing)
- **Backend**: Supabase
- **Authentication**: Supabase Auth
- **Styling**: StyleSheet API with Linear Gradients
- **Animations**: React Native Reanimated
- **Icons**: Expo Vector Icons, Lucide React Native

## Project Structure

```
TipTap-Expo/
├── app/                          # File-based routing
│   ├── (auth)/                   # Authentication screens
│   │   ├── login.tsx
│   │   └── signup.tsx
│   ├── (tabs)/                   # Main app screens
│   │   ├── index.tsx             # Milestone feed
│   │   ├── discover.tsx          # Family discovery
│   │   ├── contribute.tsx        # Contribution hub
│   │   ├── profile.tsx           # Family profile
│   │   └── notifications.tsx
│   ├── _layout.tsx               # Root layout
│   └── index.tsx                 # Entry point with auth routing
├── components/                   # Reusable components
│   ├── MilestoneCard.tsx
│   ├── FamilyProfileCard.tsx
│   ├── ActionButton.tsx
│   ├── Plan529Card.tsx
│   └── FloridaPrepaidAdvisor.tsx
├── contexts/                     # React contexts
│   └── AuthContext.tsx
├── hooks/                        # Custom hooks
│   └── useFrameworkReady.ts
└── lib/                          # Utilities and configs
    └── supabase.ts
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (Mac only) or Android Studio for mobile development

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/TipTap-Expo.git
cd TipTap-Expo
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env` file in the root directory with your Supabase credentials:
```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Start the development server:
```bash
npm run dev
```

### Development Scripts

- `npm run dev` - Start Expo development server (with telemetry disabled)
- `npm run build:web` - Build for web deployment
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

## Database Schema

The app uses Supabase with the following main tables:

- **families** - Family profiles and information
- **children** - Child profiles with savings goals
- **milestones** - Educational achievements and moments
- **contributions** - Financial contributions to children's savings
- **likes** - User engagement with milestones
- **comments** - Comments on milestones

## Key Features Breakdown

### Milestone Feed
The main feed provides a TikTok-style experience where users can:
- Scroll through children's milestones vertically
- View photos, videos, and descriptions of achievements
- Like and comment on milestones
- Make direct contributions
- Navigate to child-specific milestone views

### Profile Management
Family profiles include:
- Family information and bio
- Multiple child profiles with individual savings goals
- Savings progress tracking
- Milestone gallery
- Analytics and contribution history

### Contribution System
Support children's education through:
- One-time contributions
- Recurring monthly gifts
- Special occasion gifts (birthdays, graduations)
- Integration with 529 plans
- Contribution history tracking

### Discover & Connect
Find and follow families:
- Browse family profiles
- View children and savings goals
- Follow families to see their milestones
- Vertical scrolling discovery feed

## Platform Support

- **iOS**: Full support with native features
- **Android**: Full support with native features
- **Web**: Responsive web version with Metro bundler

## Architecture Highlights

### File-Based Routing
TipTap uses Expo Router for intuitive file-based routing:
- `(auth)` group for authentication screens
- `(tabs)` group for main app navigation
- Protected routes with automatic auth redirection

### Authentication Flow
- Initial redirect based on auth state
- Secure token management via Supabase
- Automatic session persistence
- Protected routes with auth context

### State Management
- React Context for authentication state
- Local component state with hooks
- Supabase real-time subscriptions for live updates

## Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Acknowledgments

- Built with [Expo](https://expo.dev/)
- Powered by [Supabase](https://supabase.com/)
- Icons by [Expo Vector Icons](https://icons.expo.fyi/) and [Lucide](https://lucide.dev/)
- Inspired by the mission to make education savings accessible and social

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

**TipTap** - Empowering families to invest in their children's educational future, one tap at a time.
