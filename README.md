# Bildding

[English version](README.en.md)

> **Reformar nunca fue tan fácil.** Marketplace que conecta a clientes que quieren reformar su casa con profesionales de la construcción verificados.

![Inicio](screenshots/log_cliente.png)

## ¿De qué va el proyecto?

Bildding es una plataforma web para gestionar reformas del hogar de principio a fin. Tiene dos tipos de usuario:

- **Cliente**: describe la reforma que necesita (servicios, cantidades en m², dirección, fotos), recibe un **presupuesto estimado al instante** y elige al profesional que quiere que la haga.
- **Bidder** (profesional o empresa): publica sus servicios y tarifas, recibe solicitudes de proyectos, ajusta el presupuesto (incremento de precio, fecha de disponibilidad y duración) y cobra a través de la plataforma.

Cada proyecto avanza por un flujo de estados, con avisos por correo automáticos en cada paso:

```
DRAFT ─▶ PENDING_BIDDER ─▶ PENDING_CLIENT ─▶ PENDING_PAYMENT ─▶ ORDERED ─▶ IN_PROGRESS ─▶ COMPLETED
                                                                                         └▶ CANCELLED
```

| Estado | Qué significa |
|---|---|
| `DRAFT` | El cliente está preparando el proyecto |
| `PENDING_BIDDER` | Enviado al profesional, que tiene que revisarlo y responder |
| `PENDING_CLIENT` | El profesional ha respondido y el cliente tiene que aceptar la propuesta |
| `PENDING_PAYMENT` | Propuesta aceptada, falta pagar la reserva |
| `ORDERED` | Reserva pagada (importe fijo inicial) |
| `IN_PROGRESS` | El cliente ha pagado el porcentaje mínimo y la obra está en marcha |
| `COMPLETED` / `CANCELLED` | Proyecto terminado o cancelado |

Una tarea programada (cron diario) envía recordatorios y devuelve a `DRAFT` los proyectos que llevan demasiado tiempo parados en algún estado. También borra los borradores abandonados. Los plazos se configuran en `application.yml`.

## Funcionalidades

**Clientes**
- Catálogo de servicios por categorías (pintura, azulejos, fontanería, electricidad, cubiertas...) con sus opciones y especificaciones
- Búsqueda de profesionales por ciudad, con valoraciones y número de servicios completados
- Presupuesto estimado automático a partir de las tarifas del profesional, con comisión e IVA configurables
- Seguimiento del proyecto, mensajes con el profesional y subida de imágenes
- Pagos con **Stripe** (reserva y pagos parciales) y facturas en **PDF**
- Valoraciones de profesionales y de la plataforma

**Bidders**
- Panel con los proyectos filtrados por estado y buscador
- Edición del perfil profesional, de los servicios y de las tarifas
- Respuesta a solicitudes con reajuste de precio, fecha de disponibilidad y duración estimada
- Cobros mediante **Stripe Connect**
- **Código QR** para compartir su perfil público

**Plataforma**
- Autenticación con **JWT**, con roles `CLIENT` y `BIDDER` (el mismo email puede tener los dos roles)
- Registro, recuperación de contraseña y cambio de email o contraseña
- Formulario de contacto protegido con **reCAPTCHA**
- Almacenamiento de documentos en **Google Drive**
- Interfaz internacionalizada (i18next) y banner de cookies

## Capturas

| | |
|---|---|
| **Inicio de sesión** (cliente o bidder) | **Sobre nosotros** |
| ![Login](screenshots/login.png) | ![Sobre nosotros](screenshots/sobre.png) |
| **Búsqueda de servicios y profesionales** | **Detalle de proyecto (cliente)** |
| ![Servicios](screenshots/servicios_cliente.png) | ![Proyecto cliente](screenshots/cliente.png) |
| **Panel del bidder** | **Respuesta del bidder a un proyecto** |
| ![Panel bidder](screenshots/panel_empresa.png) | ![Respuesta bidder](screenshots/detalles.png) |
| **Tarjetas y pagos** | |
| ![Pagos](screenshots/cuentas_cliente.png) | |

## Stack

| Capa | Tecnologías |
|---|---|
| **Backend** | Java 23, Spring Boot 3.4 (Web, Data JPA, Security, Validation, Mail, Thymeleaf), JJWT, MapStruct, Lombok |
| **Base de datos** | PostgreSQL 16 (esquema `dbo`) |
| **Frontend** | React 19, React Router 7, Material UI 5 / Joy UI, i18next, Axios |
| **Integraciones** | Stripe y Stripe Connect, Google Drive API, Google reCAPTCHA, SMTP, OpenHTMLtoPDF |

```
bildding/
├── src/main/java/com/marketplace/
│   ├── controller/     # API REST (auth, projects, services, payments, reviews...)
│   ├── service/        # Lógica de negocio
│   ├── entity/         # Entidades JPA y enums (ProjectStatus, UserRole...)
│   ├── repository/     # Spring Data JPA
│   ├── dto/ mapper/    # DTOs y mapeos MapStruct
│   ├── security/       # JWT, UserDetails, filtros
│   └── notification/   # Notificaciones por email y scheduler diario
├── src/main/resources/
│   ├── application.yml # Configuración (los secretos vienen del .env)
│   └── templates/      # Plantillas de email y facturas
└── frontend/           # Aplicación React
```

## Puesta en marcha en local

### Requisitos
- JDK 23
- Maven 3.9+ (o el wrapper `./mvnw` incluido)
- Node.js 18+
- PostgreSQL 16 con una base de datos `bildding_db` y su esquema `dbo`. Hibernate solo **valida** el esquema (`ddl-auto: validate`), así que la base de datos tiene que tener ya las tablas creadas.

### 1. Variables de entorno

Los secretos **no** están en el repositorio. Copia las plantillas y rellénalas:

```bash
cp .env.example .env
cp frontend/.env.example frontend/.env
```

| Variable | Descripción |
|---|---|
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | Conexión a PostgreSQL |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | Cuenta SMTP para los correos |
| `RECAPTCHA_SECRET` | Clave secreta de reCAPTCHA |
| `JWT_SECRET` | Cadena aleatoria en Base64 (`openssl rand -base64 64`) |
| `STRIPE_SECRET_KEY` | Clave secreta de Stripe (`sk_test_...` en desarrollo) |
| `GOOGLE_DRIVE_CREDENTIALS_PATH` | Ruta al JSON de la cuenta de servicio de Google (por defecto `./config/google-credentials.json`) |
| `REACT_APP_API_URL` | URL de la API, por ejemplo `http://localhost:8080/bildding` |
| `REACT_APP_STRIPE_PUBLIC_KEY`, `REACT_APP_GOOGLE_API_KEY` | Claves públicas del frontend |

Spring Boot lee el fichero `.env` de la raíz automáticamente (`spring.config.import`). También puedes definir las mismas variables en el sistema.

### 2. Backend

```bash
./mvnw spring-boot:run
```

La API arranca en `http://localhost:8080/bildding`.

### 3. Frontend

```bash
cd frontend
npm install --legacy-peer-deps   # @mui/x-date-pickers v5 declara React <19 como peer
npm start
```

La aplicación se abre en `http://localhost:3000`.

### Build de producción

```bash
cd frontend && npm run build
```

Spring Boot sirve el contenido de `frontend/build/` como recursos estáticos.
