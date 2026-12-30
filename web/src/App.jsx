import React, { useEffect, useState } from 'react';
import { createTree } from './treeApi';
import { errorText, formatValue } from './values';
import TreeView from './components/TreeView';
import TypeSelector from './components/TypeSelector';
import ValueForm from './components/ValueForm';
import FunctionalOperations from './components/FunctionalOperations';

const NO_STATUS = { text: '', error: false };

export default function App() {
    const [treeType, setTreeType] = useState('AVLTreeInt');
    const [tree, setTree] = useState(null);
    const [serializedTree, setSerializedTree] = useState('');
    const [traversal, setTraversal] = useState('inorder');
    const [status, setStatus] = useState(NO_STATUS);
    const [highlight, setHighlight] = useState(null);
    const [threaded, setThreaded] = useState(false);
    const [loadError, setLoadError] = useState('');
    const [reloads, setReloads] = useState(0);

    useEffect(() => {
        let cancelled = false;
        setTree(null);
        setSerializedTree('');
        setHighlight(null);
        setThreaded(false);
        setLoadError('');
        createTree()
            .then((mod) => {
                if (!cancelled) setTree(new mod[treeType]());
            })
            .catch((e) => {
                if (!cancelled) setLoadError(errorText(e));
            });
        return () => { cancelled = true; };
    }, [treeType, reloads]);

    // Read from the last snapshot, so rendering never calls into the C++ tree
    const isEmpty = !/"size": [1-9]/.test(serializedTree);

    const showMessage = (text, node = null) => {
        setStatus({ text, error: false });
        setHighlight(node);
    };

    const showError = (text) => {
        setStatus({ text, error: true });
        setHighlight(null);
    };

    const showTree = (next, order = traversal) => {
        setTree(next);
        setSerializedTree(next.serialize(order));
    };

    // Runs a tree operation; returns true if it finished without an error
    const attempt = (operation) => {
        try {
            operation();
            return true;
        } catch (e) {
            showError(`Error: ${errorText(e)}`);
            return false;
        }
    };

    const changeType = (next) => {
        if (next === treeType) return;
        setStatus(NO_STATUS);
        setTreeType(next);
    };

    const handleInsert = (value) => attempt(() => {
        const label = formatValue(value);
        tree.insert(value);
        // AVL trees skip duplicates
        const unchanged = tree.serialize(traversal) === serializedTree;
        showTree(tree);
        showMessage(unchanged ? `${label} was not added: the tree already has an equal value` : `Inserted ${label}`, label);
    });

    const handleRemove = (value) => attempt(() => {
        const label = formatValue(value);
        if (!tree.find(value)) {
            showError(`${label} is not in the tree`);
            return;
        }
        tree.remove(value);
        showTree(tree);
        showMessage(`Removed ${label}`);
    });

    const handleSearch = (value) => attempt(() => {
        const label = formatValue(value);
        if (tree.find(value)) showMessage(`Found ${label}`, label);
        else showError(`${label} is not in the tree`);
    });

    const handleMin = () => attempt(() => {
        const label = formatValue(tree.getMin());
        showMessage(`Minimum: ${label}`, label);
    });

    const handleMax = () => attempt(() => {
        const label = formatValue(tree.getMax());
        showMessage(`Maximum: ${label}`, label);
    });

    const handleBalance = () => attempt(() => {
        tree.balance();
        showTree(tree);
        showMessage('Balanced the tree');
    });

    // A fresh module also recovers from a crash inside the tree
    const handleClear = () => {
        setReloads(n => n + 1);
        showMessage('Cleared the tree');
    };

    const handleThreaded = () => {
        setThreaded(true);
        showMessage('The tree is threaded. Clear it to edit again.');
    };

    const handleTraversalChange = (order) => {
        setTraversal(order);
        if (tree) attempt(() => showTree(tree, order));
    };

    const disabled = !tree || threaded;

    return (
        <main className="page">
            <h1>Binary Search Tree &amp; AVL Tree</h1>

            <TypeSelector treeType={treeType} setTreeType={changeType} />

            <ValueForm
                key={treeType}
                valueType={treeType.replace(/^(AVL|Binary)Tree/, '')}
                disabled={disabled}
                onInsert={handleInsert}
                onSearch={handleSearch}
                onRemove={handleRemove}
                onError={showError}
            />

            <section className="tree" aria-label="Tree">
                <div className="tree-bar">
                    <p className={status.error ? 'status error' : 'status'} role="status">{status.text}</p>
                    <div className="tree-actions">
                        <button type="button" className="button small" disabled={disabled || isEmpty} onClick={handleMin}>Min</button>
                        <button type="button" className="button small" disabled={disabled || isEmpty} onClick={handleMax}>Max</button>
                        {tree?.balance && (
                            <button type="button" className="button small" disabled={disabled || isEmpty} onClick={handleBalance}>Balance</button>
                        )}
                        <button type="button" className="button small" disabled={!tree || isEmpty} onClick={handleClear}>Clear</button>
                    </div>
                </div>
                <div className="tree-canvas">
                    {loadError ? (
                        <p className="tree-empty">Could not load the tree. Reload the page to try again.<br />{loadError}</p>
                    ) : tree ? (
                        <TreeView serializedTree={serializedTree} highlight={highlight} />
                    ) : (
                        <p className="tree-empty">Loading…</p>
                    )}
                </div>
            </section>

            {tree && (
                <FunctionalOperations
                    tree={tree}
                    disabled={disabled || isEmpty}
                    updateTree={showTree}
                    onThreaded={handleThreaded}
                    onMessage={showMessage}
                    onError={showError}
                />
            )}

            {serializedTree && (
                <details>
                    <summary>JSON</summary>
                    <div className="details-body">
                        <label className="json-traversal">
                            Traversal
                            <select value={traversal} disabled={disabled} onChange={e => handleTraversalChange(e.target.value)}>
                                <option value="inorder">Inorder</option>
                                <option value="preorder">Preorder</option>
                                <option value="postorder">Postorder</option>
                            </select>
                        </label>
                        <pre>{serializedTree}</pre>
                    </div>
                </details>
            )}
        </main>
    );
}
