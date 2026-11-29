import type { CodeSnippet } from '@/types/snippet';

export const typescriptSnippets: CodeSnippet[] = [
  {
    id: 'ts-debounce',
    title: 'Typed Debounce Utility',
    language: 'typescript',
    difficulty: 'intermediate',
    category: 'Fundamentals',
    complexity: {
      time: 'O(1) per call',
      space: 'O(1)',
    },
    summary:
      'Delays invoking a callback until delayMs has elapsed since the most recent call, preserving parameter tuple types via generic Parameters<T>.',
    logicSteps: [
      {
        title: 'Preserve parameter types generically',
        detail: 'Constrain T to (...args: never[]) => void and expose (...args: Parameters<T>) => void.',
        lines: [1, 4],
      },
      {
        title: 'Clear prior scheduled timer',
        detail: 'Cancel pending timerId on every call so only the trailing invocation fires.',
        lines: [6, 11],
      },
    ],
    keyTakeaways: [
      'ReturnType<typeof setTimeout> keeps timer handles compatible across browser and Node types.',
      'Essential pattern for search inputs, resize observers, and telemetry batching.',
    ],
    pitfalls: [
      'Forgetting clearTimeout lets stale earlier calls fire out of order.',
    ],
    resources: [
      {
        label: 'TypeScript Handbook: Generics',
        url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
        kind: 'docs',
      },
    ],
    code: `export function debounce<T extends (...args: never[]) => void>(
  fn: T,
  delayMs: number
): (...args: Parameters<T>) => void {
  let timerId: ReturnType<typeof setTimeout> | undefined;

  return (...args: Parameters<T>) => {
    if (timerId !== undefined) {
      clearTimeout(timerId);
    }
    timerId = setTimeout(() => {
      fn(...args);
    }, delayMs);
  };
}`,
  },
  {
    id: 'ts-binary-search',
    title: 'Generic Binary Search',
    language: 'typescript',
    difficulty: 'beginner',
    category: 'Searching',
    complexity: {
      time: 'O(log n)',
      space: 'O(1)',
    },
    summary:
      'Performs a binary search over any readonly array using a comparator function, returning the matched index or -1.',
    logicSteps: [
      {
        title: 'Define generic comparator signature',
        detail: 'Comparator returns negative if item < target, 0 on match, positive if item > target.',
        lines: [1, 5],
      },
      {
        title: 'Halve inclusive index window',
        detail: 'Use (left + right) >>> 1 or Math.floor((left + right) / 2) to stay within array indices.',
        lines: [8, 18],
      },
    ],
    keyTakeaways: [
      'readonly T[] prevents accidental mutation and accepts both mutable and immutable arrays.',
      'Comparator decoupling makes binary search work for objects, timestamps, and strings.',
    ],
    pitfalls: [
      'Forgetting Math.floor in JS/TS produces fractional indices that evaluate to undefined.',
    ],
    resources: [
      {
        label: 'TypeScript Handbook',
        url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
        kind: 'docs',
      },
    ],
    code: `export function binarySearch<T>(
  items: readonly T[],
  compare: (item: T) => number
): number {
  let left = 0;
  let right = items.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const delta = compare(items[mid]);
    if (delta === 0) return mid;
    if (delta < 0) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  return -1;
}`,
  },
  {
    id: 'ts-lru-cache',
    title: 'LRU Cache (Map Order)',
    language: 'typescript',
    difficulty: 'advanced',
    category: 'Data Structures',
    complexity: {
      time: 'O(1)',
      space: 'O(capacity)',
    },
    summary:
      'Uses JavaScript Map insertion-order guarantees to implement O(1) Least Recently Used eviction without building a custom doubly-linked list.',
    logicSteps: [
      {
        title: 'Promote on read',
        detail: 'Deleting and re-inserting a key moves it to the newest end of Map iteration order.',
        lines: [8, 15],
      },
      {
        title: 'Evict oldest entry on overflow',
        detail: 'Map.keys().next().value yields the least-recently-used key in O(1) time.',
        lines: [17, 27],
      },
    ],
    keyTakeaways: [
      'ES2015+ Map strictly preserves insertion order in O(1) for delete and set.',
      'Checking capacity <= 0 upfront prevents invalid cache states.',
    ],
    pitfalls: [
      'Calling set() on an existing key does not reorder Map unless you delete(key) first.',
    ],
    resources: [
      {
        label: 'MDN Web Docs: Map',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map',
        kind: 'docs',
      },
      {
        label: 'TypeScript Handbook',
        url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
        kind: 'docs',
      },
    ],
    code: `export class LRUCache<K, V> {
  private readonly store = new Map<K, V>();

  constructor(private readonly capacity: number) {}

  get(key: K): V | undefined {
    if (!this.store.has(key)) return undefined;
    const value = this.store.get(key) as V;
    this.store.delete(key);
    this.store.set(key, value);
    return value;
  }

  put(key: K, value: V): void {
    if (this.capacity <= 0) return;
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.capacity) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, value);
  }
}`,
  },
  {
    id: 'ts-group-by',
    title: 'Generic GroupBy Reducer',
    language: 'typescript',
    difficulty: 'beginner',
    category: 'Algorithms',
    complexity: {
      time: 'O(n)',
      space: 'O(n)',
    },
    summary:
      'Buckets an array of objects by a computed key in a single linear pass while keeping Record key types inferred.',
    logicSteps: [
      {
        title: 'Compute bucket key per item',
        detail: 'Invoke keySelector(item) and lazily initialize an empty bucket array.',
        lines: [5, 11],
      },
      {
        title: 'Push item into bucket',
        detail: 'Mutating the newly created local Record during reduction avoids O(n^2) object spreads.',
        lines: [12, 14],
      },
    ],
    keyTakeaways: [
      'Constraining K extends PropertyKey ensures valid Record<K, T[]> keys.',
      'Avoids spreading accumulator objects inside reduce loops.',
    ],
    pitfalls: [
      'Using {...acc, [key]: ...} inside reduce turns an O(n) grouping into O(n^2) allocations.',
    ],
    resources: [
      {
        label: 'TypeScript Handbook',
        url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
        kind: 'docs',
      },
    ],
    code: `export function groupBy<T, K extends PropertyKey>(
  items: readonly T[],
  keySelector: (item: T) => K
): Record<K, T[]> {
  const groups = {} as Record<K, T[]>;

  for (const item of items) {
    const key = keySelector(item);
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
  }

  return groups;
}`,
  },
  {
    id: 'ts-bfs-shortest-path',
    title: 'BFS Grid Shortest Path',
    language: 'typescript',
    difficulty: 'intermediate',
    category: 'Algorithms',
    complexity: {
      time: 'O(R * C)',
      space: 'O(R * C)',
    },
    summary:
      'Finds the shortest step distance across an unweighted 2D grid using Breadth-First Search and an index-head queue.',
    logicSteps: [
      {
        title: 'Seed queue and visited matrix',
        detail: 'Enqueue starting coordinate [0, 0, 0] and mark it visited immediately before pushing.',
        lines: [5, 10],
      },
      {
        title: 'Explore 4-directional neighbors',
        detail: 'Advance head pointer in O(1) instead of Array.shift() and explore bounds-checked open cells.',
        lines: [12, 24],
      },
    ],
    keyTakeaways: [
      'Marking cells visited when enqueueing (not when popping) prevents duplicate queue entries.',
      'Using a head index avoids O(n) array re-indexing from Array.prototype.shift().',
    ],
    pitfalls: [
      'Marking visited on pop instead of push causes exponential duplicate visits on dense grids.',
    ],
    resources: [
      {
        label: 'VisuAlgo: Graph Traversal (DFS/BFS)',
        url: 'https://visualgo.net/en/dfsbfs',
        kind: 'visualizer',
      },
    ],
    code: `export function shortestGridPath(grid: number[][]): number {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  if (!rows || !cols || grid[0][0] === 1) return -1;

  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  const queue: [number, number, number][] = [[0, 0, 0]];
  visited[0][0] = true;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  for (let head = 0; head < queue.length; head++) {
    const [r, c, dist] = queue[head];
    if (r === rows - 1 && c === cols - 1) return dist;

    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc] && grid[nr][nc] === 0) {
        visited[nr][nc] = true;
        queue.push([nr, nc, dist + 1]);
      }
    }
  }
  return -1;
}`,
  },
];
