# ProductHub – Country-Wise Product Catalogue Management System

A full-stack product catalogue management application built using React, Django REST Framework and PostgreSQL. It supports centralized product management, country-specific product availability, pack-size configuration and a maker-checker approval workflow.

## Features

### Authentication and Authorization
- JWT-based authentication.
- Super Admin and Country Admin roles.
- Role-based access control enforced by the backend.
- Country Admin accounts are assigned to specific countries.

### Product Management
- Create, view, update and delete global products.
- Maintain a centralized product catalogue.
- Manage product activation status.

### Country-Wise Catalogue
- Supports Ghana, Kenya and Uganda.
- Configure product availability independently for each country.
- Configure country-specific pack sizes.
- Fixed pack-size master: 200 g, 450 g, 1 kg, 25 kg and 50 kg.

### Maker-Checker Workflow
- Country Admins submit activation, deactivation and pack-size change requests.
- Super Admin reviews and approves or rejects requests.
- Approved requests update the country catalogue.
- Pending and rejected requests do not modify the approved configuration.

### Public Catalogue
- Browse products without logging in.
- Select a country to view its available products.
- View approved country-specific pack sizes.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Python, Django |
| API | Django REST Framework |
| Authentication | JWT, Simple JWT |
| Database | PostgreSQL |
| ORM | Django ORM |
| HTTP Client | Axios |

## Project Structure

```text

country-product-catalogue/
├── backend/
│   ├── accounts/
│   ├── approvals/
│   ├── catalogue/
│   ├── countries/
│   ├── config/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   └── pages/
│   └── package.json
│
├── docs/
│   └── database-schema.md
│
├── screenshots/
│   ├── 01-public-catalogue.png
│   ├── 02-login.png
│   ├── 03-super-admin-dashboard.png
│   ├── 04-product-management.png
│   ├── 05-approval-management.png
│   └── 06-country-admin-dashboard.png
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Python 3.10+
- Node.js and npm
- PostgreSQL

### 1. Clone the repository

```bash
git clone https://github.com/AshutoshDevX/country-product-catalogue
cd country-product-catalogue
```

### 2. Backend setup

```bash
cd backend

python -m venv venv
```

Activate the virtual environment.

Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside `backend/`:

```env
SECRET_KEY=your_django_secret_key
DEBUG=True

DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_HOST=localhost
DB_PORT=5432
```

Create the PostgreSQL database before running migrations.

```bash
python manage.py makemigrations
python manage.py migrate
python manage.py runserver
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, normally:

```text
http://localhost:5173
```

## User Roles

### Super Admin
- Manage global products.
- View all approval requests.
- Approve or reject Country Admin requests.
- Manage the global catalogue.

### Country Admin
- View global products.
- View their assigned country's configuration.
- Submit product activation and deactivation requests.
- Request pack-size changes.
- View their submitted request history.

## Supported Countries

| Country | Code |
|---|---|
| Ghana | GH |
| Kenya | KE |
| Uganda | UG |

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login/` | User login |
| GET | `/api/products/` | List global products |
| POST | `/api/products/` | Create product |
| GET | `/api/products/my-country/` | Country Admin catalogue |
| GET | `/api/products/public/?country=GH` | Public country catalogue |
| POST | `/api/approvals/requests/` | Submit approval request |
| GET | `/api/approvals/requests/all/` | List all requests |
| GET | `/api/approvals/requests/mine/` | List own requests |
| POST | `/api/approvals/requests/{id}/review/` | Approve or reject request |


## Database Schema

The database schema and Entity Relationship Diagram are available here:

[View Database Schema](docs/database-schema.md)

All protected endpoints require a valid JWT access token and the appropriate role.

## Application Screenshots

### 1. Public Catalogue
![Public Catalogue](screenshots/01-public-catalogue.png)

### 2. Login Page
![Login Page](screenshots/02-login.png)

### 3. Super Admin Dashboard
![Super Admin Dashboard](screenshots/03-super-admin-dashboard.png)

### 4. Product Management
![Product Management](screenshots/04-product-management.png)

### 5. Approval Management
![Approval Management](screenshots/05-approval-management.png)

### 6. Country Admin Dashboard
![Country Admin Dashboard](screenshots/06-country-admin-dashboard.png)

- Public Catalogue
- Login Page
- Super Admin Dashboard
- Product Management
- Approval Management
- Country Admin Dashboard
- Country Admin Request History

## Security

- Passwords are handled through Django's password hashing.
- JWT authentication protects private API endpoints.
- Role-based permissions are enforced on the backend.
- Sensitive configuration is stored in environment variables.
- Environment files and virtual environments are excluded from Git.

## Future Improvements

- Pagination and advanced filtering.
- Automated backend and frontend tests.
- Docker-based deployment.
- Audit logs for approval activities.

**ProductHub – Country-Wise Product Catalogue Management System**
