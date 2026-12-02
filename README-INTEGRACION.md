# AtomReactChamber · Integración académica local

Copia local basada en la rama main de Laos19/Demov0.1AtomReactChamber (árbol 285c546253537fd18f923f7165deefcfb2f850a8). Se conservó la aplicación React, TypeScript, su diseño de fichas, la cámara molecular y el sistema de misiones/XP. Las funcionalidades educativas se implementaron como módulos nuevos inspirados en la comparación con QUIMI-K. Esta versión se publica en el repositorio de fusión AntonyS3010/Fusi-n-quimica; los repositorios originales permanecen intactos.

## Abrir ahora (sin instalar dependencias)

Abre **frontend/dist-local/index.html** en Chrome o Safari. Es el build autocontenido: incluye JS, CSS y las fuentes originales. Funciona en modo demo, con datos persistidos en el navegador. La demo no utiliza la API desplegada ni una base de datos real.

Si el navegador restringe el almacenamiento de archivos locales, desde la carpeta del proyecto ejecuta:

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory frontend/dist-local
```

Luego abre http://127.0.0.1:8765 en el navegador. Mantén la terminal abierta mientras pruebas.

## Guion de comprobación

1. Accede con el botón de demostración de **Docente**. La demo local entra directamente desde el botón.
2. En **Espacio docente → Plan curricular**, revisa las 13 unidades, cambia su orden, títulos o los temas y guarda.
3. En **Banco de prácticas**, usa la plantilla **Densidad por desplazamiento** o crea una actividad nueva. Selecciona Solo teoría, Solo práctica o Teoría + práctica. Configura el simulador, los datos del escenario, acciones que califican y pesos de la rúbrica. Puedes probar el simulador antes de guardar. Solo las modalidades teórica y mixta muestran preguntas.
4. Pulsa **Asignar**, selecciona Ciencia y Tecnología 3.º A (aula demo) y publica. También puedes crear un aula en Aulas y compartir su código de 6 caracteres.
5. Cierra sesión y accede con la cuenta **Estudiante Demo** mediante el botón del perfil estudiante. En **Actividades**, empieza la práctica. El estudiante demo ya está matriculado en 3.º A.
6. Ejecuta la práctica virtual, responde el cuestionario, entrega y revisa nota y ficha. Puedes guardar y salir para reanudar un intento aún vigente.
7. Cierra sesión e ingresa de nuevo como docente. Ve a **Espacio docente → Seguimiento y reportes**, selecciona la publicación y pulsa Ver para abrir la ficha individual en un diálogo, con intentos, respuestas, datos registrados, tiempos y evidencias (también se explica el estado de estudiantes pendientes). Descarga actas PDF, Excel (.xlsx) o CSV.
8. En **Laboratorio libre → Laboratorios complementarios**, explora los simuladores sin calificación.

En el aula de demostración hay estudiantes ficticios de ejemplo. Las nuevas entregas no se inventan: solo aparecen cuando se completa el flujo. Las notas demo y sus actas no constituyen registros oficiales.

## Cambios incorporados

- Plan curricular de 13 unidades con temas editables y posición configurable.
- Banco de prácticas, edición, duplicación y publicación por aula.
- Seis plantillas: teoría, densidad, medición virtual de agua, constructor atómico, explorador 3D y observación de estados del agua con la cámara ARC.
- Modalidades explícitas: solo teoría, solo práctica o mixta. Configuración de tiempo, intentos, plazo, ayuda Quimi, preguntas, guía de pasos, acciones calificables y pesos de procedimiento/exactitud/teoría. En medición y densidad, tolerancia ajustable; en densidad, masa y niveles inicial/final configurables. Vista previa interactiva sin persistir intentos.
- Entrega con calificación de 0–20 y logro AD/A/B/C, independiente de XP.
- Versionado: cada publicación conserva una copia de la configuración del banco en el momento de la asignación.
- Historial, datos experimentales, eventos, pasos en orden, tiempos, errores, pistas y preguntas a reforzar.
- Seguimiento docente por evaluación y estudiante, estadísticas y exportación PDF, XLSX, CSV.
- Modo local multiusuario: creación de aulas, matrícula por código, progreso y entregas separados por usuario. El cierre de sesión no borra la información.
- API dedicada protegida por roles y pertenencia al aula + migración Liquibase 011-academico.sql.

## Desarrollo con React, Fastify y PostgreSQL

El build local utiliza dependencias ya disponibles en el equipo y un adaptador de navegación/animación exclusivamente para la vista offline, porque no fue posible instalar los paquetes faltantes de npm. El código normal conserva React Router y GSAP reales con el Vite original. Requiere Node.js 22+ y npm para desarrollo normal.

```sh
npm ci
npm run dev -w frontend
```

Sin VITE_API_URL, el frontend continúa en modo demo. Para probar la API con una **base de datos local nueva y desechable**, copia backend/.env.example a backend/.env y configura variables con un secreto propio y conexión al PostgreSQL local. Ejecuta Liquibase con el changelog maestro db/changelog/db.changelog-master.yaml, que incluye la nueva migración 011. No apuntes a Neon de producción. Inicia la API con las variables de entorno cargadas (consultar el manual técnico original) y utiliza VITE_API_URL=http://localhost:8080 en frontend/.env.local. La API normal usa JWT, PostgreSQL, consultas parametrizadas y validación de pertenencia.

## Archivos principales

| Ubicación | Responsabilidad |
|---|---|
| backend/src/academico/modelo.ts | Contratos, plantillas, validación, rúbrica determinista |
| backend/src/academico/rutas.ts | API académica, roles, persistencia y transacciones |
| db/changelog/sql/011-academico.sql | Plan, banco, publicaciones y entregas |
| frontend/src/academico/ | Interfaz docente/estudiante, fuente local, simuladores y reportes |
| frontend/src/paginas/Academico.tsx | Ruta común de actividades y espacio docente |
| frontend/src/paginas/Explorador.tsx | Laboratorios complementarios |
| frontend/local/ y frontend/vite.local.config.ts | Compilación autocontenida para revisión offline |
| tests/academico.local.test.ts | Pruebas de dominio y recorrido en modo demo |

## Pruebas y alcance

Se ejecutaron 16 pruebas automatizadas del modo local (todas pasaron), la comprobación estricta de tipos del dominio académico y la compilación Vite del frontend. Se validaron los Excel por apertura con un lector XLSX y los PDF por extracción de texto. Se añadió un caso a la suite Fastify/PostgreSQL; no se ejecutó esa suite en este entorno porque faltan sus dependencias y una BD local migrada. La inspección automatizada en navegador de la vista compilada fue bloqueada por las políticas del entorno, por lo que no se afirma que se haya realizado un E2E visual.

La versión es una integración local funcional de alcance MVP. Los simuladores complementarios son representaciones didácticas, no un trasplante íntegro de la mesa QUIMI-K ni un software de laboratorio validado. En el explorador 3D se utilizan geometrías predefinidas proyectadas en pantalla, sin descargar modelos externos. La estructura curricular determina el orden de presentación, no bloquea unidades automáticamente. La calificación se deriva de la evidencia; antes de utilizarla para evaluación escolar oficial es necesaria una revisión de la integridad de los eventos de cliente, un piloto docente y pruebas del entorno real. No se sincroniza con una base de datos remota al usar la demo.

Se reconstruyeron los archivos fuente del repositorio y parte de la documentación textual, no todos los binarios de documentación/presentaciones ni archivos auxiliares de herramientas. Los originales permanecen en GitHub. Los diagramas/métricas y entregables FD del proyecto original no fueron regenerados para esta versión.

### Revisión posterior

El botón Ver ahora abre un diálogo accesible visible aunque la tabla sea larga. Para conservar los datos locales anteriores, sustituye el HTML por el actualizado en la misma ubicación y con el mismo nombre, utilizando el mismo navegador. No se borraron claves de almacenamiento ni publicaciones previas.

## Informe al director por correo

En **Espacio docente → Seguimiento y reportes → Enviar informe al director**, el docente escribe el correo del director y elige un aula o todas. El director recibe un correo con:

- un resumen general (promedio, entregas, aprobados y distribución AD/A/B/C);
- los puntos débiles (actividades y temas con promedio bajo, preguntas con más errores, baja participación) y las fortalezas;
- el rendimiento por aula, los estudiantes en riesgo y los destacados;
- las tablas por actividad y por estudiante;
- un CSV adjunto con todas las notas, que se abre en Excel.

**Verificación del correo:** se comprueba el formato, que el dominio exista y que tenga servidor de correo (registro MX). También se avisa cuando el dominio parece mal escrito (`gmial.com` → `gmail.com`). Ningún proveedor (Gmail, Outlook…) permite confirmar que un buzón concreto exista antes de enviar. Si la cuenta no existe y el servidor la rechaza durante el envío, el docente ve ese error.

### Configuración en el VPS (`backend/.env`)

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=auto
SMTP_USER=cuenta-del-colegio@gmail.com
SMTP_PASS=<contraseña de aplicación de 16 letras>
SMTP_FROM="Plataforma de Química <cuenta-del-colegio@gmail.com>"
```

- **Gmail:** activa la verificación en dos pasos y crea una *contraseña de aplicación* en https://myaccount.google.com/apppasswords. La contraseña normal de la cuenta no funciona.
- **Puertos:** usa 587 o 465. Muchos VPS (DigitalOcean, Hetzner, AWS, Contabo…) bloquean el puerto 25 de salida.
- **Volumen alto o dominio propio:** usa Brevo, SendGrid, Amazon SES o Mailgun, con los registros SPF y DKIM de tu dominio para que el correo no caiga en spam.
- Sin `SMTP_HOST`, el botón responde que el envío no está configurado. En la demo sin servidor, el botón abre el programa de correo del docente con el resumen y descarga el CSV para adjuntarlo.
- Cada docente puede enviar hasta 5 informes cada 10 minutos.
