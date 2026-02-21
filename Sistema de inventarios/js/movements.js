/*
 movements.js - registro de entradas y salidas
*/

function listMovements() {
    return getMovements();
}

function addMovement(m) {
    m.id = genId();
    m.date = new Date().toISOString();
    const movements = getMovements();
    movements.push(m);
    saveMovements(movements);
    // ajustar stock en producto correspondiente
    const delta = m.type === 'entrada' ? m.quantity : -m.quantity;
    changeStock(m.productId, delta);
}

// Filtrar movimientos por producto, fecha, tipo etc.
function filterMovements({ productId, type, since, until }) {
    let arr = listMovements();
    if (productId != null) arr = arr.filter(m => m.productId === productId);
    if (type) arr = arr.filter(m => m.type === type);
    if (since) arr = arr.filter(m => new Date(m.date) >= new Date(since));
    if (until) arr = arr.filter(m => new Date(m.date) <= new Date(until));
    return arr;
}
