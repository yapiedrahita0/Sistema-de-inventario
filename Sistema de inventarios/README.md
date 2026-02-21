# Sistema de Inventarios (Inventario Local)

Este proyecto es una aplicación web de simulación de gestión de inventarios. Está construida con HTML5, Bootstrap, JavaScript vanilla y **localStorage** para persistencia.

## Características principales

- Roles: **Administrador**, **Empleado** y capacidad de crear nuevos roles mediante la interfaz (solo administrador puede gestionar roles).
- CRUD completo de productos y categorías.
- Control de stock automático con entradas y salidas.
- Historial de movimientos con fechas y tipos.
- Panel de estadísticas para el administrador.
- Persistencia total en `localStorage`.
- Vistas protegidas según el rol logueado.

## Usuarios de prueba

| Usuario     | Contraseña    | Rol           |
|-------------|---------------|---------------|
| **admin**   | `admin123`    | administrador |
| **empleado** | `empleado123` (o `empleado123` para cuentas antiguas convertidas) | empleado |

> No hay necesidad de crear más cuentas si sólo quieres probar: esas dos entradas ya están pre‑cargadas en `localStorage`. Si tu antigua cuenta era `empleado1`, el sistema la convertirá automáticamente a `empleado` con contraseña `empleado123`. En cualquier caso, los usuarios sin contraseña podrán ingresar con `usuario123`.

## Estructura del proyecto

```
/ (raíz)
├─ index.html          # Pantalla de login y punto de entrada
├─ css/
│   └─ style.css       # Estilos personalizados
├─ js/
│   ├─ data.js         # Modelo y funciones de acceso a localStorage
│   ├─ auth.js         # Autenticación y gestión de roles
│   ├─ products.js     # Lógica CRUD de productos y stock
│   ├─ movements.js    # Historial de movimientos
│   ├─ stats.js        # Cálculo de estadísticas
│   ├─ ui.js           # Renderizado de vistas y protección de rutas
│   └─ app.js          # Inicialización e interconexión
└─ assets/             # Imágenes, iconos u otros recursos
```

## Documentación y temas adicionales

1. **Diseño de estructura de datos**
   > Describe la estructura de datos utilizada para productos, categorías, movimientos, roles y usuarios (incluyendo contraseñas). Explica los campos, relaciones y cómo se almacenan en localStorage.

2. **Lógica de control de stock**
   > Explica cómo funciona el control de stock automático cuando se crean, editan o eliminan productos y cuando se registran entradas o salidas. Incluye ejemplos de código.

3. **Optimización de funciones**
   > ¿Cómo podrías refactorizar y optimizar las funciones actuales para mejorar rendimiento y reutilización? Sugiere patrones de diseño y mejoras.

4. **Mejora de experiencia de usuario**
   > Proporciona ideas y técnicas para mejorar la interfaz y la interacción del usuario. Considera validaciones, mensajes, accesibilidad, y flujo entre páginas.

5. **Depuración**
   > Lista pasos para identificar y solucionar errores comunes en esta aplicación (problemas con localStorage, roles, estadísticas, etc.).

6. **Escalabilidad y futuras mejoras**
   > ¿Cómo podrías preparar el proyecto para escalabilidad o migración a un backend real? Menciona modularización, APIs y almacenamiento remoto.

---

¡Gracias por utilizar este esqueleto como punto de partida para tu aplicación de inventarios!
