import type { CodeSnippet } from '@/types/snippet';

export const javaSnippets: CodeSnippet[] = [
  {
    id: 'java-binary-search',
    title: 'Binary Search',
    language: 'java',
    difficulty: 'beginner',
    category: 'Searching',
    complexity: {
      time: 'O(log n)',
      space: 'O(1)',
    },
    summary:
      'Searches a sorted int[] array in logarithmic time using overflow-safe midpoint arithmetic.',
    logicSteps: [
      {
        title: 'Set array bounds',
        detail: 'Initialize left = 0 and right = arr.length - 1.',
        lines: [3, 4],
      },
      {
        title: 'Probe midpoint & shrink bounds',
        detail: 'Compute mid = left + (right - left) / 2 and discard half the search interval per step.',
        lines: [6, 15],
      },
    ],
    keyTakeaways: [
      'Using left + (right - left) / 2 avoids signed 32-bit int overflow famous in early JDK Arrays.binarySearch.',
      'Java standard library provides Arrays.binarySearch(arr, target) out of the box.',
    ],
    pitfalls: [
      'Invoking binary search on an unsorted array returns undefined/negative insertion points.',
    ],
    resources: [
      {
        label: 'Oracle Java SE: java.util.Arrays',
        url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html',
        kind: 'docs',
      },
    ],
    code: `public class BinarySearch {
    public static int binarySearch(int[] arr, int target) {
        int left = 0;
        int right = arr.length - 1;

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
    }
}`,
  },
  {
    id: 'java-bubble-sort',
    title: 'Bubble Sort',
    language: 'java',
    difficulty: 'beginner',
    category: 'Sorting',
    complexity: {
      time: 'O(n^2) / O(n) best',
      space: 'O(1)',
    },
    summary:
      'Sorts an array in place by swapping adjacent inversions and halting immediately once a full pass makes zero swaps.',
    logicSteps: [
      {
        title: 'Track whether any swap occurred',
        detail: 'Initialize boolean swapped = false at the start of each outer pass.',
        lines: [4, 6],
      },
      {
        title: 'Bubble largest unsorted value right',
        detail: 'Swap arr[j] and arr[j + 1] via temp when arr[j] > arr[j + 1].',
        lines: [7, 15],
      },
      {
        title: 'Break early if already sorted',
        detail: 'Exit outer loop when swapped remains false.',
        lines: [16, 18],
      },
    ],
    keyTakeaways: [
      'In-place O(1) auxiliary space sorting algorithm.',
      'Arrays.sort(int[]) in Java uses Dual-Pivot Quicksort in O(n log n).',
    ],
    pitfalls: [
      'Off-by-one upper bound j < n - i - 1 is critical so arr[j + 1] stays within array bounds.',
    ],
    resources: [
      {
        label: 'Oracle Java SE: java.util.Arrays',
        url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html',
        kind: 'docs',
      },
      {
        label: 'VisuAlgo: Sorting Visualizer',
        url: 'https://visualgo.net/en/sorting',
        kind: 'visualizer',
      },
    ],
    code: `public class BubbleSort {
    public static void bubbleSort(int[] arr) {
        int n = arr.length;
        for (int i = 0; i < n - 1; i++) {
            boolean swapped = false;
            for (int j = 0; j < n - i - 1; j++) {
                if (arr[j] > arr[j + 1]) {
                    int temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                    swapped = true;
                }
            }
            if (!swapped) {
                break;
            }
        }
    }
}`,
  },
  {
    id: 'java-quick-sort',
    title: 'Quick Sort',
    language: 'java',
    difficulty: 'intermediate',
    category: 'Sorting',
    complexity: {
      time: 'O(n log n) avg',
      space: 'O(log n) stack',
    },
    summary:
      'Partitions arr[low..high] around arr[high] so smaller elements move left and larger elements move right, then sorts both subarrays recursively.',
    logicSteps: [
      {
        title: 'Partition around pivot',
        detail: 'Keep i at end of <= pivot prefix and swap matching elements forward during j scan.',
        lines: [2, 16],
      },
      {
        title: 'Recurse left & right of pivot',
        detail: 'Once partition places pivot at pi, recursively sort [low, pi - 1] and [pi + 1, high].',
        lines: [18, 25],
      },
    ],
    keyTakeaways: [
      'Low overhead and strong cache locality compared to linked-list or allocation-heavy sorts.',
      'Helper swap() method keeps partition logic readable.',
    ],
    pitfalls: [
      'Recursing on [low, pi] instead of [low, pi - 1] causes StackOverflowError.',
    ],
    resources: [
      {
        label: 'Oracle Java SE: java.util.Arrays',
        url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html',
        kind: 'docs',
      },
      {
        label: 'VisuAlgo: Quick Sort Visualizer',
        url: 'https://visualgo.net/en/sorting',
        kind: 'visualizer',
      },
    ],
    code: `public class QuickSort {
    private static int partition(int[] arr, int low, int high) {
        int pivot = arr[high];
        int i = low - 1;
        for (int j = low; j < high; j++) {
            if (arr[j] <= pivot) {
                i++;
                swap(arr, i, j);
            }
        }
        swap(arr, i + 1, high);
        return i + 1;
    }

    public static void quickSort(int[] arr, int low, int high) {
        if (low < high) {
            int pi = partition(arr, low, high);
            quickSort(arr, low, pi - 1);
            quickSort(arr, pi + 1, high);
        }
    }

    private static void swap(int[] arr, int a, int b) {
        int tmp = arr[a];
        arr[a] = arr[b];
        arr[b] = tmp;
    }
}`,
  },
  {
    id: 'java-fibonacci',
    title: 'Fibonacci Sequence',
    language: 'java',
    difficulty: 'beginner',
    category: 'Recursion',
    complexity: {
      time: 'O(n)',
      space: 'O(1)',
    },
    summary:
      'Computes the n-th Fibonacci number iteratively using two rolling variables instead of exponential recursion.',
    logicSteps: [
      {
        title: 'Base return for 0 and 1',
        detail: 'Return n directly when n <= 1.',
        lines: [3, 5],
      },
      {
        title: 'Slide two-state window',
        detail: 'Advance a and b from index 2 up to n so b holds F(n).',
        lines: [6, 12],
      },
    ],
    keyTakeaways: [
      'Reduces time from O(2^n) recursive branching down to O(n).',
      'Use long instead of int when n > 46 to prevent integer overflow.',
    ],
    pitfalls: [
      'Assigning a = b after overwriting b corrupts the recurrence.',
    ],
    resources: [
      {
        label: 'Oracle Java SE: java.util.Arrays',
        url: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Arrays.html',
        kind: 'docs',
      },
    ],
    code: `public class Fibonacci {
    public static long fibonacci(int n) {
        if (n <= 1) {
            return n;
        }
        long prev = 0;
        long curr = 1;
        for (int i = 2; i <= n; i++) {
            long next = prev + curr;
            prev = curr;
            curr = next;
        }
        return curr;
    }
}`,
  },
];
