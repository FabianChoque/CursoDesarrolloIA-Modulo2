# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada
…

## Cadena de prompts
### Paso 1 · Modelo de datos
#### Prompt: 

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

### Paso 2 · …

## Una decisión que tomó el equipo (y no la IA)

- Decidí que cada Producto tenga un precio actual y que cada Item conserve el precio histórico aplicado al pedido. También definí descontar el stock al crear un pedido y reponerlo al cancelarlo, consolidar productos repetidos y validar solo que el estado pertenezca a los estados permitidos.


## Qué skill usaría más y por qué
…



