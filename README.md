# Huasteca Angular

Interfaz web de la tienda de artesanías Huasteca. Permite explorar productos, comprar, administrar catálogo y atender soporte según el rol de cada usuario.

## Ejecutar

```bash
npm install
npm start
```

Abre `http://localhost:4200/`. Para generar la versión de producción:

```bash
npm run build
```

## Roles y opciones

### Cliente
- **Inicio**: ve el catálogo y las imágenes de cada producto.
- **Buscar**: filtra por nombre o descripción desde el buscador superior.
- **Categorías**: abre el menú «☰ Todo» y elige una categoría.
- **Carrito**: agrega productos, cambia cantidades, elimina artículos y compra.
- **Ayuda**: consulta las preguntas frecuentes y usa «💬 Chatear Ahora» para enviar mensajes.
- **Perfil**: consulta y edita sus datos y su imagen de perfil.
- No puede publicar productos ni entrar a los paneles de ventas o administración.

### Vendedor
- Tiene todas las opciones de cliente.
- **Vender**: abre «☰ Todo → Vender» o «Mi Perfil → 🏪 Vender Productos».
- **Mis Productos**: crea, edita y elimina sus propios productos.
- **Costos y stock**: define precio, descripción, categoría, existencias e imágenes.
- **Términos**: consulta las reglas de publicación antes de vender.
- **Mis Ventas**: revisa unidades vendidas y total acumulado.
- **Ayuda**: envía consultas al soporte. No puede responder mensajes ni ver el panel administrador.

### Administrador
- Tiene todas las opciones de cliente y vendedor.
- **Panel Administrador**: entra desde «Mi Perfil → 📦 Admin Productos».
- **Productos**: ve totales e inventario, crea, edita y elimina cualquier publicación; admite varias imágenes.
- **Ventas**: consulta el registro completo de operaciones.
- **Usuarios**: revisa las cuentas registradas.
- **Ayuda**: ve todos los mensajes con nombre y rol, responde los pendientes y observa cuántos faltan atender en la barra superior.
- Puede publicar productos como vendedor, pero no envía mensajes nuevos al soporte: solo responde.

## Uso rápido

1. Inicia sesión desde **Ingresar**.
2. Abre **☰ Todo** para cambiar de sección; las opciones visibles dependen del rol.
3. Usa **Mi Perfil** para editar datos o cerrar sesión.
4. El botón de tema cambia entre modo claro y obscuro y recuerda la elección.

tiren paro son las 2 de la mañana y sigo aqui
