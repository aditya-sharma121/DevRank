import { connectDB, disconnectDB } from '../config/db.js';
import { isMongoConfigured } from '../config/env.js';
import { Problem, TestCase, Badge, DailyChallenge } from '../models/index.js';
import { allProblems } from '../data/problems.js';
import { defaultBadges } from '../data/badges.js';

async function seed() {
  if (!isMongoConfigured()) {
    console.error('Error: Set MONGODB_URI in backend/.env first.');
    process.exit(1);
  }

  const connected = await connectDB();
  if (!connected) process.exit(1);

  console.log(`Seeding ${defaultBadges.length} badges...`);
  for (const b of defaultBadges) {
    await Badge.updateOne({ slug: b.slug }, { $setOnInsert: b }, { upsert: true });
  }

  console.log(`Seeding ${allProblems.length} problems and test cases...`);
  for (const p of allProblems) {
    const doc = await Problem.findOneAndUpdate(
      { slug: p.slug },
      {
        $setOnInsert: {
          slug: p.slug,
          title: p.title,
          description: p.description,
          difficulty: p.difficulty,
          category: p.category,
          tags: p.tags,
          input_format: p.input_format,
          output_format: p.output_format,
          constraints: p.constraints,
          examples: p.examples,
          starter_code: p.starter_code,
          supported_languages: ['python', 'cpp', 'java', 'c'],
          time_limit_ms: p.time_limit_ms,
          memory_limit_kb: p.memory_limit_kb,
          points: p.points,
          total_submissions: 0,
          accepted_submissions: 0,
          is_published: true,
        },
      },
      { upsert: true, new: true }
    );

    const tcCount = await TestCase.countDocuments({ problem_id: doc._id });
    if (tcCount === 0 && p.test_cases?.length) {
      await TestCase.insertMany(
        p.test_cases.map((tc, idx) => ({
          problem_id: doc._id,
          input: tc.input,
          expected_output: tc.expected_output,
          is_hidden: Boolean(tc.is_hidden),
          explanation: tc.explanation || '',
          order_index: idx,
        }))
      );
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  const firstProblem = await Problem.findOne({ slug: 'signal-pair-sum' }).lean();
  if (firstProblem) {
    await DailyChallenge.updateOne(
      { challenge_date: today },
      { $setOnInsert: { problem_id: firstProblem._id, bonus_points: 25 } },
      { upsert: true }
    );
  }

  console.log('Done seeding DevRank MongoDB database.');
  await disconnectDB();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
