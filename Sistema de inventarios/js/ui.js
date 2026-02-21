/*
 ui.js - funciones modulares para mostrar/ocultar vistas y manipular el DOM
 Cada "vista" está encapsulada en una función renderXxxxView, lo que permite
 cargar contenido dinámico sin HTML estático.
*/

function showLogin() {
    document.getElementById('login-container').classList.remove('d-none');
    document.getElementById('app').classList.add('d-none');
}

function renderLoginView() {
    const container = document.getElementById('login-container');
    container.innerHTML = `
    <div class="row justify-content-center align-items-center vh-100">
        <div class="col-md-4">
            <div class="card bg-white">
                <div class="card-body">
                    <h3 class="card-title text-center mb-4">🔒 Iniciar sesión</h3>
                    <form id="login-form">
                        <div class="mb-3">
                            <label for="username" class="form-label">Usuario</label>
                            <input type="text" class="form-control" id="username" placeholder="ej. admin" required>
                        </div>
                        <div class="mb-3">
                            <label for="password" class="form-label">Contraseña</label>
                            <input type="password" class="form-control" id="password" placeholder="••••••" required>
                        </div>
                        <div class="mb-3">
                            <label for="role" class="form-label">Rol</label>
                            <select id="role" class="form-select"></select>
                        </div>
                        <button type="submit" class="btn btn-primary w-100">Entrar</button>
                    </form>
                </div>
            </div>
        </div>
    </div>
    `;
    // poblar roles después de insertar el formulario
    const roleSelect = document.getElementById('role');
    roleSelect.innerHTML = getRoles().map(r=>`<option value="${r}">${r}</option>`).join('');
}

function showApp() {
    document.getElementById('login-container').classList.add('d-none');
    document.getElementById('app').classList.remove('d-none');
    document.getElementById('current-user').textContent = currentUser.username + ' (' + currentUser.role + ')';
    // ocultar sección de estadísticas si no es admin
    if (!isAdmin()) document.getElementById('nav-stats-container').classList.add('d-none');
}

function renderProductsView() {
    if (!requireRole(['administrador','empleado'])) return;
    const container = document.getElementById('content');
    const products = listProducts();
    // alerta general si hay productos críticos
    const criticals = products.filter(p=>p.stock<=2);
    let html = `
        <h2>Productos</h2>
        ${criticals.length?`<div class="alert alert-warning">${criticals.length} producto(s) con stock bajo/bajo o agotado</div>`:''}
        ${isAdmin() ? '<button class="btn btn-success mb-2" id="add-product-btn">Agregar producto</button>' : ''}
        <table class="table table-striped">
            <thead><tr><th>Nombre</th><th>Categoría</th><th>Stock</th><th>Precio</th><th>Acciones</th></tr></thead>
            <tbody>
    `;
    products.forEach(p => {
        // alerta color según stock
        let stockClass = '';
        if (p.stock <= 0) stockClass = 'table-danger';
        else if (p.stock <= 2) stockClass = 'table-warning';
        const priceStr = p.price != null ? parseFloat(p.price).toLocaleString('es-CO',{style:'currency',currency:'COP'}) : '';
        html += `<tr class="${stockClass}">
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td>${p.stock}</td>
            <td>${priceStr}</td>
            <td>
                <button class="btn btn-sm btn-primary btn-action" onclick="showEditProduct(${p.id})">✎</button>
                ${isAdmin() ? `<button class="btn btn-sm btn-danger btn-action" onclick="confirmDeleteProduct(${p.id})">🗑</button>` : ''}
            </td>
        </tr>`;
    });
    html += '</tbody></table>';
    container.innerHTML = html;

    if (isAdmin()) {
        document.getElementById('add-product-btn').addEventListener('click', showAddProductForm);
        // botón para agregar categoría
        const catBtn = document.createElement('button');
        catBtn.className = 'btn btn-warning mb-2 ms-2';
        catBtn.textContent = 'Agregar categoría';
        catBtn.id = 'add-cat-btn';
        container.insertBefore(catBtn, container.firstChild);
        catBtn.addEventListener('click', () => {
            const name = prompt('Nombre de la categoría:');
            if (name) {
                addCategory(name.trim());
                showAddProductForm(); // recargar formulario producto para lista actualizada
            }
        });
    }
}

