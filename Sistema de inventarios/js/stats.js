/*
 stats.js - cálculos para el panel de estadísticas
*/

function productsLowStock(threshold = 5) {
    return getProducts().filter(p => p.stock <= threshold);
}

function mostMovedProducts(limit = 5) {
    const movements = listMovements();
    const counts = {};
    movements.forEach(m => {
        // coercionar id a string para clave consistente
        const key = '' + m.productId;
        counts[key] = (counts[key] || 0) + m.quantity;
    });
    const arr = Object.entries(counts).map(([id, qty]) => ({ id, qty }));
    arr.sort((a,b) => b.qty - a.qty);
    return arr.slice(0, limit).map(r => {
        const prod = getProductById(Number(r.id));
        return { product: prod || { name: '(desconocido)' }, total: r.qty };
    });
}

function totalInventoryValue() {
    return getProducts().reduce((sum,p) => sum + ((p.price||0) * p.stock), 0);
}
