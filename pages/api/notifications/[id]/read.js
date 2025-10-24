const connectDB = require('../../../models/database');
const Notification = require('../../../models/Notification');

export default async function handler(req, res) {
  if (req.method === 'PUT') {
    try {
      await connectDB();
      
      const { id } = req.query;
      
      await Notification.findByIdAndUpdate(id, { isRead: true });
      
      res.json({ message: 'Notification marked as read' });
    } catch (error) {
      console.error('Mark notification as read error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  } else {
    res.setHeader('Allow', ['PUT']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
