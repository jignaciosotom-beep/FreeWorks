# FreeWorks

Sistema web de gestion y seguimiento de proyectos,
orientado a profesionales independientes y equipos de trabajo.

## Autor

- Jose Ignacio Soto Mansilla
- Ingenieria Civil Informatica
- Evaluacion: Solemne II

## Objetivo

Centralizar la gestion de clientes, proyectos, entregables,
comentarios y estados de avance mediante una interfaz web.

## Funcionalidades

- Registro de clientes y proyectos.
- Edicion de proyectos.
- Registro de entregables con archivo simulado.
- Calculo automatico del porcentaje de avance.
- Actualizacion manual del estado de proyectos.
- Registro y visualizacion de comentarios.
- Panel de indicadores.
- Busqueda de proyectos y entregables.
- Filtros por cliente, estado y prioridad.
- Notificaciones de entregables atrasados.
- Interfaz adaptable a diferentes pantallas.
- Persistencia de datos mediante SQLite.

## Tecnologias

- Angular 22.
- TypeScript.
- Python 3.13.
- Django 5.2.
- Django REST Framework.
- SQLite.
- Docker y Docker Compose.
- Nginx.
- Git.
- Vitest.

## Arquitectura

El frontend Angular consume una API REST desarrollada
con Django REST Framework. El backend administra los
modelos y la persistencia de datos mediante SQLite.

En Docker, Nginx sirve el frontend y redirige las
solicitudes de la API hacia el backend.

## Estructura del repositorio

    FreeWorks/
    |-- backend/
    |   |-- freeworks/
    |   |-- proyectos/
    |   |-- manage.py
    |   |-- requirements.txt
    |   |-- Dockerfile
    |-- frontend/
    |   |-- src/
    |   |-- package.json
    |   |-- Dockerfile
    |   |-- nginx.conf
    |-- evidencias/
    |-- compose.yaml
    |-- .gitignore
    |-- README.md

## Ejecucion con Docker

Requisitos: Docker Desktop y Docker Compose.

Desde la carpeta raiz del repositorio:

    docker compose up --build -d

Acceso a la aplicacion:

    http://localhost:8082

Acceso directo a la API:

    http://localhost:8001/api/

Consultar contenedores:

    docker compose ps

Consultar registros:

    docker compose logs

Detener la aplicacion:

    docker compose down

La base de datos se conserva en un volumen de Docker.
No utilizar docker compose down -v si se desea
conservar la informacion registrada.

Los datos de demostracion se cargan automaticamente.

## Ejecucion local en Windows

Requisitos: Python 3.13, Node.js 26, npm y Git.

### Backend

Desde la carpeta raiz:

    cd backend
    python -m venv venv
    .\venv\Scripts\Activate.ps1
    python -m pip install -r requirements.txt
    python manage.py migrate
    python manage.py cargar_demo
    python manage.py runserver

API disponible en:

    http://localhost:8000/api/

### Frontend

Abrir otra terminal desde la carpeta raiz:

    cd frontend
    npm ci
    npm start -- --proxy-config proxy.conf.json

Aplicacion disponible en:

    http://localhost:4200

## Endpoints principales

| Metodo | Endpoint | Funcion |
|---|---|---|
| GET/POST | /api/clientes/ | Gestion de clientes |
| GET/POST | /api/proyectos/ | Gestion de proyectos |
| PATCH | /api/proyectos/{id}/ | Actualizar proyecto |
| GET/POST | /api/entregables/ | Gestion de entregables |
| PATCH | /api/entregables/{id}/ | Actualizar entregable |
| GET/POST | /api/comentarios/ | Gestion de comentarios |
| GET | /api/proyectos/resumen/ | Indicadores del panel |
| GET | /api/entregables/atrasados/ | Alertas de atraso |

## Pruebas automatizadas

Backend, desde la carpeta backend:

    python manage.py test proyectos -v 2

Frontend, desde la carpeta frontend:

    npm test -- --watch=false

Resultados obtenidos durante el desarrollo:

| Componente | Pruebas aprobadas |
|---|---:|
| Backend Django | 9 de 9 |
| Aplicacion Angular | 3 de 3 |
| Servicio REST Angular | 7 de 7 |
| Total | 19 de 19 |

Tambien se verificaron manualmente los formularios,
filtros, busqueda, progreso, comentarios, integracion
entre contenedores y persistencia de datos.

## Control de versiones

Se utilizo Git con una rama principal main y ramas
feature para implementar funcionalidades, pruebas,
contenedores y documentacion.

El historial registra los avances incrementales
del desarrollo.

## Seguridad y alcance

El sistema corresponde a un MVP academico de
ejecucion local. No requiere credenciales reales.

La clave de Django puede configurarse mediante
la variable de entorno DJANGO_SECRET_KEY.

Los archivos de entorno, bases de datos y
dependencias locales se excluyen mediante .gitignore.

Para un despliegue en produccion se requiere
desactivar DEBUG, implementar autenticacion,
autorizacion y configurar HTTPS.

## Evidencias

La carpeta evidencias contiene las capturas
del funcionamiento y las pruebas realizadas.

## Conclusion

FreeWorks integra una interfaz Angular con una API
REST en Django, permitiendo gestionar proyectos
y entregables desde un panel centralizado.

La solucion incorpora validaciones, pruebas
automatizadas, control de versiones y ejecucion
reproducible mediante Docker Compose.
