/**
 * DevRank Original Problem Set - Part 2 (Problems 16–30)
 */

const makeStarter = (pyHint = '') => ({
  python: `import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    ${pyHint || '# Write your solution here'}\n\nif __name__ == "__main__":\n    solve()\n`,
  cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <queue>\n#include <stack>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n`,
  java: `import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        // Write your solution here\n    }\n}\n`,
  c: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n`,
});

export const problemsPart2 = [
  // 16. Medium - Intervals
  {
    slug: 'merge-time-windows',
    title: 'Merge Time Windows',
    difficulty: 'Medium',
    category: 'Intervals',
    tags: ['intervals', 'sorting', 'greedy'],
    points: 25,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given N closed intervals [L, R], merge all overlapping intervals and print the resulting disjoint intervals sorted by start time.',
    input_format: 'First line: integer N.\nNext N lines: two integers L and R.',
    output_format: 'Each merged interval on its own line as "L R".',
    constraints: '1 <= N <= 10^5\n0 <= L <= R <= 10^9',
    examples: [
      { input: '4\n1 3\n2 6\n8 10\n15 18', output: '1 6\n8 10\n15 18', explanation: '[1,3] and [2,6] merge into [1,6].' },
    ],
    starter_code: makeStarter('n = int(data[0])'),
    test_cases: [
      { input: '4\n1 3\n2 6\n8 10\n15 18', expected_output: '1 6\n8 10\n15 18', is_hidden: false },
      { input: '2\n1 4\n4 5', expected_output: '1 5', is_hidden: false },
      { input: '3\n5 7\n1 3\n2 6', expected_output: '1 7', is_hidden: true },
      { input: '1\n10 20', expected_output: '10 20', is_hidden: true },
    ],
  },
  // 17. Medium - Prefix Sum & Hashing
  {
    slug: 'target-sum-subarrays',
    title: 'Target Sum Subarrays',
    difficulty: 'Medium',
    category: 'Arrays & Hashing',
    tags: ['prefix-sum', 'hash-map'],
    points: 25,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given an array of N integers (possibly negative or zero) and a target K, count the total number of contiguous subarrays whose sum equals K.',
    input_format: 'First line: integers N and K.\nSecond line: N space-separated integers.',
    output_format: 'Single integer: count of subarrays with sum K.',
    constraints: '1 <= N <= 2 * 10^5\n-10^4 <= a[i] <= 10^4\n-10^9 <= K <= 10^9',
    examples: [
      { input: '3 2\n1 1 1', output: '2', explanation: 'Subarrays [1,1] at (0,1) and (1,2).' },
      { input: '3 3\n1 2 3', output: '2', explanation: '[1,2] and [3].' },
    ],
    starter_code: makeStarter('n, k = int(data[0]), int(data[1])\n    arr = list(map(int, data[2:2+n]))'),
    test_cases: [
      { input: '3 2\n1 1 1', expected_output: '2', is_hidden: false },
      { input: '3 3\n1 2 3', expected_output: '2', is_hidden: false },
      { input: '5 0\n0 0 0 0 0', expected_output: '15', is_hidden: true },
      { input: '6 0\n1 -1 2 -2 3 -3', expected_output: '6', is_hidden: true },
    ],
  },
  // 18. Medium - Dynamic Programming
  {
    slug: 'longest-rising-sequence',
    title: 'Longest Rising Sequence',
    difficulty: 'Medium',
    category: 'Dynamic Programming',
    tags: ['dp', 'binary-search'],
    points: 25,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Find the length of the longest strictly increasing subsequence in an array of N integers.',
    input_format: 'First line: integer N.\nSecond line: N space-separated integers.',
    output_format: 'Single integer: length of the LIS.',
    constraints: '1 <= N <= 10^5\n-10^9 <= a[i] <= 10^9',
    examples: [
      { input: '8\n10 9 2 5 3 7 101 18', output: '4', explanation: 'One LIS is [2, 3, 7, 101].' },
    ],
    starter_code: makeStarter('n = int(data[0])\n    arr = list(map(int, data[1:1+n]))'),
    test_cases: [
      { input: '8\n10 9 2 5 3 7 101 18', expected_output: '4', is_hidden: false },
      { input: '6\n0 1 0 3 2 3', expected_output: '4', is_hidden: false },
      { input: '4\n7 7 7 7', expected_output: '1', is_hidden: true },
      { input: '5\n1 2 3 4 5', expected_output: '5', is_hidden: true },
    ],
  },
  // 19. Medium - Stack / Monotonic Stack
  {
    slug: 'next-warmer-reading',
    title: 'Next Warmer Reading',
    difficulty: 'Medium',
    category: 'Stack',
    tags: ['monotonic-stack', 'arrays'],
    points: 25,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given daily temperature readings for N days, output for each day how many days you must wait until a strictly warmer temperature occurs. If none exists, output 0 for that day.',
    input_format: 'First line: integer N.\nSecond line: N space-separated temperatures.',
    output_format: 'N space-separated integers.',
    constraints: '1 <= N <= 10^5\n-100 <= temp[i] <= 1000',
    examples: [
      { input: '8\n73 74 75 71 69 72 76 73', output: '1 1 4 2 1 1 0 0', explanation: 'Wait 1 day after 73 for 74, etc.' },
    ],
    starter_code: makeStarter('n = int(data[0])\n    temps = list(map(int, data[1:1+n]))'),
    test_cases: [
      { input: '8\n73 74 75 71 69 72 76 73', expected_output: '1 1 4 2 1 1 0 0', is_hidden: false },
      { input: '4\n30 40 50 60', expected_output: '1 1 1 0', is_hidden: false },
      { input: '3\n90 80 70', expected_output: '0 0 0', is_hidden: true },
    ],
  },
  // 20. Medium - Two Pointers
  {
    slug: 'water-basin-area',
    title: 'Water Basin Area',
    difficulty: 'Medium',
    category: 'Two Pointers',
    tags: ['two-pointers', 'greedy', 'arrays'],
    points: 25,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given N vertical barrier heights placed at positions 0 through N-1, choose two barriers that form a container with the x-axis holding the maximum amount of water.',
    input_format: 'First line: integer N.\nSecond line: N non-negative integers.',
    output_format: 'Single integer: maximum water area.',
    constraints: '2 <= N <= 10^5\n0 <= h[i] <= 10^4',
    examples: [
      { input: '9\n1 8 6 2 5 4 8 3 7', output: '49', explanation: 'Barriers at index 1 (height 8) and 8 (height 7) give min(8,7) * 7 = 49.' },
    ],
    starter_code: makeStarter('n = int(data[0])\n    h = list(map(int, data[1:1+n]))'),
    test_cases: [
      { input: '9\n1 8 6 2 5 4 8 3 7', expected_output: '49', is_hidden: false },
      { input: '2\n1 1', expected_output: '1', is_hidden: false },
      { input: '5\n4 3 2 1 4', expected_output: '16', is_hidden: true },
      { input: '6\n1 2 4 3 2 1', expected_output: '4', is_hidden: true },
    ],
  },
  // 21. Medium - Graphs (BFS/DFS)
  {
    slug: 'island-cluster-count',
    title: 'Island Cluster Count',
    difficulty: 'Medium',
    category: 'Graphs',
    tags: ['graphs', 'bfs', 'dfs', 'grid'],
    points: 25,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given an R x C grid of characters "1" (land) and "0" (water), count the number of connected islands. Two land cells are connected if they share a side horizontally or vertically.',
    input_format: 'First line: integers R and C.\nNext R lines: a string of C characters (0 or 1).',
    output_format: 'Single integer: number of islands.',
    constraints: '1 <= R, C <= 300',
    examples: [
      { input: '4 5\n11110\n11010\n11000\n00000', output: '1', explanation: 'All land forms a single island.' },
    ],
    starter_code: makeStarter('r, c = int(data[0]), int(data[1])\n    grid = [list(data[2+i]) for i in range(r)]'),
    test_cases: [
      { input: '4 5\n11110\n11010\n11000\n00000', expected_output: '1', is_hidden: false },
      { input: '4 5\n11000\n11000\n00100\n00011', expected_output: '3', is_hidden: false },
      { input: '2 2\n00\n00', expected_output: '0', is_hidden: true },
      { input: '3 3\n101\n010\n101', expected_output: '5', is_hidden: true },
    ],
  },
  // 22. Medium - Graphs (Topological Sort)
  {
    slug: 'dependency-order-check',
    title: 'Dependency Order Check',
    difficulty: 'Medium',
    category: 'Graphs',
    tags: ['graphs', 'topological-sort', 'bfs'],
    points: 25,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'You have N modules numbered 0 to N-1 and M dependency rules "A B" meaning module A must be built before module B. Determine whether it is possible to build all modules without circular dependencies.',
    input_format: 'First line: integers N and M.\nNext M lines: two integers A and B.',
    output_format: 'Print POSSIBLE or IMPOSSIBLE.',
    constraints: '1 <= N <= 10^5\n0 <= M <= 2 * 10^5',
    examples: [
      { input: '2 1\n0 1', output: 'POSSIBLE', explanation: 'Build 0 then 1.' },
      { input: '2 2\n0 1\n1 0', output: 'IMPOSSIBLE', explanation: 'Cycle between 0 and 1.' },
    ],
    starter_code: makeStarter('n, m = int(data[0]), int(data[1])'),
    test_cases: [
      { input: '2 1\n0 1', expected_output: 'POSSIBLE', is_hidden: false },
      { input: '2 2\n0 1\n1 0', expected_output: 'IMPOSSIBLE', is_hidden: false },
      { input: '4 4\n0 1\n1 2\n2 3\n3 1', expected_output: 'IMPOSSIBLE', is_hidden: true },
      { input: '5 4\n0 1\n0 2\n1 3\n2 4', expected_output: 'POSSIBLE', is_hidden: true },
    ],
  },
  // 23. Medium - Binary Search on Answer
  {
    slug: 'cargo-ship-capacity',
    title: 'Cargo Ship Capacity',
    difficulty: 'Medium',
    category: 'Binary Search',
    tags: ['binary-search', 'greedy'],
    points: 25,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'N packages must be shipped in order within D days. Each day, consecutive packages are loaded onto a ship with fixed capacity C. Find the minimum capacity C required to ship all packages within D days.',
    input_format: 'First line: integers N and D.\nSecond line: N package weights.',
    output_format: 'Minimum ship capacity C.',
    constraints: '1 <= D <= N <= 5 * 10^4\n1 <= w[i] <= 5000',
    examples: [
      { input: '10 5\n1 2 3 4 5 6 7 8 9 10', output: '15', explanation: 'Capacity 15 ships all packages in 5 days.' },
    ],
    starter_code: makeStarter('n, d = int(data[0]), int(data[1])\n    w = list(map(int, data[2:2+n]))'),
    test_cases: [
      { input: '10 5\n1 2 3 4 5 6 7 8 9 10', expected_output: '15', is_hidden: false },
      { input: '6 3\n3 2 2 4 1 4', expected_output: '6', is_hidden: false },
      { input: '5 4\n1 2 3 1 1', expected_output: '3', is_hidden: true },
    ],
  },
  // 24. Medium - Dynamic Programming (2D)
  {
    slug: 'unique-grid-routes',
    title: 'Unique Grid Routes',
    difficulty: 'Medium',
    category: 'Dynamic Programming',
    tags: ['dp', 'combinatorics', 'grid'],
    points: 25,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'A robot starts at the top-left corner of an R x C grid and may only move Right or Down. Compute the number of distinct paths to the bottom-right corner modulo 10^9 + 7.',
    input_format: 'Two integers R and C.',
    output_format: 'Number of paths modulo 1000000007.',
    constraints: '1 <= R, C <= 1000',
    examples: [
      { input: '3 7', output: '28', explanation: 'C(8, 2) = 28.' },
      { input: '3 2', output: '3', explanation: 'Three distinct paths.' },
    ],
    starter_code: makeStarter('r, c = int(data[0]), int(data[1])'),
    test_cases: [
      { input: '3 7', expected_output: '28', is_hidden: false },
      { input: '3 2', expected_output: '3', is_hidden: false },
      { input: '1 1', expected_output: '1', is_hidden: true },
      { input: '15 15', expected_output: '40116600', is_hidden: true },
    ],
  },
  // 25. Hard - Two Pointers / Prefix Max
  {
    slug: 'rainwater-reserve',
    title: 'Rainwater Reserve',
    difficulty: 'Hard',
    category: 'Two Pointers',
    tags: ['two-pointers', 'stack', 'dp'],
    points: 50,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given an elevation map of N unit-width bars, compute how much rainwater can be trapped between bars after rainfall.',
    input_format: 'First line: integer N.\nSecond line: N non-negative bar heights.',
    output_format: 'Total trapped rainwater units.',
    constraints: '1 <= N <= 2 * 10^5\n0 <= h[i] <= 10^5',
    examples: [
      { input: '12\n0 1 0 2 1 0 1 3 2 1 2 1', output: '6', explanation: '6 units of water fit inside the troughs.' },
    ],
    starter_code: makeStarter('n = int(data[0])\n    h = list(map(int, data[1:1+n]))'),
    test_cases: [
      { input: '12\n0 1 0 2 1 0 1 3 2 1 2 1', expected_output: '6', is_hidden: false },
      { input: '6\n4 2 0 3 2 5', expected_output: '9', is_hidden: false },
      { input: '3\n1 2 3', expected_output: '0', is_hidden: true },
      { input: '5\n5 0 0 0 5', expected_output: '15', is_hidden: true },
    ],
  },
  // 26. Hard - Dynamic Programming (Strings)
  {
    slug: 'string-edit-distance',
    title: 'String Edit Distance',
    difficulty: 'Hard',
    category: 'Dynamic Programming',
    tags: ['dp', 'strings'],
    points: 50,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given two strings A and B, compute the minimum number of operations required to convert A into B using insertions, deletions, or single-character replacements.',
    input_format: 'Two space-separated lowercase strings A and B.',
    output_format: 'Minimum edit distance.',
    constraints: '1 <= |A|, |B| <= 1000',
    examples: [
      { input: 'horse ros', output: '3', explanation: 'horse -> rorse -> rose -> ros.' },
      { input: 'intention execution', output: '5', explanation: 'Requires 5 operations.' },
    ],
    starter_code: makeStarter('a, b = data[0], data[1]'),
    test_cases: [
      { input: 'horse ros', expected_output: '3', is_hidden: false },
      { input: 'intention execution', expected_output: '5', is_hidden: false },
      { input: 'abc abc', expected_output: '0', is_hidden: true },
      { input: 'sunday saturday', expected_output: '3', is_hidden: true },
    ],
  },
  // 27. Hard - Monotonic Stack
  {
    slug: 'largest-skyline-rect',
    title: 'Largest Skyline Rectangle',
    difficulty: 'Hard',
    category: 'Stack',
    tags: ['monotonic-stack', 'arrays'],
    points: 50,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given N adjacent histogram bars each of width 1, find the area of the largest rectangle that fits completely within the histogram.',
    input_format: 'First line: integer N.\nSecond line: N non-negative heights.',
    output_format: 'Single integer: maximum rectangle area.',
    constraints: '1 <= N <= 2 * 10^5\n0 <= h[i] <= 10^5',
    examples: [
      { input: '6\n2 1 5 6 2 3', output: '10', explanation: 'Bars of height 5 and 6 form a 5x2 = 10 rectangle.' },
    ],
    starter_code: makeStarter('n = int(data[0])\n    h = list(map(int, data[1:1+n]))'),
    test_cases: [
      { input: '6\n2 1 5 6 2 3', expected_output: '10', is_hidden: false },
      { input: '2\n2 4', expected_output: '4', is_hidden: false },
      { input: '5\n6 2 5 4 5', expected_output: '12', is_hidden: true },
      { input: '4\n1 1 1 1', expected_output: '4', is_hidden: true },
    ],
  },
  // 28. Hard - Shortest Path (Dijkstra)
  {
    slug: 'shortest-signal-route',
    title: 'Shortest Signal Route',
    difficulty: 'Hard',
    category: 'Graphs',
    tags: ['graphs', 'dijkstra', 'heap'],
    points: 50,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'A directed network has N nodes (1 to N) and M weighted edges (u, v, w) with non-negative latency w. Compute the shortest latency from node 1 to every node i (1..N). Print -1 if unreachable.',
    input_format: 'First line: integers N and M.\nNext M lines: u v w.',
    output_format: 'N space-separated integers: distance from node 1 to node 1..N.',
    constraints: '1 <= N <= 10^5\n0 <= M <= 2 * 10^5\n0 <= w <= 10^9',
    examples: [
      { input: '4 4\n1 2 4\n1 3 1\n3 2 2\n2 4 1', output: '0 3 1 4', explanation: '1->3->2->4 has total weight 4.' },
    ],
    starter_code: makeStarter('n, m = int(data[0]), int(data[1])'),
    test_cases: [
      { input: '4 4\n1 2 4\n1 3 1\n3 2 2\n2 4 1', expected_output: '0 3 1 4', is_hidden: false },
      { input: '3 1\n1 2 5', expected_output: '0 5 -1', is_hidden: false },
      { input: '5 6\n1 2 2\n1 3 5\n2 3 1\n2 4 7\n3 4 2\n4 5 1', expected_output: '0 2 3 5 6', is_hidden: true },
    ],
  },
  // 29. Hard - Sliding Window / Monotonic Deque
  {
    slug: 'sliding-window-peak',
    title: 'Sliding Window Peak',
    difficulty: 'Hard',
    category: 'Sliding Window',
    tags: ['sliding-window', 'deque', 'arrays'],
    points: 50,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given an array of N integers and a window size K, slide the window from left to right and print the maximum value in each window.',
    input_format: 'First line: integers N and K.\nSecond line: N space-separated integers.',
    output_format: 'N - K + 1 space-separated integers.',
    constraints: '1 <= K <= N <= 2 * 10^5\n-10^9 <= a[i] <= 10^9',
    examples: [
      { input: '8 3\n1 3 -1 -3 5 3 6 7', output: '3 3 5 5 6 7', explanation: 'Max of each size-3 window.' },
    ],
    starter_code: makeStarter('n, k = int(data[0]), int(data[1])\n    arr = list(map(int, data[2:2+n]))'),
    test_cases: [
      { input: '8 3\n1 3 -1 -3 5 3 6 7', expected_output: '3 3 5 5 6 7', is_hidden: false },
      { input: '3 1\n5 -2 9', expected_output: '5 -2 9', is_hidden: false },
      { input: '4 4\n2 8 3 1', expected_output: '8', is_hidden: true },
    ],
  },
  // 30. Hard - Dynamic Programming (Subsequences)
  {
    slug: 'common-subsequence-length',
    title: 'Common Subsequence Length',
    difficulty: 'Hard',
    category: 'Dynamic Programming',
    tags: ['dp', 'strings'],
    points: 50,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given two strings A and B, find the length of their longest common subsequence (LCS). A subsequence preserves relative order without needing to be contiguous.',
    input_format: 'Two space-separated strings A and B.',
    output_format: 'Single integer: length of LCS.',
    constraints: '1 <= |A|, |B| <= 1000',
    examples: [
      { input: 'abcde ace', output: '3', explanation: 'LCS is "ace".' },
      { input: 'abc def', output: '0', explanation: 'No common characters.' },
    ],
    starter_code: makeStarter('a, b = data[0], data[1]'),
    test_cases: [
      { input: 'abcde ace', expected_output: '3', is_hidden: false },
      { input: 'abc def', expected_output: '0', is_hidden: false },
      { input: 'devrank rankdev', expected_output: '4', is_hidden: true },
      { input: 'aggtab gxtxayb', expected_output: '4', is_hidden: true },
    ],
  },
];
