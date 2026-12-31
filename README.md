# Binary Search Tree & AVL Tree

A binary search tree and a self-balancing AVL tree written in C++14 as class templates, with unit tests, benchmarks and a web demo built on WebAssembly.

**Demo:** https://alekhinalex.github.io/BinaryTree/

## Features

- Insertion, deletion and search
- Rebalancing: automatic in `AVLTree`, on demand with `balance()` in `BinaryTree`
- Preorder, inorder and postorder traversals
- `apply` (map), `where` (filter) and `reduce`
- Subtree extraction and subtree search
- Serialization to a string and back
- Generic element type, tested with integers, strings, complex numbers and a `Person` type

## Measurements

Time to insert _n_ elements into an empty tree, in seconds.

### Random data

| Elements | Binary tree | AVL tree | AVL / binary |
| ---: | ---: | ---: | ---: |
| 10,000 | 0.0017 | 0.0054 | 3.2× |
| 50,000 | 0.0107 | 0.0322 | 3.0× |
| 1,000,000 | 0.385 | 1.020 | 2.7× |
| 5,000,000 | 4.17 | 7.84 | 1.9× |
| 10,000,000 | 10.74 | 18.57 | 1.7× |

On random data the plain binary tree stays shallow on its own, so the AVL tree only pays for its balancing.

![Random data, up to 10 million elements](tests/very_large_performance.png)

### Sorted data

| Elements | Binary tree | AVL tree | Binary / AVL |
| ---: | ---: | ---: | ---: |
| 10,000 | 0.221 | 0.0051 | 44× |
| 25,000 | 1.360 | 0.0140 | 97× |
| 50,000 | 5.436 | 0.0299 | 182× |

On sorted data the binary tree turns into a linked list, so inserting _n_ elements takes O(n²). The AVL tree stays at O(n log n): 10 million elements in descending order took 7.5 s.

![Sorted data, up to 50,000 elements](tests/small_sorted_comparison_comparison.png)

![Binary tree time divided by AVL tree time](tests/small_sorted_comparison_ratio.png)

<details>
<summary>All other graphs</summary>

#### Random data

Up to 50,000 elements:

![Random data, up to 50,000 elements](tests/granular_performance.png)

Up to 10 million elements, with the ratio and on a logarithmic scale:

![Random data, time and ratio](tests/performance_comparison.png)
![Random data, logarithmic scale](tests/performance_log_scale.png)

#### Sorted data, up to 50,000 elements

![Logarithmic scale](tests/small_sorted_comparison_log_scale.png)

#### Sorted data, up to 100,000 elements

The binary tree was measured only up to 50,000 elements.

![Time](tests/medium_sorted_performance_comparison.png)
![Logarithmic scale](tests/medium_sorted_performance_log_scale.png)
![Ratio](tests/medium_sorted_performance_ratio.png)

#### Sorted data, a run with outliers

The binary tree times at 40,000 and 50,000 elements are outliers: two other runs took about 3.5 s and 5.4 s at these sizes.

![Time](tests/sorted_perfomance.png)
![Time](tests/performance_sorted_insert_comparison.png)
![Logarithmic scale](tests/performance_sorted_insert_log_scale.png)
![Ratio](tests/performance_sorted_insert_ratio.png)

#### Sorted data, up to 10 million elements, AVL tree only

![Time](tests/large_sorted_performance_comparison.png)
![Logarithmic scale](tests/large_sorted_performance_log_scale.png)
![Time with a fitted log(n) curve](tests/large_sorted_performance_avl_only.png)

#### Reverse sorted data, up to 10 million elements, AVL tree only

![Time](tests/large_reverse_sorted_performance_comparison.png)
![Logarithmic scale](tests/large_reverse_sorted_performance_log_scale.png)
![Time with a fitted log(n) curve](tests/large_reverse_sorted_performance_avl_only.png)

</details>

The raw numbers are in the CSV files in [`tests`](tests).

## Build and test

You need a C++14 compiler, CMake 3.10 or later and Google Test.

```bash
git clone https://github.com/AlekhinAlex/BinaryTree.git
cd BinaryTree
mkdir build && cd build
cmake ..
make
./tests --gtest_filter='-PerformanceTest.*:SortedPerformanceTest.*'
```

The filter skips the benchmarks. They take much longer and overwrite the CSV files in `tests`. To run them, from `build`:

```bash
./tests --gtest_filter='PerformanceTest.*'
./test_performance_big
./test_sorted_performance
```

## Run the demo locally

You need Node.js. From the project root:

```bash
npm --prefix web install
npm --prefix web start
```

Then open http://localhost:8080.
