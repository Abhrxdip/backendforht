const User = require("../models/User");

const loginUser = async (req, res) => {
  try {
    const { username, wallet } = req.body;

    if (!username || !wallet) {
      return res.status(400).json({ error: "username and wallet are required" });
    }

    let user = await User.findOne({ wallet });

    if (!user) {
      user = await User.create({ username, wallet });
    } else if (user.username !== username) {
      user.username = username;
      await user.save();
    }

    return res.json(user);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json(user);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

module.exports = { loginUser, getUser };
