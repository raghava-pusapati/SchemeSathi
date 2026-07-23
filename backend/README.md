# Backend API

Node.js/Express backend for the Government Scheme Eligibility Assistant.

## Features

- ✅ User authentication (JWT)
- ✅ Session management
- ✅ Query forwarding to Python RAG service
- ✅ Query history tracking
- ✅ Rate limiting
- ✅ Security middleware (Helmet)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
# Configure your environment variables
```

3. Run development server:
```bash
npm run dev
```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify` - Verify JWT token

### Query
- `POST /api/query/ask` - Submit query to RAG system
- `GET /api/query/history` - Get user's query history
- `GET /api/query/stats` - Get RAG service statistics

### User
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update user profile

## Architecture

The backend acts as an orchestration layer:
1. Handles authentication and user sessions
2. Validates incoming requests
3. Forwards queries to Python RAG service
4. Maintains query history
5. Provides rate limiting and security
