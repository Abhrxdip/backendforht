const User = require("../models/User");
const Quest = require("../models/Quest");
const Activity = require("../models/Activity");
const { calculateLevel } = require("../services/xpService");
const { checkAchievements } = require("../services/achievementService");
const { mintAchievement } = require("../services/blockchainService");
const { getLeaderboard } = require("../services/leaderboardService");

const getQuests = async (_req, res) => {
  try {
    const quests = await Quest.find().sort({ xp: -1 });
    return res.json(quests);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

const completeQuest = async (req, res) => {
  try {
    const { userId, questId } = req.body;

    if (!userId || !questId) {
      return res.status(400).json({ error: "userId and questId are required" });
    }

    const user = await User.findById(userId);
    const quest = await Quest.findById(questId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (!quest) {
      return res.status(404).json({ error: "Quest not found" });
    }

    user.xp += quest.xp;
    user.level = calculateLevel(user.xp);

    const unlocked = checkAchievements(user);

    unlocked.forEach((achievement) => {
      user.achievements.push(achievement);
      mintAchievement("solana", user.wallet, achievement);
      mintAchievement("algorand", user.wallet, achievement);
    });

    await user.save();

    const activity = await Activity.create({
      message: `${user.username} completed ${quest.title} (+${quest.xp} XP)`
    });

    const leaderboard = await getLeaderboard(User);
    const io = req.io || req.app.get("io");

    if (io) {
      io.emit("leaderboard:update", leaderboard);
      io.emit("activity:update", activity);
    }

    return res.json({
      xpGained: quest.xp,
      totalXP: user.xp,
      level: user.level,
      achievementsUnlocked: unlocked
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};

module.exports = { getQuests, completeQuest };
