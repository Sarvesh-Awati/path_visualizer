// Returns all nodes in the order in which they were visited.
// Make nodes point back to their previous node so that we can compute the shortest path
// by backtracking from the finish node.
export function astar(grid, startNode, finishNode) {
    const visitedNodesInOrder = [];
    startNode.distance = 0;
    startNode.totalDistance = 0; // f(n) = g(n) + h(n)

    const unvisitedNodes = getAllNodes(grid);

    while (!!unvisitedNodes.length) {
        sortNodesByTotalDistance(unvisitedNodes);
        const closestNode = unvisitedNodes.shift();

        if (closestNode.isWall) continue;

        // If the closest node is at a distance of infinity,
        // we must be trapped and should therefore stop.
        if (closestNode.distance === Infinity) return visitedNodesInOrder;

        closestNode.isVisited = true;
        visitedNodesInOrder.push(closestNode);

        if (closestNode === finishNode) return visitedNodesInOrder;

        updateUnvisitedNeighbors(closestNode, grid, finishNode);
    }
}

function sortNodesByTotalDistance(unvisitedNodes) {
    unvisitedNodes.sort((nodeA, nodeB) => {
        // Primary sort by total distance (f score)
        if (nodeA.totalDistance !== nodeB.totalDistance) {
            return nodeA.totalDistance - nodeB.totalDistance;
        }
        // Secondary, tie-break by heuristic (h score) — closest to target
        return nodeA.heuristicDistance - nodeB.heuristicDistance;
    });
}

function updateUnvisitedNeighbors(node, grid, finishNode) {
    const unvisitedNeighbors = getUnvisitedNeighbors(node, grid);
    for (const neighbor of unvisitedNeighbors) {
        // Distance from start (g score)
        const newDistance = node.distance + 1;

        // Only update if we found a shorter path to this neighbor
        // Initial distance is Infinity, so first time always updates
        if (newDistance < neighbor.distance) {
            neighbor.distance = newDistance;
            // Heuristic distance (h score)
            neighbor.heuristicDistance = manhattanDistance(neighbor, finishNode);
            // Total distance (f score)
            neighbor.totalDistance = neighbor.distance + neighbor.heuristicDistance;
            neighbor.previousNode = node;
        }
    }
}

function getUnvisitedNeighbors(node, grid) {
    const neighbors = [];
    const { col, row } = node;
    if (row > 0) neighbors.push(grid[row - 1][col]);
    if (row < grid.length - 1) neighbors.push(grid[row + 1][col]);
    if (col > 0) neighbors.push(grid[row][col - 1]);
    if (col < grid[0].length - 1) neighbors.push(grid[row][col + 1]);
    return neighbors.filter(neighbor => !neighbor.isVisited);
}

function getAllNodes(grid) {
    const nodes = [];
    for (const row of grid) {
        for (const node of row) {
            nodes.push(node);
        }
    }
    return nodes;
}

function manhattanDistance(nodeA, nodeB) {
    return Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);
}
