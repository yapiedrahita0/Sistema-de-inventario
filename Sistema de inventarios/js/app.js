/*
 app.js - punto de arranque y enlaza todo
*/

document.addEventListener('DOMContentLoaded', () => {
    renderLoginView();

    const loginFormContainer = document.getElementById('login-container');
    loginFormContainer.addEventListener('submit', e => {
        if (e.target && e.target.id === 'login-form') {
            e.preventDefault();
            const user = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value;
            const role = document.getElementById('role').value;
            if (login(user, role, password)) {
                showApp();
                setupNavigation();
                renderProductsView();
            } else {
                alert('Usuario, rol o contraseña no válidos');
            }
        }
    });

    // si ya había sesión, mostrar interfaz directamente
    if (currentUser) {
        showApp();
        setupNavigation();
        renderProductsView();
    }
});
