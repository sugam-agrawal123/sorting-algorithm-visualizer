# Sorting Algorithm Visualizer

An interactive web app that animates classic sorting algorithms so you can see how each one works, step by step. Built with plain HTML, CSS and JavaScript, with no libraries or build tools.

**Live demo:** https://sugam-agrawal123.github.io/sorting-algorithm-visualizer/

## Features
- Five algorithms: Bubble, Selection, Insertion, Merge and Quick Sort
- Adjustable array size (10–100) and animation speed
- Live counters for comparisons and array writes
- Best, average and worst-case time complexity and extra space for the selected algorithm
- Stop button to cancel a running sort
- Responsive layout with automatic light and dark mode

## Tech stack
HTML5, CSS3 (Flexbox, Grid, CSS variables), vanilla JavaScript (async/await, Promises, DOM manipulation)

## Run locally
1. Clone the repo: `git clone https://github.com/sugam-agrawal123/sorting-algorithm-visualizer.git`
2. Open `index.html` in any browser. No installation needed.

## Project structure
```
index.html   page structure and controls
style.css    layout, colours and dark mode
script.js    state, animation helpers and the five algorithms
```

## How it works
Each algorithm is an `async` function. Whenever it compares or swaps bars, it calls a helper that highlights them, waits a short delay using a Promise-based `sleep`, and then continues. A `stopFlag` lets the user cancel a sort midway.

## Ideas to extend
- Add Heap Sort or Shell Sort
- Show the algorithm's pseudocode alongside the animation
- Add a "step-by-step" mode with Next/Previous buttons
