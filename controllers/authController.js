const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Register
exports.register = async (req, res) => {
  try {
    const { email, username, password, role } = req.body;
    if (!email || !username || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(400).json({ error: "Username or email already taken" });
    }
     
    const hashedPassword = await bcrypt.hash(password, 12);
    const newUser = new User({ 
      email, 
      username, 
      password: hashedPassword, 
      role: role && ["user", "admin"].includes(role.toLowerCase()) ? role.toLowerCase() : "user" 
    });
    await newUser.save();

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET || "supersecretkey",
      { expiresIn: "3h" }
    );

    user.currentToken = token;
    await user.save();

    res.json({ message: "Login successful", token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// Get User by ID
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    // Only admin or the same user can access
    if (req.user.role !== "admin" && req.user.id !== id) {
      return res.status(403).json({ error: "Not authorized to view this user" });
    }

    const user = await User.findById(id).select("-password -currentToken");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// Update User by ID
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Only admin or the same user can update
    if (req.user.role !== "admin" && req.user.id !== id) {
      return res.status(403).json({ error: "Not authorized to update this user" });
    }

    const { email, username, password, role } = req.body;
    const updateData = {};

    if (email) updateData.email = email;
    if (username) updateData.username = username;
    if (password) {
      const bcrypt = require("bcrypt");
      updateData.password = await bcrypt.hash(password, 12);
    }
    if (role && req.user.role === "admin") {
      updateData.role = ["user", "admin"].includes(role.toLowerCase()) ? role.toLowerCase() : "user";
    }

    const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true }).select("-password -currentToken");
    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(updatedUser);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// Delete User
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

  // Only admin can delete OR user can delete themselves
  if (req.user.role !== "admin" && req.user.id !== id) {
    return res.status(403).json({ error: "Not authorized to delete this user" });
  }

  const user = await User.findByIdAndDelete(id);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  res.json({ message: "User deleted successfully" });
} catch (err) {
  console.error(err);
  res.status(500).json({ error: "Server error" });
}
};

