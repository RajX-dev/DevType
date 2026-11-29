import type { CodeSnippet } from '@/types/snippet';

export const pythonSnippets: CodeSnippet[] = [
  {
    id: 'py-binary-search',
    title: 'Binary Search',
    language: 'python',
    difficulty: 'beginner',
    category: 'Searching',
    complexity: {
      time: 'O(log n)',
      space: 'O(1)',
    },
    summary:
      'Locates a target in a sorted list using floor division // and inclusive low/high pointers.',
    logicSteps: [
      {
        title: 'Set inclusive boundaries',
        detail: 'Initialize left = 0 and right = len(nums) - 1.',
        lines: [2, 3],
      },
      {
        title: 'Halve range with floor division',
        detail: 'Compute mid = (left + right) // 2 and adjust bounds until left > right.',
        lines: [5, 13],
      },
    ],
    keyTakeaways: [
      'Python integers have arbitrary precision, so (left + right) // 2 will not overflow.',
      'Standard library bisect module provides C-optimized bisection for production code.',
    ],
    pitfalls: [
      'Using / instead of // produces a float and raises TypeError when indexing a list.',
    ],
    resources: [
      {
        label: 'Python Docs: bisect module',
        url: 'https://docs.python.org/3/library/bisect.html',
        kind: 'docs',
      },
    ],
    code: `def binary_search(nums: list[int], target: int) -> int:
    left = 0
    right = len(nums) - 1

    while left <= right:
        mid = (left + right) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1

    return -1`,
  },
  {
    id: 'py-valid-parentheses',
    title: 'Valid Parentheses (Stack)',
    language: 'python',
    difficulty: 'beginner',
    category: 'Data Structures',
    complexity: {
      time: 'O(n)',
      space: 'O(n)',
    },
    summary:
      'Validates balanced brackets by pushing opening delimiters onto a LIFO stack and matching closing delimiters against the top.',
    logicSteps: [
      {
        title: 'Map closing to opening pairs',
        detail: 'Store each closing bracket mapped to its expected opening match for concise lookup.',
        lines: [2, 3],
      },
      {
        title: 'Push openers, pop & verify closers',
        detail: 'Return False immediately if a closer appears on an empty stack or mismatches stack.pop().',
        lines: [5, 12],
      },
      {
        title: 'Ensure stack finishes empty',
        detail: 'Unclosed opening brackets leave items on stack, so return not stack.',
        lines: [14, 14],
      },
    ],
    keyTakeaways: [
      'Python lists support O(1) amortized append() and pop() at the end.',
      'Checking not stack at the end catches stray opening brackets like "(()".',
    ],
    pitfalls: [
      'Calling stack.pop() without checking if stack is non-empty raises IndexError.',
    ],
    resources: [
      {
        label: 'Python Docs: collections.deque',
        url: 'https://docs.python.org/3/library/collections.html',
        kind: 'docs',
      },
    ],
    code: `def is_valid_brackets(text: str) -> bool:
    pairs = {")": "(", "]": "[", "}": "{"}
    stack: list[str] = []

    for ch in text:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        elif ch in pairs.values():
            stack.append(ch)

    return not stack`,
  },
  {
    id: 'py-merge-sort',
    title: 'Merge Sort',
    language: 'python',
    difficulty: 'intermediate',
    category: 'Sorting',
    complexity: {
      time: 'O(n log n)',
      space: 'O(n)',
    },
    summary:
      'Recursively splits a sequence in half until size <= 1, then merges sorted halves in linear time.',
    logicSteps: [
      {
        title: 'Base case & midpoint split',
        detail: 'Lists of length 0 or 1 are trivially sorted; otherwise split around len(arr) // 2.',
        lines: [2, 7],
      },
      {
        title: 'Two-pointer merge',
        detail: 'Compare left[i] and right[j], appending the smaller value and advancing its pointer.',
        lines: [12, 21],
      },
      {
        title: 'Flush remaining tail',
        detail: 'Extend result with whichever half still has leftover elements.',
        lines: [23, 25],
      },
    ],
    keyTakeaways: [
      'Guaranteed O(n log n) worst-case runtime regardless of input ordering.',
      'Using <= when comparing left[i] <= right[j] keeps Merge Sort stable.',
    ],
    pitfalls: [
      'Slicing creates extra copies; for very large arrays, pass index ranges or use Timsort (sorted()).',
    ],
    resources: [
      {
        label: 'VisuAlgo: Merge Sort',
        url: 'https://visualgo.net/en/sorting',
        kind: 'visualizer',
      },
    ],
    code: `def merge_sort(arr: list[int]) -> list[int]:
    if len(arr) <= 1:
        return arr

    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)


def merge(left: list[int], right: list[int]) -> list[int]:
    merged: list[int] = []
    i = j = 0

    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1

    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged`,
  },
  {
    id: 'py-top-k-heap',
    title: 'K Largest Elements (Min-Heap)',
    language: 'python',
    difficulty: 'intermediate',
    category: 'Data Structures',
    complexity: {
      time: 'O(n log k)',
      space: 'O(k)',
    },
    summary:
      'Maintains a bounded size-k min-heap so the root always holds the k-th largest element seen so far.',
    logicSteps: [
      {
        title: 'Push onto bounded min-heap',
        detail: 'Use heapq.heappush for each number, keeping only the k largest candidates.',
        lines: [4, 7],
      },
      {
        title: 'Evict smallest when size exceeds k',
        detail: 'Pop the smallest root whenever len(heap) > k so memory stays O(k).',
        lines: [8, 9],
      },
    ],
    keyTakeaways: [
      'Beats full O(n log n) sorting when k << n or when streaming unbounded inputs.',
      'Python heapq implements a min-heap; heappushpop can fuse push+pop in hot loops.',
    ],
    pitfalls: [
      'Forgetting k <= 0 edge cases causes unnecessary heap work.',
    ],
    resources: [
      {
        label: 'Python Docs: heapq module',
        url: 'https://docs.python.org/3/library/heapq.html',
        kind: 'docs',
      },
    ],
    code: `import heapq


def top_k_largest(nums: list[int], k: int) -> list[int]:
    if k <= 0:
        return []

    heap: list[int] = []
    for num in nums:
        heapq.heappush(heap, num)
        if len(heap) > k:
            heapq.heappop(heap)

    return sorted(heap, reverse=True)`,
  },
  {
    id: 'py-fibonacci-memo',
    title: 'Fibonacci (Bottom-Up DP)',
    language: 'python',
    difficulty: 'beginner',
    category: 'Recursion',
    complexity: {
      time: 'O(n)',
      space: 'O(1)',
    },
    summary:
      'Computes the n-th Fibonacci number iteratively in constant space using simultaneous tuple unpacking.',
    logicSteps: [
      {
        title: 'Handle base cases',
        detail: 'For n <= 1, F(n) equals n directly.',
        lines: [2, 3],
      },
      {
        title: 'Roll window with tuple swap',
        detail: 'Update prev, curr = curr, prev + curr cleanly without temporary variables.',
        lines: [5, 7],
      },
    ],
    keyTakeaways: [
      'Avoids naive recursive O(2^n) exponential recomputation.',
      'Python evaluates the entire right-hand tuple before assigning prev and curr.',
    ],
    pitfalls: [
      'Off-by-one loop bounds: running range(2, n + 1) lands exactly on F(n).',
    ],
    resources: [
      {
        label: 'Python Docs: functools.lru_cache',
        url: 'https://docs.python.org/3/library/functools.html',
        kind: 'docs',
      },
    ],
    code: `def fibonacci(n: int) -> int:
    if n <= 1:
        return n

    prev, curr = 0, 1
    for _ in range(2, n + 1):
        prev, curr = curr, prev + curr

    return curr`,
  },
];
