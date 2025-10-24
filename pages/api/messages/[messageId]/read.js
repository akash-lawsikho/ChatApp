const connectDB = require('../../../models/database');
const Message = require('../../../models/Message');

export default async function handler(req, res) {
  if (req.method === 'PUT') {
    try {
      await connectDB();
      
      const { messageId } = req.query;
      
      await Message.findByIdAndUpdate(messageId, { isRead: true });
      
      res.json({ message: 'Message marked as read' });
    } catch (error) {
      console.error('Mark message as read error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  } else {
    res.setHeader('Allow', ['PUT']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
