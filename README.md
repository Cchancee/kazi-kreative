# Kazi Kreative - E-Learning & Career Guidance Platform

A unified platform that combines interactive e-learning with professional career guidance, all in one place.

## Deliverables

**Demo video**: [video link](https://drive.google.com/file/d/1N5VfrQJZsLbvRHYH7b555tOH9uqoZe3R/view?usp=drive_link)

**Github Repository**: [repo link](https://github.com/Cchancee/kazi-kreative)


## Features

### E-Learning Side
- **Interactive Course Learning**: Engaging lessons with videos, text content, and quizzes
- **Tree Progression Visualization**: Visual progression through courses with chapter-based structure
- **Gamification System**:
  - XP Points: Earn experience points for completing lessons
  - Level System: Progress through levels as you learn
  - Streaks: Maintain daily learning streaks
  - Badges & Achievements: Unlock badges for milestones
  - Global Leaderboard: Compete with learners worldwide
- **Course Variety**: Multiple subjects with structured learning paths

### Career Guidance Side
- **Professional Profile**: Build your professional identity and portfolio
- **Portfolio Builder**: Showcase completed courses and projects
- **Skills Management**: List and endorse skills learned
- **Job Recommendations**: Discover opportunities matching your skills
- **Experience Timeline**: Track your learning and career journey
- **Skill Endorsements**: Get endorsed by connections for credibility

### User Experience
- **Theme Support**: Dark mode and light mode support
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Intuitive Navigation**: Easy switching between e-learning and career sections
- **Real-time Updates**: Synchronized progress and achievements

## Tech Stack

### Frontend
- **Framework**: Next.js 16 (App Router)
- **UI Framework**: React 19.2
- **Styling**: Tailwind CSS v4
- **Component Library**: shadcn/ui
- **Theme**: next-themes with Tailwind CSS

### Backend & Database
- **Backend**: Firebase Functions (TypeScript)
- **Database**: Firebase Firestore (Real-time Database)
- **Authentication**: Firebase Auth (Email/Password)
- **Storage**: Firebase Storage (for course materials and user information)

### Deployment
- **Frontend**: Vercel
- **Backend**: Firebase Functions
- **Database**: Firebase Firestore

## Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn
- Firebase Account with a new project

### 1. Clone the Repository

```bash
git clone <repository-url>
cd kazi-kreative
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable the following services:
   - **Authentication**: Enable Email/Password authentication
   - **Firestore Database**: Create a database in production mode
   - **Storage**: Enable Cloud Storage
   - **Functions**: Enable Cloud Functions (for backend logic)

4. Get your Firebase configuration:
   - Go to Project Settings → Your apps → Web app
   - Copy the configuration values

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory with your Firebase credentials:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 5. Setup Firestore Collections

Run the setup script to initialize Firestore collections:

```bash
npm run setup:firebase
```

Or manually create these collections in Firebase Console:
- `users` - User profiles and progress
- `courses` - Course catalog
- `enrollments` - User course enrollments
- `lessons` - Course lessons and content
- `achievements` - Badge definitions
- `userAchievements` - User unlocked badges
- `portfolio` - User portfolio items
- `skills` - User skills
- `endorsements` - Skill endorsements
- `jobListings` - Available job opportunities

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Authentication Flow

The app uses Firebase Authentication with email/password:

1. New users sign up with email and password
2. Existing users log in with credentials
3. Authentication state is managed via AuthContext
4. Protected routes redirect unauthenticated users to login
5. User data is synced with Firestore

## Database Schema

### Users Collection
```typescript
{
  uid: string              // Firebase UID
  email: string
  fullName: string
  headline: string
  bio: string
  avatar: string          // URL to profile image
  xp: number              // Total XP earned
  level: number           // Current level
  streak: number          // Current learning streak
  lastActiveDate: string
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

### Courses Collection
```typescript
{
  id: string
  title: string
  description: string
  category: string
  level: 'beginner' | 'intermediate' | 'advanced'
  duration: number        // in hours
  image: string          // Course thumbnail
  chapters: Chapter[]
}
```

### Enrollments Collection
```typescript
{
  userId: string
  courseId: string
  enrolledAt: Timestamp
  progress: number       // 0-100
  status: 'active' | 'completed' | 'paused'
  completedAt?: Timestamp
}
```

## Features Implementation

### Gamification
- **XP System**: Award XP for completing lessons, quizzes, and projects
- **Leveling**: Auto-calculate level based on total XP
- **Streaks**: Track consecutive days of learning activity
- **Badges**: Unlock achievements for specific milestones
- **Leaderboard**: Real-time ranking based on XP and engagement

### Portfolio
- **Course Display**: Show completed courses with certificates
- **Projects**: Showcase course projects and work samples
- **Timeline**: Visual progression of learning journey
- **Public Sharing**: Share portfolio link with potential employers

### Skill Endorsements
- **Skill Management**: Add and manage professional skills
- **Endorsements**: Receive endorsements from connections
- **Visibility**: Display top endorsed skills on profile

## Customization

### Color Scheme
The app uses a green (#1B7F5E) and orange (#FF9500) color scheme as the primary colors:

```css
:root {
  --primary: oklch(0.42 0.125 161.36);    /* Green */
  --secondary: oklch(0.63 0.215 31.28);   /* Orange */
}
```

### Courses & Content
Add courses by creating documents in the `courses` collection with the structure defined in the Database Schema section.

## Development

### Available Scripts

```bash
# Development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Setup Firebase locally
npm run setup:firebase
```

## API Integration

The app integrates with Firebase services:
- **Authentication API**: User registration and login
- **Firestore API**: Real-time database operations
- **Storage API**: File uploads for profiles and course materials
- **Cloud Functions**: Server-side logic for complex operations

## Security Considerations

- All environment variables are stored securely
- Firestore security rules restrict access to user's own data
- Authentication is required for most features
- Sensitive operations are protected with server-side validation
- CORS headers are configured for secure requests

## Performance Optimization

- Image optimization with Next.js Image component
- Code splitting and lazy loading
- CSS-in-JS with Tailwind for minimal bundle
- Server-side rendering for faster initial load
- Firestore caching and indexing

## Troubleshooting

### Firebase Connection Issues
- Ensure all environment variables are correctly set
- Check Firebase project is active and services are enabled
- Verify Firestore security rules allow access

### Authentication Errors
- Clear browser cookies and local storage
- Check email/password are correct
- Ensure user account exists in Firebase

### Course Loading Issues
- Verify courses collection exists in Firestore
- Check course documents have required fields
- Ensure user has enrollment document for course


## Roadmap

- [ ] Video streaming integration
- [ ] Real-time multiplayer quizzes
- [ ] AI-powered course recommendations
- [ ] Certificate generation and verification
- [ ] Integration with LinkedIn
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Peer learning communities

---

**Kazi Kreative** - Learn, Grow, and Build Your Future 
