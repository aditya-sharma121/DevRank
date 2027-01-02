import { User, UserProgress, DailyChallenge, Badge, UserBadge } from '../models/index.js';

/**
 * Real gamification updates derived strictly from accepted submissions in MongoDB.
 */
export async function recordAcceptedSolve({ userId, problem, runtimeMs, language }) {
  const existing = await UserProgress.findOne({ user_id: userId, problem_id: problem._id });
  const alreadySolved = existing?.status === 'Solved';
  const now = new Date();

  if (existing) {
    existing.status = 'Solved';
    existing.attempts_count += 1;
    existing.first_solved_at = existing.first_solved_at || now;
    existing.last_attempted_at = now;
    if (runtimeMs !== null && (existing.best_runtime_ms === null || runtimeMs < existing.best_runtime_ms)) {
      existing.best_runtime_ms = runtimeMs;
    }
    if (!alreadySolved) existing.best_language = language;
    await existing.save();
  } else {
    await UserProgress.create({
      user_id: userId,
      problem_id: problem._id,
      status: 'Solved',
      attempts_count: 1,
      first_solved_at: now,
      last_attempted_at: now,
      best_runtime_ms: runtimeMs,
      best_language: language,
    });
  }

  if (alreadySolved) {
    return { newlySolved: false, pointsEarned: 0, newBadges: [] };
  }

  const user = await User.findById(userId);
  if (!user) return { newlySolved: true, pointsEarned: 0, newBadges: [] };

  const todayStr = now.toISOString().slice(0, 10);
  const yesterdayStr = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  let currentStreak = user.current_streak || 0;
  if (user.last_solved_date === todayStr) {
    // Keep current streak
  } else if (user.last_solved_date === yesterdayStr) {
    currentStreak += 1;
  } else {
    currentStreak = 1;
  }
  const longestStreak = Math.max(user.longest_streak || 0, currentStreak);

  let bonusPoints = 0;
  const daily = await DailyChallenge.findOne({
    challenge_date: todayStr,
    problem_id: problem._id,
  }).lean();
  if (daily?.bonus_points) bonusPoints = daily.bonus_points;

  const basePoints = problem.points || (problem.difficulty === 'Hard' ? 50 : problem.difficulty === 'Medium' ? 25 : 10);
  const pointsEarned = basePoints + bonusPoints;

  user.total_points = (user.total_points || 0) + pointsEarned;
  user.xp = (user.xp || 0) + pointsEarned * 2;
  user.level = Math.floor(user.xp / 200) + 1;
  user.current_streak = currentStreak;
  user.longest_streak = longestStreak;
  user.last_solved_date = todayStr;
  user.solved_count = (user.solved_count || 0) + 1;
  if (problem.difficulty === 'Easy') user.easy_solved = (user.easy_solved || 0) + 1;
  if (problem.difficulty === 'Medium') user.medium_solved = (user.medium_solved || 0) + 1;
  if (problem.difficulty === 'Hard') user.hard_solved = (user.hard_solved || 0) + 1;
  await user.save();

  const newBadges = await awardEligibleBadges(userId, {
    solved_count: user.solved_count,
    easy_solved: user.easy_solved,
    medium_solved: user.medium_solved,
    hard_solved: user.hard_solved,
    streak: user.longest_streak,
    total_points: user.total_points,
  });

  return { newlySolved: true, pointsEarned, bonusPoints, newBadges };
}

export async function recordAttempt({ userId, problemId }) {
  const now = new Date();
  const existing = await UserProgress.findOne({ user_id: userId, problem_id: problemId });
  if (existing) {
    existing.attempts_count += 1;
    existing.last_attempted_at = now;
    await existing.save();
  } else {
    await UserProgress.create({
      user_id: userId,
      problem_id: problemId,
      status: 'Attempted',
      attempts_count: 1,
      last_attempted_at: now,
    });
  }
}

async function awardEligibleBadges(userId, stats) {
  const badges = await Badge.find().lean();
  if (!badges.length) return [];

  const earned = await UserBadge.find({ user_id: userId }).select('badge_id').lean();
  const earnedIds = new Set(earned.map((b) => String(b.badge_id)));
  const newlyEarned = [];

  for (const badge of badges) {
    const bid = String(badge._id);
    if (earnedIds.has(bid)) continue;
    if ((stats[badge.criteria_type] ?? 0) >= badge.criteria_value) {
      try {
        await UserBadge.create({ user_id: userId, badge_id: badge._id });
        const { _id, __v, ...rest } = badge;
        newlyEarned.push({ id: String(_id), ...rest });
      } catch {
        // ignore duplicate race
      }
    }
  }
  return newlyEarned;
}
