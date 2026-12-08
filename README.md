# modulo2-pedidos

Servicio REST para gestionar pedidos de Feria Andina, construido con Node.js y Express. Los datos se guardan en memoria y se reinician al detener el proceso.

## Requisitos

- Node.js 18 o superior
- npm

## Iniciar

```bash
npm install
npm run dev
```

El servidor escucha en el puerto `3000` por defecto. Se puede configurar con la variable de entorno `PORT`.

## Rutas

- `GET /health`: devuelve el estado del servicio.
- `GET /pedidos`: lista todos los pedidos.
- `GET /pedidos/:id`: consulta un pedido.
- `POST /pedidos`: crea un pedido.
- `PATCH /pedidos/:id/estado`: cambia el estado de un pedido.

### Crear un pedido

Envía `POST /pedidos` con este JSON:

```json
{
  "cliente": "Ana Pérez",
  "productos": [
    { "nombre": "Taza artesanal", "cantidad": 2, "precio": 3500 }
  ]
}
```

El servicio calcula el total y asigna el estado inicial `pendiente`. Los estados disponibles son `pendiente`, `confirmado`, `en preparación`, `enviado`, `entregado` y `cancelado`.
