# Diseño de la API de pedidos - Feria Andina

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
- Los estados permitidos son `pendiente`, `confirmado`, `en preparación`, `enviado`, `entregado` y `cancelado`. Se acepta cualquier cambio entre estados permitidos, excepto que un pedido cancelado no puede volver a otro estado ni cancelarse nuevamente.

## 2. Contrato de endpoints REST

| Operación | Método | Ruta | Respuesta exitosa |
|---|---|---|---|
| [Crear un pedido](#21-crear-un-pedido) | `POST` | `/pedidos` | `201 Created` |
| [Listar pedidos](#22-listar-pedidos) | `GET` | `/pedidos` | `200 OK` |
| [Consultar un pedido](#23-consultar-un-pedido) | `GET` | `/pedidos/:id` | `200 OK` |
| [Cambiar el estado](#24-cambiar-el-estado-de-un-pedido) | `PATCH` | `/pedidos/:id/estado` | `200 OK` |

**Convenciones comunes:** respuestas exitosas dentro de `datos`; errores con un único mensaje en `{ "error": "mensaje" }`. Los identificadores mal formados o inexistentes responden `404 Not Found`.

**Estados permitidos:** `pendiente`, `confirmado`, `en preparación`, `enviado`, `entregado` y `cancelado`.

### 2.1 Crear un pedido

**Método y ruta:** `POST /pedidos`

Crea un pedido para una cooperativa con estado inicial `pendiente`.

- Valida los productos y la disponibilidad de stock; descuenta stock al crear el pedido.
- Guarda el precio actual de cada producto como precio histórico del item.
- Consolida las cantidades cuando un producto aparece varias veces.

#### Entrada

Sin parámetros de ruta. El cuerpo de la solicitud contiene:

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `cooperativaId` | string | Sí | Identificador de la cooperativa. |
| `cliente` | string | Sí | Cliente del pedido. |
| `items` | arreglo | Sí | Al menos un item. |
| `items[].productoId` | string | Sí | Identificador del producto solicitado. |
| `items[].cantidad` | entero | Sí | Cantidad positiva. |

**Ejemplo de solicitud:**

```json
{
  "cooperativaId": "1",
  "cliente": "Ana Pérez",
  "items": [
    { "productoId": "12", "cantidad": 2 }
  ]
}
```

El cliente es obligatorio. Cada pedido requiere al menos un item y cada cantidad debe ser un entero positivo. El precio y el total no se reciben del cliente: el precio histórico se toma de Producto y el total se calcula a partir de los items, redondeado a dos decimales.

#### Respuesta exitosa · `201 Created`

```json
{
  "datos": {
    "id": "1",
    "cooperativaId": "1",
    "cliente": "Ana Pérez",
    "estado": "pendiente",
    "creadoEn": "2026-12-08T12:00:00.000Z",
    "items": [
      {
        "id": "1",
        "productoId": "12",
        "cantidad": 2,
        "precioUnitarioHistorico": 3500
      }
    ],
    "total": 7000
  }
}
```

#### Errores

| Código HTTP | Motivo |
|---|---|
| `400 Bad Request` | Cuerpo o campos inválidos. |
| `404 Not Found` | Cooperativa o producto no encontrado. |
| `409 Conflict` | Stock insuficiente. |

---

### 2.2 Listar pedidos

**Método y ruta:** `GET /pedidos`

Devuelve todos los pedidos; el MVP no incluye filtros ni paginación.

#### Entrada

Sin parámetros ni cuerpo de solicitud.

#### Respuesta exitosa · `200 OK`

```json
{
  "datos": [
    {
      "id": "1",
      "cooperativaId": "1",
      "cliente": "Ana Pérez",
      "estado": "pendiente",
      "creadoEn": "2026-12-08T12:00:00.000Z",
      "items": [
        {
          "id": "1",
          "productoId": "12",
          "cantidad": 2,
          "precioUnitarioHistorico": 3500
        }
      ],
      "total": 7000
    }
  ]
}
```

Si no hay pedidos, devuelve `{ "datos": [] }`.

#### Errores

| Código HTTP | Motivo |
|---|---|
| `500 Internal Server Error` | Error no controlado; mensaje: `Error interno del servidor`. |

---

### 2.3 Consultar un pedido

**Método y ruta:** `GET /pedidos/:id`

Devuelve el pedido cuyo identificador secuencial string coincide con `id`.

#### Entrada

| Parámetro | Ubicación | Tipo | Obligatorio | Descripción |
|---|---|---|---|---|
| `id` | Ruta | string | Sí | Identificador del pedido. |

Sin cuerpo de solicitud.

#### Respuesta exitosa · `200 OK`

```json
{
  "datos": {
    "id": "1",
    "cooperativaId": "1",
    "cliente": "Ana Pérez",
    "estado": "pendiente",
    "creadoEn": "2026-12-08T12:00:00.000Z",
    "items": [
      {
        "id": "1",
        "productoId": "12",
        "cantidad": 2,
        "precioUnitarioHistorico": 3500
      }
    ],
    "total": 7000
  }
}
```

#### Errores

| Código HTTP | Motivo |
|---|---|
| `404 Not Found` | Identificador mal formado o pedido inexistente. |
| `500 Internal Server Error` | Error no controlado. |

---

### 2.4 Cambiar el estado de un pedido

**Método y ruta:** `PATCH /pedidos/:id/estado`

Actualiza el estado si pertenece al conjunto permitido. Se aceptan cambios entre estados, pero un pedido cancelado es terminal: no se puede cambiar a otro estado ni cancelar otra vez.

#### Entrada

| Campo | Ubicación | Tipo | Obligatorio | Descripción |
|---|---|---|---|---|
| `id` | Ruta | string | Sí | Identificador del pedido. |
| `estado` | Cuerpo | string | Sí | Uno de los estados permitidos. |

**Ejemplo de solicitud:**

```json
{
  "estado": "confirmado"
}
```

#### Respuesta exitosa · `200 OK`

```json
{
  "datos": {
    "id": "1",
    "cooperativaId": "1",
    "cliente": "Ana Pérez",
    "estado": "confirmado",
    "creadoEn": "2026-12-08T12:00:00.000Z",
    "items": [
      {
        "id": "1",
        "productoId": "12",
        "cantidad": 2,
        "precioUnitarioHistorico": 3500
      }
    ],
    "total": 7000
  }
}
```

#### Errores

| Código HTTP | Motivo |
|---|---|
| `400 Bad Request` | Estado ausente o no permitido. |
| `404 Not Found` | Identificador mal formado o pedido inexistente. |
| `409 Conflict` | El pedido ya estaba cancelado y se intenta cancelarlo otra vez. No se repone stock nuevamente. |
| `500 Internal Server Error` | Error no controlado. |

---

### Decisiones del contrato para el MVP

- Los errores de validación incluyen un único mensaje en `error`.
- Un ID mal formado y uno inexistente responden ambos `404 Not Found`.
- El listado devuelve todos los pedidos, sin filtros ni paginación.
- Cancelar un pedido ya cancelado responde `409 Conflict` y no vuelve a incrementar el stock.

## 3. Estructura en Express

El repositorio funciona como monorepo y `/api` contiene el backend completo. La documentación del proyecto permanece en `/docs`; el código, la configuración de Node.js y las dependencias del servicio pertenecen a `/api`.

### Árbol de directorios propuesto

```text
/
├── AGENTS.md
├── README.md
├── docs/          # Documentación del repositorio
└── api/           # Backend completo
    ├── package.json
    └── src/
        ├── server.js
        ├── app.js
        ├── routes/
        │   └── pedidos.routes.js
        ├── controllers/
        │   └── pedidos.controller.js
        ├── validators/
        │   └── pedidos.validator.js
        ├── services/
        │   └── pedidos.service.js
        └── data/
            └── pedidos.store.js
```

### Responsabilidades

| Componente | Responsabilidad |
|---|---|
| `api/package.json` | Declara dependencias y comandos para instalar, iniciar y desarrollar el backend. |
| `api/src/server.js` | Inicia Express y configura el puerto desde `PORT` o usa `3000`. |
| `api/src/app.js` | Configura Express y JSON, registra las rutas y el middleware global de errores. |
| `api/src/routes/pedidos.routes.js` | Asocia métodos y rutas con las funciones del controlador. |
| `api/src/controllers/pedidos.controller.js` | Lee parámetros y cuerpo, coordina validación y servicio, y genera respuestas HTTP con `{ datos: ... }` o `{ error: ... }`. |
| `api/src/validators/pedidos.validator.js` | Valida la forma de las entradas: campos requeridos, tipos, cantidades positivas y estados permitidos. |
| `api/src/services/pedidos.service.js` | Implementa las reglas de negocio: creación y consulta de pedidos, cálculo del total, stock, precio histórico, cambios de estado y conflictos. No depende de Express. |
| `api/src/data/pedidos.store.js` | Encapsula la lectura y escritura de cooperativas, productos y pedidos en memoria. |

### Dependencias

```text
api/src/server.js → api/src/app.js → rutas → controladores
                                          ├── validadores
                                          └── servicios → almacenamiento
```

Las rutas dependen de los controladores. Los controladores usan validadores y servicios. Los servicios usan el almacenamiento, sin conocer Express ni los formatos HTTP. `app.js` conecta el middleware global de errores para las excepciones no controladas.

### Flujo de una solicitud

1. `api/src/server.js` inicia la aplicación y `api/src/app.js` configura el procesamiento JSON.
2. La ruta selecciona el controlador correspondiente al método y la URL.
3. El controlador obtiene los datos de entrada y solicita su validación.
4. El servicio aplica las reglas del negocio y consulta o modifica el almacenamiento.
5. El controlador devuelve el código y el cuerpo de respuesta definidos en la sección 2. Los errores no controlados llegan al middleware global.

### Distribución de endpoints

| Endpoint | Validación | Controlador | Servicio |
|---|---|---|---|
| `POST /pedidos` | Cooperativa, cliente, al menos un item y cantidades enteras positivas. | Coordina la solicitud y responde `201`. | Verifica existencia y stock, consolida productos repetidos, registra el precio vigente como histórico, descuenta stock y calcula el total. |
| `GET /pedidos` | No requiere datos de entrada. | Responde `200` con la lista. | Recupera todos los pedidos. |
| `GET /pedidos/:id` | Recibe el ID de ruta. | Responde `200` o traduce el pedido inexistente a `404`. | Busca el pedido por ID. |
| `PATCH /pedidos/:id/estado` | ID de ruta y estado permitido. | Coordina la solicitud y responde `200` o el error correspondiente. | Busca el pedido y actualiza el estado; al cancelar repone stock y devuelve conflicto si ya estaba cancelado. |

Esta estructura mantiene el backend agrupado en `/api`, mientras los documentos del monorepo quedan en `/docs`. Dentro del backend, las capas separan HTTP, validación, reglas de negocio y acceso al almacenamiento sin introducir abstracciones genéricas.


## 4. Validaciones y manejo de errores

Las respuestas de error mantienen un único mensaje: `{ "error": "mensaje" }`. El validador comprueba la forma de la solicitud; el servicio aplica las reglas de negocio y consulta el almacenamiento. Los controladores traducen los errores conocidos a los códigos HTTP del contrato. El middleware global responde por errores JSON y fallos no controlados.

### 4.1 Validaciones por endpoint

| Endpoint | Validaciones | Responsable |
|---|---|---|
| `POST /pedidos` | `cooperativaId` y `cliente` son strings no vacíos; `items` es un arreglo con al menos un elemento; cada `productoId` es string y cada `cantidad` es entero positivo. No se aceptan precios ni totales en la entrada. | Validador de pedidos |
| `POST /pedidos` | La cooperativa y los productos existen; cada producto pertenece a la cooperativa indicada; el stock alcanza para las cantidades acumuladas por producto. | Servicio de pedidos |
| `GET /pedidos` | No recibe parámetros ni cuerpo. Si no hay pedidos, devuelve `200` con `{ "datos": [] }`. | Controlador y servicio |
| `GET /pedidos/:id` | Se busca el pedido por ID. Un ID mal formado o inexistente se trata como pedido no encontrado. | Servicio y controlador |
| `PATCH /pedidos/:id/estado` | El estado está presente y pertenece al conjunto permitido. Se busca el pedido por ID. Un pedido cancelado no puede cambiarse a otro estado ni cancelarse otra vez. | Validador para el estado; servicio para existencia y estado actual |

Al crear un pedido, el servicio consolida las cantidades de productos repetidos y verifica el stock agregado de todos los productos antes de modificarlo. Si todas las comprobaciones pasan, descuenta el stock, registra el precio vigente como histórico y calcula el total.

### 4.2 Errores por endpoint

Los mensajes siguientes son los mensajes definidos para el contrato del MVP.

| Endpoint | Condición | HTTP | Respuesta |
|---|---|---:|---|
| `POST /pedidos` | JSON mal formado | `400` | `{ "error": "El cuerpo de la solicitud debe contener JSON válido" }` |
| `POST /pedidos` | Cuerpo, cooperativaId o cliente ausente o inválido | `400` | `{ "error": "Los datos del pedido son inválidos" }` |
| `POST /pedidos` | Items ausentes o arreglo vacío | `400` | `{ "error": "El pedido debe incluir al menos un item" }` |
| `POST /pedidos` | ProductoId o cantidad de un item inválidos | `400` | `{ "error": "Cada item requiere productoId y una cantidad entera positiva" }` |
| `POST /pedidos` | Cooperativa o producto inexistente | `404` | `{ "error": "Cooperativa o producto no encontrado" }` |
| `POST /pedidos` | Producto no pertenece a la cooperativa indicada | `400` | `{ "error": "Todos los productos deben pertenecer a la cooperativa del pedido" }` |
| `POST /pedidos` | Stock insuficiente | `409` | `{ "error": "Stock insuficiente para uno o más productos" }` |
| `GET /pedidos` | Fallo interno no controlado | `500` | `{ "error": "Error interno del servidor" }` |
| `GET /pedidos/:id` | ID mal formado o pedido inexistente | `404` | `{ "error": "Pedido no encontrado" }` |
| `GET /pedidos/:id` | Fallo interno no controlado | `500` | `{ "error": "Error interno del servidor" }` |
| `PATCH /pedidos/:id/estado` | JSON mal formado | `400` | `{ "error": "El cuerpo de la solicitud debe contener JSON válido" }` |
| `PATCH /pedidos/:id/estado` | Estado ausente o no permitido | `400` | `{ "error": "Estado inválido. Valores permitidos: pendiente, confirmado, en preparación, enviado, entregado, cancelado" }` |
| `PATCH /pedidos/:id/estado` | ID mal formado o pedido inexistente | `404` | `{ "error": "Pedido no encontrado" }` |
| `PATCH /pedidos/:id/estado` | Pedido ya cancelado y se vuelve a solicitar cancelación | `409` | `{ "error": "El pedido ya está cancelado" }` |
| `PATCH /pedidos/:id/estado` | Se intenta cambiar un pedido cancelado a otro estado | `409` | `{ "error": "No se puede cambiar el estado de un pedido cancelado" }` |
| Cualquier endpoint | Fallo interno no controlado | `500` | `{ "error": "Error interno del servidor" }` |

### 4.3 Responsabilidades de manejo de errores

- **Validador:** informa entradas inválidas al controlador; no consulta entidades ni decide códigos HTTP.
- **Servicio:** detecta cooperativas/productos/pedidos inexistentes, incompatibilidad de cooperativa y producto, falta de stock y conflictos de cancelación. No construye respuestas Express.
- **Controlador:** convierte errores de dominio conocidos en los códigos y el formato establecidos en esta sección.
- **Middleware global en `app.js`:** responde `400` ante JSON mal formado y `500` ante errores no controlados. La respuesta no expone stack traces ni detalles internos.

Los errores de validación se responden de a uno por solicitud usando el formato estándar. No se agregan dependencias para validación ni manejo de errores.

