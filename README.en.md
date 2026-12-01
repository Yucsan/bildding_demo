# Bildding

[Versión en español](README.md)

> **Renovating has never been so easy.** Marketplace connecting clients who want to renovate their home with verified construction professionals.

![Home](screenshots/log_cliente.png)

## What is it about?

Bildding is a web platform for managing home renovations from start to finish. It has two types of user:

- **Client**: describes the renovation they need (services, quantities in m², address, photos), gets an **instant estimate** and chooses the professional to carry it out.
- **Bidder** (professional or company): publishes services and rates, receives project requests, adjusts the quote (price increase, availability date and duration) and gets paid through the platform.

Each project moves through a status workflow, with automatic emails at each step:

```
DRAFT ─▶ PENDING_BIDDER ─▶ PENDING_CLIENT ─▶ PENDING_PAYMENT ─▶ ORDERED ─▶ IN_PROGRESS ─▶ COMPLETED
                                                                                         └▶ CANCELLED
```

| Status | Meaning |
|---|---|
| `DRAFT` | The client is preparing the project |
| `PENDING_BIDDER` | Sent to the professional, who has to review it and reply |
| `PENDING_CLIENT` | The professional has replied and the client has to accept the proposal |
| `PENDING_PAYMENT` | Proposal accepted, deposit payment pending |
| `ORDERED` | Deposit paid (initial fixed amount) |
| `IN_PROGRESS` | The client has paid the minimum percentage and work is under way |
| `COMPLETED` / `CANCELLED` | Project finished or cancelled |

A scheduled task (daily cron) sends reminders and returns projects that have been stuck in a status for too long to `DRAFT`. It also deletes abandoned drafts. The time limits are set in `application.yml`.

## Features

**Clients**
- Service catalogue by category (painting, tiling, plumbing, electricity, roofing...) with options and specifications
- Search for professionals by city, with ratings and number of completed services
- Automatic estimate based on the professional's rates, with configurable commission and VAT
- Project tracking, messages with the professional and image upload
- Payments with **Stripe** (deposit and partial payments) and **PDF** invoices
- Reviews of professionals and of the platform

**Bidders**
- Dashboard with projects filtered by status and search
- Editing of professional profile, services and rates
- Replies to requests, adjusting price, availability date and estimated duration
- Payouts through **Stripe Connect**
- **QR code** for sharing their public profile

**Platform**
- **JWT** authentication, with `CLIENT` and `BIDDER` roles (the same email can have both)
- Sign-up, password recovery and change of email or password
- Contact form protected with **reCAPTCHA**
- Document storage in **Google Drive**
- Internationalised interface (i18next) and cookie banner

## Screenshots

| | |
|---|---|
| **Login** (client or bidder) | **About us** |
| ![Login](screenshots/login.png) | ![About us](screenshots/sobre.png) |
| **Search for services and professionals** | **Project details (client)** |
| ![Services](screenshots/servicios_cliente.png) | ![Client project](screenshots/cliente.png) |
| **Bidder dashboard** | **Bidder's reply to a project** |
| ![Bidder dashboard](screenshots/panel_empresa.png) | ![Bidder reply](screenshots/detalles.png) |
| **Cards and payments** | |
| ![Payments](screenshots/cuentas_cliente.png) | |

## Stack

| Layer | Technologies |
|---|---|
| **Backend** | Java 23, Spring Boot 3.4 (Web, Data JPA, Security, Validation, Mail, Thymeleaf), JJWT, MapStruct, Lombok |
| **Database** | PostgreSQL 16 (`dbo` schema) |
| **Frontend** | React 19, React Router 7, Material UI 5 / Joy UI, i18next, Axios |
| **Integrations** | Stripe and Stripe Connect, Google Drive API, Google reCAPTCHA, SMTP, OpenHTMLtoPDF |

```
bildding/
├── src/main/java/com/marketplace/
│   ├── controller/     # REST API (auth, projects, services, payments, reviews...)
│   ├── service/        # Business logic
│   ├── entity/         # JPA entities and enums (ProjectStatus, UserRole...)
│   ├── repository/     # Spring Data JPA
│   ├── dto/ mapper/    # DTOs and MapStruct mappings
│   ├── security/       # JWT, UserDetails, filters
│   └── notification/   # Email notifications and daily scheduler
├── src/main/resources/
│   ├── application.yml # Configuration (secrets come from .env)
│   └── templates/      # Email and invoice templates
└── frontend/           # React app
```

## Running it locally

### Requirements
- JDK 23
- Maven 3.9+ (or the included `./mvnw` wrapper)
- Node.js 18+
- PostgreSQL 16 with a `bildding_db` database and its `dbo` schema. Hibernate only **validates** the schema (`ddl-auto: validate`), so the tables must already exist.

### 1. Environment variables

Secrets are **not** in the repository. Copy the templates and fill them in:

```bash
cp .env.example .env
cp frontend/.env.example frontend/.env
```

| Variable | Description |
|---|---|
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | PostgreSQL connection |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | SMTP account for emails |
| `RECAPTCHA_SECRET` | reCAPTCHA secret key |
| `JWT_SECRET` | Random Base64 string (`openssl rand -base64 64`) |
| `STRIPE_SECRET_KEY` | Stripe secret key (`sk_test_...` in development) |
| `GOOGLE_DRIVE_CREDENTIALS_PATH` | Path to the Google service account JSON (default `./config/google-credentials.json`) |
| `REACT_APP_API_URL` | API URL, for example `http://localhost:8080/bildding` |
| `REACT_APP_STRIPE_PUBLIC_KEY`, `REACT_APP_GOOGLE_API_KEY` | Public frontend keys |

Spring Boot reads the root `.env` file automatically (`spring.config.import`). You can also define the same variables in the system.

### 2. Backend

```bash
./mvnw spring-boot:run
```

The API starts at `http://localhost:8080/bildding`.

### 3. Frontend

```bash
cd frontend
npm install --legacy-peer-deps   # @mui/x-date-pickers v5 declares React <19 as a peer
npm start
```

The app opens at `http://localhost:3000`.

### Production build

```bash
cd frontend && npm run build
```

Spring Boot serves the content of `frontend/build/` as static resources.
