const connectDB = require('../../../models/database');
const Message = require('../../../models/Message');

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      await connectDB();
      
      const { userId1, userId2 } = req.query;
      
      const messages = await Message.find({
        $or: [
          { senderId: userId1, receiverId: userId2 },
          { senderId: userId2, receiverId: userId1 }
        ]
      }).sort({ timestamp: 1 });
      
      res.json(messages);
    } catch (error) {
      console.error('Get messages error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  } else {
    res.setHeader('Allow', ['GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
