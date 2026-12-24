# 💬 LeChat — Full-Stack Real-Time Social, Messaging & AI Platform

![Next.js](https://img.shields.io/badge/Next.js-16.4-black?logo=next.js)
![React](https://img.shields.io/badge/React-19.3-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript)
![Node.js](https://img.shields.io/badge/Express-5.3-000000?logo=express)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma-2D3748?logo=prisma)
![Redis](https://img.shields.io/badge/Redis-ioredis-DC382D?logo=redis)
![Socket.io](https://img.shields.io/badge/Socket.io-4.8-010101?logo=socket.io)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker)

**LeChat** is a full-stack social networking and real-time communication application engineered for low-latency messaging, audio/video calling, short-form video reels, social feeds, and integrated AI assistance. Designed with production-oriented patterns including Redis caching, JWT-authenticated WebSockets, relational database transactions, schema validation, and Dockerized deployment.

## 🌐 Live Demo

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20App-00C7B7?style=for-the-badge&logo=vercel&logoColor=white)](https://le-chat-lac.vercel.app)
[![Backend API](https://img.shields.io/badge/Backend%20API-Live-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://lechat-vl67.onrender.com)
[![GitHub](https://img.shields.io/badge/GitHub-Repo-181717?style=for-the-badge&logo=github)](https://github.com/faria-rashid-ananna65/LeChat)

### 🔑 Demo Account
- **Email:** `demo1@.com`
- **Password:** `demo@123`
*(Note: The backend is hosted on a free tier and may take ~30–50 seconds to wake up on the first request.)*


Website Screenshots
![Homepage Screenshot](./screenshot/Feed.png)
![Registerpage Screenshot](./screenshot/Register.png)
![Requestpage Screenshot](./screenshot/Request.png)
![Searchpage Screenshot](./screenshot/Search.png)
![Ai_chatpage Screenshot](./screenshot/Ai_chat.png)
![Chatpage Screenshot](./screenshot/Chat.png)
![Edit_profilepage Screenshot](./screenshot/Edit_profile.png)

---

## ✨ Key Features

- **🔐 Authentication & Security**
  - User registration, login, logout, profile retrieval, and updates (name, username, image, password)
  - Password hashing with `bcryptjs` and stateless JWT authentication
  - Request payload validation with `zod`, security headers via `helmet`, and CORS configuration
- **💬 Real-Time Messaging (1-on-1 & Group Chats)**
  - Direct conversations and multi-user group chats with admin metadata
  - Instant message delivery and live sidebar previews via **Socket.io** rooms
  - Online/offline user presence tracking powered by **Redis** sets (`online_users`)
  - Transactional message persistence and conversation timestamp updates in **PostgreSQL**
- **📞 Audio & Video Calling**
  - Real-time 1-on-1 and group audio/video calls powered by **ZegoCloud** (`@zegocloud/zego-uikit-prebuilt`)
  - Socket.io signaling (`call_user`, `incoming_call`, `accept_call`, `call_unavailable`) with offline detection
  - Persistent call history and status tracking (`RINGING`, `ONGOING`, `MISSED`) in PostgreSQL
- **📱 Social Feed & Reels**
  - Create, edit, and delete posts with captions, likes/unlikes, and comments
  - Short-form video Reels with ImageKit media URLs, likes, and comments
  - Transactional cascading deletes to maintain relational integrity
- **🤝 Social Graph & Discovery**
  - User search and friend suggestions accelerated with **Redis** cache-aside (with automatic cache invalidation on friend request actions)
  - Send, list pending, and accept friend requests using atomic Prisma transactions
- **🤖 Built-In AI Assistant (LeChat AI)**
  - Conversational AI powered by the **Google GenAI SDK** (`@google/genai`)
  - Resilient multi-model fallback chain (`gemini-3.5-flash-lite` → `gemini-3-flash-preview` → `gemini-2.5-flash-lite`) handling `503`/`404` gracefully
  - Sliding conversation context window (last 15 messages)
- **🖼️ Cloud Media Uploads**
  - Secure client-side upload signatures generated via HMAC-SHA1 for **ImageKit**

---

## 🏗️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, Axios, NextAuth, Socket.io Client, ZegoCloud UIKit, ImageKit (`@imagekit/next`, `@imagekit/react`) |
| **Backend** | Node.js, Express 5, TypeScript, Socket.io, Zod, Winston, Helmet, Bcrypt.js, JSON Web Token (JWT) |
| **Database & Cache** | PostgreSQL (Prisma ORM + `@prisma/adapter-pg`), Redis (`ioredis`) |
| **AI & Media** | Google Gemini API (`@google/genai`), ImageKit |
| **DevOps** | Docker, Docker Compose, ESLint |

---

## 📁 Project Structure

```text
LeChat/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma         # PostgreSQL relational schema
│   ├── src/
│   │   ├── config/               # Prisma & Redis client configuration
│   │   ├── controller/           # Auth, AI, Chat, Connect, ImageKit, Post, Reel controllers
│   │   ├── lib/                  # Zod validation schemas
│   │   ├── middleware/           # JWT auth & request validation middleware
│   │   ├── route/                # Express REST API routers
│   │   ├── socket/               # JWT-authenticated Socket.io & call signaling handlers
│   │   ├── utils/                # JWT helpers
│   │   ├── app.ts                # Express app setup & route registration
│   │   └── express.d.ts          # Global Express Request type augmentation
│   ├── Dockerfile
│   ├── prisma.config.ts
│   ├── server.ts                 # HTTP server + Socket.io bootstrap
│   └── tsconfig.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   └── app/                  # Next.js App Router pages (ai, chat, create, login, profile, reels, register, request, search, component, lib, types)
│   ├── Dockerfile
│   ├── next.config.ts
│   └── tsconfig.json
└── docker-compose.yml

```

## 🔌 API Endpoints

All protected endpoints require a valid JWT token in the `Authorization: Bearer <token>` header.

| Category | Method | Endpoint | Auth | Description |
| :--- | :---: | :--- | :---: | :--- |
| **Auth** | `POST` | `/api/auth/register` | No | Register a new user (Zod-validated) |
| **Auth** | `POST` | `/api/auth/login` | No | Login user and return JWT token |
| **Auth** | `POST` | `/api/auth/logout` | Yes | Log out the authenticated user |
| **Auth** | `GET` | `/api/auth/profile` | Yes | Get current user's profile |
| **Auth** | `PUT` | `/api/auth/update` | Yes | Update name, username, avatar, or password |
| **Media** | `GET` | `/api/auth/imagekit` | Yes | Generate signed ImageKit upload credentials |
| **Users** | `GET` | `/api/users/search?query=` | Yes | Search users by name (Redis cached) |
| **Users** | `GET` | `/api/users/suggest` | Yes | Get friend suggestions (Redis cached) |
| **Users** | `POST` | `/api/users/friend-request` | Yes | Send a friend request |
| **Users** | `PUT` | `/api/users/friend-request/:requestId/accept` | Yes | Accept a pending friend request |
| **Users** | `GET` | `/api/users/friend-request/pending` | Yes | Get all pending friend requests |
| **Posts** | `GET` | `/api/posts` | Yes | Fetch all posts with likes and comments |
| **Posts** | `POST` | `/api/posts` | Yes | Create a new post |
| **Posts** | `PUT` | `/api/posts/:postId` | Yes | Update own post |
| **Posts** | `DELETE` | `/api/posts/:postId` | Yes | Delete own post (transactional cleanup) |
| **Posts** | `POST` | `/api/posts/:postId/like` | Yes | Toggle like/unlike on a post |
| **Posts** | `POST` | `/api/posts/:postId/comments` | Yes | Add a comment to a post |
| **Posts** | `DELETE` | `/api/posts/comments/:commentId` | Yes | Delete a comment |
| **Reels** | `GET` | `/api/reels` | Yes | Fetch all reels with likes and comments |
| **Reels** | `POST` | `/api/reels` | Yes | Create a new reel (ImageKit video URL) |
| **Reels** | `DELETE` | `/api/reels/:reelId` | Yes | Delete own reel (transactional cleanup) |
| **Reels** | `POST` | `/api/reels/:reelId/like` | Yes | Toggle like/unlike on a reel |
| **Reels** | `POST` | `/api/reels/:reelId/comments` | Yes | Add a comment to a reel |
| **Reels** | `DELETE` | `/api/reels/comments/:commentId` | Yes | Delete a reel comment |
| **Chat** | `GET` | `/api/chat/conversations` | Yes | Get all direct & group conversations |
| **Chat** | `POST` | `/api/chat/conversations` | Yes | Access or create a 1-on-1 conversation |
| **Chat** | `POST` | `/api/chat/conversations/group` | Yes | Create a group chat (min. 2 other members) |
| **Chat** | `GET` | `/api/chat/conversations/:conversationId/messages` | Yes | Fetch all messages in a conversation |
| **Chat** | `POST` | `/api/chat/conversations/:conversationId/messages` | Yes | Send a message (REST fallback) |
| **Calls** | `GET` | `/api/chat/calls` | Yes | Retrieve user's call history |
| **AI** | `POST` | `/api/ai` | Yes | Send a prompt & history to LeChat AI |


## ⚡ Socket.io Events

| Direction | Event | Description |
| :--- | :--- | :--- |
| Server → All | `online_users` | Broadcasts online user IDs from Redis |
| Client → Server | `join_conversation` | Join a direct or group conversation room |
| Client → Server | `leave_conversation` | Leave a conversation room |
| Client → Server | `send_message` | Save text/image message and emit to room |
| Server → Room | `receive_message` | Deliver new message in real time |
| Server → User | `conversation_updated` | Update sidebar with latest message preview |
| Client → Server | `call_user` | Start 1-on-1 or group call & log in PostgreSQL |
| Server → Caller | `call_created` | Return newly created call record ID |
| Server → Caller | `call_unavailable` | Notify caller if 1-on-1 callee is offline |
| Server → Target | `incoming_call` | Ring target user(s) with call room details |
| Client → Server | `accept_call` | Mark call as `ONGOING` and notify caller |


###Environment Variables

**backend/.env**
 ```bash
 PORT=5000
DATABASE_URL="postgresql://user:password@localhost:5432/lechat"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your_jwt_secret"
FRONTEND_URL="http://localhost:3000"
CLIENT_URL="http://localhost:3000"
GEMINI_API_KEY="your_gemini_api_key"
IMAGEKIT_PRIVATE_KEY="your_imagekit_private_key"
```

**frontend/.env**
```bash
NEXT_PUBLIC_API_URL="http://localhost:5000"
NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY="your_imagekit_public_key"
NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT="[https://ik.imagekit.io/your_id](https://ik.imagekit.io/your_id)"
NEXT_PUBLIC_ZEGOCLOUD_APP_ID="your_zegocloud_app_id"
NEXT_PUBLIC_ZEGOCLOUD_SERVER_SECRET="your_zegocloud_server_secret"
```

###Run Locally (Without Docker):
```bash
# 1. Start Backend
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run dev

# 2. Start Frontend (in a new terminal)
cd frontend
npm install
npm run dev
```

###Run with Docker Compose:
```bash
docker compose up --build
```

### Author

**Faria Rashid Ananna (Faria WebDev)**
**GitHub: (https://github.com/faria-rashid-ananna65)**
**LinkedIn: (https://www.linkedin.com/in/faria-rashid-ananna-a06839335)**

## License

MIT

