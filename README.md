# Next.js Messaging & Notification Backend

A simple messaging and notification backend built with Next.js API routes, Socket.IO, and MongoDB. This backend provides real-time messaging capabilities without authentication.

## Features

- Real-time messaging with Socket.IO
- User management
- Message history
- Notifications system
- Typing indicators
- Online/offline status tracking
- Next.js API routes

## Project Structure

```
nextjs-messaging-backend/
├── package.json
├── next.config.js
├── env.local.example
├── pages/
│   ├── index.js
│   └── api/
│       ├── health.js
│       ├── socketio.js
│       ├── users/
│       │   ├── index.js
│       │   └── list.js
│       ├── messages/
│       │   ├── index.js
│       │   └── [messageId]/read.js
│       └── notifications/
│           ├── index.js
│           └── [id]/read.js
├── models/
│   ├── database.js
│   ├── User.js
│   ├── Message.js
│   └── Notification.js
└── lib/
    └── socket.js
```

## Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp env.local.example .env.local
```

3. Update `.env.local` file with your MongoDB connection string and other configurations.

4. Start MongoDB server (make sure MongoDB is running on your system).

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) to see the API documentation.

## API Endpoints

### Users
- `POST /api/users` - Create a new user
- `GET /api/users/list` - Get all users

### Messages
- `GET /api/messages?userId1=X&userId2=Y` - Get messages between two users
- `PUT /api/messages/[messageId]/read` - Mark message as read

### Notifications
- `GET /api/notifications?userId=X` - Get user notifications
- `PUT /api/notifications/[id]/read` - Mark notification as read

### Health Check
- `GET /api/health` - Server health status

### Socket.IO
- `WebSocket /api/socketio` - Socket.IO connection endpoint

## Socket.IO Events

### Client to Server
- `join` - User joins the chat
- `send_message` - Send a message
- `typing_start` - Start typing indicator
- `typing_stop` - Stop typing indicator

### Server to Client
- `joined` - User successfully joined
- `receive_message` - Receive a new message
- `message_sent` - Message sent confirmation
- `user_online` - User came online
- `user_offline` - User went offline
- `user_typing` - User typing status
- `new_notification` - New notification received
- `error` - Error occurred

## Environment Variables

- `MONGODB_URI` - MongoDB connection string
- `PORT` - Server port (default: 3000)
- `CORS_ORIGIN` - CORS origin (default: http://localhost:3000)

## Usage Example

### Creating a User
```javascript
const response = await fetch('http://localhost:3000/api/users', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    username: 'john_doe',
    email: 'john@example.com'
  })
});
```

### Socket.IO Connection
```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3000');

// Join chat
socket.emit('join', {
  username: 'john_doe',
  email: 'john@example.com'
});

// Send message
socket.emit('send_message', {
  receiverId: 'receiver_user_id',
  content: 'Hello!',
  messageType: 'text'
});

// Listen for messages
socket.on('receive_message', (message) => {
  console.log('New message:', message);
});
```

## Database Models

### User
- `_id` - Unique identifier
- `username` - Username (unique)
- `email` - Email address (unique)
- `avatar` - Avatar URL
- `isOnline` - Online status
- `lastSeen` - Last seen timestamp

### Message
- `_id` - Unique identifier
- `senderId` - Sender user ID
- `senderName` - Sender username
- `receiverId` - Receiver user ID
- `receiverName` - Receiver username
- `content` - Message content
- `messageType` - Type of message (text, image, file)
- `isRead` - Read status
- `timestamp` - Message timestamp

### Notification
- `_id` - Unique identifier
- `userId` - User ID
- `userName` - Username
- `type` - Notification type (message, mention, system)
- `title` - Notification title
- `content` - Notification content
- `isRead` - Read status
- `data` - Additional data
- `timestamp` - Notification timestamp

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## License

MIT
