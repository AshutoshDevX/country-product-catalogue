# Database Schema

## Overview

The application uses PostgreSQL with Django ORM. The database is designed to maintain a global product catalogue, country-specific product configurations, and a maker-checker approval workflow.

## Entity Relationship Diagram

```mermaid
erDiagram
    COUNTRY ||--o{ USER : assigned_to
    PRODUCT ||--o{ COUNTRY_PRODUCT : configured_for
    COUNTRY ||--o{ COUNTRY_PRODUCT : contains
    COUNTRY_PRODUCT ||--o{ APPROVAL_REQUEST : has
    USER ||--o{ APPROVAL_REQUEST : creates
    USER ||--o{ APPROVAL_REQUEST : reviews
    COUNTRY_PRODUCT }o--o{ PACK_SIZE : supports
    APPROVAL_REQUEST }o--o{ PACK_SIZE : requests

    USER {
        int id PK
        string username
        string email UK
        string password
        string role
        int country_id FK
    }

    COUNTRY {
        int id PK
        string name
        string code UK
    }

    PRODUCT {
        int id PK
        string name UK
        text description
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    PACK_SIZE {
        int id PK
        string label UK
        int weight_in_grams UK
    }

    COUNTRY_PRODUCT {
        int id PK
        int product_id FK
        int country_id FK
        boolean is_available
    }

    APPROVAL_REQUEST {
        int id PK
        int country_product_id FK
        string request_type
        boolean requested_is_available
        string status
        int created_by_id FK
        int reviewed_by_id FK
        datetime reviewed_at
        text rejection_reason
        datetime created_at
        datetime updated_at
    }
```

## Tables and Responsibilities

| Table | Purpose |
|---|---|
| Country | Stores Ghana, Kenya and Uganda |
| User | Stores Super Admin and Country Admin accounts |
| Product | Stores the global product catalogue |
| PackSize | Stores the fixed pack-size master |
| CountryProduct | Stores country-specific availability and approved pack sizes |
| ApprovalRequest | Stores activation, deactivation and pack-size change requests |

## Important Relationships and Constraints

- Each Country Admin is assigned to a country.
- A product is stored once in the global catalogue.
- A product can have one country configuration per country.
- The combination of product and country is unique in CountryProduct.
- CountryProduct and PackSize have a many-to-many relationship.
- ApprovalRequest belongs to a CountryProduct.
- Approval requests record the submitting user and reviewing Super Admin.
- Pack sizes are selected from the predefined master list: 200 g, 450 g, 1 kg, 25 kg and 50 kg.

## Approval Workflow

1. Country Admin submits a request.
2. The request remains Pending until reviewed.
3. Super Admin approves or rejects it.
4. Approval updates the relevant country configuration.
5. Rejection leaves the approved country configuration unchanged.