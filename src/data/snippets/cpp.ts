import type { CodeSnippet } from '@/types/snippet';

export const cppSnippets: CodeSnippet[] = [
  {
    id: 'cpp-binary-search',
    title: 'Binary Search',
    language: 'cpp',
    difficulty: 'beginner',
    category: 'Searching',
    complexity: {
      time: 'O(log n)',
      space: 'O(1)',
    },
    summary:
      'Halves a sorted search interval on each iteration using overflow-safe midpoint calculation until the target is located or bounds cross.',
    logicSteps: [
      {
        title: 'Initialize search bounds',
        detail: 'Track inclusive indices left = 0 and right = arr.size() - 1 across the sorted vector.',
        lines: [4, 5],
      },
      {
        title: 'Compute overflow-safe midpoint',
        detail: 'Use left + (right - left) / 2 instead of (left + right) / 2 so large indices never overflow 32-bit int.',
        lines: [7, 8],
      },
      {
        title: 'Compare & discard half',
        detail: 'Return immediately on match; otherwise shift left or right past mid to eliminate half the remaining range.',
        lines: [9, 16],
      },
      {
        title: 'Signal missing element',
        detail: 'When left > right, the search space is empty and -1 is returned.',
        lines: [18, 19],
      },
    ],
    keyTakeaways: [
      'Requires the input sequence to be sorted before searching.',
      'Pass std::vector by const reference (const std::vector<int>&) to avoid copying.',
      'Inclusive loop invariant (left <= right) shrinks bounds by at least 1 each step.',
    ],
    pitfalls: [
      'Using (left + right) / 2 risks signed integer overflow when indices exceed ~10^9.',
      'Setting left = mid or right = mid instead of mid ± 1 causes infinite loops.',
    ],
    resources: [
      {
        label: 'cppreference: std::binary_search',
        url: 'https://en.cppreference.com/w/cpp/algorithm/binary_search',
        kind: 'docs',
      },
      {
        label: 'cppreference: std::lower_bound',
        url: 'https://en.cppreference.com/w/cpp/algorithm/lower_bound',
        kind: 'docs',
      },
      {
        label: 'cppreference: std::vector',
        url: 'https://en.cppreference.com/w/cpp/container/vector',
        kind: 'docs',
      },
    ],
    code: `#include <iostream>
#include <vector>

int binarySearch(const std::vector<int>& arr, int target) {
    int left = 0;
    int right = static_cast<int>(arr.size()) - 1;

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
    id: 'cpp-quick-sort',
    title: 'Quick Sort (Lomuto Partition)',
    language: 'cpp',
    difficulty: 'intermediate',
    category: 'Sorting',
    complexity: {
      time: 'O(n log n) avg',
      space: 'O(log n) stack',
    },
    summary:
      'Divides an array around a pivot element in place so elements <= pivot sit left and larger elements sit right, then recursively sorts both halves.',
    logicSteps: [
      {
        title: 'Choose rightmost pivot',
        detail: 'Select arr[high] as pivot and keep boundary index i pointing to the end of the <= pivot region.',
        lines: [4, 6],
      },
      {
        title: 'Partition in one linear pass',
        detail: 'Scan j from low to high - 1; whenever arr[j] <= pivot, advance i and swap arr[i] with arr[j].',
        lines: [8, 13],
      },
      {
        title: 'Place pivot into final slot',
        detail: 'Swap arr[i + 1] with arr[high] so the pivot sits at its exact sorted index.',
        lines: [14, 16],
      },
      {
        title: 'Recurse on sub-ranges',
        detail: 'Recursively sort [low, pi - 1] and [pi + 1, high] while low < high.',
        lines: [18, 25],
      },
    ],
    keyTakeaways: [
      'In-place partitioning avoids allocating auxiliary arrays like Merge Sort.',
      'std::swap cleanly exchanges elements by reference.',
    ],
    pitfalls: [
      'Already-sorted input with last-element pivot degrades to O(n^2); randomized pivot or std::sort (Introsort) prevents this.',
      'Forgetting pi - 1 / pi + 1 causes infinite recursion when pivot stays in both partitions.',
    ],
    resources: [
      {
        label: 'cppreference: std::sort',
        url: 'https://en.cppreference.com/w/cpp/algorithm/sort',
        kind: 'docs',
      },
      {
        label: 'VisuAlgo: Sorting Visualizer',
        url: 'https://visualgo.net/en/sorting',
        kind: 'visualizer',
      },
    ],
    code: `#include <algorithm>
#include <vector>

int partition(std::vector<int>& arr, int low, int high) {
    int pivot = arr[high];
    int i = low - 1;

    for (int j = low; j < high; j++) {
        if (arr[j] <= pivot) {
            i++;
            std::swap(arr[i], arr[j]);
        }
    }
    std::swap(arr[i + 1], arr[high]);
    return i + 1;
}

void quickSort(std::vector<int>& arr, int low, int high) {
    if (low < high) {
        int pi = partition(arr, low, high);
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
}`,
  },
  {
    id: 'cpp-bubble-sort',
    title: 'Early-Exit Bubble Sort',
    language: 'cpp',
    difficulty: 'beginner',
    category: 'Sorting',
    complexity: {
      time: 'O(n^2) / O(n) best',
      space: 'O(1)',
    },
    summary:
      'Repeatedly swaps adjacent out-of-order elements so the largest values bubble to the end, exiting early if a full pass makes zero swaps.',
    logicSteps: [
      {
        title: 'Outer pass shrinks unsorted tail',
        detail: 'After pass i, the last i elements are guaranteed sorted, so inner loop bounds stop at n - i - 1.',
        lines: [4, 7],
      },
      {
        title: 'Compare & swap adjacent pairs',
        detail: 'Swap arr[j] and arr[j + 1] whenever the left value exceeds the right, setting swapped = true.',
        lines: [8, 13],
      },
      {
        title: 'Short-circuit when sorted',
        detail: 'If no swaps happened during an entire pass, break early in O(n) best-case time.',
        lines: [14, 17],
      },
    ],
    keyTakeaways: [
      'A single boolean flag improves best-case time on nearly-sorted inputs from O(n^2) to O(n).',
      'Bubble sort is stable: equal elements preserve their relative order.',
    ],
    pitfalls: [
      'Using arr[j] >= arr[j + 1] breaks stability and causes redundant swaps.',
      'Looping j up to n - 1 without - i wastes work and risks reading arr[j + 1] out of bounds.',
    ],
    resources: [
      {
        label: 'VisuAlgo: Bubble & Comparison Sorts',
        url: 'https://visualgo.net/en/sorting',
        kind: 'visualizer',
      },
      {
        label: 'cppreference: std::vector',
        url: 'https://en.cppreference.com/w/cpp/container/vector',
        kind: 'docs',
      },
    ],
    code: `#include <algorithm>
#include <vector>

void bubbleSort(std::vector<int>& arr) {
    int n = static_cast<int>(arr.size());
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                std::swap(arr[j], arr[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) {
            break;
        }
    }
}`,
  },
  {
    id: 'cpp-two-sum-hash',
    title: 'Two Sum (Unordered Map)',
    language: 'cpp',
    difficulty: 'beginner',
    category: 'Data Structures',
    complexity: {
      time: 'O(n)',
      space: 'O(n)',
    },
    summary:
      'Finds two indices whose values sum to target in a single pass by caching previously seen values and their indices in a hash map.',
    logicSteps: [
      {
        title: 'Maintain value-to-index map',
        detail: 'Store each visited number mapped to its index for O(1) average complement lookups.',
        lines: [5, 6],
      },
      {
        title: 'Check complement before inserting',
        detail: 'Compute complement = target - nums[i]. If seen already contains it, return the index pair immediately.',
        lines: [8, 12],
      },
      {
        title: 'Record current element',
        detail: 'Insert nums[i] -> i after checking so an element cannot pair with itself.',
        lines: [13, 15],
      },
    ],
    keyTakeaways: [
      'Checking before inserting avoids reusing the same index twice.',
      'Trading O(n) extra hash memory drops brute-force O(n^2) down to O(n).',
    ],
    pitfalls: [
      'Pre-populating the entire map first requires extra index checks when target = 2 * nums[i].',
    ],
    resources: [
      {
        label: 'cppreference: std::unordered_map',
        url: 'https://en.cppreference.com/w/cpp/container/unordered_map',
        kind: 'docs',
      },
    ],
    code: `#include <unordered_map>
#include <vector>

std::vector<int> twoSum(const std::vector<int>& nums, int target) {
    std::unordered_map<int, int> seen;

    for (int i = 0; i < static_cast<int>(nums.size()); i++) {
        int complement = target - nums[i];
        auto it = seen.find(complement);
        if (it != seen.end()) {
            return {it->second, i};
        }
        seen[nums[i]] = i;
    }

    return {};
}`,
  },
  {
    id: 'cpp-kadane-max-subarray',
    title: "Kadane's Max Subarray",
    language: 'cpp',
    difficulty: 'intermediate',
    category: 'Algorithms',
    complexity: {
      time: 'O(n)',
      space: 'O(1)',
    },
    summary:
      'Computes the maximum contiguous subarray sum in one pass by deciding at each index whether to extend the current streak or restart fresh.',
    logicSteps: [
      {
        title: 'Seed with first element',
        detail: 'Initialize current and best to nums[0] so arrays containing only negative numbers work properly.',
        lines: [4, 6],
      },
      {
        title: 'Extend or restart streak',
        detail: 'At each element, take std::max(nums[i], current + nums[i]) to drop any negative prefix sum.',
        lines: [8, 11],
      },
    ],
    keyTakeaways: [
      'Never initialize best to 0 unless empty subarrays are explicitly allowed.',
      'Classic 1D dynamic programming reduced to two scalar variables.',
    ],
    pitfalls: [
      'Resetting current to 0 before updating best fails when all array values are negative.',
    ],
    resources: [
      {
        label: 'cppreference: std::vector',
        url: 'https://en.cppreference.com/w/cpp/container/vector',
        kind: 'docs',
      },
    ],
    code: `#include <algorithm>
#include <vector>

int maxSubArray(const std::vector<int>& nums) {
    int current = nums[0];
    int best = nums[0];

    for (std::size_t i = 1; i < nums.size(); i++) {
        current = std::max(nums[i], current + nums[i]);
        best = std::max(best, current);
    }

    return best;
}`,
  },
];