function showAddProductForm() {
    const cats = getCategories();
    const container = document.getElementById('content');
    container.innerHTML = `
        <h2>Nuevo producto</h2>
        <form id="product-form">
            <div class="mb-3"><label class="form-label">Nombre</label><input type="text" id="prod-name" class="form-control" required></div>
            <div class="mb-3"><label class="form-label">Categoría</label>
                <select id="prod-cat" class="form-select">${cats.map(c=>`<option>${c}</option>`).join('')}</select>
            </div>
            <div class="mb-3"><label class="form-label">Stock inicial</label><input type="number" id="prod-stock" class="form-control" min="0" value="0"></div>
            <div class="mb-3"><label class="form-label">Precio</label><input type="number" id="prod-price" class="form-control" min="0" step="0.01"></div>
            <button class="btn btn-primary">Guardar</button>
            <button type="button" class="btn btn-secondary" id="cancel-btn">Cancelar</button>
        </form>
    `;
    document.getElementById('cancel-btn').addEventListener('click', renderProductsView);
    document.getElementById('product-form').addEventListener('submit', e => {
        e.preventDefault();
        const newProd = {
            name: document.getElementById('prod-name').value,
            category: document.getElementById('prod-cat').value,
            stock: parseInt(document.getElementById('prod-stock').value,10),
            price: parseFloat(document.getElementById('prod-price').value) || 0
        };
        addProduct(newProd);
        renderProductsView();
    });
}

function showEditProduct(id) {
    const prod = getProductById(id);
    if (!prod) return;
    const cats = getCategories();
    const container = document.getElementById('content');
    container.innerHTML = `
        <h2>Editar producto</h2>
        <form id="product-form">
            <div class="mb-3"><label class="form-label">Nombre</label><input type="text" id="prod-name" class="form-control" value="${prod.name}" required></div>
            <div class="mb-3"><label class="form-label">Categoría</label>
                <select id="prod-cat" class="form-select">${cats.map(c=>`<option${c===prod.category?' selected':''}>${c}</option>`).join('')}</select>
            </div>
            <div class="mb-3"><label class="form-label">Stock</label><input type="number" id="prod-stock" class="form-control" min="0" value="${prod.stock}"></div>
            <div class="mb-3"><label class="form-label">Precio</label><input type="number" id="prod-price" class="form-control" min="0" step="0.01" value="${prod.price||0}"></div>
            <button class="btn btn-primary">Actualizar</button>
            <button type="button" class="btn btn-secondary" id="cancel-btn">Cancelar</button>
        </form>
    `;
    document.getElementById('cancel-btn').addEventListener('click', renderProductsView);
    document.getElementById('product-form').addEventListener('submit', e => {
        e.preventDefault();
        const updates = {
            name: document.getElementById('prod-name').value,
            category: document.getElementById('prod-cat').value,
            stock: parseInt(document.getElementById('prod-stock').value,10),
            price: parseFloat(document.getElementById('prod-price').value) || 0
        };
        updateProduct(prod.id, updates);
        renderProductsView();
    });
}

function confirmDeleteProduct(id) {
    if (confirm('¿Eliminar producto?')) {
        deleteProduct(id);
        renderProductsView();
    }
}

function renderMovementsView() {
    if (!requireRole(['administrador','empleado'])) return;
    const container = document.getElementById('content');
    const moves = listMovements();
    let html = `
        <h2>Movimientos</h2>
        <button class="btn btn-success mb-2" id="new-move-btn">Registrar movimiento</button>
        <table class="table table-striped">
            <thead><tr><th>Producto</th><th>Tipo</th><th>Cantidad</th><th>Fecha</th></tr></thead>
            <tbody>
    `;
    moves.forEach(m => {
        const prod = getProductById(m.productId) || { name: '---' };
        html += `<tr>
            <td>${prod.name}</td>
            <td>${m.type}</td>
            <td>${m.quantity}</td>
            <td>${new Date(m.date).toLocaleString()}</td>
        </tr>`;
    });
    html += '</tbody></table>';
    container.innerHTML = html;
    document.getElementById('new-move-btn').addEventListener('click', showAddMovementForm);
}

function showAddMovementForm() {
    const products = listProducts();
    const container = document.getElementById('content');
    container.innerHTML = `
        <h2>Nuevo movimiento</h2>
        <form id="move-form">
            <div class="mb-3"><label class="form-label">Producto</label>
                <select id="move-prod" class="form-select">${products.map(p=>`<option value="${p.id}">${p.name}</option>`).join('')}</select>
            </div>
            <div class="mb-3"><label class="form-label">Tipo</label>
                <select id="move-type" class="form-select">
                    <option value="entrada">Entrada</option>
                    <option value="salida">Salida</option>
                </select>
            </div>
            <div class="mb-3"><label class="form-label">Cantidad</label><input type="number" id="move-qty" class="form-control" min="1" value="1"></div>
            <button class="btn btn-primary">Registrar</button>
            <button type="button" class="btn btn-secondary" id="cancel-btn">Cancelar</button>
        </form>
    `;
    document.getElementById('cancel-btn').addEventListener('click', renderMovementsView);
    document.getElementById('move-form').addEventListener('submit', e => {
        e.preventDefault();
        const mv = {
            productId: parseInt(document.getElementById('move-prod').value, 10),
            type: document.getElementById('move-type').value,
            quantity: parseInt(document.getElementById('move-qty').value, 10)
        };
        addMovement(mv);
        renderMovementsView();
    });
}

