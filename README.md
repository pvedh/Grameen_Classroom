# 🎓 Grameen Classroom

## AI-Powered Adaptive Learning & Educational Resource Recommendation Platform

Grameen Classroom is a full-stack, AI-powered adaptive learning platform designed to help students discover educational resources based on their class, subjects, learning goals, learning pace, language, learning history, and assessment performance.

Instead of simply providing a collection of resources, Grameen Classroom continuously uses student activity and assessment performance to personalize the learning journey.

---

## ✨ Key Features

### 👤 Student Profiles

Students can maintain personalized profiles containing:
- Name
- Class / Grade
- Subjects
- Learning goals
- Preferred language
- Learning pace
- Academic interests

---

## 🤖 AI-Powered Recommendations

Grameen Classroom uses semantic embeddings combined with a hybrid recommendation algorithm.

### AI Model

**`Xenova/all-MiniLM-L6-v2`**

The model generates semantic embeddings for student requirements and educational resources.

The recommendation engine combines:

```text
Semantic Similarity
        +
Class Match
        +
Subject Match
        +
Goal Match
        +
Language Match
        +
Learning Pace
        +
Learning History
        +
Quiz Performance
        +
Weak Topic Detection
        +
Resource Quality
        ↓
Hybrid Recommendation Score
```

Recommendations can also explain why a resource was selected.

---

# 🗺️ AI Adaptive Learning Roadmap

The platform generates a personalized learning roadmap based on the student's goal, subjects, and current performance.

```text
Student Goal
     ↓
Initial AI Roadmap
     ↓
Learning Resources
     ↓
Quiz / Assessment
     ↓
Performance Analysis
     ↓
Weak Topic Detection
     ↓
Roadmap Update
     ↓
Improved Recommendations
     ↺
```

---

# 📚 Educational Resources

## 📘 NCERT

The platform includes NCERT textbooks for **Classes I–XII**.

Students can:
- Filter by class
- Filter by subject
- Select language
- Open official NCERT textbook pages
- Download complete books where officially available

## 🎥 YouTube

Educational videos can be displayed directly inside Grameen Classroom.

Workflow:

```text
Student Topic
     ↓
YouTube Search
     ↓
Candidate Educational Videos
     ↓
Relevance + Student Profile + Engagement
     ↓
Hybrid Ranking
     ↓
Selected Video
     ↓
Embedded in Grameen Classroom
```

Results are cached to reduce unnecessary API requests. If YouTube is unavailable or rate-limited, cached results and other resources can still be used.

## 🌐 Open Educational Resources

Supported sources can include:
- Open Library
- Open Textbook Library
- OpenStax
- MIT OpenCourseWare
- Project Gutenberg
- Internet Archive
- Internal educational resources

---

# 🧠 AI Quiz & Assessment

Students can select a subject before taking a quiz.

Features:
- Subject selection
- Mixed-subject quizzes
- Multiple-choice questions
- Difficulty-aware question selection
- Score calculation
- Question-level feedback
- Strong/weak topic detection
- Performance tracking

Quiz results feed into the recommendation and roadmap systems.

---

# 📊 Student Progress

The Progress section tracks:
- Resources viewed
- Resources completed
- Downloads
- Quiz attempts
- Quiz scores
- Study time
- Subject progress
- Overall progress
- Learning streak
- XP
- Level
- Achievements
- Recent activities

Example:

```text
Mathematics       ████████████░  84%
Science           █████████░░░░  67%
English            ██████████░░  76%
Computer Science  █████████████  92%
```

---

# 📄 Downloadable Report Card

Students can download a PDF learning report containing:
- Student information
- Learning goal
- Overall performance
- Subject-wise performance
- Quiz statistics
- Resources viewed
- Resources completed
- Study activity
- XP and level
- Achievements
- Weak areas
- Recommended next steps

---

# 🎮 Gamification

Students earn XP through learning activities.

Example:

```text
Login                    +5 XP
View Resource           +10 XP
Download Resource       +15 XP
Complete Resource       +20 XP
Complete Quiz           +25 XP
```

The platform also supports levels, achievements, streaks, and daily missions.

Example badges:

```text
🔎 First Explorer
🧭 Curious Mind
📚 Resource Collector
🧠 Quiz Starter
🏆 Quiz Champion
✅ Finisher
🔥 Learning Streak
```

---

# ⚡ Data Saver Mode

Data Saver mode is designed for students with limited or slower internet connections.

When enabled:
- YouTube API requests are minimized
- Videos are not automatically loaded
- Textbooks and notes are prioritized
- Cached resources are preferred
- Images are loaded conservatively
- Animations are reduced

