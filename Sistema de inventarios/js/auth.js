/*
 auth.js - manejador de autenticación muy simple (sin contraseñas)
*/

let currentUser = null;

function login(username, role, password) {
    // verificar que rol exista
    const roles = getRoles();
    if (!roles.includes(role)) return false;
    const users = getUsers();
    const found = users.find(u => u.username === username && u.role === role);
    if (found) {
        // si el usuario no tenía password almacenada, permitir ingreso con patrón username+'123'
        if (!found.password) {
            if (password === (username + '123')) {
                currentUser = { username: found.username, role: found.role };
                sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
                return true;
            }
        } else if (found.password === password) {
            currentUser = { username: found.username, role: found.role };
            sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
            return true;
        }
    }
    return false;
}

function logout() {
    currentUser = null;
    sessionStorage.removeItem('currentUser');
}

function loadSession() {
    const data = sessionStorage.getItem('currentUser');
    if (data) {
        currentUser = JSON.parse(data);
    }
}

function isAdmin() { return currentUser && currentUser.role === 'administrador'; }
function isEmpleado() { return currentUser && currentUser.role === 'empleado'; }

function requireRole(roles) {
    if (!currentUser || !roles.includes(currentUser.role)) {
        alert('Acceso denegado');
        showLogin();
        return false;
    }
    return true;
}

// funciones para administración de roles (solo admin debería invocarlas)
function listRoles() { return getRoles(); }
function addNewRole(r) { addRole(r); }
function editRole(oldR, newR) { updateRole(oldR,newR); }
function removeRole(r) { deleteRole(r); }

// cargar sesión cuando se carga el script
loadSession();
