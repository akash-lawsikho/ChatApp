const { Server } = require('socket.io');
const User = require('../models/User');
const Message = require('../models/Message');
const Notification = require('../models/Notification');

const connectedUsers = new Map();

const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || "http://localhost:3000",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', async (socket) => {
    console.log(`Socket connected: ${socket.id}`);
    
    // Handle user joining
    socket.on('join', async (data) => {
      try {
        console.log('Join request received:', data);
        const { username, email } = data;
        
        // Find or create user
        let user = await User.findOne({ email });
        console.log('User found:', user ? 'Yes' : 'No');
        
        if (!user) {
          console.log('Creating new user...');
          user = new User({
            username,
            email,
            isOnline: true
          });
          await user.save();
          console.log('New user created:', user._id);
        } else {
          console.log('Updating existing user...');
          await User.findByIdAndUpdate(user._id, { isOnline: true });
          console.log('User updated:', user._id);
        }
        
        // Store user info in socket
        socket.userId = user._id;
        socket.username = user.username;
        socket.email = user.email;
        
        // Store connection
        connectedUsers.set(user._id, socket);
        
        // Join user to their personal room
        socket.join(`user_${user._id}`);
        
        // Notify others that user is online
        socket.broadcast.emit('user_online', {
          userId: user._id,
          username: user.username,
          email: user.email
        });
        
        // Send user info back
        socket.emit('joined', {
          userId: user._id,
          username: user.username,
          email: user.email
        });
        
        console.log(`User ${user.username} joined`);
      } catch (error) {
        console.error('Join error:', error);
        socket.emit('error', { message: 'Failed to join: ' + error.message });
      }
    });
    
    // Handle private messages
    socket.on('send_message', async (data) => {
      try {
        const { receiverId, content, messageType = 'text' } = data;
        
        if (!socket.userId || !socket.username) {
          socket.emit('error', { message: 'User not authenticated' });
          return;
        }
        
        // Get receiver info
        const receiver = await User.findById(receiverId);
        if (!receiver) {
          socket.emit('error', { message: 'Receiver not found' });
          return;
        }
        
        // Save message to database
        const message = new Message({
          senderId: socket.userId,
          senderName: socket.username,
          receiverId,
          receiverName: receiver.username,
          content,
          messageType
        });
        
        await message.save();
        
        // Send message to receiver if online
        const receiverSocket = connectedUsers.get(receiverId);
        if (receiverSocket) {
          receiverSocket.emit('receive_message', {
            id: message._id,
            senderId: socket.userId,
            senderName: socket.username,
            content: message.content,
            messageType: message.messageType,
            timestamp: message.timestamp
          });
          
          // Create notification
          const notification = new Notification({
            userId: receiverId,
            userName: receiver.username,
            type: 'message',
            title: `New message from ${socket.username}`,
            content: message.content,
            data: { senderId: socket.userId, messageId: message._id }
          });
          
          await notification.save();
          
          receiverSocket.emit('new_notification', {
            id: notification._id,
            type: notification.type,
            title: notification.title,
            content: notification.content,
            timestamp: notification.timestamp
          });
        } else {
          // Create notification for offline user
          const notification = new Notification({
            userId: receiverId,
            userName: receiver.username,
            type: 'message',
            title: `New message from ${socket.username}`,
            content: message.content,
            data: { senderId: socket.userId, messageId: message._id }
          });
          
          await notification.save();
        }
        
        // Send confirmation to sender
        socket.emit('message_sent', {
          id: message._id,
          timestamp: message.timestamp
        });
        
      } catch (error) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });
    
    // Handle typing indicators
    socket.on('typing_start', (data) => {
      socket.to(`user_${data.receiverId}`).emit('user_typing', {
        userId: socket.userId,
        username: socket.username,
        isTyping: true
      });
    });
    
    socket.on('typing_stop', (data) => {
      socket.to(`user_${data.receiverId}`).emit('user_typing', {
        userId: socket.userId,
        username: socket.username,
        isTyping: false
      });
    });
    
    // Handle disconnect
    socket.on('disconnect', async () => {
      if (socket.userId) {
        console.log(`User ${socket.username} disconnected`);
        
        // Remove user from connected users
        connectedUsers.delete(socket.userId);
        
        // Update user offline status
        await User.findByIdAndUpdate(socket.userId, { 
          isOnline: false,
          lastSeen: new Date()
        });
        
        // Notify others that user is offline
        socket.broadcast.emit('user_offline', {
          userId: socket.userId,
          username: socket.username
        });
      }
    });
  });

  return io;
};

module.exports = { initializeSocket, connectedUsers };