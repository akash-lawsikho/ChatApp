const { io } = require('socket.io-client');

// Simple Socket.IO Test Script
const SERVER_URL = 'http://localhost:3000';

console.log('🚀 Simple Socket.IO Test Starting...\n');

// Create socket connection
const socket = io(SERVER_URL);

socket.on('connect', () => {
  console.log('✅ Connected to server');
  
  // Join as a test user
  socket.emit('join', {
    username: 'test_user',
    email: 'test@example.com'
  });
});

socket.on('joined', (data) => {
  console.log('👤 Joined successfully:', data);
  
  // Store user data for testing
  const userId = data.userId;
  
  // Send a test message to yourself (for testing purposes)
  setTimeout(() => {
    console.log('📤 Sending test message...');
    socket.emit('send_message', {
      receiverId: userId, // Send to self for testing
      content: 'Hello! This is a test message from Socket.IO.',
      messageType: 'text'
    });
  }, 2000);
});

socket.on('receive_message', (message) => {
  console.log('📨 Received message:', message);
});

socket.on('message_sent', (data) => {
  console.log('✅ Message sent confirmation:', data);
});

socket.on('new_notification', (notification) => {
  console.log('🔔 New notification:', notification);
});

socket.on('error', (error) => {
  console.error('❌ Socket error:', error);
});

socket.on('disconnect', (reason) => {
  console.log('🔌 Disconnected:', reason);
});

// Test typing indicators
setTimeout(() => {
  console.log('⌨️ Testing typing indicator...');
  socket.emit('typing_start', {
    receiverId: 'some-receiver-id'
  });
  
  setTimeout(() => {
    socket.emit('typing_stop', {
      receiverId: 'some-receiver-id'
    });
    console.log('⌨️ Typing stopped');
  }, 2000);
}, 5000);

// Disconnect after 10 seconds
setTimeout(() => {
  console.log('\n🔌 Disconnecting...');
  socket.disconnect();
  console.log('✅ Test completed!');
  process.exit(0);
}, 10000);
