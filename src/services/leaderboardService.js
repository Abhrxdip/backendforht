async function getLeaderboard(User) {
  return User.find().sort({ xp: -1 }).limit(10);
}

module.exports = { getLeaderboard };
