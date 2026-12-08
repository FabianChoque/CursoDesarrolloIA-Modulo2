const express = require('express');
const { crearAlmacenPedidos } = require('./pedidos');

const app = express();
const almacen = crearAlmacenPedidos();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ estado: 'ok', servicio: 'modulo2-pedidos' });
});

app.get('/pedidos', (_req, res) => {
  res.status(200).json({ datos: almacen.listar() });
});

app.get('/pedidos/:id', (req, res) => {
  const pedido = almacen.obtener(req.params.id);
  if (!pedido) return res.status(404).json({ error: 'Pedido no encontrado' });
  return res.status(200).json({ datos: pedido });
});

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

app.patch('/pedidos/:id/estado', (req, res) => {
  const { estado } = req.body ?? {};
  if (!almacen.estadosPermitidos.has(estado)) {
    return res.status(400).json({ error: `Estado inválido. Valores permitidos: ${[...almacen.estadosPermitidos].join(', ')}` });
  }
  const pedido = almacen.actualizarEstado(req.params.id, estado);
  if (!pedido) return res.status(404).json({ error: 'Pedido no encontrado' });
  return res.status(200).json({ datos: pedido });
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ error: 'El cuerpo de la solicitud debe contener JSON válido' });
  }
  return res.status(500).json({ error: 'Error interno del servidor' });
});

module.exports = app;
