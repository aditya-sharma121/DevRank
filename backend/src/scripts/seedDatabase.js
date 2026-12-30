import { getSupabaseAdmin } from '../config/supabase.js';
import { isSupabaseConfigured } from '../config/env.js';
import { allProblems } from '../data/problems.js';

async function seed() {
  if (!isSupabaseConfigured()) {
    console.error('Error: Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env first.');
    process.exit(1);
  }

  const supabase = getSupabaseAdmin();
  console.log(`Seeding ${allProblems.length} problems into Supabase...`);

  for (const p of allProblems) {
    const { data: prob, error } = await supabase
      .from('problems')
      .upsert(
        {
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
          is_published: true,
        },
        { onConflict: 'slug' }
      )
      .select('id')
      .single();

    if (error) {
      console.error(`Failed problem ${p.slug}:`, error.message);
      continue;
    }

    const { count } = await supabase
      .from('test_cases')
      .select('id', { count: 'exact', head: true })
      .eq('problem_id', prob.id);

    if (!count || count === 0) {
      const rows = p.test_cases.map((tc, idx) => ({
        problem_id: prob.id,
        input: tc.input,
        expected_output: tc.expected_output,
        is_hidden: tc.is_hidden,
        explanation: tc.explanation || '',
        order_index: idx,
      }));
      await supabase.from('test_cases').insert(rows);
    }
  }

  console.log('Done seeding DevRank problems.');
}

seed();
