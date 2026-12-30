/**
 * Real gamification updates derived strictly from accepted submissions in PostgreSQL.
 */

export async function recordAcceptedSolve({ supabase, userId, problem, runtimeMs, language }) {
  const { data: existing } = await supabase
    .from('user_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('problem_id', problem.id)
    .maybeSingle();

  const alreadySolved = existing?.status === 'Solved';
  const nowIso = new Date().toISOString();

  if (existing) {
    await supabase
      .from('user_progress')
      .update({
        status: 'Solved',
        attempts_count: existing.attempts_count + 1,
        first_solved_at: existing.first_solved_at || nowIso,
        last_attempted_at: nowIso,
        best_runtime_ms:
          runtimeMs !== null && (existing.best_runtime_ms === null || runtimeMs < existing.best_runtime_ms)
            ? runtimeMs
            : existing.best_runtime_ms,
        best_language: alreadySolved ? existing.best_language : language,
      })
      .eq('id', existing.id);
  } else {
    await supabase.from('user_progress').insert({
      user_id: userId,
      problem_id: problem.id,
      status: 'Solved',
      attempts_count: 1,
      first_solved_at: nowIso,
      last_attempted_at: nowIso,
      best_runtime_ms: runtimeMs,
      best_language: language,
    });
  }

  // Only award points/streaks on the first time a user solves this problem
  if (alreadySolved) {
    return { newlySolved: false, pointsEarned: 0, newBadges: [] };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (!profile) return { newlySolved: true, pointsEarned: 0, newBadges: [] };

  // Daily streak calculation (UTC date)
  const todayStr = nowIso.slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  let currentStreak = profile.current_streak || 0;
  if (profile.last_solved_date === todayStr) {
    // Same day solve keeps current streak
  } else if (profile.last_solved_date === yesterday) {
    currentStreak += 1;
  } else {
    currentStreak = 1;
  }
  const longestStreak = Math.max(profile.longest_streak || 0, currentStreak);

  // Bonus points if this problem is today's daily challenge
  let bonusPoints = 0;
  const { data: daily } = await supabase
    .from('daily_challenges')
    .select('bonus_points')
    .eq('challenge_date', todayStr)
    .eq('problem_id', problem.id)
    .maybeSingle();

  if (daily?.bonus_points) bonusPoints = daily.bonus_points;

  const basePoints = problem.points || (problem.difficulty === 'Hard' ? 50 : problem.difficulty === 'Medium' ? 25 : 10);
  const pointsEarned = basePoints + bonusPoints;
  const newTotalPoints = (profile.total_points || 0) + pointsEarned;
  const newXp = (profile.xp || 0) + pointsEarned * 2;
  const newLevel = Math.floor(newXp / 200) + 1;
  const newSolvedCount = (profile.solved_count || 0) + 1;
  const newEasy = (profile.easy_solved || 0) + (problem.difficulty === 'Easy' ? 1 : 0);
  const newMedium = (profile.medium_solved || 0) + (problem.difficulty === 'Medium' ? 1 : 0);
  const newHard = (profile.hard_solved || 0) + (problem.difficulty === 'Hard' ? 1 : 0);

  await supabase
    .from('profiles')
    .update({
      total_points: newTotalPoints,
      xp: newXp,
      level: newLevel,
      current_streak: currentStreak,
      longest_streak: longestStreak,
      last_solved_date: todayStr,
      solved_count: newSolvedCount,
      easy_solved: newEasy,
      medium_solved: newMedium,
      hard_solved: newHard,
    })
    .eq('id', userId);

  // Check and award eligible badges
  const newBadges = await awardEligibleBadges({
    supabase,
    userId,
    stats: {
      solved_count: newSolvedCount,
      easy_solved: newEasy,
      medium_solved: newMedium,
      hard_solved: newHard,
      streak: longestStreak,
      total_points: newTotalPoints,
    },
  });

  return { newlySolved: true, pointsEarned, bonusPoints, newBadges };
}

export async function recordAttempt({ supabase, userId, problemId }) {
  const { data: existing } = await supabase
    .from('user_progress')
    .select('id, status, attempts_count')
    .eq('user_id', userId)
    .eq('problem_id', problemId)
    .maybeSingle();

  const nowIso = new Date().toISOString();
  if (existing) {
    await supabase
      .from('user_progress')
      .update({
        attempts_count: existing.attempts_count + 1,
        last_attempted_at: nowIso,
      })
      .eq('id', existing.id);
  } else {
    await supabase.from('user_progress').insert({
      user_id: userId,
      problem_id: problemId,
      status: 'Attempted',
      attempts_count: 1,
      last_attempted_at: nowIso,
    });
  }
}

async function awardEligibleBadges({ supabase, userId, stats }) {
  const { data: badges } = await supabase.from('badges').select('*');
  if (!badges?.length) return [];

  const { data: earned } = await supabase
    .from('user_badges')
    .select('badge_id')
    .eq('user_id', userId);

  const earnedIds = new Set((earned || []).map((b) => b.badge_id));
  const newlyEarned = [];

  for (const badge of badges) {
    if (earnedIds.has(badge.id)) continue;
    const currentValue = stats[badge.criteria_type] ?? 0;
    if (currentValue >= badge.criteria_value) {
      const { error } = await supabase.from('user_badges').insert({
        user_id: userId,
        badge_id: badge.id,
      });
      if (!error) newlyEarned.push(badge);
    }
  }
  return newlyEarned;
}
