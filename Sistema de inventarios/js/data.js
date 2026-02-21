/*
 data.js - estructuras y operaciones básicas hacia localStorage
*/

const STORAGE_KEYS = {
    USERS: 'inv_users',
    PRODUCTS: 'inv_products',
    MOVEMENTS: 'inv_movements',
    CATEGORIES: 'inv_categories',
    ROLES: 'inv_roles'
};

// Inicialización de datos de ejemplo
function initStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        const users = [
            { username: 'admin', role: 'administrador', password: 'admin123' },
            { username: 'empleado', role: 'empleado', password: '123456' }
        ];
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } else {
        // migración: actualizar posibles cuentas antiguas y asignar contraseñas si faltan
        const users = getUsers();
        let modified = false;
        users.forEach(u => {
            // cambiar nombre viejo empleado1 a empleado
            if (u.username === 'empleado1') {
                u.username = 'empleado';
                // si tenía contraseña antigua, actualizamos
                if (u.password) {
                    u.password = 'empleado123';
                }
                modified = true;
            }
            if (u.password == null) {
                u.password = u.username + '123';
                modified = true;
            }
        });
        if (modified) {
            saveToStorage(STORAGE_KEYS.USERS, users);
        }
    }
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, '[]');
    }
    if (!localStorage.getItem(STORAGE_KEYS.MOVEMENTS)) {
        localStorage.setItem(STORAGE_KEYS.MOVEMENTS, '[]');
    }
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
        const defaultCats = ['General', 'Electrónica', 'Papelería'];
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(defaultCats));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ROLES)) {
        const defaultRoles = ['administrador','empleado'];
        localStorage.setItem(STORAGE_KEYS.ROLES, JSON.stringify(defaultRoles));
    }

    // garantizar que siempre exista el usuario "empleado" con contraseña conocida
    const users = getUsers();
    let updated = false;
    let hasEmp = users.some(u => u.username === 'empleado');
    if (!hasEmp) {
        users.push({ username: 'empleado', role: 'empleado', password: 'empleado123' });
        updated = true;
    } else {
        const emp = users.find(u => u.username === 'empleado');
        if (emp && emp.password !== 'empleado123') {
            emp.password = 'empleado123';
            updated = true;
        }
    }
    if (updated) saveToStorage(STORAGE_KEYS.USERS, users);
}

// función utilitaria para reiniciar completamente los datos del inventario
function resetAll() {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
    initStorage();
    console.log('Almacenamiento reiniciado.');
}

// Generic helpers
function getFromStorage(key) {
    return JSON.parse(localStorage.getItem(key) || 'null');
}

function saveToStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

// roles
function getRoles() { return getFromStorage(STORAGE_KEYS.ROLES) || []; }
function saveRoles(roles) { saveToStorage(STORAGE_KEYS.ROLES, roles); }
function addRole(role) {
    const roles = getRoles();
    if (!roles.includes(role)) {
        roles.push(role);
        saveRoles(roles);
    }
}
function updateRole(oldRole, newRole) {
    const roles = getRoles();
    const idx = roles.indexOf(oldRole);
    if (idx !== -1) {
        roles[idx] = newRole;
        saveRoles(roles);
    }
}
function deleteRole(role) {
    let roles = getRoles();
    roles = roles.filter(r => r !== role);
    saveRoles(roles);
    // optionally update users with removed role? for simplicity not
}

// usuarios
function getUsers() { return getFromStorage(STORAGE_KEYS.USERS) || []; }
function saveUsers(users) { saveToStorage(STORAGE_KEYS.USERS, users); }
function addUser(u) {
    const users = getUsers();
    users.push(u);
    saveToStorage(STORAGE_KEYS.USERS, users);
}
function updateUser(username, updates) {
    const users = getUsers();
    const idx = users.findIndex(u => u.username === username);
    if (idx !== -1) {
        users[idx] = { ...users[idx], ...updates };
        saveUsers(users);
    }
}
function deleteUser(username) {
    const users = getUsers().filter(u => u.username !== username);
    saveUsers(users);
}
function setUserPassword(username, pass) {
    const users = getUsers();
    const u = users.find(u=>u.username===username);
    if (u) {
        u.password = pass;
        saveUsers(users);
    }
}

// categorías
function getCategories() { return getFromStorage(STORAGE_KEYS.CATEGORIES) || []; }
function addCategory(cat) {
    const cats = getCategories();
    if (!cats.includes(cat)) {
        cats.push(cat);
        saveToStorage(STORAGE_KEYS.CATEGORIES, cats);
    }
}

// productos
function getProducts() { return getFromStorage(STORAGE_KEYS.PRODUCTS) || []; }
function saveProducts(products) { saveToStorage(STORAGE_KEYS.PRODUCTS, products); }

// movimientos
function getMovements() { return getFromStorage(STORAGE_KEYS.MOVEMENTS) || []; }
function saveMovements(movements) { saveToStorage(STORAGE_KEYS.MOVEMENTS, movements); }

// Genera un id único simple
function genId() { return Date.now() + Math.floor(Math.random()*1000); }

// iniciar datos
initStorage();
