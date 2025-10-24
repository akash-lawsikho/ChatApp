const connectDB = require('../../../models/database');
const Notification = require('../../../models/Notification');

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      await connectDB();
      
      const { userId } = req.query;
      
      const notifications = await Notification.find({ 
        userId 
      }).sort({ timestamp: -1 }).limit(50);
      
      res.json(notifications);
    } catch (error) {
      console.error('Get notifications error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  } else {
    res.setHeader('Allow', ['GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
