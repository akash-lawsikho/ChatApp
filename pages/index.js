import { useState, useEffect } from 'react';

export default function Home() {
  const [status, setStatus] = useState('Checking...');

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        setStatus(`Server Status: ${data.status}`);
      })
      .catch(err => {
        setStatus('Server Error');
      });
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Next.js Messaging Backend</h1>
      <p>{status}</p>
      
      <h2>API Endpoints:</h2>
      <ul>
        <li><strong>POST</strong> /api/users - Create user</li>
        <li><strong>GET</strong> /api/users/list - Get all users</li>
        <li><strong>GET</strong> /api/messages?userId1=X&userId2=Y - Get messages</li>
        <li><strong>GET</strong> /api/notifications?userId=X - Get notifications</li>
        <li><strong>PUT</strong> /api/notifications/[id]/read - Mark notification as read</li>
        <li><strong>PUT</strong> /api/messages/[messageId]/read - Mark message as read</li>
        <li><strong>GET</strong> /api/health - Health check</li>
        <li><strong>WebSocket</strong> /api/socketio - Socket.IO connection</li>
      </ul>

      <h2>Socket.IO Events:</h2>
      <h3>Client → Server:</h3>
      <ul>
        <li><code>join</code> - User joins chat</li>
        <li><code>send_message</code> - Send message</li>
        <li><code>typing_start</code> - Start typing</li>
        <li><code>typing_stop</code> - Stop typing</li>
      </ul>
      
      <h3>Server → Client:</h3>
      <ul>
        <li><code>joined</code> - Join confirmation</li>
        <li><code>receive_message</code> - New message</li>
        <li><code>user_online</code> - User online</li>
        <li><code>user_offline</code> - User offline</li>
        <li><code>new_notification</code> - New notification</li>
        <li><code>user_typing</code> - Typing status</li>
      </ul>
    </div>
  );
}
