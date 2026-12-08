const estadosPermitidos = new Set(['pendiente', 'confirmado', 'en preparación', 'enviado', 'entregado', 'cancelado']);

function crearAlmacenPedidos() {
  const pedidos = new Map();
  let siguienteId = 1;

  return {
    listar: () => [...pedidos.values()],
    obtener: (id) => pedidos.get(id),
    crear(datos) {
      const pedido = {
        id: String(siguienteId++),
        cliente: datos.cliente.trim(),
        productos: datos.productos.map(({ nombre, cantidad, precio }) => ({
          nombre: nombre.trim(), cantidad, precio: Math.round((precio + Number.EPSILON) * 100) / 100,
        })),
        estado: 'pendiente',
        creadoEn: new Date().toISOString(),
      };
      pedido.total = Math.round((pedido.productos.reduce((suma, producto) => suma + producto.cantidad * producto.precio, 0) + Number.EPSILON) * 100) / 100;
      pedidos.set(pedido.id, pedido);
      return pedido;
    },
    actualizarEstado(id, estado) {
      const pedido = pedidos.get(id);
      if (!pedido) return undefined;
      pedido.estado = estado;
      return pedido;
    },
    estadosPermitidos,
  };
}

module.exports = { crearAlmacenPedidos };
