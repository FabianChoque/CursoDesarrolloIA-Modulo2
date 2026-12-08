# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada
…

## Cadena de prompts
### Paso 1 · Modelo de datos
#### Prompt

```text
Actuá como un arquitecto de software especializado en modelado de datos y diseño de APIs REST.

Tu objetivo es diseñar el modelo de datos para el MVP de la API de pedidos de Feria Andina.

Antes de comenzar, leé obligatoriamente el archivo AGENTS.md y respetá sus instrucciones. Tomá como referencia el README.md y el archivo pedidos.js.

El proyecto utiliza Node.js, Express y almacenamiento en memoria. El modelo debe contemplar cuatro entidades: Cooperativa, Producto, Pedido e Item.

Las relaciones definidas son:
- Cooperativa — Producto (1:N).
- Cooperativa — Pedido (1:N).
- Pedido — Item (1:N).
- Producto — Item (1:N).

Cada pedido corresponde a una única cooperativa y debe contener al menos un item. Cada item almacena la cantidad solicitada y el precio unitario histórico del producto.

Limitá el diseño al alcance del MVP. El stock debe gestionarse en Producto y el total del pedido debe calcularse a partir de sus items. Conservá las reglas de negocio existentes que sean compatibles con el nuevo modelo e identificá las decisiones pendientes. No implementes código ni modifiques archivos.

Presentá el resultado con la siguiente estructura:
1. Entidades y sus responsabilidades.
2. Atributos, tipos de datos, obligatoriedad y claves primarias y foráneas.
3. Relaciones y cardinalidades.
4. Diagrama entidad-relación en Mermaid.
5. Reglas de negocio.
6. Decisiones pendientes.
```

#### Qué revisé

- README.md: revisé la descripción del servicio, las rutas disponibles y los estados del pedido.
- src/pedidos.js: revisé cómo se crean y almacenan los pedidos, cómo se calcula el total y qué estados están permitidos.

#### Qué corregí y por qué

- Agregué cliente como atributo obligatorio de Pedido para conservar el dato que ya requiere la creación de pedidos.
- Separé el precio actual de Producto del precio histórico de Item para conservar el importe aplicado al pedido aunque el precio cambie después.
- Definí que el stock se descuente al crear el pedido y se reponga al cancelarlo, porque el modelo ahora contempla stock en Producto.
- Dejé el total como un valor calculado desde los items para evitar mantener un total duplicado

### Paso 2 · Contrato de endpoints

#### Prompt
```
Actuá como un arquitecto de software especializado en diseño de APIs REST, Node.js y Express.

Tu objetivo es diseñar el contrato de endpoints REST para el MVP de la API de pedidos de Feria Andina.

Antes de comenzar, leé obligatoriamente el archivo AGENTS.md y respetá sus instrucciones. Utilizá como contexto el modelo de datos definido en modelo-datos.md

Diseñá los endpoints necesarios para crear pedidos, consultar pedidos, consultar un pedido por su identificador y cambiar el estado de un pedido.

Respetá las entidades, relaciones y reglas de negocio definidas en el modelo de datos. Utilizá las convenciones REST existentes en el proyecto y limitá el diseño al alcance del MVP. No modifiques el modelo de datos ni implementes código. Identificá las decisiones pendientes.

Para cada endpoint, presentá:
1. Método HTTP y ruta.
2. Descripción y responsabilidad.
3. Parámetros de entrada.
4. Cuerpo de la solicitud, cuando corresponda.
5. Ejemplo de respuesta exitosa.
6. Posibles respuestas de error y códigos HTTP.
```

#### Qué revisé

- Revisé que se respetaran las convenciones del proyecto para respuestas exitosas, errores y códigos HTTP.
- Comparé el contrato propuesto con las entidades, relaciones y reglas de negocio definidas para el MVP.

#### Qué corregí y por qué

- Aclaré qué respuestas corresponden a errores de validación, recursos inexistentes, stock insuficiente y cancelación repetida.
- Mejoré la organización visual de la documentación de la API con un modelo de razonamiento más alto. Reorganicé los contratos por endpoint, agregué una tabla resumen y agrupé entradas, respuestas y errores para facilitar la lectura.

### Paso 3 · Estructura en Express