function renderStatsView() {
    if (!requireRole(['administrador'])) return;
    const container = document.getElementById('content');
    const low = productsLowStock(5);
    const popular = mostMovedProducts(5);
    let html = `<h2>Estadísticas</h2>`;
    html += `<h4>Productos con bajo stock</h4>`;
    if (low.length === 0) {
        html += '<p>No hay productos con bajo stock.</p>';
    } else {
        html += `<ul>${low.map(p=>`<li>${p.name} (${p.stock})</li>`).join('')}</ul>`;
    }
    html += `<h4>Productos más movidos</h4>`;
    if (popular.length === 0) {
        html += '<p>No hay movimientos registrados.</p>';
    } else {
        html += `<ul>${popular.map(r=>`<li>${r.product.name}: ${r.total}</li>`).join('')}</ul>`;
    }
    html += `<h4>Valor total inventario</h4><p>${totalInventoryValue().toFixed(2)}</p>`;
    container.innerHTML = html;
}

// manejadores de navegación
function setupNavigation() {
    document.getElementById('nav-products').addEventListener('click', renderProductsView);
    document.getElementById('nav-movements').addEventListener('click', renderMovementsView);
    document.getElementById('nav-stats')?.addEventListener('click', renderStatsView);
    if (isAdmin()) {
        // crear enlace usuarios
        const liUsers = document.createElement('li');
        liUsers.className = 'nav-item';
        liUsers.innerHTML = '<a class="nav-link" href="#" id="nav-users">Usuarios</a>';
        document.querySelector('.navbar-nav').appendChild(liUsers);
        document.getElementById('nav-users').addEventListener('click', renderUsersView);
        // crear enlace roles
        const li = document.createElement('li');
        li.className = 'nav-item';
        li.innerHTML = '<a class="nav-link" href="#" id="nav-roles">Roles</a>';
        document.querySelector('.navbar-nav').appendChild(li);
        document.getElementById('nav-roles').addEventListener('click', renderRolesView);
    }
    document.getElementById('logout-btn').addEventListener('click', () => {
        logout();
        showLogin();
    });
}

// administración de usuarios (solo vistaa para administradores)
function renderUsersView() {
    if (!requireRole(['administrador'])) return;
    const container = document.getElementById('content');
    const users = getUsers();
    const roles = listRoles();
    let html = `
        <h2>Usuarios</h2>
        <button class="btn btn-success mb-2" id="add-user-btn">Agregar usuario</button>
        <table class="table table-striped">
            <thead><tr><th>Usuario</th><th>Rol</th><th>Acciones</th></tr></thead>
            <tbody>
    `;
    users.forEach(u => {
        html += `<tr><td>${u.username}</td><td>${u.role}</td><td>
            <button class="btn btn-sm btn-primary btn-action" onclick="showEditUser('${u.username}')">✎</button>
            <button class="btn btn-sm btn-danger btn-action" onclick="confirmDeleteUser('${u.username}')">🗑</button>
        </td></tr>`;
    });
    html += '</tbody></table>';
    container.innerHTML = html;
    document.getElementById('add-user-btn').addEventListener('click', showAddUserForm);
}

function showAddUserForm() {
    const container = document.getElementById('content');
    const roles = listRoles();
    container.innerHTML = `
        <h2>Nuevo usuario</h2>
        <form id="user-form">
            <div class="mb-3"><label class="form-label">Usuario</label><input type="text" id="user-name" class="form-control" required></div>
            <div class="mb-3"><label class="form-label">Rol</label><select id="user-role" class="form-select">${roles.map(r=>`<option>${r}</option>`).join('')}</select></div>
            <div class="mb-3"><label class="form-label">Contraseña</label><input type="password" id="user-pass" class="form-control" required></div>
            <button class="btn btn-primary">Guardar</button>
            <button type="button" class="btn btn-secondary" id="cancel-btn">Cancelar</button>
        </form>
    `;
    document.getElementById('cancel-btn').addEventListener('click', renderUsersView);
    document.getElementById('user-form').addEventListener('submit', e=>{
        e.preventDefault();
        const newUser = {
            username: document.getElementById('user-name').value.trim(),
            role: document.getElementById('user-role').value,
            password: document.getElementById('user-pass').value
        };
        addUser(newUser);
        renderUsersView();
    });
}

