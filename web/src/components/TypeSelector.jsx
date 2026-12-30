import React from 'react';

const KINDS = [
    { id: 'AVLTree', label: 'AVL' },
    { id: 'BinaryTree', label: 'Binary' },
];

const VALUES = [
    { id: 'Int', label: 'Numbers' },
    { id: 'Complex', label: 'Complex' },
    { id: 'Person', label: 'People' },
];

export default function TypeSelector({ treeType, setTreeType }) {
    const kind = KINDS.find(k => treeType.startsWith(k.id)).id;
    const value = VALUES.find(v => treeType.endsWith(v.id)).id;

    return (
        <div className="types">
            <Segment label="Tree" options={KINDS} selected={kind} onSelect={id => setTreeType(id + value)} />
            <Segment label="Values" options={VALUES} selected={value} onSelect={id => setTreeType(kind + id)} />
        </div>
    );
}

function Segment({ label, options, selected, onSelect }) {
    return (
        <div className="segment" role="group" aria-label={label}>
            <span className="segment-label">{label}</span>
            <div className="segment-options">
                {options.map(({ id, label: text }) => (
                    <button key={id} type="button" aria-pressed={id === selected} onClick={() => onSelect(id)}>
                        {text}
                    </button>
                ))}
            </div>
        </div>
    );
}
