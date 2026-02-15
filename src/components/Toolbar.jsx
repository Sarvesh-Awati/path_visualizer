import React from 'react';
import './Toolbar.css';

const TOOLS = [
    { id: 'start', label: 'Start Node', icon: '⛳' },
    { id: 'target', label: 'Target Node', icon: '🎯' },
    { id: 'wall', label: 'Draw Wall', icon: '🧱' },
    { id: 'eraser', label: 'Eraser', icon: '🧹' },
];

const Toolbar = ({
    activeTool,
    onToolChange,
    onRun,
    onClear,
    selectedAlgorithm,
    onAlgorithmChange,
    isRunning,
}) => {
    return (
        <div className="toolbar">
            <div className="toolbar-section">
                <span className="toolbar-label">Algorithm</span>
                <select
                    className="algorithm-select"
                    value={selectedAlgorithm}
                    onChange={(e) => onAlgorithmChange(e.target.value)}
                    disabled={isRunning}
                >
                    <option value="dijkstra">Dijkstra's Algorithm</option>
                    <option value="astar">A* Search</option>
                </select>
            </div>

            <div className="toolbar-divider" />

            <div className="toolbar-section">
                <span className="toolbar-label">Tools</span>
                <div className="tool-group">
                    {TOOLS.map((tool) => (
                        <button
                            key={tool.id}
                            className={`tool-btn ${activeTool === tool.id ? 'active' : ''}`}
                            onClick={() => onToolChange(tool.id)}
                            disabled={isRunning}
                        >
                            <span className="tool-icon">{tool.icon}</span>
                            <span className="tool-text">{tool.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div className="toolbar-divider" />

            <div className="toolbar-section">
                <span className="toolbar-label">Actions</span>
                <div className="tool-group">
                    <button className="action-btn run-btn" onClick={onRun} disabled={isRunning}>
                        ▶ Run
                    </button>
                    <button className="action-btn clear-btn" onClick={onClear} disabled={isRunning}>
                        ↺ Clear Board
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Toolbar;
