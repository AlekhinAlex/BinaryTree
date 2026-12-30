const MAX_INT = 2147483647;

export function parseWhole(text) {
    const n = Number(text);
    return String(text).trim() !== '' && Number.isInteger(n) && Math.abs(n) <= MAX_INT ? n : null;
}

// Same format as operator<< in the C++ types, so a label matches the node text
export function formatValue(value) {
    if (value && typeof value === 'object') {
        if ('re' in value) return `${value.re}${value.im >= 0 ? '+' : ''}${value.im}i`;
        if ('name' in value) return `${value.name} (${value.age})`;
    }
    return String(value);
}

// C++ exceptions arrive as plain numbers without a message
export function errorText(e) {
    return e && e.message ? e.message : 'the tree reported an error';
}
