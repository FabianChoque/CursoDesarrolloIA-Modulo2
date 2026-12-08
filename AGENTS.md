# Instrucciones para agentes

## Contexto y propósito

`modulo2-pedidos` es una API REST de Feria Andina para gestionar pedidos. El almacenamiento actual es en memoria y se reinicia al detener el proceso.

## Stack

- Node.js 18 o superior y npm.
- JavaScript con módulos CommonJS.
- Express 5.1.0.

## Estructura

- `src/server.js`: inicia el servidor y selecciona el puerto desde `PORT` o `3000` por defecto.
- `src/app.js`: configura Express, define las rutas, valida entradas y maneja errores.
- `src/pedidos.js`: contiene el almacenamiento en memoria y la lógica de pedidos.
- `.agents/skills/`: instrucciones especializadas para tareas concretas.

## Convenciones de desarrollo

- Conservá JavaScript y CommonJS; usá `require` y `module.exports` conforme al código existente.
- Usá nombres en español para funciones y entidades del dominio, siguiendo las convenciones actuales.
- Mantené los cambios acotados al objetivo solicitado y evitá agregar dependencias o abstracciones innecesarias.
- No supongas reglas de negocio que no estén documentadas o implementadas; explicitá las decisiones pendientes.

## Convenciones de la API REST

- Las rutas están definidas en `src/app.js`; consultá el README y el código antes de cambiar o añadir contratos.
- Las respuestas de pedidos exitosas usan `{ datos: ... }`; los errores usan `{ error: 'mensaje' }`.
- Respetá los códigos HTTP y las validaciones que correspondan al comportamiento existente.
- El middleware global de errores está en `src/app.js`; integrá allí el manejo de errores no controlados.

## Comandos disponibles

- Instalar dependencias: `npm install`.
- Iniciar en modo normal: `npm start`.
- Iniciar con reinicio al detectar cambios: `npm run dev`.
- No hay script de testing ni framework de pruebas configurado en `package.json` actualmente. No inventes un comando de tests; si una tarea requiere pruebas, informá esta limitación y acordá cómo proceder antes de agregar tooling.

## Skills disponibles

- `.agents/skills/nuevo-endpoint/SKILL.md`: usar al diseñar o implementar un endpoint REST nuevo.
- `.agents/skills/debug-error/SKILL.md`: usar para diagnosticar un error, reproducirlo y validar una corrección.
- `.agents/skills/refactor-seguro/SKILL.md`: usar para mejorar la estructura preservando el comportamiento.

Leé la skill pertinente antes de comenzar la tarea especializada y seguí sus instrucciones sin duplicarlas aquí.

## Restricciones y buenas prácticas

- No cambies firmas públicas, contratos de API ni reglas de negocio sin autorización.
- No ocultes errores ni debilites validaciones para hacer pasar una tarea o prueba.
- No modifiques pruebas para ocultar regresiones. No agregues dependencias sin autorización.
- No expongas credenciales ni información sensible en código, logs o documentación.
- Verificá el alcance y reportá claramente limitaciones o comprobaciones que no pudieron realizarse.

## Documentación

- Mantené el README alineado con las rutas y comandos realmente disponibles.
- Documentá contratos y decisiones solo cuando estén confirmados; señalá las decisiones pendientes en vez de inventar comportamiento.
- Conservá ejemplos coherentes con las respuestas y validaciones implementadas.
