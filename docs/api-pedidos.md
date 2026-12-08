# DiseÃ±o de la API de pedidos - Feria Andina

## 1. Modelo de datos

El MVP contempla cuatro entidades: Cooperativa, Producto, Pedido e Item.

| Entidad | Atributos |
|---|---|
| **Cooperativa** | `id` (string secuencial, PK), `nombre` (string, obligatorio). |
| **Producto** | `id` (string secuencial, PK), `cooperativaId` (string, FK a Cooperativa), `nombre` (string, obligatorio), `precio` (decimal, obligatorio, redondeado a 2 decimales), `stock` (entero no negativo, obligatorio). |
| **Pedido** | `id` (string secuencial, PK), `cooperativaId` (string, FK a Cooperativa), `cliente` (string, obligatorio), `estado` (string, obligatorio), `creadoEn` (fecha y hora ISO 8601, obligatorio). |
| **Item** | `id` (string secuencial, PK), `pedidoId` (string, FK a Pedido), `productoId` (string, FK a Producto), `cantidad` (entero positivo, obligatorio), `precioUnitarioHistorico` (decimal, obligatorio, redondeado a 2 decimales). |

### Relaciones

- Una Cooperativa ofrece cero o más Productos; cada Producto pertenece a una Cooperativa.
- Una Cooperativa puede recibir cero o más Pedidos; cada Pedido pertenece a una única Cooperativa.
- Un Pedido contiene uno o más Items; cada Item pertenece a un Pedido.
- Un Producto puede aparecer en cero o más Items; cada Item referencia un Producto.
- Un mismo Producto se representa como máximo en un Item por Pedido; las cantidades repetidas se consolidan.

```mermaid
erDiagram
    COOPERATIVA ||--o{ PRODUCTO : ofrece
    COOPERATIVA ||--o{ PEDIDO : recibe
    PEDIDO ||--|{ ITEM : contiene
    PRODUCTO ||--o{ ITEM : referencia

    COOPERATIVA {
        string id PK
        string nombre
    }
    PRODUCTO {
        string id PK
        string cooperativaId FK
        string nombre
        decimal precio
        int stock
    }
    PEDIDO {
        string id PK
        string cooperativaId FK
        string cliente
        string estado
        string creadoEn
    }
    ITEM {
        string id PK
        string pedidoId FK
        string productoId FK
        int cantidad
        decimal precioUnitarioHistorico
    }
```

### Reglas de negocio del modelo

- Al crear un Pedido, cada Item toma el precio actual de su Producto como precio unitario histórico y se descuenta la cantidad solicitada del stock, previa validación de disponibilidad.
- Al cancelar un Pedido, se repone el stock correspondiente a sus Items.
- El total no se persiste como dato independiente: se calcula sumando cantidad por precio unitario histórico de cada Item y se redondea a dos decimales.
- Los estados permitidos son `pendiente`, `confirmado`, `en preparación`, `enviado`, `entregado` y `cancelado`; solo se valida que el estado pertenezca al conjunto.

## 2. Contrato de endpoints REST## 2. Contrato de endpoints REST

## 3. Estructura en Express

## 4. Validaciones y manejo de errores