function showEditUser(oldUsername) {
    const user = getUsers().find(u=>u.username===oldUsername);
    if (!user) return;
    const container = document.getElementById('content');
    const roles = listRoles();
    container.innerHTML = `
        <h2>Editar usuario</h2>
        <form id="user-form">
            <div class="mb-3"><label class="form-label">Usuario</label><input type="text" id="user-name" class="form-control" value="${user.username}" required></div>
            <div class="mb-3"><label class="form-label">Rol</label><select id="user-role" class="form-select">${roles.map(r=>`<option${r===user.role?' selected':''}>${r}</option>`).join('')}</select></div>
            <div class="mb-3"><label class="form-label">Contraseña (dejar en blanco para no cambiar)</label><input type="password" id="user-pass" class="form-control"></div>
            <button class="btn btn-primary">Actualizar</button>
            <button type="button" class="btn btn-secondary" id="cancel-btn">Cancelar</button>
        </form>
    `;
    document.getElementById('cancel-btn').addEventListener('click', renderUsersView);
    document.getElementById('user-form').addEventListener('submit', e=>{
        e.preventDefault();
        const updates = { username: document.getElementById('user-name').value.trim(), role: document.getElementById('user-role').value };
        const pass = document.getElementById('user-pass').value;
        if (pass) updates.password = pass;
        updateUser(oldUsername, updates);
        renderUsersView();
    });
}

function confirmDeleteUser(uname) {
    if (confirm('¿Eliminar usuario?')) {
        deleteUser(uname);
        renderUsersView();
    }
}

// administración de roles (solo vista para administradores)
function renderRolesView() {
    if (!requireRole(['administrador'])) return;
    const container = document.getElementById('content');
    const roles = listRoles();
    let html = `
        <h2>Roles</h2>
        <button class="btn btn-success mb-2" id="add-role-btn">Agregar rol</button>
        <table class="table table-striped">
            <thead><tr><th>Rol</th><th>Acciones</th></tr></thead>
            <tbody>
    `;
    roles.forEach(r => {
        html += `<tr><td>${r}</td><td>
            <button class="btn btn-sm btn-primary btn-action" onclick="showEditRole('${r}')">✎</button>
            <button class="btn btn-sm btn-danger btn-action" onclick="confirmDeleteRole('${r}')">🗑</button>
        </td></tr>`;
    });
    html += '</tbody></table>';
    container.innerHTML = html;
    document.getElementById('add-role-btn').addEventListener('click', showAddRoleForm);
}

function showAddRoleForm() {
    const container = document.getElementById('content');
    container.innerHTML = `
        <h2>Nuevo rol</h2>
        <form id="role-form">
            <div class="mb-3"><label class="form-label">Nombre</label><input type="text" id="role-name" class="form-control" required></div>
            <button class="btn btn-primary">Guardar</button>
            <button type="button" class="btn btn-secondary" id="cancel-btn">Cancelar</button>
        </form>
    `;
    document.getElementById('cancel-btn').addEventListener('click', renderRolesView);
    document.getElementById('role-form').addEventListener('submit', e => {
        e.preventDefault();
        const name = document.getElementById('role-name').value.trim();
        if (name) {
            addNewRole(name);
            renderRolesView();
        }
    });
}

function showEditRole(oldRole) {
    const container = document.getElementById('content');
    container.innerHTML = `
        <h2>Editar rol</h2>
        <form id="role-form">
            <div class="mb-3"><label class="form-label">Nombre</label><input type="text" id="role-name" class="form-control" value="${oldRole}" required></div>
            <button class="btn btn-primary">Actualizar</button>
            <button type="button" class="btn btn-secondary" id="cancel-btn">Cancelar</button>
        </form>
    `;
    document.getElementById('cancel-btn').addEventListener('click', renderRolesView);
    document.getElementById('role-form').addEventListener('submit', e => {
        e.preventDefault();
        const name = document.getElementById('role-name').value.trim();
        if (name) {
            editRole(oldRole, name);
            renderRolesView();
        }
    });
}

function confirmDeleteRole(role) {
    if (confirm('¿Eliminar rol?')) {
        removeRole(role);
        renderRolesView();
    }
}
