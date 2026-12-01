# Fusión química · AtomReactChamber

Este repo es para la fusión de nuestros respectivos proyectos de química.

Plataforma educativa integrada basada en [AtomReactChamber](https://github.com/Laos19/Demov0.1AtomReactChamber), con funcionalidades académicas inspiradas en [QUIMI-K](https://github.com/Stevien04/QUIMI-K). Se conserva la interfaz, la cámara molecular y el sistema de misiones del proyecto base.

## Funcionalidades incorporadas

- Plan curricular configurable y banco de prácticas docentes.
- Creación, duplicación y asignación por aula de actividades teóricas, prácticas y mixtas.
- Simuladores didácticos configurables, instrucciones y acciones evaluables, rúbricas y vista previa.
- Calificaciones, telemetría, historial y ficha individual del estudiante.
- Reportes de evaluación en PDF, Excel y CSV.
- Backend académico Fastify y migración PostgreSQL/Liquibase.
- Demo estática autocontenida con persistencia local.

## Cómo empezar

- [Guía de la versión integrada y acceso demo](README-INTEGRACION.md).
- [Demo HTML autocontenida](frontend/dist-local/index.html): descargar y abrir en el navegador, sin servidor ni dependencias.
- Ejecutar el frontend de desarrollo: Node.js 22+, `npm ci`, `npm run dev -w frontend`.

**Validación:** 16 pruebas del dominio y modo demo aprobadas; compilación frontend exitosa. El backend PostgreSQL queda preparado para validación en una base local. La inspección visual automatizada queda pendiente.

La infraestructura y los informes académicos históricos se consultan en el repositorio base.
