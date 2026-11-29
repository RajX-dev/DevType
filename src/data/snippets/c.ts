import type { CodeSnippet } from '@/types/snippet';

export const cSnippets: CodeSnippet[] = [
  {
    id: 'c-binary-search',
    title: 'Binary Search',
    language: 'c',
    difficulty: 'beginner',
    category: 'Searching',
    complexity: {
      time: 'O(log n)',
      space: 'O(1)',
    },
    summary:
      'Searches a sorted C array passed by pointer and explicit length using iterative halving.',
    logicSteps: [
      {
        title: 'Pass explicit size parameter',
        detail: 'C decays arrays to pointers in function parameters, so callers pass n alongside arr[].',
        lines: [3, 5],
      },
      {
        title: 'Shrink [left, right] interval',
        detail: 'Check mid = left + (right - left) / 2 and move bounds past mid until found or exhausted.',
        lines: [6, 15],
      },
    ],
    keyTakeaways: [
      'Never compute sizeof(arr) / sizeof(arr[0]) inside a helper taking int arr[] — it measures pointer size.',
      'Uses zero heap allocation and branch-light iteration.',
    ],
    pitfalls: [
      'Passing negative right when n == 0 works only because left <= right stops immediately.',
    ],
    resources: [
      {
        label: 'cppreference: C Standard I/O (<stdio.h>)',
        url: 'https://en.cppreference.com/w/c/io/c',
        kind: 'docs',
      },
    ],
    code: `#include <stdio.h>

int binarySearch(const int arr[], int n, int target) {
    int left = 0;
    int right = n - 1;

    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) {
            return mid;
        }
        if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return -1;
}`,
  },
  {
    id: 'c-bubble-sort',
    title: 'Bubble Sort',
    language: 'c',
    difficulty: 'beginner',
    category: 'Sorting',
    complexity: {
      time: 'O(n^2) / O(n) best',
      space: 'O(1)',
    },
    summary:
      'Swaps adjacent elements in a raw C array in place and stops early when a pass completes without any swap.',
    logicSteps: [
      {
        title: 'Swap helper via pointers',
        detail: 'Pass &arr[j] and &arr[j + 1] to swap() using explicit dereferencing.',
        lines: [1, 5],
      },
      {
        title: 'Early-exit pass loop',
        detail: 'Break outer loop immediately when swapped remains 0.',
        lines: [7, 21],
      },
    ],
    keyTakeaways: [
      'Demonstrates C pointer dereferencing (*a, *b) cleanly in swap().',
      'Early exit turns already-sorted inputs into linear O(n) scans.',
    ],
    pitfalls: [
      'Accessing arr[j + 1] when j reaches n - 1 causes undefined behavior (buffer over-read).',
    ],
    resources: [
      {
        label: 'VisuAlgo: Sorting Visualizer',
        url: 'https://visualgo.net/en/sorting',
        kind: 'visualizer',
      },
    ],
    code: `void swap(int *a, int *b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

void bubbleSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int swapped = 0;
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                swap(&arr[j], &arr[j + 1]);
                swapped = 1;
            }
        }
        if (!swapped) {
            break;
        }
    }
}`,
  },
  {
    id: 'c-reverse-string',
    title: 'In-Place String Reverse',
    language: 'c',
    difficulty: 'beginner',
    category: 'Fundamentals',
    complexity: {
      time: 'O(n)',
      space: 'O(1)',
    },
    summary:
      'Reverses a mutable null-terminated C string in place with two converging pointers before the trailing \\0 byte.',
    logicSteps: [
      {
        title: 'Guard null/empty input',
        detail: 'Check str == NULL and find length up to the null terminator.',
        lines: [3, 6],
      },
      {
        title: 'Converge two indices',
        detail: 'Swap characters at left and right while left < right, keeping \\0 untouched at index len.',
        lines: [7, 14],
      },
    ],
    keyTakeaways: [
      'Always keep the null terminator \\0 at index len untouched.',
      'Only pass mutable char buffers (not string literals like "abc").',
    ],
    pitfalls: [
      'Passing a string literal char *s = "hello" and mutating it triggers segmentation fault.',
    ],
    resources: [
      {
        label: 'cppreference: C Memory Management',
        url: 'https://en.cppreference.com/w/c/memory',
        kind: 'docs',
      },
    ],
    code: `#include <string.h>

void reverseString(char *str) {
    if (str == NULL) {
        return;
    }
    size_t len = strlen(str);
    if (len < 2) {
        return;
    }

    size_t left = 0;
    size_t right = len - 1;
    while (left < right) {
        char tmp = str[left];
        str[left] = str[right];
        str[right] = tmp;
        left++;
        right--;
    }
}`,
  },
  {
    id: 'c-dynamic-array',
    title: 'Dynamic Buffer Resize (realloc)',
    language: 'c',
    difficulty: 'intermediate',
    category: 'Data Structures',
    complexity: {
      time: 'O(1) amortized push',
      space: 'O(n)',
    },
    summary:
      'Safely grows a heap-allocated int buffer using geometric doubling and a temporary pointer to prevent memory leaks if realloc fails.',
    logicSteps: [
      {
        title: 'Check capacity threshold',
        detail: 'Double capacity (starting at 4) only when size reaches cap.',
        lines: [7, 13],
      },
      {
        title: 'Assign realloc via temporary pointer',
        detail: 'Store realloc return in tmp before overwriting *data so the original pointer is never lost on OOM.',
        lines: [9, 14],
      },
      {
        title: 'Append value & advance length',
        detail: 'Write value into (*data)[*size] and increment *size.',
        lines: [15, 17],
      },
    ],
    keyTakeaways: [
      'Never write ptr = realloc(ptr, ...); on failure it leaks the old block.',
      'Geometric 2x growth guarantees O(1) amortized insertion cost.',
    ],
    pitfalls: [
      'Forgetting to free(*data) when finished causes heap leaks.',
    ],
    resources: [
      {
        label: 'cppreference: C Memory Management (realloc/free)',
        url: 'https://en.cppreference.com/w/c/memory',
        kind: 'docs',
      },
    ],
    code: `#include <stdlib.h>

int pushInt(int **data, size_t *size, size_t *cap, int value) {
    if (*size >= *cap) {
        size_t nextCap = (*cap == 0) ? 4 : (*cap * 2);
        int *tmp = realloc(*data, nextCap * sizeof(int));
        if (tmp == NULL) {
            return -1;
        }
        *data = tmp;
        *cap = nextCap;
    }

    (*data)[*size] = value;
    (*size)++;
    return 0;
}`,
  },
];
