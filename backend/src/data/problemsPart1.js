/**
 * DevRank Original Problem Set - Part 1 (Problems 1–15)
 * All problems use standard stdin/stdout I/O so they run natively
 * on Judge0 CE across Python, C++, Java, and C.
 */

const makeStarter = (pyHint = '', cppHint = '', javaHint = '', cHint = '') => ({
  python: `import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    if not data:\n        return\n    ${pyHint || '# Write your solution here'}\n\nif __name__ == "__main__":\n    solve()\n`,
  cpp: `#include <iostream>\n#include <vector>\n#include <string>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    ${cppHint || '// Write your solution here'}\n    return 0;\n}\n`,
  java: `import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        ${javaHint || '// Write your solution here'}\n    }\n}\n`,
  c: `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\nint main() {\n    ${cHint || '// Write your solution here'}\n    return 0;\n}\n`,
});

export const problemsPart1 = [
  // 1. Easy - Arrays & Hashing
  {
    slug: 'signal-pair-sum',
    title: 'Signal Pair Sum',
    difficulty: 'Easy',
    category: 'Arrays & Hashing',
    tags: ['arrays', 'hash-map', 'two-pointers'],
    points: 10,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'A telemetry station receives a list of N integer signal strengths and a target threshold K. Find two distinct indices (0-based) whose signal strengths sum exactly to K. Output the pair of indices in ascending order. If multiple pairs exist, output any valid pair with the smallest second index; if none exist, output -1.',
    input_format: 'First line: two integers N and K.\nSecond line: N space-separated integers a[0] ... a[N-1].',
    output_format: 'Two space-separated indices i j (i < j), or -1 if no such pair exists.',
    constraints: '2 <= N <= 10^5\n-10^9 <= a[i], K <= 10^9',
    examples: [
      { input: '4 9\n2 7 11 15', output: '0 1', explanation: 'a[0] + a[1] = 2 + 7 = 9.' },
      { input: '3 10\n1 4 5', output: '-1', explanation: 'No two elements sum to 10.' },
    ],
    starter_code: makeStarter('n = int(data[0])\n    k = int(data[1])\n    arr = list(map(int, data[2:2+n]))'),
    test_cases: [
      { input: '4 9\n2 7 11 15', expected_output: '0 1', is_hidden: false, explanation: 'Basic match' },
      { input: '3 10\n1 4 5', expected_output: '-1', is_hidden: false, explanation: 'No valid pair' },
      { input: '5 6\n3 2 4 8 1', expected_output: '1 2', is_hidden: true },
      { input: '4 0\n-3 4 3 90', expected_output: '0 2', is_hidden: true },
      { input: '2 10\n5 5', expected_output: '0 1', is_hidden: true },
    ],
  },
  // 2. Easy - Strings
  {
    slug: 'mirror-phrase-check',
    title: 'Mirror Phrase Check',
    difficulty: 'Easy',
    category: 'Strings',
    tags: ['strings', 'two-pointers'],
    points: 10,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given a line of text, determine whether it reads the same forward and backward after converting all letters to lowercase and removing every non-alphanumeric character.',
    input_format: 'A single line string S.',
    output_format: 'Print YES if S is a palindrome under the rule, otherwise NO.',
    constraints: '1 <= |S| <= 2 * 10^5',
    examples: [
      { input: 'A man, a plan, a canal: Panama', output: 'YES', explanation: 'Cleaning gives "amanaplanacanalpanama", which is palindromic.' },
      { input: 'DevRank 2026', output: 'NO', explanation: 'Cleaning gives "devrank2026", which is not palindromic.' },
    ],
    starter_code: makeStarter('line = sys.stdin.readline().rstrip("\\n")'),
    test_cases: [
      { input: 'A man, a plan, a canal: Panama', expected_output: 'YES', is_hidden: false },
      { input: 'DevRank 2026', expected_output: 'NO', is_hidden: false },
      { input: 'Race a car', expected_output: 'NO', is_hidden: true },
      { input: 'No lemon, no melon!', expected_output: 'YES', is_hidden: true },
      { input: '12321', expected_output: 'YES', is_hidden: true },
    ],
  },
  // 3. Easy - Arrays
  {
    slug: 'peak-energy-window',
    title: 'Peak Energy Window',
    difficulty: 'Easy',
    category: 'Dynamic Programming',
    tags: ['arrays', 'kadane', 'dp'],
    points: 10,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'A solar array logs net energy deltas every minute as N integers (positive or negative). Find the maximum possible sum of any contiguous non-empty subarray.',
    input_format: 'First line: integer N.\nSecond line: N space-separated integers.',
    output_format: 'Single integer: the maximum contiguous subarray sum.',
    constraints: '1 <= N <= 2 * 10^5\n-10^9 <= a[i] <= 10^9',
    examples: [
      { input: '9\n-2 1 -3 4 -1 2 1 -5 4', output: '6', explanation: 'Subarray [4, -1, 2, 1] has sum 6.' },
      { input: '3\n-5 -2 -9', output: '-2', explanation: 'Best single element is -2.' },
    ],
    starter_code: makeStarter('n = int(data[0])\n    arr = list(map(int, data[1:1+n]))'),
    test_cases: [
      { input: '9\n-2 1 -3 4 -1 2 1 -5 4', expected_output: '6', is_hidden: false },
      { input: '3\n-5 -2 -9', expected_output: '-2', is_hidden: false },
      { input: '5\n1 2 3 4 5', expected_output: '15', is_hidden: true },
      { input: '1\n42', expected_output: '42', is_hidden: true },
      { input: '6\n5 -4 6 -3 4 -1', expected_output: '8', is_hidden: true },
    ],
  },
  // 4. Easy - Stack
  {
    slug: 'balanced-code-delimiters',
    title: 'Balanced Code Delimiters',
    difficulty: 'Easy',
    category: 'Stack',
    tags: ['stack', 'strings'],
    points: 10,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given a string containing only the characters (), {}, and [], determine whether all delimiters are properly opened and closed in the correct nested order.',
    input_format: 'A single string S of brackets.',
    output_format: 'Print VALID or INVALID.',
    constraints: '1 <= |S| <= 2 * 10^5',
    examples: [
      { input: '{[()]}', output: 'VALID', explanation: 'Every opening bracket matches its closing bracket in LIFO order.' },
      { input: '([)]', output: 'INVALID', explanation: 'Brackets cross each other.' },
    ],
    starter_code: makeStarter('s = data[0]'),
    test_cases: [
      { input: '{[()]}', expected_output: 'VALID', is_hidden: false },
      { input: '([)]', expected_output: 'INVALID', is_hidden: false },
      { input: '()[]{}', expected_output: 'VALID', is_hidden: true },
      { input: '((((', expected_output: 'INVALID', is_hidden: true },
      { input: '{[]}()', expected_output: 'VALID', is_hidden: true },
    ],
  },
  // 5. Easy - Binary Search
  {
    slug: 'sorted-vault-lookup',
    title: 'Sorted Vault Lookup',
    difficulty: 'Easy',
    category: 'Binary Search',
    tags: ['binary-search', 'arrays'],
    points: 10,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'You are given a strictly increasing array of N integers and a target value T. Find the 0-based index of T in O(log N) time, or print -1 if T does not appear.',
    input_format: 'First line: integers N and T.\nSecond line: N sorted integers.',
    output_format: '0-based index of T or -1.',
    constraints: '1 <= N <= 2 * 10^5\n-10^9 <= a[i], T <= 10^9',
    examples: [
      { input: '6 9\n-1 0 3 5 9 12', output: '4', explanation: '9 is located at index 4.' },
      { input: '6 2\n-1 0 3 5 9 12', output: '-1', explanation: '2 is absent.' },
    ],
    starter_code: makeStarter('n, target = int(data[0]), int(data[1])\n    arr = list(map(int, data[2:2+n]))'),
    test_cases: [
      { input: '6 9\n-1 0 3 5 9 12', expected_output: '4', is_hidden: false },
      { input: '6 2\n-1 0 3 5 9 12', expected_output: '-1', is_hidden: false },
      { input: '1 7\n7', expected_output: '0', is_hidden: true },
      { input: '5 1\n1 3 5 7 9', expected_output: '0', is_hidden: true },
      { input: '5 9\n1 3 5 7 9', expected_output: '4', is_hidden: true },
    ],
  },
  // 6. Easy - Math
  {
    slug: 'digit-sum-root',
    title: 'Digit Sum Root',
    difficulty: 'Easy',
    category: 'Math',
    tags: ['math', 'implementation'],
    points: 10,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Repeatedly sum the decimal digits of a non-negative integer N until only a single digit remains. Output that single digit.',
    input_format: 'A single non-negative integer N.',
    output_format: 'The resulting single digit (0–9).',
    constraints: '0 <= N <= 10^18',
    examples: [
      { input: '9875', output: '2', explanation: '9+8+7+5 = 29 -> 2+9 = 11 -> 1+1 = 2.' },
      { input: '0', output: '0', explanation: 'Already a single digit.' },
    ],
    starter_code: makeStarter('n = int(data[0])'),
    test_cases: [
      { input: '9875', expected_output: '2', is_hidden: false },
      { input: '0', expected_output: '0', is_hidden: false },
      { input: '9', expected_output: '9', is_hidden: true },
      { input: '123456789', expected_output: '9', is_hidden: true },
      { input: '999999999999', expected_output: '9', is_hidden: true },
    ],
  },
  // 7. Easy - Strings & Hashing
  {
    slug: 'anagram-signature',
    title: 'Anagram Signature',
    difficulty: 'Easy',
    category: 'Arrays & Hashing',
    tags: ['strings', 'hash-map', 'sorting'],
    points: 10,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given two lowercase English strings A and B, determine if B is an anagram of A (contains the exact same characters with the exact same frequencies).',
    input_format: 'Two space-separated strings A and B.',
    output_format: 'Print YES if they are anagrams, otherwise NO.',
    constraints: '1 <= |A|, |B| <= 2 * 10^5',
    examples: [
      { input: 'listen silent', output: 'YES', explanation: 'Both have one each of e, i, l, n, s, t.' },
      { input: 'code node', output: 'NO', explanation: 'Different letters c vs n.' },
    ],
    starter_code: makeStarter('a, b = data[0], data[1]'),
    test_cases: [
      { input: 'listen silent', expected_output: 'YES', is_hidden: false },
      { input: 'code node', expected_output: 'NO', is_hidden: false },
      { input: 'aabbcc bccbaa', expected_output: 'YES', is_hidden: true },
      { input: 'rat car', expected_output: 'NO', is_hidden: true },
      { input: 'ab abc', expected_output: 'NO', is_hidden: true },
    ],
  },
  // 8. Easy - Bit Manipulation / Hashing
  {
    slug: 'lone-packet-id',
    title: 'Lone Packet ID',
    difficulty: 'Easy',
    category: 'Bit Manipulation',
    tags: ['bit-manipulation', 'xor', 'arrays'],
    points: 10,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'In a stream of N packet IDs, every ID appears exactly twice except for one unique packet ID. Find that lone ID using O(1) extra space.',
    input_format: 'First line: odd integer N.\nSecond line: N space-separated integers.',
    output_format: 'The unique packet ID.',
    constraints: '1 <= N <= 2 * 10^5\n-10^9 <= id <= 10^9',
    examples: [
      { input: '5\n4 1 2 1 2', output: '4', explanation: '4 appears only once.' },
      { input: '1\n99', output: '99', explanation: 'Only one packet.' },
    ],
    starter_code: makeStarter('n = int(data[0])\n    nums = list(map(int, data[1:1+n]))'),
    test_cases: [
      { input: '5\n4 1 2 1 2', expected_output: '4', is_hidden: false },
      { input: '1\n99', expected_output: '99', is_hidden: false },
      { input: '7\n-3 5 8 -3 8 9 5', expected_output: '9', is_hidden: true },
      { input: '3\n0 7 0', expected_output: '7', is_hidden: true },
    ],
  },
  // 9. Easy - Dynamic Programming
  {
    slug: 'step-ladder-ways',
    title: 'Step Ladder Ways',
    difficulty: 'Easy',
    category: 'Dynamic Programming',
    tags: ['dp', 'fibonacci'],
    points: 10,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'A climber needs to reach step N. Each move climbs either 1 or 2 steps. Compute the total number of distinct ways to reach the top.',
    input_format: 'A single integer N.',
    output_format: 'Number of distinct ways to reach step N.',
    constraints: '1 <= N <= 70',
    examples: [
      { input: '3', output: '3', explanation: 'Ways: 1+1+1, 1+2, 2+1.' },
      { input: '5', output: '8', explanation: 'Fibonacci sequence gives 8.' },
    ],
    starter_code: makeStarter('n = int(data[0])'),
    test_cases: [
      { input: '3', expected_output: '3', is_hidden: false },
      { input: '5', expected_output: '8', is_hidden: false },
      { input: '1', expected_output: '1', is_hidden: true },
      { input: '10', expected_output: '89', is_hidden: true },
      { input: '30', expected_output: '1346269', is_hidden: true },
    ],
  },
  // 10. Easy - Arrays
  {
    slug: 'compact-zero-shift',
    title: 'Compact Zero Shift',
    difficulty: 'Easy',
    category: 'Two Pointers',
    tags: ['arrays', 'two-pointers'],
    points: 10,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given an array of N integers, move all zeroes to the end while keeping the relative order of all non-zero elements unchanged.',
    input_format: 'First line: integer N.\nSecond line: N space-separated integers.',
    output_format: 'The rearranged array as space-separated integers.',
    constraints: '1 <= N <= 2 * 10^5\n-10^9 <= a[i] <= 10^9',
    examples: [
      { input: '5\n0 1 0 3 12', output: '1 3 12 0 0', explanation: 'Non-zero elements keep order [1,3,12], zeroes move right.' },
    ],
    starter_code: makeStarter('n = int(data[0])\n    arr = list(map(int, data[1:1+n]))'),
    test_cases: [
      { input: '5\n0 1 0 3 12', expected_output: '1 3 12 0 0', is_hidden: false },
      { input: '3\n0 0 0', expected_output: '0 0 0', is_hidden: false },
      { input: '4\n4 3 2 1', expected_output: '4 3 2 1', is_hidden: true },
      { input: '6\n0 -1 0 5 -2 0', expected_output: '-1 5 -2 0 0 0', is_hidden: true },
    ],
  },
  // 11. Easy - Math
  {
    slug: 'prime-check-verifier',
    title: 'Prime Check Verifier',
    difficulty: 'Easy',
    category: 'Math',
    tags: ['math', 'primes'],
    points: 10,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given T integers, determine for each integer whether it is a prime number.',
    input_format: 'First line: integer T.\nNext T lines: one integer X per line.',
    output_format: 'For each query, print PRIME or NOT PRIME on its own line.',
    constraints: '1 <= T <= 1000\n0 <= X <= 10^9',
    examples: [
      { input: '3\n2\n15\n97', output: 'PRIME\nNOT PRIME\nPRIME', explanation: '2 and 97 are prime; 15 = 3 * 5.' },
    ],
    starter_code: makeStarter('t = int(data[0])\n    nums = list(map(int, data[1:1+t]))'),
    test_cases: [
      { input: '3\n2\n15\n97', expected_output: 'PRIME\nNOT PRIME\nPRIME', is_hidden: false },
      { input: '4\n0\n1\n3\n4', expected_output: 'NOT PRIME\nNOT PRIME\nPRIME\nNOT PRIME', is_hidden: true },
      { input: '3\n999999937\n100000000\n7919', expected_output: 'PRIME\nNOT PRIME\nPRIME', is_hidden: true },
    ],
  },
  // 12. Easy - Arrays & Greedy
  {
    slug: 'best-stock-margin',
    title: 'Best Stock Margin',
    difficulty: 'Easy',
    category: 'Greedy',
    tags: ['arrays', 'greedy'],
    points: 10,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'You are given daily prices of a stock for N days. You may buy once and sell once on a later day. Output the maximum profit possible, or 0 if no profit can be made.',
    input_format: 'First line: integer N.\nSecond line: N space-separated prices.',
    output_format: 'Single integer: maximum profit.',
    constraints: '1 <= N <= 2 * 10^5\n0 <= price[i] <= 10^9',
    examples: [
      { input: '6\n7 1 5 3 6 4', output: '5', explanation: 'Buy at 1 (day 2), sell at 6 (day 5).' },
      { input: '5\n7 6 4 3 1', output: '0', explanation: 'Prices strictly decrease.' },
    ],
    starter_code: makeStarter('n = int(data[0])\n    prices = list(map(int, data[1:1+n]))'),
    test_cases: [
      { input: '6\n7 1 5 3 6 4', expected_output: '5', is_hidden: false },
      { input: '5\n7 6 4 3 1', expected_output: '0', is_hidden: false },
      { input: '2\n2 10', expected_output: '8', is_hidden: true },
      { input: '7\n3 8 1 9 2 4 11', expected_output: '10', is_hidden: true },
    ],
  },
  // 13. Medium - Sliding Window
  {
    slug: 'unique-character-span',
    title: 'Unique Character Span',
    difficulty: 'Medium',
    category: 'Sliding Window',
    tags: ['strings', 'sliding-window', 'hash-map'],
    points: 25,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given a string S (no whitespace), find the length of the longest contiguous substring that contains no repeating characters.',
    input_format: 'A single non-empty string S.',
    output_format: 'Single integer: maximum length of a substring with unique characters.',
    constraints: '1 <= |S| <= 2 * 10^5',
    examples: [
      { input: 'abcabcbb', output: '3', explanation: '"abc" has length 3.' },
      { input: 'bbbbb', output: '1', explanation: '"b" has length 1.' },
    ],
    starter_code: makeStarter('s = data[0]'),
    test_cases: [
      { input: 'abcabcbb', expected_output: '3', is_hidden: false },
      { input: 'bbbbb', expected_output: '1', is_hidden: false },
      { input: 'pwwkew', expected_output: '3', is_hidden: true },
      { input: 'devrankplatform', expected_output: '10', is_hidden: true },
      { input: 'abcdefg', expected_output: '7', is_hidden: true },
    ],
  },
  // 14. Medium - Prefix / Suffix
  {
    slug: 'product-excluding-self',
    title: 'Product Excluding Self',
    difficulty: 'Medium',
    category: 'Arrays & Hashing',
    tags: ['arrays', 'prefix-sum'],
    points: 25,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'Given an array of N integers, output an array P where P[i] is the product of all elements of the array except a[i]. Do not use division.',
    input_format: 'First line: integer N.\nSecond line: N space-separated integers.',
    output_format: 'N space-separated integers representing P.',
    constraints: '2 <= N <= 10^5\nThe product of any prefix or suffix fits in a 64-bit signed integer.',
    examples: [
      { input: '4\n1 2 3 4', output: '24 12 8 6', explanation: 'For index 0: 2*3*4 = 24.' },
    ],
    starter_code: makeStarter('n = int(data[0])\n    arr = list(map(int, data[1:1+n]))'),
    test_cases: [
      { input: '4\n1 2 3 4', expected_output: '24 12 8 6', is_hidden: false },
      { input: '5\n-1 1 0 -3 3', expected_output: '0 0 9 0 0', is_hidden: false },
      { input: '3\n2 0 0', expected_output: '0 0 0', is_hidden: true },
      { input: '3\n5 2 3', expected_output: '6 15 10', is_hidden: true },
    ],
  },
  // 15. Medium - Dynamic Programming
  {
    slug: 'minimum-coin-bundle',
    title: 'Minimum Coin Bundle',
    difficulty: 'Medium',
    category: 'Dynamic Programming',
    tags: ['dp', 'unbounded-knapsack'],
    points: 25,
    time_limit_ms: 2000,
    memory_limit_kb: 262144,
    description:
      'You have N coin denominations with infinite supply of each. Compute the minimum number of coins required to make the exact target amount A. If impossible, output -1.',
    input_format: 'First line: integers N and A.\nSecond line: N space-separated positive coin values.',
    output_format: 'Minimum number of coins or -1.',
    constraints: '1 <= N <= 100\n0 <= A <= 10^4\n1 <= coin[i] <= 10^4',
    examples: [
      { input: '3 11\n1 2 5', output: '3', explanation: '5 + 5 + 1 = 11.' },
      { input: '1 3\n2', output: '-1', explanation: 'Cannot form 3 using only 2s.' },
    ],
    starter_code: makeStarter('n, amount = int(data[0]), int(data[1])\n    coins = list(map(int, data[2:2+n]))'),
    test_cases: [
      { input: '3 11\n1 2 5', expected_output: '3', is_hidden: false },
      { input: '1 3\n2', expected_output: '-1', is_hidden: false },
      { input: '3 0\n1 2 5', expected_output: '0', is_hidden: true },
      { input: '4 27\n2 5 10 1', expected_output: '4', is_hidden: true },
      { input: '3 6\n1 3 4', expected_output: '2', is_hidden: true },
    ],
  },
];
