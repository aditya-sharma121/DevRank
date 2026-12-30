-- =============================================================================
-- DevRank Seed Problems - 005_seed_problems.sql
-- Contains 30 original competitive programming problems
-- Acceptance statistics start at 0 (no fake data).
-- =============================================================================

-- Problem: Signal Pair Sum (Easy)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'signal-pair-sum', 'Signal Pair Sum', 'A telemetry station receives a list of N integer signal strengths and a target threshold K. Find two distinct indices (0-based) whose signal strengths sum exactly to K. Output the pair of indices in ascending order. If multiple pairs exist, output any valid pair with the smallest second index; if none exist, output -1.', 'Easy', 'Arrays & Hashing', ARRAY['arrays', 'hash-map', 'two-pointers']::text[],
  'First line: two integers N and K.
Second line: N space-separated integers a[0] ... a[N-1].', 'Two space-separated indices i j (i < j), or -1 if no such pair exists.', '2 <= N <= 10^5
-10^9 <= a[i], K <= 10^9', '[{"input":"4 9\n2 7 11 15","output":"0 1","explanation":"a[0] + a[1] = 2 + 7 = 9."},{"input":"3 10\n1 4 5","output":"-1","explanation":"No two elements sum to 10."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    k = int(data[1])\n    arr = list(map(int, data[2:2+n]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 10,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '4 9
2 7 11 15', '0 1', false, 'Basic match', 0
FROM public.problems WHERE slug = 'signal-pair-sum'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3 10
1 4 5', '-1', false, 'No valid pair', 1
FROM public.problems WHERE slug = 'signal-pair-sum'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5 6
3 2 4 8 1', '1 2', true, '', 2
FROM public.problems WHERE slug = 'signal-pair-sum'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '4 0
-3 4 3 90', '0 2', true, '', 3
FROM public.problems WHERE slug = 'signal-pair-sum'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '2 10
5 5', '0 1', true, '', 4
FROM public.problems WHERE slug = 'signal-pair-sum'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 4);

-- Problem: Mirror Phrase Check (Easy)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'mirror-phrase-check', 'Mirror Phrase Check', 'Given a line of text, determine whether it reads the same forward and backward after converting all letters to lowercase and removing every non-alphanumeric character.', 'Easy', 'Strings', ARRAY['strings', 'two-pointers']::text[],
  'A single line string S.', 'Print YES if S is a palindrome under the rule, otherwise NO.', '1 <= |S| <= 2 * 10^5', '[{"input":"A man, a plan, a canal: Panama","output":"YES","explanation":"Cleaning gives \"amanaplanacanalpanama\", which is palindromic."},{"input":"DevRank 2026","output":"NO","explanation":"Cleaning gives \"devrank2026\", which is not palindromic."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    line = sys.stdin.readline().rstrip(\"\\n\")\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 10,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'A man, a plan, a canal: Panama', 'YES', false, '', 0
FROM public.problems WHERE slug = 'mirror-phrase-check'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'DevRank 2026', 'NO', false, '', 1
FROM public.problems WHERE slug = 'mirror-phrase-check'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'Race a car', 'NO', true, '', 2
FROM public.problems WHERE slug = 'mirror-phrase-check'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'No lemon, no melon!', 'YES', true, '', 3
FROM public.problems WHERE slug = 'mirror-phrase-check'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '12321', 'YES', true, '', 4
FROM public.problems WHERE slug = 'mirror-phrase-check'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 4);

-- Problem: Peak Energy Window (Easy)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'peak-energy-window', 'Peak Energy Window', 'A solar array logs net energy deltas every minute as N integers (positive or negative). Find the maximum possible sum of any contiguous non-empty subarray.', 'Easy', 'Dynamic Programming', ARRAY['arrays', 'kadane', 'dp']::text[],
  'First line: integer N.
Second line: N space-separated integers.', 'Single integer: the maximum contiguous subarray sum.', '1 <= N <= 2 * 10^5
-10^9 <= a[i] <= 10^9', '[{"input":"9\n-2 1 -3 4 -1 2 1 -5 4","output":"6","explanation":"Subarray [4, -1, 2, 1] has sum 6."},{"input":"3\n-5 -2 -9","output":"-2","explanation":"Best single element is -2."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    arr = list(map(int, data[1:1+n]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 10,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '9
-2 1 -3 4 -1 2 1 -5 4', '6', false, '', 0
FROM public.problems WHERE slug = 'peak-energy-window'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3
-5 -2 -9', '-2', false, '', 1
FROM public.problems WHERE slug = 'peak-energy-window'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5
1 2 3 4 5', '15', true, '', 2
FROM public.problems WHERE slug = 'peak-energy-window'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '1
42', '42', true, '', 3
FROM public.problems WHERE slug = 'peak-energy-window'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '6
5 -4 6 -3 4 -1', '8', true, '', 4
FROM public.problems WHERE slug = 'peak-energy-window'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 4);

-- Problem: Balanced Code Delimiters (Easy)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'balanced-code-delimiters', 'Balanced Code Delimiters', 'Given a string containing only the characters (), {}, and [], determine whether all delimiters are properly opened and closed in the correct nested order.', 'Easy', 'Stack', ARRAY['stack', 'strings']::text[],
  'A single string S of brackets.', 'Print VALID or INVALID.', '1 <= |S| <= 2 * 10^5', '[{"input":"{[()]}","output":"VALID","explanation":"Every opening bracket matches its closing bracket in LIFO order."},{"input":"([)]","output":"INVALID","explanation":"Brackets cross each other."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    s = data[0]\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 10,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '{[()]}', 'VALID', false, '', 0
FROM public.problems WHERE slug = 'balanced-code-delimiters'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '([)]', 'INVALID', false, '', 1
FROM public.problems WHERE slug = 'balanced-code-delimiters'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '()[]{}', 'VALID', true, '', 2
FROM public.problems WHERE slug = 'balanced-code-delimiters'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '((((', 'INVALID', true, '', 3
FROM public.problems WHERE slug = 'balanced-code-delimiters'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '{[]}()', 'VALID', true, '', 4
FROM public.problems WHERE slug = 'balanced-code-delimiters'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 4);

-- Problem: Sorted Vault Lookup (Easy)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'sorted-vault-lookup', 'Sorted Vault Lookup', 'You are given a strictly increasing array of N integers and a target value T. Find the 0-based index of T in O(log N) time, or print -1 if T does not appear.', 'Easy', 'Binary Search', ARRAY['binary-search', 'arrays']::text[],
  'First line: integers N and T.
Second line: N sorted integers.', '0-based index of T or -1.', '1 <= N <= 2 * 10^5
-10^9 <= a[i], T <= 10^9', '[{"input":"6 9\n-1 0 3 5 9 12","output":"4","explanation":"9 is located at index 4."},{"input":"6 2\n-1 0 3 5 9 12","output":"-1","explanation":"2 is absent."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n, target = int(data[0]), int(data[1])\n    arr = list(map(int, data[2:2+n]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 10,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '6 9
-1 0 3 5 9 12', '4', false, '', 0
FROM public.problems WHERE slug = 'sorted-vault-lookup'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '6 2
-1 0 3 5 9 12', '-1', false, '', 1
FROM public.problems WHERE slug = 'sorted-vault-lookup'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '1 7
7', '0', true, '', 2
FROM public.problems WHERE slug = 'sorted-vault-lookup'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5 1
1 3 5 7 9', '0', true, '', 3
FROM public.problems WHERE slug = 'sorted-vault-lookup'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5 9
1 3 5 7 9', '4', true, '', 4
FROM public.problems WHERE slug = 'sorted-vault-lookup'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 4);

-- Problem: Digit Sum Root (Easy)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'digit-sum-root', 'Digit Sum Root', 'Repeatedly sum the decimal digits of a non-negative integer N until only a single digit remains. Output that single digit.', 'Easy', 'Math', ARRAY['math', 'implementation']::text[],
  'A single non-negative integer N.', 'The resulting single digit (0–9).', '0 <= N <= 10^18', '[{"input":"9875","output":"2","explanation":"9+8+7+5 = 29 -> 2+9 = 11 -> 1+1 = 2."},{"input":"0","output":"0","explanation":"Already a single digit."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 10,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '9875', '2', false, '', 0
FROM public.problems WHERE slug = 'digit-sum-root'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '0', '0', false, '', 1
FROM public.problems WHERE slug = 'digit-sum-root'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '9', '9', true, '', 2
FROM public.problems WHERE slug = 'digit-sum-root'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '123456789', '9', true, '', 3
FROM public.problems WHERE slug = 'digit-sum-root'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '999999999999', '9', true, '', 4
FROM public.problems WHERE slug = 'digit-sum-root'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 4);

-- Problem: Anagram Signature (Easy)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'anagram-signature', 'Anagram Signature', 'Given two lowercase English strings A and B, determine if B is an anagram of A (contains the exact same characters with the exact same frequencies).', 'Easy', 'Arrays & Hashing', ARRAY['strings', 'hash-map', 'sorting']::text[],
  'Two space-separated strings A and B.', 'Print YES if they are anagrams, otherwise NO.', '1 <= |A|, |B| <= 2 * 10^5', '[{"input":"listen silent","output":"YES","explanation":"Both have one each of e, i, l, n, s, t."},{"input":"code node","output":"NO","explanation":"Different letters c vs n."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    a, b = data[0], data[1]\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 10,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'listen silent', 'YES', false, '', 0
FROM public.problems WHERE slug = 'anagram-signature'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'code node', 'NO', false, '', 1
FROM public.problems WHERE slug = 'anagram-signature'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'aabbcc bccbaa', 'YES', true, '', 2
FROM public.problems WHERE slug = 'anagram-signature'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'rat car', 'NO', true, '', 3
FROM public.problems WHERE slug = 'anagram-signature'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'ab abc', 'NO', true, '', 4
FROM public.problems WHERE slug = 'anagram-signature'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 4);

-- Problem: Lone Packet ID (Easy)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'lone-packet-id', 'Lone Packet ID', 'In a stream of N packet IDs, every ID appears exactly twice except for one unique packet ID. Find that lone ID using O(1) extra space.', 'Easy', 'Bit Manipulation', ARRAY['bit-manipulation', 'xor', 'arrays']::text[],
  'First line: odd integer N.
Second line: N space-separated integers.', 'The unique packet ID.', '1 <= N <= 2 * 10^5
-10^9 <= id <= 10^9', '[{"input":"5\n4 1 2 1 2","output":"4","explanation":"4 appears only once."},{"input":"1\n99","output":"99","explanation":"Only one packet."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    nums = list(map(int, data[1:1+n]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 10,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5
4 1 2 1 2', '4', false, '', 0
FROM public.problems WHERE slug = 'lone-packet-id'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '1
99', '99', false, '', 1
FROM public.problems WHERE slug = 'lone-packet-id'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '7
-3 5 8 -3 8 9 5', '9', true, '', 2
FROM public.problems WHERE slug = 'lone-packet-id'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3
0 7 0', '7', true, '', 3
FROM public.problems WHERE slug = 'lone-packet-id'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);

-- Problem: Step Ladder Ways (Easy)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'step-ladder-ways', 'Step Ladder Ways', 'A climber needs to reach step N. Each move climbs either 1 or 2 steps. Compute the total number of distinct ways to reach the top.', 'Easy', 'Dynamic Programming', ARRAY['dp', 'fibonacci']::text[],
  'A single integer N.', 'Number of distinct ways to reach step N.', '1 <= N <= 70', '[{"input":"3","output":"3","explanation":"Ways: 1+1+1, 1+2, 2+1."},{"input":"5","output":"8","explanation":"Fibonacci sequence gives 8."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 10,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3', '3', false, '', 0
FROM public.problems WHERE slug = 'step-ladder-ways'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5', '8', false, '', 1
FROM public.problems WHERE slug = 'step-ladder-ways'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '1', '1', true, '', 2
FROM public.problems WHERE slug = 'step-ladder-ways'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '10', '89', true, '', 3
FROM public.problems WHERE slug = 'step-ladder-ways'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '30', '1346269', true, '', 4
FROM public.problems WHERE slug = 'step-ladder-ways'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 4);

-- Problem: Compact Zero Shift (Easy)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'compact-zero-shift', 'Compact Zero Shift', 'Given an array of N integers, move all zeroes to the end while keeping the relative order of all non-zero elements unchanged.', 'Easy', 'Two Pointers', ARRAY['arrays', 'two-pointers']::text[],
  'First line: integer N.
Second line: N space-separated integers.', 'The rearranged array as space-separated integers.', '1 <= N <= 2 * 10^5
-10^9 <= a[i] <= 10^9', '[{"input":"5\n0 1 0 3 12","output":"1 3 12 0 0","explanation":"Non-zero elements keep order [1,3,12], zeroes move right."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    arr = list(map(int, data[1:1+n]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 10,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5
0 1 0 3 12', '1 3 12 0 0', false, '', 0
FROM public.problems WHERE slug = 'compact-zero-shift'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3
0 0 0', '0 0 0', false, '', 1
FROM public.problems WHERE slug = 'compact-zero-shift'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '4
4 3 2 1', '4 3 2 1', true, '', 2
FROM public.problems WHERE slug = 'compact-zero-shift'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '6
0 -1 0 5 -2 0', '-1 5 -2 0 0 0', true, '', 3
FROM public.problems WHERE slug = 'compact-zero-shift'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);

-- Problem: Prime Check Verifier (Easy)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'prime-check-verifier', 'Prime Check Verifier', 'Given T integers, determine for each integer whether it is a prime number.', 'Easy', 'Math', ARRAY['math', 'primes']::text[],
  'First line: integer T.
Next T lines: one integer X per line.', 'For each query, print PRIME or NOT PRIME on its own line.', '1 <= T <= 1000
0 <= X <= 10^9', '[{"input":"3\n2\n15\n97","output":"PRIME\nNOT PRIME\nPRIME","explanation":"2 and 97 are prime; 15 = 3 * 5."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    t = int(data[0])\n    nums = list(map(int, data[1:1+t]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 10,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3
2
15
97', 'PRIME
NOT PRIME
PRIME', false, '', 0
FROM public.problems WHERE slug = 'prime-check-verifier'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '4
0
1
3
4', 'NOT PRIME
NOT PRIME
PRIME
NOT PRIME', true, '', 1
FROM public.problems WHERE slug = 'prime-check-verifier'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3
999999937
100000000
7919', 'PRIME
NOT PRIME
PRIME', true, '', 2
FROM public.problems WHERE slug = 'prime-check-verifier'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);

-- Problem: Best Stock Margin (Easy)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'best-stock-margin', 'Best Stock Margin', 'You are given daily prices of a stock for N days. You may buy once and sell once on a later day. Output the maximum profit possible, or 0 if no profit can be made.', 'Easy', 'Greedy', ARRAY['arrays', 'greedy']::text[],
  'First line: integer N.
Second line: N space-separated prices.', 'Single integer: maximum profit.', '1 <= N <= 2 * 10^5
0 <= price[i] <= 10^9', '[{"input":"6\n7 1 5 3 6 4","output":"5","explanation":"Buy at 1 (day 2), sell at 6 (day 5)."},{"input":"5\n7 6 4 3 1","output":"0","explanation":"Prices strictly decrease."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    prices = list(map(int, data[1:1+n]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 10,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '6
7 1 5 3 6 4', '5', false, '', 0
FROM public.problems WHERE slug = 'best-stock-margin'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5
7 6 4 3 1', '0', false, '', 1
FROM public.problems WHERE slug = 'best-stock-margin'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '2
2 10', '8', true, '', 2
FROM public.problems WHERE slug = 'best-stock-margin'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '7
3 8 1 9 2 4 11', '10', true, '', 3
FROM public.problems WHERE slug = 'best-stock-margin'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);

-- Problem: Unique Character Span (Medium)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'unique-character-span', 'Unique Character Span', 'Given a string S (no whitespace), find the length of the longest contiguous substring that contains no repeating characters.', 'Medium', 'Sliding Window', ARRAY['strings', 'sliding-window', 'hash-map']::text[],
  'A single non-empty string S.', 'Single integer: maximum length of a substring with unique characters.', '1 <= |S| <= 2 * 10^5', '[{"input":"abcabcbb","output":"3","explanation":"\"abc\" has length 3."},{"input":"bbbbb","output":"1","explanation":"\"b\" has length 1."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    s = data[0]\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 25,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'abcabcbb', '3', false, '', 0
FROM public.problems WHERE slug = 'unique-character-span'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'bbbbb', '1', false, '', 1
FROM public.problems WHERE slug = 'unique-character-span'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'pwwkew', '3', true, '', 2
FROM public.problems WHERE slug = 'unique-character-span'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'devrankplatform', '10', true, '', 3
FROM public.problems WHERE slug = 'unique-character-span'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'abcdefg', '7', true, '', 4
FROM public.problems WHERE slug = 'unique-character-span'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 4);

-- Problem: Product Excluding Self (Medium)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'product-excluding-self', 'Product Excluding Self', 'Given an array of N integers, output an array P where P[i] is the product of all elements of the array except a[i]. Do not use division.', 'Medium', 'Arrays & Hashing', ARRAY['arrays', 'prefix-sum']::text[],
  'First line: integer N.
Second line: N space-separated integers.', 'N space-separated integers representing P.', '2 <= N <= 10^5
The product of any prefix or suffix fits in a 64-bit signed integer.', '[{"input":"4\n1 2 3 4","output":"24 12 8 6","explanation":"For index 0: 2*3*4 = 24."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    arr = list(map(int, data[1:1+n]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 25,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '4
1 2 3 4', '24 12 8 6', false, '', 0
FROM public.problems WHERE slug = 'product-excluding-self'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5
-1 1 0 -3 3', '0 0 9 0 0', false, '', 1
FROM public.problems WHERE slug = 'product-excluding-self'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3
2 0 0', '0 0 0', true, '', 2
FROM public.problems WHERE slug = 'product-excluding-self'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3
5 2 3', '6 15 10', true, '', 3
FROM public.problems WHERE slug = 'product-excluding-self'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);

-- Problem: Minimum Coin Bundle (Medium)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'minimum-coin-bundle', 'Minimum Coin Bundle', 'You have N coin denominations with infinite supply of each. Compute the minimum number of coins required to make the exact target amount A. If impossible, output -1.', 'Medium', 'Dynamic Programming', ARRAY['dp', 'unbounded-knapsack']::text[],
  'First line: integers N and A.
Second line: N space-separated positive coin values.', 'Minimum number of coins or -1.', '1 <= N <= 100
0 <= A <= 10^4
1 <= coin[i] <= 10^4', '[{"input":"3 11\n1 2 5","output":"3","explanation":"5 + 5 + 1 = 11."},{"input":"1 3\n2","output":"-1","explanation":"Cannot form 3 using only 2s."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n, amount = int(data[0]), int(data[1])\n    coins = list(map(int, data[2:2+n]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 25,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3 11
1 2 5', '3', false, '', 0
FROM public.problems WHERE slug = 'minimum-coin-bundle'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '1 3
2', '-1', false, '', 1
FROM public.problems WHERE slug = 'minimum-coin-bundle'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3 0
1 2 5', '0', true, '', 2
FROM public.problems WHERE slug = 'minimum-coin-bundle'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '4 27
2 5 10 1', '4', true, '', 3
FROM public.problems WHERE slug = 'minimum-coin-bundle'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3 6
1 3 4', '2', true, '', 4
FROM public.problems WHERE slug = 'minimum-coin-bundle'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 4);

-- Problem: Merge Time Windows (Medium)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'merge-time-windows', 'Merge Time Windows', 'Given N closed intervals [L, R], merge all overlapping intervals and print the resulting disjoint intervals sorted by start time.', 'Medium', 'Intervals', ARRAY['intervals', 'sorting', 'greedy']::text[],
  'First line: integer N.
Next N lines: two integers L and R.', 'Each merged interval on its own line as "L R".', '1 <= N <= 10^5
0 <= L <= R <= 10^9', '[{"input":"4\n1 3\n2 6\n8 10\n15 18","output":"1 6\n8 10\n15 18","explanation":"[1,3] and [2,6] merge into [1,6]."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 25,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '4
1 3
2 6
8 10
15 18', '1 6
8 10
15 18', false, '', 0
FROM public.problems WHERE slug = 'merge-time-windows'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '2
1 4
4 5', '1 5', false, '', 1
FROM public.problems WHERE slug = 'merge-time-windows'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3
5 7
1 3
2 6', '1 7', true, '', 2
FROM public.problems WHERE slug = 'merge-time-windows'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '1
10 20', '10 20', true, '', 3
FROM public.problems WHERE slug = 'merge-time-windows'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);

-- Problem: Target Sum Subarrays (Medium)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'target-sum-subarrays', 'Target Sum Subarrays', 'Given an array of N integers (possibly negative or zero) and a target K, count the total number of contiguous subarrays whose sum equals K.', 'Medium', 'Arrays & Hashing', ARRAY['prefix-sum', 'hash-map']::text[],
  'First line: integers N and K.
Second line: N space-separated integers.', 'Single integer: count of subarrays with sum K.', '1 <= N <= 2 * 10^5
-10^4 <= a[i] <= 10^4
-10^9 <= K <= 10^9', '[{"input":"3 2\n1 1 1","output":"2","explanation":"Subarrays [1,1] at (0,1) and (1,2)."},{"input":"3 3\n1 2 3","output":"2","explanation":"[1,2] and [3]."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n, k = int(data[0]), int(data[1])\n    arr = list(map(int, data[2:2+n]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 25,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3 2
1 1 1', '2', false, '', 0
FROM public.problems WHERE slug = 'target-sum-subarrays'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3 3
1 2 3', '2', false, '', 1
FROM public.problems WHERE slug = 'target-sum-subarrays'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5 0
0 0 0 0 0', '15', true, '', 2
FROM public.problems WHERE slug = 'target-sum-subarrays'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '6 0
1 -1 2 -2 3 -3', '6', true, '', 3
FROM public.problems WHERE slug = 'target-sum-subarrays'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);

-- Problem: Longest Rising Sequence (Medium)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'longest-rising-sequence', 'Longest Rising Sequence', 'Find the length of the longest strictly increasing subsequence in an array of N integers.', 'Medium', 'Dynamic Programming', ARRAY['dp', 'binary-search']::text[],
  'First line: integer N.
Second line: N space-separated integers.', 'Single integer: length of the LIS.', '1 <= N <= 10^5
-10^9 <= a[i] <= 10^9', '[{"input":"8\n10 9 2 5 3 7 101 18","output":"4","explanation":"One LIS is [2, 3, 7, 101]."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    arr = list(map(int, data[1:1+n]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 25,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '8
10 9 2 5 3 7 101 18', '4', false, '', 0
FROM public.problems WHERE slug = 'longest-rising-sequence'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '6
0 1 0 3 2 3', '4', false, '', 1
FROM public.problems WHERE slug = 'longest-rising-sequence'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '4
7 7 7 7', '1', true, '', 2
FROM public.problems WHERE slug = 'longest-rising-sequence'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5
1 2 3 4 5', '5', true, '', 3
FROM public.problems WHERE slug = 'longest-rising-sequence'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);

-- Problem: Next Warmer Reading (Medium)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'next-warmer-reading', 'Next Warmer Reading', 'Given daily temperature readings for N days, output for each day how many days you must wait until a strictly warmer temperature occurs. If none exists, output 0 for that day.', 'Medium', 'Stack', ARRAY['monotonic-stack', 'arrays']::text[],
  'First line: integer N.
Second line: N space-separated temperatures.', 'N space-separated integers.', '1 <= N <= 10^5
-100 <= temp[i] <= 1000', '[{"input":"8\n73 74 75 71 69 72 76 73","output":"1 1 4 2 1 1 0 0","explanation":"Wait 1 day after 73 for 74, etc."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    temps = list(map(int, data[1:1+n]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 25,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '8
73 74 75 71 69 72 76 73', '1 1 4 2 1 1 0 0', false, '', 0
FROM public.problems WHERE slug = 'next-warmer-reading'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '4
30 40 50 60', '1 1 1 0', false, '', 1
FROM public.problems WHERE slug = 'next-warmer-reading'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3
90 80 70', '0 0 0', true, '', 2
FROM public.problems WHERE slug = 'next-warmer-reading'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);

-- Problem: Water Basin Area (Medium)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'water-basin-area', 'Water Basin Area', 'Given N vertical barrier heights placed at positions 0 through N-1, choose two barriers that form a container with the x-axis holding the maximum amount of water.', 'Medium', 'Two Pointers', ARRAY['two-pointers', 'greedy', 'arrays']::text[],
  'First line: integer N.
Second line: N non-negative integers.', 'Single integer: maximum water area.', '2 <= N <= 10^5
0 <= h[i] <= 10^4', '[{"input":"9\n1 8 6 2 5 4 8 3 7","output":"49","explanation":"Barriers at index 1 (height 8) and 8 (height 7) give min(8,7) * 7 = 49."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    h = list(map(int, data[1:1+n]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 25,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '9
1 8 6 2 5 4 8 3 7', '49', false, '', 0
FROM public.problems WHERE slug = 'water-basin-area'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '2
1 1', '1', false, '', 1
FROM public.problems WHERE slug = 'water-basin-area'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5
4 3 2 1 4', '16', true, '', 2
FROM public.problems WHERE slug = 'water-basin-area'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '6
1 2 4 3 2 1', '4', true, '', 3
FROM public.problems WHERE slug = 'water-basin-area'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);

-- Problem: Island Cluster Count (Medium)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'island-cluster-count', 'Island Cluster Count', 'Given an R x C grid of characters "1" (land) and "0" (water), count the number of connected islands. Two land cells are connected if they share a side horizontally or vertically.', 'Medium', 'Graphs', ARRAY['graphs', 'bfs', 'dfs', 'grid']::text[],
  'First line: integers R and C.
Next R lines: a string of C characters (0 or 1).', 'Single integer: number of islands.', '1 <= R, C <= 300', '[{"input":"4 5\n11110\n11010\n11000\n00000","output":"1","explanation":"All land forms a single island."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    r, c = int(data[0]), int(data[1])\n    grid = [list(data[2+i]) for i in range(r)]\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 25,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '4 5
11110
11010
11000
00000', '1', false, '', 0
FROM public.problems WHERE slug = 'island-cluster-count'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '4 5
11000
11000
00100
00011', '3', false, '', 1
FROM public.problems WHERE slug = 'island-cluster-count'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '2 2
00
00', '0', true, '', 2
FROM public.problems WHERE slug = 'island-cluster-count'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3 3
101
010
101', '5', true, '', 3
FROM public.problems WHERE slug = 'island-cluster-count'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);

-- Problem: Dependency Order Check (Medium)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'dependency-order-check', 'Dependency Order Check', 'You have N modules numbered 0 to N-1 and M dependency rules "A B" meaning module A must be built before module B. Determine whether it is possible to build all modules without circular dependencies.', 'Medium', 'Graphs', ARRAY['graphs', 'topological-sort', 'bfs']::text[],
  'First line: integers N and M.
Next M lines: two integers A and B.', 'Print POSSIBLE or IMPOSSIBLE.', '1 <= N <= 10^5
0 <= M <= 2 * 10^5', '[{"input":"2 1\n0 1","output":"POSSIBLE","explanation":"Build 0 then 1."},{"input":"2 2\n0 1\n1 0","output":"IMPOSSIBLE","explanation":"Cycle between 0 and 1."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n, m = int(data[0]), int(data[1])\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 25,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '2 1
0 1', 'POSSIBLE', false, '', 0
FROM public.problems WHERE slug = 'dependency-order-check'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '2 2
0 1
1 0', 'IMPOSSIBLE', false, '', 1
FROM public.problems WHERE slug = 'dependency-order-check'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '4 4
0 1
1 2
2 3
3 1', 'IMPOSSIBLE', true, '', 2
FROM public.problems WHERE slug = 'dependency-order-check'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5 4
0 1
0 2
1 3
2 4', 'POSSIBLE', true, '', 3
FROM public.problems WHERE slug = 'dependency-order-check'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);

-- Problem: Cargo Ship Capacity (Medium)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'cargo-ship-capacity', 'Cargo Ship Capacity', 'N packages must be shipped in order within D days. Each day, consecutive packages are loaded onto a ship with fixed capacity C. Find the minimum capacity C required to ship all packages within D days.', 'Medium', 'Binary Search', ARRAY['binary-search', 'greedy']::text[],
  'First line: integers N and D.
Second line: N package weights.', 'Minimum ship capacity C.', '1 <= D <= N <= 5 * 10^4
1 <= w[i] <= 5000', '[{"input":"10 5\n1 2 3 4 5 6 7 8 9 10","output":"15","explanation":"Capacity 15 ships all packages in 5 days."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n, d = int(data[0]), int(data[1])\n    w = list(map(int, data[2:2+n]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 25,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '10 5
1 2 3 4 5 6 7 8 9 10', '15', false, '', 0
FROM public.problems WHERE slug = 'cargo-ship-capacity'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '6 3
3 2 2 4 1 4', '6', false, '', 1
FROM public.problems WHERE slug = 'cargo-ship-capacity'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5 4
1 2 3 1 1', '3', true, '', 2
FROM public.problems WHERE slug = 'cargo-ship-capacity'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);

-- Problem: Unique Grid Routes (Medium)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'unique-grid-routes', 'Unique Grid Routes', 'A robot starts at the top-left corner of an R x C grid and may only move Right or Down. Compute the number of distinct paths to the bottom-right corner modulo 10^9 + 7.', 'Medium', 'Dynamic Programming', ARRAY['dp', 'combinatorics', 'grid']::text[],
  'Two integers R and C.', 'Number of paths modulo 1000000007.', '1 <= R, C <= 1000', '[{"input":"3 7","output":"28","explanation":"C(8, 2) = 28."},{"input":"3 2","output":"3","explanation":"Three distinct paths."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    r, c = int(data[0]), int(data[1])\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 25,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3 7', '28', false, '', 0
FROM public.problems WHERE slug = 'unique-grid-routes'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3 2', '3', false, '', 1
FROM public.problems WHERE slug = 'unique-grid-routes'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '1 1', '1', true, '', 2
FROM public.problems WHERE slug = 'unique-grid-routes'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '15 15', '40116600', true, '', 3
FROM public.problems WHERE slug = 'unique-grid-routes'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);

-- Problem: Rainwater Reserve (Hard)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'rainwater-reserve', 'Rainwater Reserve', 'Given an elevation map of N unit-width bars, compute how much rainwater can be trapped between bars after rainfall.', 'Hard', 'Two Pointers', ARRAY['two-pointers', 'stack', 'dp']::text[],
  'First line: integer N.
Second line: N non-negative bar heights.', 'Total trapped rainwater units.', '1 <= N <= 2 * 10^5
0 <= h[i] <= 10^5', '[{"input":"12\n0 1 0 2 1 0 1 3 2 1 2 1","output":"6","explanation":"6 units of water fit inside the troughs."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    h = list(map(int, data[1:1+n]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 50,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '12
0 1 0 2 1 0 1 3 2 1 2 1', '6', false, '', 0
FROM public.problems WHERE slug = 'rainwater-reserve'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '6
4 2 0 3 2 5', '9', false, '', 1
FROM public.problems WHERE slug = 'rainwater-reserve'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3
1 2 3', '0', true, '', 2
FROM public.problems WHERE slug = 'rainwater-reserve'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5
5 0 0 0 5', '15', true, '', 3
FROM public.problems WHERE slug = 'rainwater-reserve'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);

-- Problem: String Edit Distance (Hard)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'string-edit-distance', 'String Edit Distance', 'Given two strings A and B, compute the minimum number of operations required to convert A into B using insertions, deletions, or single-character replacements.', 'Hard', 'Dynamic Programming', ARRAY['dp', 'strings']::text[],
  'Two space-separated lowercase strings A and B.', 'Minimum edit distance.', '1 <= |A|, |B| <= 1000', '[{"input":"horse ros","output":"3","explanation":"horse -> rorse -> rose -> ros."},{"input":"intention execution","output":"5","explanation":"Requires 5 operations."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    a, b = data[0], data[1]\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 50,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'horse ros', '3', false, '', 0
FROM public.problems WHERE slug = 'string-edit-distance'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'intention execution', '5', false, '', 1
FROM public.problems WHERE slug = 'string-edit-distance'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'abc abc', '0', true, '', 2
FROM public.problems WHERE slug = 'string-edit-distance'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'sunday saturday', '3', true, '', 3
FROM public.problems WHERE slug = 'string-edit-distance'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);

-- Problem: Largest Skyline Rectangle (Hard)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'largest-skyline-rect', 'Largest Skyline Rectangle', 'Given N adjacent histogram bars each of width 1, find the area of the largest rectangle that fits completely within the histogram.', 'Hard', 'Stack', ARRAY['monotonic-stack', 'arrays']::text[],
  'First line: integer N.
Second line: N non-negative heights.', 'Single integer: maximum rectangle area.', '1 <= N <= 2 * 10^5
0 <= h[i] <= 10^5', '[{"input":"6\n2 1 5 6 2 3","output":"10","explanation":"Bars of height 5 and 6 form a 5x2 = 10 rectangle."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n = int(data[0])\n    h = list(map(int, data[1:1+n]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 50,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '6
2 1 5 6 2 3', '10', false, '', 0
FROM public.problems WHERE slug = 'largest-skyline-rect'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '2
2 4', '4', false, '', 1
FROM public.problems WHERE slug = 'largest-skyline-rect'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5
6 2 5 4 5', '12', true, '', 2
FROM public.problems WHERE slug = 'largest-skyline-rect'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '4
1 1 1 1', '4', true, '', 3
FROM public.problems WHERE slug = 'largest-skyline-rect'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);

-- Problem: Shortest Signal Route (Hard)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'shortest-signal-route', 'Shortest Signal Route', 'A directed network has N nodes (1 to N) and M weighted edges (u, v, w) with non-negative latency w. Compute the shortest latency from node 1 to every node i (1..N). Print -1 if unreachable.', 'Hard', 'Graphs', ARRAY['graphs', 'dijkstra', 'heap']::text[],
  'First line: integers N and M.
Next M lines: u v w.', 'N space-separated integers: distance from node 1 to node 1..N.', '1 <= N <= 10^5
0 <= M <= 2 * 10^5
0 <= w <= 10^9', '[{"input":"4 4\n1 2 4\n1 3 1\n3 2 2\n2 4 1","output":"0 3 1 4","explanation":"1->3->2->4 has total weight 4."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n, m = int(data[0]), int(data[1])\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 50,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '4 4
1 2 4
1 3 1
3 2 2
2 4 1', '0 3 1 4', false, '', 0
FROM public.problems WHERE slug = 'shortest-signal-route'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3 1
1 2 5', '0 5 -1', false, '', 1
FROM public.problems WHERE slug = 'shortest-signal-route'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '5 6
1 2 2
1 3 5
2 3 1
2 4 7
3 4 2
4 5 1', '0 2 3 5 6', true, '', 2
FROM public.problems WHERE slug = 'shortest-signal-route'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);

-- Problem: Sliding Window Peak (Hard)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'sliding-window-peak', 'Sliding Window Peak', 'Given an array of N integers and a window size K, slide the window from left to right and print the maximum value in each window.', 'Hard', 'Sliding Window', ARRAY['sliding-window', 'deque', 'arrays']::text[],
  'First line: integers N and K.
Second line: N space-separated integers.', 'N - K + 1 space-separated integers.', '1 <= K <= N <= 2 * 10^5
-10^9 <= a[i] <= 10^9', '[{"input":"8 3\n1 3 -1 -3 5 3 6 7","output":"3 3 5 5 6 7","explanation":"Max of each size-3 window."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    n, k = int(data[0]), int(data[1])\n    arr = list(map(int, data[2:2+n]))\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 50,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '8 3
1 3 -1 -3 5 3 6 7', '3 3 5 5 6 7', false, '', 0
FROM public.problems WHERE slug = 'sliding-window-peak'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '3 1
5 -2 9', '5 -2 9', false, '', 1
FROM public.problems WHERE slug = 'sliding-window-peak'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, '4 4
2 8 3 1', '8', true, '', 2
FROM public.problems WHERE slug = 'sliding-window-peak'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);

-- Problem: Common Subsequence Length (Hard)
INSERT INTO public.problems (
  slug, title, description, difficulty, category, tags,
  input_format, output_format, constraints, examples, starter_code,
  supported_languages, time_limit_ms, memory_limit_kb, points,
  total_submissions, accepted_submissions, is_published
) VALUES (
  'common-subsequence-length', 'Common Subsequence Length', 'Given two strings A and B, find the length of their longest common subsequence (LCS). A subsequence preserves relative order without needing to be contiguous.', 'Hard', 'Dynamic Programming', ARRAY['dp', 'strings']::text[],
  'Two space-separated strings A and B.', 'Single integer: length of LCS.', '1 <= |A|, |B| <= 1000', '[{"input":"abcde ace","output":"3","explanation":"LCS is \"ace\"."},{"input":"abc def","output":"0","explanation":"No common characters."}]'::jsonb, '{"python":"import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    a, b = data[0], data[1]\n\nif __name__ == \"__main__\":\n    solve()\n","cpp":"#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n","java":"import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n","c":"#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n"}'::jsonb,
  ARRAY['python', 'cpp', 'java', 'c']::text[], 2000, 262144, 50,
  0, 0, true
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'abcde ace', '3', false, '', 0
FROM public.problems WHERE slug = 'common-subsequence-length'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 0);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'abc def', '0', false, '', 1
FROM public.problems WHERE slug = 'common-subsequence-length'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 1);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'devrank rankdev', '4', true, '', 2
FROM public.problems WHERE slug = 'common-subsequence-length'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 2);
INSERT INTO public.test_cases (problem_id, input, expected_output, is_hidden, explanation, order_index)
SELECT id, 'aggtab gxtxayb', '4', true, '', 3
FROM public.problems WHERE slug = 'common-subsequence-length'
AND NOT EXISTS (SELECT 1 FROM public.test_cases WHERE problem_id = problems.id AND order_index = 3);

-- Daily Challenge for today (if not already configured)
INSERT INTO public.daily_challenges (challenge_date, problem_id, bonus_points)
SELECT CURRENT_DATE, id, 25 FROM public.problems WHERE slug = 'signal-pair-sum'
ON CONFLICT (challenge_date) DO NOTHING;
