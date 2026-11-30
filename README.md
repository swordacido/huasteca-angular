# Huasteca Angular

Interfaz web de la tienda Huasteca. Permite explorar productos, ver ofertas, guardar favoritos, comprar, compartir artículos, administrar el catálogo y atender soporte según el rol de cada usuario.

## Ejecutar

Usa Node `v22.23.2` (incluido en `.nvmrc`).

```bash
npm install
npm start
```

Abre `http://localhost:4200/`. Para verificar y generar la versión de producción:

```bash
npx tsc --noEmit -p tsconfig.app.json
npm test
npm run build
```

## Opciones de la tienda

### Catálogo e inicio

- **Búsqueda** por nombre o descripción desde el buscador superior.
- **Categorías** desde el menú «Todo»: ofertas, electrodomésticos, artesanías, ropa y más.
- **Ofertas** con precio anterior, porcentaje de descuento y ahorro calculado.
- **Imágenes** de producto y navegación al detalle con doble clic o clic en el botón correspondiente.
- **Diseño responsive** inspirado en Amazon: encabezado compacto, buscador a todo ancho, navegación horizontal y tarjetas separadas en tablet y móvil.

### Detalle de producto

- Galería de imágenes, precio, existencias y descripción.
- Información del vendedor verificado.
- Opiniones con estrellas; los usuarios autenticados pueden opinar y el administrador puede eliminar opiniones.
- Productos similares.
- Botón de favorito y panel para compartir por WhatsApp, Telegram, Gmail, Facebook, X, TikTok u otras apps mediante el menú del dispositivo; también permite copiar el enlace.
- Eliminación de productos disponible para administración.

### Favoritos

- Página `/favoritos` con los productos guardados.
- Corazón en cada tarjeta y en el detalle para agregar o quitar artículos.
- Lista persistente en `localStorage` con opción de vaciar la lista.
- El corazón de cada tarjeta permanece transparente; haz doble clic para mostrarlo y un clic después para quitar el producto.

### Carrito y compra

- Agregar productos, cambiar cantidades, eliminar artículos y crear pedido.
- Dirección o punto de entrega, notas y botón «Usar mi ubicación».
- Métodos visibles: pago por coordinar, contra entrega, OXXO, tienda cercana y banco en ventanilla.
- Tarjeta de crédito o débito aparece como «Próximamente».
- Las opciones de sucursal son demostrativas: el pedido queda pendiente hasta confirmar el pago. No hay pasarela de pago real integrada.
- La confirmación al agregar al carrito aparece como notificación no bloqueante, así que puedes seguir usando compartir y el carrito.

### Ubicación y cuenta

- El encabezado muestra «Entregar en» con la ubicación guardada y abre el perfil al hacer clic.
- El perfil permite editar nombre, avatar y ubicación de entrega.
- Ingreso con Google y cierre de sesión.
- Tema claro y obscuro; la preferencia se recuerda en el navegador.

### Ayuda y chat

- Centro de ayuda con preguntas frecuentes.
- Chat de soporte para clientes y vendedores.
- Los administradores ven las conversaciones, responden y pueden consultar mensajes pendientes.

### Pie de página

- Incluye enlaces internos, avisos legales y el texto «Hecho por 4 chamacos con internet».

## Roles y opciones

### Cliente

- Explora catálogo, ofertas, favoritos, detalle y opiniones.
- Compra y consulta sus pedidos.
- Usa el chat de soporte.
- No puede publicar productos ni entrar a los paneles de ventas o administración.

### Vendedor

- Tiene todas las opciones de cliente.
- Panel «Vender» para crear, editar y eliminar sus propios productos.
- Define precio, precio original, descripción, categoría, existencias e imágenes.
- Consulta sus ventas y usa el soporte.

### Administrador

- Tiene todas las opciones de cliente y vendedor.
- Panel de administración para productos, pedidos, usuarios y opiniones.
- Puede responder mensajes de soporte y actualizar estados de pedidos.
- Publica productos como vendedor, pero no envía mensajes nuevos al soporte: solo responde.

## Despliegue

`vercel.json` redirige `/api/(.*)` al backend desplegado en Render y envía las demás rutas a `index.html` para que Angular maneje el enrutamiento.

El logo de Huasteca se usa como favicon y también aparece en el encabezado y el menú lateral.