#### Prompt
```
Actuá como un arquitecto de software especializado en Node.js, Express y arquitectura backend.

Tu objetivo es diseñar la estructura de la API de pedidos de Feria Andina, estableciendo una separación clara de responsabilidades.

Antes de comenzar, leé obligatoriamente el archivo AGENTS.md y respetá sus instrucciones. Utilizá como contexto el modelo de datos y el contrato de endpoints definidos en docs/api-pedidos.md. Tomá como referencia la estructura actual del proyecto.

Diseñá una estructura que contemple rutas, controladores, servicios y validaciones, definiendo las responsabilidades de cada componente y sus dependencias.

Evitá abstracciones innecesarias. No modifiques el modelo de datos ni el contrato REST previamente definidos. No implementes código ni modifiques archivos.

Presentá el resultado con la siguiente estructura:
1. Árbol de directorios y archivos propuestos.
2. Responsabilidades de cada componente.
3. Dependencias entre componentes.
4. Flujo de una solicitud HTTP.
5. Distribución de los endpoints entre los componentes.
6. Justificación de las decisiones de arquitectura.
```

#### Qué revisé

- Revisé src/app.js, src/server.js y src/pedidos.js para entender dónde están hoy las rutas, el inicio del servidor y la lógica de pedidos.

#### Qué corregí y por qué

- Organicé todo el backend bajo /api, incluyendo package.json y src/, y dejé /docs para la documentación.

### Paso 4 · Validaciones y errores

#### Prompt

```
Actuá como un desarrollador backend senior especializado en Node.js, Express, validación de datos y manejo de errores en APIs REST.

Tu objetivo es definir las validaciones y el manejo de errores para cada endpoint de la API de pedidos de Feria Andina.

Antes de comenzar, leé obligatoriamente el archivo AGENTS.md y respetá sus instrucciones. Utilizá como contexto el modelo de datos, el contrato de endpoints y la estructura en Express definidos en docs/api-pedidos.md.

Identificá las validaciones de entrada, las reglas de negocio y los posibles errores de cada endpoint. Definí el código HTTP y el mensaje correspondiente para cada error, así como el componente responsable de realizar cada validación.

Limitá el diseño al alcance del MVP. Evitá duplicar validaciones entre componentes y mantené un formato consistente para las respuestas de error. No implementes código ni modifiques archivos.

Presentá el resultado con la siguiente estructura:

1. Validaciones de entrada por endpoint.
2. Validaciones de reglas de negocio.
3. Tabla de errores por endpoint, indicando condición, código HTTP y mensaje.
4. Formato estándar de las respuestas de error.
5. Responsabilidades de validación y manejo de errores por componente.
6. Decisiones pendientes, si existen.
```

#### Qué revisé

- Revisé los mensajes de error de cada endpoint

#### Qué corregí y por qué

- Incorporé la regla de que los productos del pedido pertenezcan a la cooperativa indicada.
- Definí que un pedido cancelado no pueda reactivarse ni cancelarse otra vez, para evitar inconsistencias al reponer stock.

## Una decisión que tomó el equipo (y no la IA)

- Decidí que cada Producto tenga un precio actual y que cada Item conserve el precio histórico aplicado al pedido. También definí descontar el stock al crear un pedido y reponerlo al cancelarlo, consolidar productos repetidos y validar solo que el estado pertenezca a los estados permitidos.
- Se decidió responder 404 tanto para IDs mal formados como para pedidos inexistentes.
- Se definió que el listado devuelva todos los pedidos, sin filtros ni paginación.
- Se eligió responder 409 si se intenta cancelar un pedido ya cancelado, sin reponer el stock otra vez.
- Decidí organizar el proyecto como un monorepo y mantener todo el backend dentro de /api. La documentación general del proyecto queda en /docs.

## Qué skill usaría más y por qué

La skill que utilizaría con mayor frecuencia sería `nuevo-endpoint`, ya que durante el desarrollo de una API REST es habitual incorporar nuevas funcionalidades que requieren la creación de endpoints. Esta skill permite estandarizar el proceso de desarrollo, respetar los contratos de la API, mantener la separación de responsabilidades y contemplar las validaciones, el manejo de errores y los tests correspondientes.