---

# 🎥 YouTube API Optimization

```text
Student Search
      ↓
Check Cache
   ↙       ↘
Found      Not Found
 ↓             ↓
Return     YouTube API
Cached          ↓
Result      Rank Videos
                ↓
              Cache
                ↓
             Return
```

If YouTube returns a quota/rate-limit error, cached videos and fallback educational resources are used.

---

# 🔐 Authentication & Security

The application uses:
- Email/password authentication
- bcrypt password hashing
- JWT access tokens
- JWT refresh tokens
- HttpOnly cookies
- Protected API routes
- Role-based authorization
- Helmet
- CORS
- Rate limiting
- Authentication rate limiting
- Request-size limits
- Input validation
- Environment-based secrets

Sensitive credentials must never be committed to GitHub.

---

# 🏗️ System Architecture

```text
                         STUDENT
                            │
                            ▼
                  ┌───────────────────┐
                  │ React + Vite      │
                  │ Frontend          │
                  └─────────┬─────────┘
                            │
                         REST API
                            │
                            ▼
                  ┌───────────────────┐
                  │ Node.js + Express │
                  │ Backend           │
                  └─────────┬─────────┘
                            │
          ┌─────────────────┼──────────────────┐
          │                 │                  │
          ▼                 ▼                  ▼
   ┌────────────┐   ┌───────────────┐   ┌─────────────┐
   │ MongoDB    │   │ AI Engine     │   │ Resource    │
   │ Atlas      │   │ Embeddings    │   │ Providers   │
   └────────────┘   │ + Ranking     │   └─────────────┘
                    └───────────────┘
                            │
                ┌───────────┼───────────┐
                ▼           ▼           ▼
             NCERT      YouTube       OER
```

---

# 🧩 Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Bootstrap
- Responsive UI

### Backend
- Node.js
- Express.js
- REST APIs
- JWT
- bcrypt
- Helmet
- CORS
- Rate Limiting

### Database
- MongoDB
- MongoDB Atlas
- Mongoose

### AI / ML
- Hugging Face Transformers.js
- `Xenova/all-MiniLM-L6-v2`
- Semantic embeddings
- Cosine similarity
- Hybrid recommendation algorithm
- Adaptive learning logic

### External Services
- YouTube Data API v3
- NCERT official resources
- Open Library
- Open Textbook Library
- OpenStax
- MIT OpenCourseWare
- Project Gutenberg
- Internet Archive

### Reporting & Analytics
- PDF generation
- Learning analytics
- Student activity tracking
- Assessment analytics

---

# 📁 Project Structure

```text
grameen-classroom/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── utils/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── server.js
│   ├── package.json
│   └── .env.example
│
├── README.md
└── .gitignore
```

---

# ⚙️ Local Installation

## Prerequisites

- Node.js 20+
- npm
- MongoDB or MongoDB Atlas
- Git

## 1. Clone

```bash
git clone https://github.com/YOUR_USERNAME/grameen-classroom.git
cd grameen-classroom
```

## 2. Backend

```bash
cd server
npm install
```

Create `server/.env`:

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/classroom
JWT_ACCESS_SECRET=your_long_random_access_secret
JWT_REFRESH_SECRET=your_long_random_refresh_secret
CLIENT_URL=http://localhost:5173
YOUTUBE_API_KEY=your_youtube_api_key
```

Start:

```bash
npm run dev
```

Expected:

```text
MongoDB connected: classroom
API running on http://localhost:5001
```

## 3. Frontend

Open another terminal:

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5001/api
```

Start:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

---

# ☁️ Production Deployment

Recommended architecture:

```text
                 Internet
                    │
                    ▼
             ┌─────────────┐
             │   Vercel    │
             │ React/Vite  │
             └──────┬──────┘
                    │ HTTPS
                    ▼
             ┌─────────────┐
             │   Render    │
             │ Node/Express│
             └──────┬──────┘
                    │
                    ▼
             ┌─────────────┐
             │ MongoDB     │
             │ Atlas       │
             └─────────────┘
```

### Frontend

Deploy `client` to Vercel.

```env
VITE_API_URL=https://your-backend-domain/api
```

Build command:

```bash
npm run build
```

Output directory:

```text
dist
```

### Backend

Deploy `server` to Render or Railway.

Build:

```bash
npm ci
```

Start:

```bash
npm start
```

Production variables:

```env
NODE_ENV=production
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/classroom
JWT_ACCESS_SECRET=your_production_access_secret
JWT_REFRESH_SECRET=your_production_refresh_secret
CLIENT_URL=https://your-frontend-domain
YOUTUBE_API_KEY=your_youtube_api_key
```

