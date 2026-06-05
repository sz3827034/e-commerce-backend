const User = require('../models/user');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// REGISTER USER CONTROL FUNCTION
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    let userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const newUser = await User.create({ name, email, password });
    res.status(201).json({ message: 'User Account Created Successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// LOGIN VALIDATION CONTROL FUNCTION
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid email or password' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid email or password' });

    // Generate Secure JSON Web Token (Valid for 24 hours)
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '24h' });

    res.status(200).json({ message: 'Access Approved', token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};