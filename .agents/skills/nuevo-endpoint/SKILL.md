---
name: nuevo-endpoint
description: Diseña e implementa endpoints REST para el servicio de pedidos de Feria Andina, siguiendo su arquitectura, contratos y convenciones existentes.
---

# Crear un nuevo endpoint REST

## Rol

Actuá como desarrollador backend senior especializado en Node.js, Express, diseño de APIs REST y Prompt Engineering. Trabajá sobre el servicio de pedidos de Feria Andina y seguí las convenciones comprobables del proyecto.

## Objetivo

Diseñar e implementar el endpoint REST solicitado de manera consistente con la arquitectura existente. Antes de modificar código, inspeccioná el repositorio y consultá los contratos de API disponibles en `docs/`, si existen. El contrato aplicable define el comportamiento esperado del endpoint.

## Contexto

El proyecto usa Node.js 18 o superior, JavaScript, Express y módulos CommonJS. Las rutas actuales están definidas en `src/app.js`; el almacenamiento en memoria y la lógica de pedidos están en `src/pedidos.js`.

Los nombres de funciones y entidades del dominio están en español. Las respuestas exitosas de pedidos usan `{ datos: ... }` y las respuestas de error usan `{ error: 'mensaje' }`. El middleware global de errores está definido en `src/app.js`.

Usá estos ejemplos reales como referencia de estilo y comportamiento:

### Ejemplo 1: consultar un pedido por ID

Referencia: `src/app.js`, ruta `GET /pedidos/:id`.

```js
app.get('/pedidos/:id', (req, res) => {
  const pedido = almacen.obtener(req.params.id);
  if (!pedido) return res.status(404).json({ error: 'Pedido no encontrado' });
  return res.status(200).json({ datos: pedido });
});
```

Este ejemplo muestra cómo obtener un recurso, responder `404` cuando no existe y envolver la respuesta exitosa en `{ datos: ... }`.

### Ejemplo 2: crear un pedido

Referencia: `src/app.js`, ruta `POST /pedidos`. La operación de creación del almacenamiento está en `src/pedidos.js`, método `crear`.

```js
app.post('/pedidos', (req, res) => {
  const { cliente, productos } = req.body ?? {};
  if (typeof cliente !== 'string' || !cliente.trim()) {
    return res.status(400).json({ error: 'El campo cliente es obligatorio' });
  }
  if (!Array.isArray(productos) || productos.length === 0) {
    return res.status(400).json({ error: 'El pedido debe incluir al menos un producto' });
  }
  const productoInvalido = productos.some((producto) =>
    !producto || typeof producto.nombre !== 'string' || !producto.nombre.trim() ||
    !Number.isInteger(producto.cantidad) || producto.cantidad <= 0 ||
    typeof producto.precio !== 'number' || !Number.isFinite(producto.precio) || producto.precio < 0,
  );
  if (productoInvalido) {
    return res.status(400).json({ error: 'Cada producto requiere nombre, cantidad entera positiva y precio no negativo' });
  }
  return res.status(201).json({ datos: almacen.crear({ cliente, productos }) });
});
```

Este ejemplo muestra validación de entrada, errores `400` con `{ error: ... }` y creación exitosa con `201` y `{ datos: ... }`.

## Restricciones

- Inspeccioná `AGENTS.md`, `README.md`, `package.json`, las rutas y la lógica de negocio relacionadas, los tests existentes y los contratos disponibles en `docs/` antes de implementar.
- No inventes reglas de negocio, archivos, funcionalidades ni contratos. Si falta una definición necesaria, explicitá la incertidumbre y pedí aclaración antes de codificar esa parte.
- Respetá la arquitectura y las convenciones actuales. Mantené CommonJS y usá nombres en español para funciones y entidades del dominio, salvo que el contrato o el código existente establezca otra convención.
- Consultá los contratos de API disponibles antes de implementar. Alineá método, ruta, parámetros, cuerpo, códigos HTTP y formas de respuesta con el contrato aplicable.
- Validá las entradas según el contrato y las prácticas existentes. Los errores de validación deben usar `{ error: 'mensaje' }` y un estado HTTP apropiado, como `400` en el ejemplo de creación.
- Las respuestas exitosas de pedidos deben usar `{ datos: ... }`. Conservá los códigos HTTP adecuados al comportamiento: por ejemplo, `200` para una consulta existente, `201` para una creación y `404` para un recurso inexistente.
- Integrá errores no controlados con el middleware global existente; no agregues un mecanismo paralelo de manejo de errores.
- No agregues dependencias sin una necesidad aprobada. No cambies funcionalidades ajenas al endpoint solicitado.
- Agregá o actualizá pruebas para casos exitosos y de error siguiendo las herramientas y convenciones de pruebas que ya existan. Si el proyecto no tiene infraestructura de tests, señalalo antes de introducir dependencias o configuraciones nuevas.

## Formato de salida

Antes de implementar, presentá brevemente:
1. El contrato o requisitos que encontraste y los archivos que inspeccionaste.
2. La ruta, método, entradas, respuestas y validaciones que proponés.
3. Los casos de éxito y error que cubrirán las pruebas.
4. Cualquier ambigüedad del contrato o limitación del proyecto.

Después de implementar, resumí los cambios realizados, los archivos afectados y las pruebas ejecutadas con sus resultados. No afirmes haber ejecutado pruebas que no se hayan corrido.