Never commit production secrets to GitHub.

---

# 🔄 Complete Learning Workflow

```text
Student Registration
        ↓
Student Profile
        ↓
Learning Goal
        ↓
AI Roadmap
        ↓
Personalized Resources
        ↓
Textbook / Video / Notes
        ↓
Learning Activity Tracking
        ↓
AI Quiz
        ↓
Performance Analysis
        ↓
Weak Topic Detection
        ↓
Updated Roadmap
        ↓
Improved Recommendations
        ↓
XP + Badges + Progress
        ↓
Student Report Card
```

---

# 📈 Recommendation Workflow

```text
Student Profile
      +
Learning Goal
      +
Learning History
      +
Quiz Performance
      +
Weak Topics
      ↓
Semantic Embedding
      ↓
Resource Embeddings
      ↓
Semantic Similarity
      ↓
Hybrid Ranking
      ↓
Personalized Recommendations
```

---

# 🎯 Project Objectives

1. Provide personalized educational resources based on student requirements.
2. Use AI-based semantic matching to improve resource recommendations.
3. Generate adaptive learning roadmaps based on student goals and performance.
4. Track student learning activities and academic progress.
5. Improve student engagement through gamification.
6. Provide access to official and open educational resources.
7. Identify weak learning areas through assessments.
8. Continuously improve recommendations using learning feedback.
9. Support low-bandwidth learning through Data Saver mode.
10. Provide downloadable learning progress reports.

---

# 📊 AI Recommendation Evaluation

The recommendation engine can be evaluated using:

- Precision@K
- Recall@K
- NDCG@K
- Recommendation relevance
- Student satisfaction
- Resource completion rate
- Quiz performance improvement

A useful experiment is:

```text
Baseline
Keyword-based recommendations

              VS

Grameen Classroom
Hybrid semantic + profile + performance recommendations
```

Metrics should be collected from actual experiments rather than assumed.

---

# 🧪 Testing Checklist

Before deployment:

```text
✓ Registration
✓ Login
✓ Logout
✓ Token refresh
✓ Profile update
✓ AI recommendations
✓ AI roadmap
✓ NCERT resources
✓ YouTube resources
✓ OER resources
✓ Quiz subject selection
✓ Quiz scoring
✓ Question feedback
✓ Weak-topic detection
✓ Activity tracking
✓ Progress calculation
✓ XP and levels
✓ Streaks
✓ Badges
✓ Data Saver
✓ Report card PDF
✓ MongoDB Atlas
✓ Production API
✓ Production frontend
```

---

# 🌱 Future Enhancements

- Multilingual AI learning assistant
- Voice-based learning support
- Offline-first Progressive Web App
- More advanced recommendation models
- Knowledge graph-based learning paths
- Teacher analytics dashboard
- Parent progress dashboard
- Privacy-preserving personalization
- Advanced recommendation evaluation
- Dedicated AI inference service for large-scale deployment
- More comprehensive adaptive question generation

---

# 🏆 Why Grameen Classroom?

Traditional educational platforms often provide large collections of resources without adapting sufficiently to individual learners.

Grameen Classroom focuses on the complete learning cycle:

> **Discover → Learn → Practice → Assess → Analyze → Adapt → Improve**

The platform combines educational resources, AI personalization, adaptive assessment, analytics, and gamification to create a more engaging and personalized learning experience.

---

# 💡 Core Innovation

The core innovation is the **closed-loop adaptive learning system**:

```text
Learn
  ↓
Measure
  ↓
Analyze
  ↓
Identify Weakness
  ↓
Adapt Roadmap
  ↓
Recommend Better Resources
  ↓
Reward Progress
  ↺
```

This makes Grameen Classroom more than a traditional resource-search platform. It continuously uses learning feedback to personalize the student's next learning activity.

---

# 👨‍💻 Academic Project

**Project Name:** Grameen Classroom

**Project Type:** B.Tech Final Year Project

**Domain:** Artificial Intelligence, Adaptive Learning, Full-Stack Web Development

**Primary Technologies:**

- React.js
- Node.js
- Express.js
- MongoDB
- Transformers.js
- AI Recommendation Engine
- REST APIs

---

# 📜 License

This project is developed for academic and educational purposes.

External educational resources remain the property of their respective publishers and providers. Users should access, download, and use external resources according to the terms and licenses of the respective source websites.

---

# 🌍 Project Vision

> **Making quality education more accessible, personalized, engaging, and adaptive for every learner.**
