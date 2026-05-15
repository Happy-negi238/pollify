# 🗳️ Pollify - Real-Time Polling Application

A modern, full-stack polling application built with React, TypeScript, and Node.js, TanStack router, React hook form, socket.io. Create, share, and vote on polls in real-time with support for public and private polls.

## ✨ Features

- **User Authentication**: Sign up, sign in, and secure logout functionality
- **Create Polls**: Design custom polls with multiple answer options
- **Real-Time Voting**: Live vote updates using Socket.io
- **Poll Visibility**: Choose between public and private polls
- **Vote Tracking**: One-vote-per-user enforcement (permanent for private polls)
- **Responsive Design**: Modern UI with Tailwind CSS
- **Google OAuth Integration**: Sign in with Google
- **Protected Routes**: Secure API endpoints with JWT authentication

## 🛠️ Tech Stack

### Frontend
- **React** 19 - UI framework
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **TanStack React Router** - Advanced routing
- **Tailwind CSS** - Styling
- **Socket.io Client** - Real-time communication
- **React Hook Form** - Form management

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **MongoDB** - Database (via Mongoose)
- **Socket.io** - WebSocket library
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Google Auth Library** - OAuth integration

## 📋 Prerequisites

Before you begin, ensure you have:
- **Node.js** (v16 or higher)
- **npm** or **yarn** package manager
- **MongoDB** (local or cloud instance)
- **Docker** (optional, for containerization)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd polling
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file in the root directory:

```env
VITE_SERVER_URL=http://localhost:8080
MONGODB_URI=mongodb://localhost:27017/polling
JWT_SECRET=your_secret_key_here
GOOGLE_CLIENT_ID=your_google_client_id
```

### 4. Start the Application

**Development Mode (with both frontend and backend):**

```bash
# Terminal 1 - Start frontend dev server
npm run dev

# Terminal 2 - Start backend server
npm run server
```

**Production Build:**

```bash
npm run build
npm run preview
```

### 5. Using Docker

```bash
docker-compose up
```

## 📁 Project Structure

```
polling/
├── src/
│   ├── components/          # React components
│   │   ├── Navbar.tsx      # Navigation component
│   │   └── auth/           # Authentication components
│   ├── routes/             # Page routes
│   │   ├── index.tsx       # Home page
│   │   ├── createpoll.tsx  # Create poll page
│   │   └── pollDetails.tsx # Poll details page
│   ├── module/             # Backend logic
│   │   ├── admin/          # Admin routes & auth
│   │   ├── poll/           # Poll routes & controllers
│   │   └── middleware/     # Express middleware
│   ├── common/             # Shared utilities
│   │   └── config/         # Database config
│   └── main.tsx            # App entry point
├── server.ts               # Express server
├── vite.config.ts          # Vite configuration
├── tsconfig.json           # TypeScript configuration
└── package.json            # Dependencies

```

## 🔑 Key Features in Detail

### Authentication
- Google OAuth integration
- JWT-based authentication
- Secure logout with token removal

### Polling
- Create polls with custom questions and answers
- Set poll visibility (public/private)
- Set poll duration
- Track votes in real-time using WebSockets

### Vote Management
- One vote per user enforcement
- Real-time vote updates across connected clients

## 📝 Available Scripts

```bash
# Start development server
npm run dev

# Start backend server with watch mode
npm run server

# Build for production
npm run build

# Preview production build
npm run preview

# Run ESLint
npm run lint
```

## 🔐 Security Features

- **JWT Authentication**: Secure API endpoints
- **Password Hashing**: bcryptjs for secure password storage
- **CORS Support**: Controlled cross-origin requests
- **Protected Routes**: Authenticated endpoints require valid tokens

## 💬 Real-Time Updates

Socket.io is used for real-time vote updates. When a user votes on a poll, all connected clients receive instant updates without needing to refresh.

## 🐛 Troubleshooting

**Port Already in Use**
```bash
# Change port in server.ts or vite.config.ts
```

**MongoDB Connection Error**
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env`

**Frontend Can't Connect to Backend**
- Verify `VITE_SERVER_URL` matches backend URL
- Check CORS settings in server configuration


---

