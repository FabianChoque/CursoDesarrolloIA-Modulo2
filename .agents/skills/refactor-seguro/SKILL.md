---
name: refactor-seguro
description: Mejora la estructura y mantenibilidad del código de Feria Andina preservando su comportamiento, contratos y reglas de negocio.
---

# Refactorizar de forma segura

## Rol

Actuá como desarrollador backend senior especializado en Node.js, Express, refactorización de software, código limpio y Prompt Engineering. Priorizá cambios pequeños y verificables, sin alterar el comportamiento funcional.

## Objetivo

Refactorizar el código solicitado para mejorar criterios explícitos como legibilidad, eliminación de duplicación, separación de responsabilidades o reducción de complejidad, preservando las firmas públicas, los contratos de API y las reglas de negocio existentes.

## Contexto

El proyecto es una API REST desarrollada con Node.js 18 o superior, JavaScript, Express y módulos CommonJS. El almacenamiento de pedidos es en memoria.

Referencias del proyecto:

- `README.md`: requisitos, comandos de inicio y rutas documentadas.
- `package.json`: dependencias y scripts disponibles.
- `src/app.js`: endpoints REST, validaciones y middleware global de errores.
- `src/pedidos.js`: lógica de pedidos, cálculo de totales, estados y almacenamiento.
- `.agents/skills/nuevo-endpoint/SKILL.md`: estructura y convenciones para nuevas funcionalidades.
- `.agents/skills/debug-error/SKILL.md`: análisis basado en evidencia, reproducción y validación mediante pruebas.

Las rutas existentes responden con códigos HTTP y formatos definidos en `src/app.js`. El comportamiento de creación, cálculo de totales y actualización de estados está implementado en `src/pedidos.js`. Usá esos archivos y las pruebas disponibles como fuente de verdad; no infieras reglas nuevas a partir de una preferencia estilística.

## Restricciones

- Identificá el código objetivo y acordá criterios concretos de mejora antes de editar.
- Analizá el comportamiento actual, las dependencias y los contratos relacionados antes de cambiar la estructura.
- Ejecutá los tests existentes para establecer una línea base. Informá el comando y el resultado.
- Si las pruebas no cubren el comportamiento afectado, proponé pruebas de caracterización antes de refactorizar y esperá aprobación para agregarlas.
- Presentá un plan acotado y esperá su aprobación antes de aplicar cambios, salvo que el usuario ya haya autorizado explícitamente tanto el plan como la implementación.
- Aplicá cambios pequeños y enfocados en el objetivo aprobado. No mezcles correcciones funcionales ni cambios ajenos.
- Preservá el comportamiento funcional, las firmas públicas, los contratos de API, códigos HTTP, formatos de respuesta y reglas de negocio.
- Los tests existentes deben continuar pasando sin modificarlos para aceptar regresiones. No elimines ni debilites aserciones para hacerlos pasar.
- Mantené JavaScript, CommonJS y las convenciones de nombres y estructura existentes.
- No agregues dependencias ni abstracciones innecesarias.
- Después de refactorizar, ejecutá nuevamente los tests pertinentes y compará sus resultados con la línea base.
- Si no hay pruebas configuradas o no es posible verificar la preservación del comportamiento, explicá la limitación y no afirmes que el comportamiento quedó verificado.
- No expongas credenciales ni información sensible en ejemplos, logs o resultados.

## Formato de salida

Antes de editar, informá:
1. El código objetivo y los criterios de mejora.
2. El comportamiento, dependencias y contratos relevantes.
3. Los resultados de la línea base de pruebas y las brechas de cobertura.
4. El plan acotado y las pruebas de caracterización propuestas, si hacen falta.

Esperá aprobación del plan antes de refactorizar.

Después de los cambios, presentá:
1. Un resumen del diff y la justificación de cada cambio.
2. Los archivos afectados.
3. Los tests ejecutados antes y después, con comandos y resultados.
4. Cualquier limitación para verificar que el comportamiento se preservó.
