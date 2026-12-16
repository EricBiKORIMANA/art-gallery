# Art Gallery Management

A full-stack application for managing artists, curators, exhibition halls, art styles, exhibition bookings, and displayed artworks.

## Overview

This project combines a Spring Boot REST API with a React frontend. The system supports the complete exhibition workflow, from proposing a booking through acceptance and exhibition, as well as artist, curator, hall, and art-style management.

**Repository:** [EricBiKORIMANA/art-gallery](https://github.com/EricBiKORIMANA/art-gallery)

## Features

- Artist, curator, exhibition hall, art style, and displayed artwork management
- Exhibition booking creation, filtering, pagination, and status transitions
- Dashboard and booking-status statistics
- Hall reassignment and curator art-style assignment
- Artist and curator relationship reports
- Role-aware React interface for `ADMIN`, `CURATOR`, and `ARTIST` users
- JWT authentication support and local demo authentication
- Backend and frontend test suites

## Technology Stack

### Backend

- Java 21
- Spring Boot 4.1.1
- Spring Data JPA
- Spring Security
- JJWT
- PostgreSQL
- Maven
- JaCoCo

### Frontend

- React 18
- React Router
- Axios
- Tailwind CSS 4
- Vite 5
- Vitest and Testing Library

## Project Structure

```text
art-gallery/
├── backend/
│   ├── src/main/java/com/kigali/gallery/
│   │   ├── controller/
│   │   ├── model/
│   │   ├── repository/
│   │   ├── service/
│   │   └── security/
│   ├── src/main/resources/application.properties
│   └── pom.xml
└── frontend/
    ├── src/
    │   ├── auth/
    │   ├── components/
    │   ├── pages/
    │   └── test/
    ├── package.json
    └── vite.config.js
```

## Prerequisites

- Java 21 or later
- PostgreSQL
- Node.js and npm
- Git

## Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE art_gallery;
```

The backend defaults to:

- Host: `localhost`
- Port: `5432`
- Database: `art_gallery`
- Username: `postgres`
- Password: `postgres`

Update `backend/src/main/resources/application.properties` if your PostgreSQL credentials differ:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/art_gallery
spring.datasource.username=postgres
spring.datasource.password=your_password
spring.jpa.hibernate.ddl-auto=update
server.port=8000
```

The application can also read the JWT secret from `JWT_SECRET`:

```bash
export JWT_SECRET='replace-with-a-long-random-secret'
```

## Running the Project

### 1. Start the backend

```bash
cd backend
./mvnw spring-boot:run
```

On Windows:

```bash
cd backend
mvnw.cmd spring-boot:run
```

The API is available at `http://localhost:8000`.

### 2. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite forwards `/api` requests to `http://localhost:8000`.

## Demo Accounts

Local demo authentication is enabled by default:

| Role    | Username    | Password       | Artist code  |
| ------- | ----------- | -------------- | ------------ |
| Admin   | `admin`   | `admin123`   | —           |
| Curator | `curator` | `curator123` | —           |
| Artist  | `artist`  | `artist123`  | `ART-0088` |

Demo accounts control the visible interface only. They do not replace backend authorization when the API is called directly.

## Authentication Modes

The frontend supports two authentication modes:

- `local` — browser-only demo accounts
- `api` — JWT login through `POST /api/auth/login`

For API mode, create `frontend/.env`:

```env
VITE_AUTH_MODE=api
VITE_API_URL=http://localhost:8000
```

The API mode sends the returned token as `Authorization: Bearer <token>` on requests.

## Core API Areas

| Area                | Example endpoints                                                                                          |
| ------------------- | ---------------------------------------------------------------------------------------------------------- |
| Artists             | `/api/artists`, `/api/artists/by-last-name`, `/api/artists/of-curator/{curatorId}`                   |
| Curators            | `/api/curators`, `/api/curators/by-art-style`, `/api/curators/{id}/art-styles/{styleId}`             |
| Art styles          | `/api/art-styles`, `/api/art-styles/unused`                                                            |
| Exhibition halls    | `/api/exhibition-halls`, `/api/exhibition-halls/free`                                                  |
| Exhibition bookings | `/api/exhibition-bookings`, `/api/exhibition-bookings/by-status`, `/api/exhibition-bookings/between` |
| Displayed artworks  | `/api/displayed-artworks/save`, `/api/displayed-artworks/artist/{artistCode}`                          |
| Dashboard           | `/api/dashboard/summary`, `/api/exhibition-bookings/stats/by-status`                                   |

CRUD routes are also available for the domain entities, such as `/api/{entity}/save`, `/api/{entity}/all`, `/api/{entity}/{id}`, `/api/{entity}/update/{id}`, and `/api/{entity}/delete/{id}`.

## Booking Status Workflow

```text
PROPOSED -> ACCEPTED -> EXHIBITED
       \-> DECLINED
```

Bookings are validated for dates and conflicts before creation. Status changes follow the configured state-machine rules.

## Tests

### Backend

```bash
cd backend
mvn test
```

The Maven test run also generates a JaCoCo coverage report at `backend/target/site/jacoco/index.html`.

### Frontend

```bash
cd frontend
npm run test:run
```

For interactive Vitest watch mode:

```bash
npm test
```

## Production Build

### Backend

```bash
cd backend
mvn clean package
java -jar target/gallery-0.0.1-SNAPSHOT.jar
```

### Frontend

```bash
cd frontend
npm run build
npm run preview
```

Configure `VITE_API_URL` for a deployed frontend and enable the corresponding backend CORS origins.

## Author

**Eric BIKORIMANA**
Student ID: 27928
Course: Web Technology and Internet (INSY 8322)
Institution: Adventist University of Central Africa (AUCA)
