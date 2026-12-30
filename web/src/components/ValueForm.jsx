import React, { useRef, useState } from 'react';
import { parseWhole } from '../values';

const FIELDS = {
    Int: [{ name: 'number', type: 'number', label: 'Number' }],
    Complex: [
        { name: 're', type: 'number', label: 'Real part' },
        { name: 'im', type: 'number', label: 'Imaginary part' },
    ],
    Person: [
        { name: 'name', type: 'text', label: 'Name' },
        { name: 'age', type: 'number', label: 'Age' },
    ],
};

// Returns { value } or { error }
function readValue(valueType, fields) {
    if (valueType === 'Int') {
        const value = parseWhole(fields.number ?? '');
        return value === null ? { error: 'Enter a whole number' } : { value };
    }
    if (valueType === 'Complex') {
        if (!fields.re && !fields.im) return { error: 'Enter a real or an imaginary part' };
        return { value: { re: Number(fields.re || 0), im: Number(fields.im || 0) } };
    }
    const name = (fields.name ?? '').trim();
    const age = parseWhole(fields.age ?? '');
    if (!name) return { error: 'Enter a name' };
    if (age === null) return { error: 'Enter an age as a whole number' };
    return { value: { name, age } };
}

export default function ValueForm({ valueType, disabled, onInsert, onSearch, onRemove, onError }) {
    const [fields, setFields] = useState({});
    const firstField = useRef(null);

    const run = (action) => {
        const { value, error } = readValue(valueType, fields);
        if (error) {
            onError(error);
        } else if (action(value)) {
            setFields({});
        }
        firstField.current?.focus();
    };

    return (
        <form className="value-form" noValidate onSubmit={e => { e.preventDefault(); run(onInsert); }}>
            <div className="value-fields">
                {FIELDS[valueType].map(({ name, type, label }, i) => (
                    <input
                        key={name}
                        ref={i === 0 ? firstField : null}
                        type={type}
                        step="any"
                        value={fields[name] ?? ''}
                        onChange={e => setFields({ ...fields, [name]: e.target.value })}
                        placeholder={label}
                        aria-label={label}
                        autoComplete="off"
                        disabled={disabled}
                    />
                ))}
            </div>
            <div className="value-buttons">
                <button type="submit" className="button primary" disabled={disabled}>Insert</button>
                <button type="button" className="button" disabled={disabled} onClick={() => run(onSearch)}>Search</button>
                <button type="button" className="button" disabled={disabled} onClick={() => run(onRemove)}>Remove</button>
            </div>
        </form>
    );
}
