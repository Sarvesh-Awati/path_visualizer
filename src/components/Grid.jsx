import React from 'react';
import Node from './Node/Node';
import './Grid.css';

const Grid = ({ grid, onMouseDown, onMouseEnter, onMouseUp }) => {
    return (
        <div className="grid">
            {grid.map((row, rowIdx) => {
                return (
                    <div key={rowIdx} className="grid-row">
                        {row.map((node, nodeIdx) => {
                            const { row, col, isStart, isTarget, isWall } = node;
                            return (
                                <Node
                                    key={nodeIdx}
                                    row={row}
                                    col={col}
                                    isStart={isStart}
                                    isTarget={isTarget}
                                    isWall={isWall}
                                    onMouseDown={onMouseDown}
                                    onMouseEnter={onMouseEnter}
                                    onMouseUp={onMouseUp}
                                />
                            );
                        })}
                    </div>
                );
            })}
        </div>
    );
};

export default Grid;
