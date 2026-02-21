/*
 products.js - funciones de gestión de productos y stock
*/

// obtiene lista actualizada
function listProducts() {
    return getProducts();
}

function addProduct(prod) {
    const products = getProducts();
    prod.id = genId();
    prod.stock = prod.stock || 0;
    prod.createdAt = new Date().toISOString();
    products.push(prod);
    saveProducts(products);
}

function updateProduct(id, updates) {
    const products = getProducts();
    const idx = products.findIndex(p => p.id === id);
    if (idx !== -1) {
        products[idx] = { ...products[idx], ...updates, updatedAt: new Date().toISOString() };
        saveProducts(products);
    }
}

function deleteProduct(id) {
    const products = getProducts().filter(p => p.id !== id);
    saveProducts(products);
}

function changeStock(id, amount) {
    const products = getProducts();
    const prod = products.find(p => p.id === id);
    if (prod) {
        prod.stock = Math.max(0, prod.stock + amount);
        prod.updatedAt = new Date().toISOString();
        saveProducts(products);
        return true;
    }
    return false;
}

function getProductById(id) {
    return getProducts().find(p => p.id === id);
}

// control de stock automático al eliminar un producto: opcionalmente podríamos registrar un movimiento
