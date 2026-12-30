import React from 'react';

// Новый способ: строим дерево по структуре (если есть), иначе по массиву (старый способ)
function buildTreeFromStructure(nodeObj) {
    if (!nodeObj || nodeObj.value === undefined) return null;
    return {
        value: nodeObj.value,
        left: buildTreeFromStructure(nodeObj.left),
        right: buildTreeFromStructure(nodeObj.right)
    };
}

// Строим дерево по level order (ширина в ширину)
function buildTreeFromLevelOrder(values) {
    if (!values || !values.length) return null;
    // Если есть null-ы, используем их для структуры
    const nodes = values.map(v => {
        if (v === null || v === 'null' || v === undefined) return null;

        // Handle complex numbers like "-1+0i"
        if (typeof v === 'string' && v.includes('i')) {
            // Extract both real and imaginary parts for display
            const complexMatch = v.match(/^(-?\d+(?:\.\d+)?)([+-]\d+(?:\.\d+)?)i$/);
            const imagOnlyMatch = v.match(/^([+-]?\d+(?:\.\d+)?)i$/);
            const realOnlyMatch = v.match(/^(-?\d+(?:\.\d+)?)$/);

            let displayValue = v;
            if (complexMatch) {
                displayValue = `${complexMatch[1]}${complexMatch[2]}i`;
            } else if (imagOnlyMatch) {
                displayValue = `0${imagOnlyMatch[1] >= 0 ? '+' : ''}${imagOnlyMatch[1]}i`;
            } else if (realOnlyMatch) {
                displayValue = `${realOnlyMatch[1]}+0i`;
            }

            return { value: v, displayValue };
        }

        // Handle JSON objects (for Complex and Person)
        if (typeof v === 'string' && v.startsWith('{') && v.endsWith('}')) {
            try {
                const obj = JSON.parse(v);
                if (obj) {
                    // For Complex objects
                    if (typeof obj.re !== 'undefined' && typeof obj.im !== 'undefined') {
                        const displayValue = `${obj.re}${obj.im >= 0 ? '+' : ''}${obj.im}i`;
                        return { value: v, displayValue };
                    }
                    // For Person objects
                    if (typeof obj.name !== 'undefined' && typeof obj.age !== 'undefined') {
                        const displayValue = `${obj.name} (${obj.age})`;
                        return { value: v, displayValue };
                    }
                }
            } catch (e) {
                // Not a valid JSON, continue with default handling
            }
        }

        return { value: v };
    });

    // У пустых узлов дети в списке не записаны, поэтому берём детей по очереди, а не по индексу 2j+1
    const queue = [nodes[0]];
    let next = 1;
    while (queue.length && next < nodes.length) {
        const parent = queue.shift();
        for (const side of ['left', 'right']) {
            const child = next < nodes.length ? nodes[next++] : null;
            if (child) {
                parent[side] = child;
                queue.push(child);
            }
        }
    }
    return nodes[0];
}

function buildTree(values, structure, mode = 'level') {
    if (structure) {
        return buildTreeFromStructure(structure);
    }
    if (mode === 'level') {
        return buildTreeFromLevelOrder(values);
    }
    // fallback: старый способ (балансировка)
    if (!values.length) return null;
    function helper(arr) {
        if (!arr.length) return null;
        const mid = Math.floor(arr.length / 2);
        return {
            value: arr[mid],
            left: helper(arr.slice(0, mid)),
            right: helper(arr.slice(mid + 1)),
        };
    }
    return helper(values);
}

const NODE_HEIGHT = 40;
const LEVEL_HEIGHT = 76;
const PADDING = 4;
const MAX_LABEL = 18;

const shorten = (text) => (text.length > MAX_LABEL ? text.slice(0, MAX_LABEL - 1) + '…' : text);

// Every node gets its own column (in-order), so nodes never overlap
function layoutTree(root) {
    const nodes = [];
    const edges = [];
    const seen = {};
    let column = 0;

    const place = (node, depth) => {
        if (!node) return null;
        const label = String(node.displayValue || node.value);
        seen[label] = (seen[label] || 0) + 1;
        const placed = { id: `${label}#${seen[label]}`, label, depth };

        const left = place(node.left, depth + 1);
        placed.column = column++;
        const right = place(node.right, depth + 1);

        nodes.push(placed);
        [left, right].forEach(child => child && edges.push({ from: placed, to: child }));
        return placed;
    };
    place(root, 0);

    const longest = Math.max(...nodes.map(n => shorten(n.label).length));
    const nodeWidth = Math.max(NODE_HEIGHT, longest * 9 + 20);
    const columnWidth = nodeWidth / 2 + 10;
    nodes.forEach(n => {
        n.x = PADDING + nodeWidth / 2 + n.column * columnWidth;
        n.y = PADDING + NODE_HEIGHT / 2 + n.depth * LEVEL_HEIGHT;
    });

    return {
        nodes,
        edges,
        nodeWidth,
        width: 2 * PADDING + nodeWidth + (nodes.length - 1) * columnWidth,
        height: 2 * PADDING + NODE_HEIGHT + Math.max(...nodes.map(n => n.depth)) * LEVEL_HEIGHT,
    };
}

export default function TreeView({ serializedTree, highlight }) {
    let values = [];
    let structure = null;
    try {
        const obj = JSON.parse(serializedTree);
        if (obj && Array.isArray(obj.values)) {
            // Преобразуем строки 'null' в null
            values = obj.values.map(v => (v === 'null' ? null : v));
            structure = obj.structure || null;
        }
    } catch {
        values = serializedTree ? serializedTree.split(/\s+/).filter(Boolean) : [];
    }

    const tree = buildTree(values, structure, 'level');
    if (!tree) {
        return <p className="tree-empty">The tree is empty. Enter a value and press Insert.</p>;
    }

    const { nodes, edges, nodeWidth, width, height } = layoutTree(tree);

    return (
        <svg width={width} height={height} role="img" aria-label={`Tree with ${nodes.length} nodes`}>
            {edges.map(({ from, to }) => (
                <line key={to.id} className="edge" x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
            ))}
            {nodes.map(({ id, label, x, y }) => (
                <g key={id} className={label === highlight ? 'node active' : 'node'} transform={`translate(${x} ${y})`}>
                    <title>{label}</title>
                    <rect
                        x={-nodeWidth / 2}
                        y={-NODE_HEIGHT / 2}
                        width={nodeWidth}
                        height={NODE_HEIGHT}
                        rx={NODE_HEIGHT / 2}
                    />
                    <text>{shorten(label)}</text>
                </g>
            ))}
        </svg>
    );
}
