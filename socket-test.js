const { io } = require('socket.io-client');
const http = require('http');

// Configuration
const SERVER_URL = 'http://localhost:3000';
const TEST_USERS = [
  { username: 'test_user1', email: 'test1@example.com' },
  { username: 'test_user2', email: 'test2@example.com' }
];

let user1Socket, user2Socket;
let user1Data, user2Data;

console.log('🚀 Starting Socket.IO Testing...\n');

// Function to make HTTP requests (Node.js compatible)
function makeRequest(url, method = 'GET', data = null) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    if (data) {
      const postData = JSON.stringify(data);
      options.headers['Content-Length'] = Buffer.byteLength(postData);
    }

    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        try {
          const parsedData = JSON.parse(responseData);
          resolve({ status: res.statusCode, data: parsedData });
        } catch (error) {
          resolve({ status: res.statusCode, data: responseData });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

// Function to create and configure a socket
function createSocket(userInfo, socketName) {
  const socket = io(SERVER_URL, {
    transports: ['websocket', 'polling']
  });

  socket.on('connect', () => {
    console.log(`✅ ${socketName} connected to server`);
    
    // Join as user
    socket.emit('join', userInfo);
  });

  socket.on('joined', (data) => {
    console.log(`👤 ${socketName} joined:`, data);
    
    if (socketName === 'User1') {
      user1Data = data;
    } else {
      user2Data = data;
    }
    
    // If both users are joined, start messaging test
    if (user1Data && user2Data) {
      setTimeout(() => {
        startMessagingTest();
      }, 2000);
    }
  });

  socket.on('receive_message', (message) => {
    console.log(`📨 ${socketName} received message:`, message);
  });

  socket.on('message_sent', (data) => {
    console.log(`✅ ${socketName} message sent confirmation:`, data);
  });

  socket.on('new_notification', (notification) => {
    console.log(`🔔 ${socketName} new notification:`, notification);
  });

  socket.on('user_online', (data) => {
    console.log(`🟢 ${socketName} user online:`, data);
  });

  socket.on('user_offline', (data) => {
    console.log(`🔴 ${socketName} user offline:`, data);
  });

  socket.on('user_typing', (data) => {
    console.log(`⌨️ ${socketName} typing status:`, data);
  });

  socket.on('error', (error) => {
    console.error(`❌ ${socketName} socket error:`, error);
  });

  socket.on('disconnect', (reason) => {
    console.log(`🔌 ${socketName} disconnected:`, reason);
  });

  return socket;
}

// Function to start messaging test
function startMessagingTest() {
  console.log('\n📝 Starting messaging test...\n');
  
  // User1 sends message to User2
  setTimeout(() => {
    console.log('📤 User1 sending message to User2...');
    user1Socket.emit('send_message', {
      receiverId: user2Data.userId,
      content: 'Hello User2! This is a test message.',
      messageType: 'text'
    });
  }, 1000);

  // User2 sends message to User1
  setTimeout(() => {
    console.log('📤 User2 sending message to User1...');
    user2Socket.emit('send_message', {
      receiverId: user1Data.userId,
      content: 'Hi User1! Thanks for the message.',
      messageType: 'text'
    });
  }, 3000);

  // Test typing indicators
  setTimeout(() => {
    console.log('⌨️ User1 starts typing...');
    user1Socket.emit('typing_start', {
      receiverId: user2Data.userId
    });
  }, 5000);

  setTimeout(() => {
    console.log('⌨️ User1 stops typing...');
    user1Socket.emit('typing_stop', {
      receiverId: user2Data.userId
    });
  }, 7000);

  // Send another message
  setTimeout(() => {
    console.log('📤 User1 sending another message...');
    user1Socket.emit('send_message', {
      receiverId: user2Data.userId,
      content: 'This is a follow-up message with emoji! 🚀',
      messageType: 'text'
    });
  }, 9000);

  // Test different message types
  setTimeout(() => {
    console.log('📤 User2 sending image message...');
    user2Socket.emit('send_message', {
      receiverId: user1Data.userId,
      content: 'https://example.com/image.jpg',
      messageType: 'image'
    });
  }, 11000);

  setTimeout(() => {
    console.log('📤 User1 sending file message...');
    user1Socket.emit('send_message', {
      receiverId: user2Data.userId,
      content: 'document.pdf',
      messageType: 'file'
    });
  }, 13000);

  // Disconnect test
  setTimeout(() => {
    console.log('\n🔌 Testing disconnect...');
    console.log('🔌 User2 disconnecting...');
    user2Socket.disconnect();
  }, 15000);

  setTimeout(() => {
    console.log('🔌 User1 disconnecting...');
    user1Socket.disconnect();
    
    console.log('\n✅ Socket.IO testing completed!');
    console.log('📊 Check your MongoDB database to see the stored messages and notifications.');
    process.exit(0);
  }, 17000);
}

// Function to test API endpoints after socket testing
async function testAPIEndpoints() {
  console.log('\n🌐 Testing API endpoints...\n');
  
  try {
    // Test health endpoint
    console.log('🏥 Testing health endpoint...');
    const healthResponse = await makeRequest(`${SERVER_URL}/api/health`);
    console.log('Health check:', healthResponse.data);

    // Test users list
    console.log('👥 Testing users list...');
    const usersResponse = await makeRequest(`${SERVER_URL}/api/users/list`);
    console.log('Users list:', usersResponse.data);

    // Test messages (if we have user data)
    if (user1Data && user2Data) {
      console.log('💬 Testing messages...');
      const messagesResponse = await makeRequest(`${SERVER_URL}/api/messages?userId1=${user1Data.userId}&userId2=${user2Data.userId}`);
      console.log('Messages:', messagesResponse.data);

      // Test notifications
      console.log('🔔 Testing notifications...');
      const notificationsResponse = await makeRequest(`${SERVER_URL}/api/notifications?userId=${user2Data.userId}`);
      console.log('Notifications:', notificationsResponse.data);
    }

  } catch (error) {
    console.error('❌ API testing error:', error.message);
    console.log('💡 Make sure your Next.js server is running on http://localhost:3000');
  }
}

// Main execution
async function main() {
  console.log('🔗 Creating socket connections...\n');
  
  // Create two socket connections
  user1Socket = createSocket(TEST_USERS[0], 'User1');
  user2Socket = createSocket(TEST_USERS[1], 'User2');

  // Test API endpoints after a delay
  setTimeout(async () => {
    await testAPIEndpoints();
  }, 20000);
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Test interrupted by user');
  if (user1Socket) user1Socket.disconnect();
  if (user2Socket) user2Socket.disconnect();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Test terminated');
  if (user1Socket) user1Socket.disconnect();
  if (user2Socket) user2Socket.disconnect();
  process.exit(0);
});

// Start the test
main().catch(console.error);
