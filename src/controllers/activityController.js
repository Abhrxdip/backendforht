const Activity = require("../models/Activity");

const getActivity = async (_req, res) => {
  try {
    const activity = await Activity.find().sort({ timestamp: -1 }).limit(20);
    return res.json(activity);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

module.exports = { getActivity };
