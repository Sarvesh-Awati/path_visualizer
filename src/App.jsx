import { useState, useEffect, useCallback } from 'react';
import { dijkstra, getNodesInShortestPathOrder } from './algorithms/dijkstra';
import { astar } from './algorithms/astar';
import Grid from './components/Grid';
import Toolbar from './components/Toolbar';
import './App.css';

const DEFAULT_START = { row: 10, col: 15 };
const DEFAULT_TARGET = { row: 10, col: 35 };

function App() {
  const [grid, setGrid] = useState([]);
  const [activeTool, setActiveTool] = useState('wall'); // 'wall', 'eraser', 'start', 'target'
  const [activeAlgorithm, setActiveAlgorithm] = useState('dijkstra');
  const [mouseIsPressed, setMouseIsPressed] = useState(false);
  const [startNode, setStartNode] = useState(DEFAULT_START);
  const [targetNode, setTargetNode] = useState(DEFAULT_TARGET);
  const [isRunning, setIsRunning] = useState(false);

  // Initialize Grid
  useEffect(() => {
    const initialGrid = getInitialGrid();
    setGrid(initialGrid);
  }, []); // Run once on mount

  // Helper to create grid
  const getInitialGrid = () => {
    const grid = [];
    // Dynamic sizing based on viewport could go here, defaulting to fixed large for now as requested "entire webpage"
    // will use CSS to make it look full but keep logical grid manageable
    for (let row = 0; row < 20; row++) {
      const currentRow = [];
      for (let col = 0; col < 50; col++) {
        currentRow.push(createNode(col, row));
      }
      grid.push(currentRow);
    }
    return grid;
  };

  const createNode = (col, row) => {
    return {
      col,
      row,
      isStart: row === DEFAULT_START.row && col === DEFAULT_START.col,
      isTarget: row === DEFAULT_TARGET.row && col === DEFAULT_TARGET.col,
      distance: Infinity,
      isVisited: false,
      isWall: false,
      previousNode: null,
      totalDistance: Infinity, // For A*
      heuristicDistance: Infinity, // For A*
    };
  };

  // Handlers
  const handleMouseDown = (row, col) => {
    if (isRunning) return;

    // Logic to handle tools
    if (activeTool === 'start') {
      moveSpecialNode(row, col, 'start');
    } else if (activeTool === 'target') {
      moveSpecialNode(row, col, 'target');
    } else {
      // Drawing walls or erasing
      const newGrid = getNewGridWithWallToggled(grid, row, col, activeTool);
      setGrid(newGrid);
      setMouseIsPressed(true);
    }
  };

  const handleMouseEnter = (row, col) => {
    if (!mouseIsPressed || isRunning) return;

    if (activeTool !== 'start' && activeTool !== 'target') {
      const newGrid = getNewGridWithWallToggled(grid, row, col, activeTool);
      setGrid(newGrid);
    }
  };

  const handleMouseUp = () => {
    setMouseIsPressed(false);
  };

  const moveSpecialNode = (row, col, type) => {
    // Basic validation: clear old start/target, set new one
    const newGrid = grid.slice();
    const prevNode = type === 'start' ? startNode : targetNode;

    // Update data
    const oldNode = newGrid[prevNode.row][prevNode.col];
    const newNode = newGrid[row][col];

    if (type === 'start') {
      if (newNode.isTarget) return; // Can't overlap
      oldNode.isStart = false;
      newNode.isStart = true;
      setStartNode({ row, col });
    } else {
      if (newNode.isStart) return; // Can't overlap
      oldNode.isTarget = false;
      newNode.isTarget = true;
      setTargetNode({ row, col });
    }
    setGrid(newGrid);
  };

  const getNewGridWithWallToggled = (grid, row, col, tool) => {
    const newGrid = grid.slice();
    const node = newGrid[row][col];

    // Don't overwrite start/target
    if (node.isStart || node.isTarget) return newGrid;

    const newNode = {
      ...node,
      isWall: tool === 'wall', // True if wall, false if eraser
    };
    newGrid[row][col] = newNode;
    return newGrid;
  };

  const animateAlgorithm = (visitedNodesInOrder, nodesInShortestPathOrder) => {
    for (let i = 0; i <= visitedNodesInOrder.length; i++) {
      if (i === visitedNodesInOrder.length) {
        setTimeout(() => {
          animateShortestPath(nodesInShortestPathOrder);
        }, 10 * i);
        return;
      }

      const node = visitedNodesInOrder[i];
      if (node.isStart || node.isTarget) continue;

      setTimeout(() => {
        const nodeDom = document.getElementById(`node-${node.row}-${node.col}`);
        if (nodeDom) nodeDom.className = 'node node-visited';
      }, 10 * i);
    }
  };

  const animateShortestPath = (nodesInShortestPathOrder) => {
    for (let i = 0; i < nodesInShortestPathOrder.length; i++) {
      const node = nodesInShortestPathOrder[i];
      if (node.isStart || node.isTarget) {
        if (i === nodesInShortestPathOrder.length - 1) {
          setTimeout(() => setIsRunning(false), 50 * i);
        }
        continue;
      }

      setTimeout(() => {
        const nodeDom = document.getElementById(`node-${node.row}-${node.col}`);
        if (nodeDom) nodeDom.className = 'node node-shortest-path';

        if (i === nodesInShortestPathOrder.length - 1) {
          setIsRunning(false);
        }
      }, 50 * i);
    }
  };

  const visualizeDijkstra = () => {
    const start = grid[startNode.row][startNode.col];
    const target = grid[targetNode.row][targetNode.col];
    const visitedNodesInOrder = dijkstra(grid, start, target);
    const nodesInShortestPathOrder = getNodesInShortestPathOrder(target);
    animateAlgorithm(visitedNodesInOrder, nodesInShortestPathOrder);
  };

  const visualizeAStar = () => {
    const start = grid[startNode.row][startNode.col];
    const target = grid[targetNode.row][targetNode.col];
    const visitedNodesInOrder = astar(grid, start, target);
    const nodesInShortestPathOrder = getNodesInShortestPathOrder(target);
    animateAlgorithm(visitedNodesInOrder, nodesInShortestPathOrder);
  };

  const handleRunAlgorithm = () => {
    if (isRunning) return;

    // Clear previous usage visualization but keep walls
    // We need to soft reset the grid properties (visited, distance, etc)
    const start = grid[startNode.row][startNode.col];
    const target = grid[targetNode.row][targetNode.col];

    // Reset grid stats
    // Reset grid stats
    const newGrid = grid.map(row => row.map(node => {
      // Reset DOM elements to remove animations
      const nodeDom = document.getElementById(`node-${node.row}-${node.col}`);
      if (nodeDom) {
        // Only reset if it's not a start or target node
        // We preserve walls, start, and target classes
        if (node.isStart) {
          nodeDom.className = 'node node-start';
        } else if (node.isTarget) {
          nodeDom.className = 'node node-target';
        } else if (node.isWall) {
          nodeDom.className = 'node node-wall';
        } else {
          nodeDom.className = 'node';
        }
      }

      return {
        ...node,
        distance: Infinity,
        isVisited: false,
        totalDistance: Infinity,
        heuristicDistance: Infinity,
        previousNode: null,
      };
    }));
    setGrid(newGrid);

    // We need to wait for state update or just pass newGrid?
    // React state update is async. For this sync algo run, it's better to modify the objects in place or use a ref.
    // However, since we are doing a fresh calculation, let's just use the `newGrid` object we created above locally 
    // and pass THAT to the algorithms.
    // But we also need to update the state so the "clear" is reflected if we were to re-render.
    // Actually, the algorithms mutate the grid nodes directly (e.g. `node.isVisited = true`).
    // So passing `newGrid` to the algos is correct, and then we might need to setGrid again or 
    // simply rely on the DOM manipulation for animation which is what the current code does.

    setIsRunning(true);

    if (activeAlgorithm === 'dijkstra') {
      const startNodeObj = newGrid[startNode.row][startNode.col];
      const targetNodeObj = newGrid[targetNode.row][targetNode.col];
      const visitedNodesInOrder = dijkstra(newGrid, startNodeObj, targetNodeObj);
      const nodesInShortestPathOrder = getNodesInShortestPathOrder(targetNodeObj);
      animateAlgorithm(visitedNodesInOrder, nodesInShortestPathOrder);
    } else if (activeAlgorithm === 'astar') {
      const startNodeObj = newGrid[startNode.row][startNode.col];
      const targetNodeObj = newGrid[targetNode.row][targetNode.col];
      const visitedNodesInOrder = astar(newGrid, startNodeObj, targetNodeObj);
      const nodesInShortestPathOrder = getNodesInShortestPathOrder(targetNodeObj);
      animateAlgorithm(visitedNodesInOrder, nodesInShortestPathOrder);
    }
  };

  const handleClearBoard = () => {
    if (isRunning) return;
    // Reset grid but keep start/target positions
    const newGrid = grid.map(row => row.map(node => {
      // Clear DOM classes
      const nodeDom = document.getElementById(`node-${node.row}-${node.col}`);
      if (nodeDom && !node.isStart && !node.isTarget) {
        nodeDom.className = 'node';
      }
      return {
        ...node,
        isWall: false,
        distance: Infinity,
        isVisited: false,
        totalDistance: Infinity,
        heuristicDistance: Infinity,
        previousNode: null,
      }
    }));
    setGrid(newGrid);
  };

  return (
    <div className="app-container">
      <Toolbar
        activeTool={activeTool}
        onToolChange={setActiveTool}
        selectedAlgorithm={activeAlgorithm}
        onAlgorithmChange={setActiveAlgorithm}
        onRun={handleRunAlgorithm}
        onClear={handleClearBoard}
        isRunning={isRunning}
      />

      <main className="main-content">
        <Grid
          grid={grid}
          onMouseDown={handleMouseDown}
          onMouseEnter={handleMouseEnter}
          onMouseUp={handleMouseUp}
        />
      </main>
    </div>
  )
}

export default App
