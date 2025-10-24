const connectDB = require('../../../models/database');
const User = require('../../../models/User');

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      await connectDB();
      
      const users = await User.find({}, { email: 0 }).sort({ isOnline: -1, username: 1 });
      res.json(users);
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({ error: 'Server error' });
    }
  } else {
    res.setHeader('Allow', ['GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
