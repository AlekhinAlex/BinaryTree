import React, { useState } from 'react';
import { errorText, formatValue, parseWhole } from '../values';

export default function FunctionalOperations({ tree, disabled, updateTree, onThreaded, onMessage, onError }) {
    const [applyOperation, setApplyOperation] = useState('multiply');
    const [applyText, setApplyText] = useState('2');
    const [whereOperation, setWhereOperation] = useState('greater');
    const [whereText, setWhereText] = useState('5');
    const [reduceOperation, setReduceOperation] = useState('sum');
    const [reduceInitial, setReduceInitial] = useState('0');
    const [pathValue, setPathValue] = useState('LR');

    const isParityFilter = whereOperation === 'even' || whereOperation === 'odd';

    const handleApply = () => {
        const applyValue = parseWhole(applyText);
        if (applyValue === null && applyOperation !== 'square') {
            onError('Apply needs a whole number');
            return;
        }

        try {
            const mapper = (value) => {
                // Check if we're dealing with a complex number
                if (value && typeof value === 'object' && 're' in value && 'im' in value) {
                    // Handle complex number operations
                    switch (applyOperation) {
                        case 'multiply':
                            return {
                                re: value.re * applyValue,
                                im: value.im * applyValue
                            };
                        case 'add':
                            return {
                                re: value.re + applyValue,
                                im: value.im
                            };
                        case 'subtract':
                            return {
                                re: value.re - applyValue,
                                im: value.im
                            };
                        case 'divide':
                            return {
                                re: value.re / applyValue,
                                im: value.im / applyValue
                            };
                        case 'square':
                            // (a+bi)² = a² - b² + 2abi
                            return {
                                re: value.re * value.re - value.im * value.im,
                                im: 2 * value.re * value.im
                            };
                        default:
                            return value;
                    }
                } 
                // Handle Person objects
                else if (value && typeof value === 'object' && 'name' in value && 'age' in value) {
                    switch (applyOperation) {
                        case 'multiply':
                            return {
                                name: value.name,
                                age: value.age * applyValue
                            };
                        case 'add':
                            return {
                                name: value.name,
                                age: value.age + applyValue
                            };
                        case 'subtract':
                            return {
                                name: value.name,
                                age: value.age - applyValue
                            };
                        case 'divide':
                            return {
                                name: value.name,
                                age: Math.floor(value.age / applyValue)
                            };
                        case 'square':
                            return {
                                name: value.name,
                                age: value.age * value.age
                            };
                        default:
                            return value;
                    }
                }
                // Regular number operations
                else {
                    switch (applyOperation) {
                        case 'multiply': return value * applyValue;
                        case 'add': return value + applyValue;
                        case 'subtract': return value - applyValue;
                        case 'divide': return Math.floor(value / applyValue);
                        case 'square': return value * value;
                        default: return value;
                    }
                }
            };

            const newTree = tree.apply(mapper);
            updateTree(newTree);
            onMessage('Changed every value in the tree');
        } catch (e) {
            onError(`Error: ${errorText(e)}`);
        }
    };

    const handleWhere = () => {
        const whereValue = parseWhole(whereText);
        if (whereValue === null && !isParityFilter) {
            onError('Filter needs a whole number');
            return;
        }

        try {
            const predicate = (value) => {
                // Check if we're dealing with a complex number
                if (value && typeof value === 'object' && 're' in value && 'im' in value) {
                    const magnitude = Math.sqrt(value.re * value.re + value.im * value.im);
                    
                    switch (whereOperation) {
                        case 'greater': return magnitude > whereValue;
                        case 'less': return magnitude < whereValue;
                        case 'equal': return magnitude === whereValue;
                        case 'notEqual': return magnitude !== whereValue;
                        case 'even': return magnitude % 2 === 0;
                        case 'odd': return magnitude % 2 !== 0;
                        default: return true;
                    }
                }
                // Handle Person objects
                else if (value && typeof value === 'object' && 'name' in value && 'age' in value) {
                    switch (whereOperation) {
                        case 'greater': return value.age > whereValue;
                        case 'less': return value.age < whereValue;
                        case 'equal': return value.age === whereValue;
                        case 'notEqual': return value.age !== whereValue;
                        case 'even': return value.age % 2 === 0;
                        case 'odd': return value.age % 2 !== 0;
                        default: return true;
                    }
                }
                // Regular number operations
                else {
                    switch (whereOperation) {
                        case 'greater': return value > whereValue;
                        case 'less': return value < whereValue;
                        case 'equal': return value === whereValue;
                        case 'notEqual': return value !== whereValue;
                        case 'even': return value % 2 === 0;
                        case 'odd': return value % 2 !== 0;
                        default: return true;
                    }
                }
            };

            const newTree = tree.where(predicate);
            updateTree(newTree);
            onMessage('Kept only the matching values');
        } catch (e) {
            onError(`Error: ${errorText(e)}`);
        }
    };

    const handleReduce = () => {
        if (parseWhole(reduceInitial) === null) {
            onError('Reduce needs a whole number to start from');
            return;
        }

        try {
            const reducer = (acc, value) => {
                // Check if we're dealing with complex numbers
                if (acc && typeof acc === 'object' && 're' in acc && 'im' in acc &&
                    value && typeof value === 'object' && 're' in value && 'im' in value) {
                    
                    switch (reduceOperation) {
                        case 'sum':
                            return {
                                re: acc.re + value.re,
                                im: acc.im + value.im
                            };
                        case 'multiply':
                            // (a+bi)(c+di) = (ac-bd) + (ad+bc)i
                            return {
                                re: acc.re * value.re - acc.im * value.im,
                                im: acc.re * value.im + acc.im * value.re
                            };
                        case 'max':
                            // Compare magnitudes for complex numbers
                            const accMag = Math.sqrt(acc.re * acc.re + acc.im * acc.im);
                            const valMag = Math.sqrt(value.re * value.re + value.im * value.im);
                            return accMag >= valMag ? acc : value;
                        case 'min':
                            // Compare magnitudes for complex numbers
                            const accMag2 = Math.sqrt(acc.re * acc.re + acc.im * acc.im);
                            const valMag2 = Math.sqrt(value.re * value.re + value.im * value.im);
                            return accMag2 <= valMag2 ? acc : value;
                        default:
                            return acc;
                    }
                }
                // Handle Person objects
                else if (acc && typeof acc === 'object' && 'name' in acc && 'age' in acc &&
                         value && typeof value === 'object' && 'name' in value && 'age' in value) {
                    
                    switch (reduceOperation) {
                        case 'sum':
                            return {
                                name: acc.name + "+" + value.name,
                                age: acc.age + value.age
                            };
                        case 'multiply':
                            return {
                                name: acc.name + "*" + value.name,
                                age: acc.age * value.age
                            };
                        case 'max':
                            return acc.age >= value.age ? acc : value;
                        case 'min':
                            return acc.age <= value.age ? acc : value;
                        default:
                            return acc;
                    }
                }
                // Regular number operations
                else {
                    switch (reduceOperation) {
                        case 'sum': return acc + value;
                        case 'multiply': return acc * value;
                        case 'max': return Math.max(acc, value);
                        case 'min': return Math.min(acc, value);
                        default: return acc;
                    }
                }
            };

            // Create appropriate initial value based on tree type
            let initialValue;
            
            // Check if we're dealing with a complex tree
            if (tree.getMin && typeof tree.getMin() === 'object' && 're' in tree.getMin()) {
                initialValue = { re: parseFloat(reduceInitial), im: 0 };
            }
            // Check if we're dealing with a person tree
            else if (tree.getMin && typeof tree.getMin() === 'object' && 'name' in tree.getMin()) {
                initialValue = { name: "Initial", age: parseInt(reduceInitial) };
            }
            // Regular number tree
            else {
                initialValue = parseInt(reduceInitial);
            }

            const result = tree.reduce(reducer, initialValue);
            
            onMessage(`Result: ${formatValue(result)}`);
        } catch (e) {
            onError(`Error: ${errorText(e)}`);
        }
    };

    const handleFindByPath = () => {
        const path = pathValue.trim().toUpperCase();
        if (!/^[LR]+$/.test(path)) {
            onError('A path uses only L (left) and R (right), for example LR');
            return;
        }

        try {
            const subtree = tree.findByPath(path);
            if (subtree) {
                updateTree(subtree);
                onMessage(`Kept only the subtree at ${path}`);
            } else {
                onError(`There is no node at ${path}`);
            }
        } catch (e) {
            onError(`Error: ${errorText(e)}`);
        }
    };

    const handleMakeThreaded = () => {
        try {
            tree.makeThreaded('inorder');
            onThreaded();
        } catch (e) {
            onError(`Error: ${errorText(e)}`);
        }
    };

    return (
        <details>
            <summary>More operations</summary>
            <div className="details-body">
                {tree.apply && (
                    <Operation name="Apply" button="Apply" disabled={disabled} onRun={handleApply}>
                        <select
                            aria-label="Change every value"
                            value={applyOperation}
                            onChange={(e) => setApplyOperation(e.target.value)}
                        >
                            <option value="multiply">Multiply by</option>
                            <option value="add">Add</option>
                            <option value="subtract">Subtract</option>
                            <option value="divide">Divide by</option>
                            <option value="square">Square</option>
                        </select>
                        {applyOperation !== 'square' && (
                            <input
                                type="number"
                                aria-label="Number to apply"
                                value={applyText}
                                onChange={(e) => setApplyText(e.target.value)}
                            />
                        )}
                    </Operation>
                )}

                {tree.where && (
                    <Operation name="Filter" button="Filter" disabled={disabled} onRun={handleWhere}>
                        <select
                            aria-label="Values to keep"
                            value={whereOperation}
                            onChange={(e) => setWhereOperation(e.target.value)}
                        >
                            <option value="greater">Greater than</option>
                            <option value="less">Less than</option>
                            <option value="equal">Equal to</option>
                            <option value="notEqual">Not equal to</option>
                            <option value="even">Even</option>
                            <option value="odd">Odd</option>
                        </select>
                        {!isParityFilter && (
                            <input
                                type="number"
                                aria-label="Number to compare with"
                                value={whereText}
                                onChange={(e) => setWhereText(e.target.value)}
                            />
                        )}
                    </Operation>
                )}

                {tree.reduce && (
                    <Operation name="Reduce" button="Calculate" disabled={disabled} onRun={handleReduce}>
                        <select
                            aria-label="How to combine values"
                            value={reduceOperation}
                            onChange={(e) => setReduceOperation(e.target.value)}
                        >
                            <option value="sum">Sum</option>
                            <option value="multiply">Product</option>
                            <option value="max">Maximum</option>
                            <option value="min">Minimum</option>
                        </select>
                        <span className="operation-hint">from</span>
                        <input
                            type="number"
                            aria-label="Starting value"
                            value={reduceInitial}
                            onChange={(e) => setReduceInitial(e.target.value)}
                        />
                    </Operation>
                )}

                <Operation name="Subtree" button="Keep" disabled={disabled} onRun={handleFindByPath}>
                    <input
                        type="text"
                        aria-label="Path to the subtree"
                        value={pathValue}
                        onChange={(e) => setPathValue(e.target.value)}
                    />
                    <span className="operation-hint">L is left, R is right</span>
                </Operation>

                {tree.makeThreaded && (
                    <Operation name="Threading" button="Thread" disabled={disabled} onRun={handleMakeThreaded}>
                        <span className="operation-hint">Links nodes in order. Clear the tree to edit it again.</span>
                    </Operation>
                )}
            </div>
        </details>
    );
}

function Operation({ name, button, disabled, onRun, children }) {
    return (
        <div className="operation">
            <span>{name}</span>
            <div className="operation-fields">{children}</div>
            <button type="button" className="button small" disabled={disabled} onClick={onRun}>{button}</button>
        </div>
    );
}
