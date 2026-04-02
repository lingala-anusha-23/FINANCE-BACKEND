const User = require('../models/User');

class UserController {
    static async getAllUsers(req, res) {
        try {
            const { role, status } = req.query;
            const users = await User.findAll({ role, status });
            res.json(users);
        } catch (error) {
            console.error('Fetch users error:', error);
            res.status(500).json({ error: 'Failed to fetch users' });
        }
    }
    
    static async getUserById(req, res) {
        try {
            const user = await User.findById(req.params.id);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            
            res.json(user);
        } catch (error) {
            console.error('Fetch user error:', error);
            res.status(500).json({ error: 'Failed to fetch user' });
        }
    }
    
    static async updateUser(req, res) {
        try {
            const { full_name, role, status } = req.body;
            const updates = { full_name, role, status };
            
            const user = await User.update(req.params.id, updates);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            
            res.json(user);
        } catch (error) {
            console.error('Update user error:', error);
            res.status(500).json({ error: 'Failed to update user' });
        }
    }
    
    static async deleteUser(req, res) {
        try {
            const user = await User.delete(req.params.id);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            
            res.json({ message: 'User deleted successfully' });
        } catch (error) {
            console.error('Delete user error:', error);
            res.status(500).json({ error: 'Failed to delete user' });
        }
    }
}

module.exports = UserController;