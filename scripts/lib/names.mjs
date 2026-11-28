export const pascal = name => name.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join('');
