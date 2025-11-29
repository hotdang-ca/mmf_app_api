# MMF App API

A Next.js-based API for managing Manitoba Metis Federation (MMF) citizen services, including authentication, profile management, local memberships, document requests, and citizenship cards.

## Table of Contents

- [Getting Started](#getting-started)
- [Authentication](#authentication)
- [API Endpoints](#api-endpoints)
  - [Authentication Endpoints](#authentication-endpoints)
  - [User Profile Endpoints](#user-profile-endpoints)
  - [Request Endpoints](#request-endpoints)
  - [Local Endpoints](#local-endpoints)
  - [Webhook Endpoints](#webhook-endpoints)
- [Data Models](#data-models)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm, yarn, pnpm, or bun

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file with the following variables:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-jwt-secret"
WEBHOOK_API_KEY="your-webhook-api-key"
```

### Running the Development Server

```bash
npm run dev
```

The API will be available at [http://localhost:3000](http://localhost:3000).
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## API Documentation

Interactive API documentation is available at [http://localhost:3000/api-docs](http://localhost:3000/api-docs) when running the development server.

The API documentation is generated from:
- **OpenAPI Spec**: Static specification file at `/public/openapi.json`
- **JSDoc Comments**: Inline documentation in route files using `@swagger` tags

You can test all endpoints directly in the Swagger UI interface.

---

### Database Setup

```bash
npx prisma migrate dev
npx prisma generate
```

## Authentication

Most endpoints require authentication via JWT token. Include the token in the `Authorization` header:

```
Authorization: Bearer <your-jwt-token>
```

Webhook endpoints require an API key in the `x-api-key` header:

```
x-api-key: <your-webhook-api-key>
```

---

## API Endpoints

### Authentication Endpoints

#### Register User

**POST** `/api/auth/register`

Creates a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Success Response (201):**
```json
{
  "id": "uuid",
  "email": "user@example.com"
}
```

**Error Responses:**
- `400` - Email and password are required
- `400` - User already exists
- `500` - Internal server error

---

#### Login User

**POST** `/api/auth/login`

Authenticates a user and returns a JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Success Response (200):**
```json
{
  "token": "jwt-token-string"
}
```

**Error Responses:**
- `400` - Email and password are required
- `401` - Invalid credentials
- `500` - Internal server error

---

### User Profile Endpoints

#### Get User Profile

**GET** `/api/user/profile`

Retrieves the authenticated user's profile, citizenship, requested documents, and roles.

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "id": "uuid",
  "userId": "uuid",
  "firstName": "John",
  "lastName": "Doe",
  "citizenshipNumber": "12345",
  "address": "123 Main St",
  "city": "Winnipeg",
  "province": "MB",
  "postalCode": "R3C 1A1",
  "phone": "204-555-0100",
  "altPhone": "204-555-0101",
  "citizenship": {
    "id": "uuid",
    "userId": "uuid",
    "citizenshipNumber": "12345",
    "photoUrl": "https://example.com/photo.jpg",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "requestedDocuments": [
    {
      "id": "uuid",
      "userId": "uuid",
      "localId": "uuid",
      "documentId": "uuid",
      "documentUrl": "https://example.com/document.pdf",
      "document": {
        "id": "uuid",
        "title": "Document Title",
        "postDate": "2024-01-01T00:00:00.000Z"
      },
      "local": {
        "id": "uuid",
        "name": "Local Name"
      }
    }
  ],
  "roles": [
    {
      "id": "uuid",
      "userId": "uuid",
      "localId": "uuid",
      "title": "President",
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": null,
      "local": {
        "id": "uuid",
        "name": "Local Name"
      }
    }
  ]
}
```

**Error Responses:**
- `401` - Unauthorized
- `404` - User not found
- `500` - Internal server error

---

#### Update User Profile

**PUT** `/api/user/profile`

Updates the authenticated user's profile information.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "citizenshipNumber": "12345",
  "address": "123 Main St",
  "city": "Winnipeg",
  "province": "MB",
  "postalCode": "R3C 1A1",
  "phone": "204-555-0100",
  "altPhone": "204-555-0101"
}
```

**Success Response (200):**
```json
{
  "id": "uuid",
  "userId": "uuid",
  "firstName": "John",
  "lastName": "Doe",
  "citizenshipNumber": "12345",
  "address": "123 Main St",
  "city": "Winnipeg",
  "province": "MB",
  "postalCode": "R3C 1A1",
  "phone": "204-555-0100",
  "altPhone": "204-555-0101",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

**Error Responses:**
- `400` - First Name and Last Name are required
- `401` - Unauthorized
- `500` - Internal server error

---

### Request Endpoints

#### Get All User Requests

**GET** `/api/requests`

Retrieves all requests for the authenticated user, ordered by creation date (newest first).

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
[
  {
    "id": "uuid",
    "userId": "uuid",
    "type": "CITIZENSHIP_CARD",
    "status": "PENDING",
    "payload": null,
    "result": null,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

**Error Responses:**
- `401` - Unauthorized
- `500` - Internal server error

---

#### Get Single Request

**GET** `/api/requests/[id]`

Retrieves a specific request by ID. Users can only access their own requests.

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "id": "uuid",
  "userId": "uuid",
  "type": "LOCAL_MEMBERSHIP",
  "status": "APPROVED",
  "payload": "{\"localId\":\"uuid\",\"localName\":\"Local Name\"}",
  "result": "{\"role\":{\"title\":\"Member\",\"startDate\":\"2024-01-01\"}}",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

**Error Responses:**
- `401` - Unauthorized
- `403` - Forbidden (not user's request)
- `404` - Request not found
- `500` - Internal server error

---

#### Request Citizenship Card

**POST** `/api/requests/citizenship-card`

Creates a request for a citizenship card. Only one pending request is allowed per user.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
None required.

**Success Response (201):**
```json
{
  "message": "Citizenship card request queued. This process may take a few days.",
  "request": {
    "id": "uuid",
    "userId": "uuid",
    "type": "CITIZENSHIP_CARD",
    "status": "PENDING",
    "payload": null,
    "result": null,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Responses:**
- `400` - A pending citizenship card request already exists
- `401` - Unauthorized
- `500` - Internal server error

---

#### Request Local Membership

**POST** `/api/requests/join-local`

Creates a request to join a local.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "localId": "uuid"
}
```

**Success Response (201):**
```json
{
  "message": "Local membership request queued.",
  "request": {
    "id": "uuid",
    "userId": "uuid",
    "type": "LOCAL_MEMBERSHIP",
    "status": "PENDING",
    "payload": "{\"localId\":\"uuid\",\"localName\":\"Local Name\"}",
    "result": null,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Responses:**
- `400` - Local ID is required
- `401` - Unauthorized
- `404` - Local not found
- `500` - Internal server error

---

#### Request Document

**POST** `/api/requests/document`

Creates a request for a specific document.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "documentId": "uuid"
}
```

**Success Response (201):**
```json
{
  "message": "Document request queued.",
  "request": {
    "id": "uuid",
    "userId": "uuid",
    "type": "DOCUMENT",
    "status": "PENDING",
    "payload": "{\"documentId\":\"uuid\"}",
    "result": null,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Responses:**
- `400` - Document ID is required
- `401` - Unauthorized
- `500` - Internal server error

---

### Local Endpoints

#### Get All Locals

**GET** `/api/locals`

Retrieves all available locals.

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
[
  {
    "id": "uuid",
    "name": "Local Name"
  }
]
```

**Error Responses:**
- `401` - Unauthorized
- `500` - Internal server error

---

#### Get Local Documents

**GET** `/api/locals/[localId]/documents`

Retrieves all documents for a specific local, ordered by post date (newest first).

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
[
  {
    "id": "uuid",
    "localId": "uuid",
    "title": "Document Title",
    "postDate": "2024-01-01T00:00:00.000Z",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

**Error Responses:**
- `401` - Unauthorized
- `500` - Internal server error

---

### Webhook Endpoints

> **Note:** Webhook endpoints are intended for administrative/backend use and require API key authentication.

#### Get Pending Requests

**GET** `/api/webhooks/pending`

Retrieves all pending requests with user information.

**Headers:**
```
x-api-key: <webhook-api-key>
```

**Success Response (200):**
```json
[
  {
    "id": "uuid",
    "userId": "uuid",
    "type": "CITIZENSHIP_CARD",
    "status": "PENDING",
    "payload": null,
    "result": null,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "user": {
      "email": "user@example.com",
      "profile": {
        "firstName": "John",
        "lastName": "Doe",
        "citizenshipNumber": "12345",
        "address": "123 Main St",
        "city": "Winnipeg",
        "province": "MB",
        "postalCode": "R3C 1A1",
        "phone": "204-555-0100",
        "altPhone": "204-555-0101"
      }
    }
  }
]
```

**Error Responses:**
- `401` - Unauthorized (invalid API key)
- `500` - Internal server error

---

#### Fulfill Request

**POST** `/api/webhooks/fulfill`

Approves or denies a request and performs associated actions (e.g., creating memberships, citizenship records, or document access).

**Headers:**
```
x-api-key: <webhook-api-key>
```

**Request Body:**
```json
{
  "requestId": "uuid",
  "status": "APPROVED",
  "result": {
    "citizenshipNumber": "12345",
    "photoUrl": "https://example.com/photo.jpg"
  }
}
```

**Request Body Examples by Type:**

**Citizenship Card Approval:**
```json
{
  "requestId": "uuid",
  "status": "APPROVED",
  "result": {
    "citizenshipNumber": "12345",
    "photoUrl": "https://example.com/photo.jpg"
  }
}
```

**Local Membership Approval:**
```json
{
  "requestId": "uuid",
  "status": "APPROVED",
  "result": {
    "role": {
      "title": "Member",
      "startDate": "2024-01-01",
      "endDate": null
    }
  }
}
```

**Document Request Approval:**
```json
{
  "requestId": "uuid",
  "status": "APPROVED",
  "result": {
    "document": {
      "localId": "uuid",
      "documentId": "uuid",
      "documentUrl": "https://example.com/document.pdf"
    }
  }
}
```

**Denial:**
```json
{
  "requestId": "uuid",
  "status": "DENIED",
  "result": {
    "reason": "Incomplete information"
  }
}
```

**Success Response (200):**
```json
{
  "id": "uuid",
  "userId": "uuid",
  "type": "CITIZENSHIP_CARD",
  "status": "APPROVED",
  "payload": null,
  "result": "{\"citizenshipNumber\":\"12345\",\"photoUrl\":\"https://example.com/photo.jpg\"}",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

**Error Responses:**
- `400` - requestId, status, and result are required
- `400` - Status must be APPROVED or DENIED
- `400` - Request has already been fulfilled
- `401` - Unauthorized (invalid API key)
- `404` - Request not found
- `500` - Internal server error

---

#### Post Document

**POST** `/api/webhooks/documents`

Creates a new document for a local.

**Headers:**
```
x-api-key: <webhook-api-key>
```

**Request Body:**
```json
{
  "localId": "uuid",
  "title": "Document Title",
  "postDate": "2024-01-01T00:00:00.000Z"
}
```

**Success Response (201):**
```json
{
  "id": "uuid",
  "localId": "uuid",
  "title": "Document Title",
  "postDate": "2024-01-01T00:00:00.000Z",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

**Error Responses:**
- `400` - localId, title, and postDate are required
- `401` - Unauthorized (invalid API key)
- `404` - Local not found
- `500` - Internal server error

---

## Data Models

### Request Types

- `CITIZENSHIP_CARD` - Request for a citizenship card
- `LOCAL_MEMBERSHIP` - Request to join a local
- `DOCUMENT` - Request for a specific document

### Request Status

- `PENDING` - Request is awaiting processing
- `APPROVED` - Request has been approved
- `DENIED` - Request has been denied

### Profile Fields

- `firstName` (required)
- `lastName` (required)
- `citizenshipNumber` (optional)
- `address` (optional)
- `city` (optional)
- `province` (optional)
- `postalCode` (optional)
- `phone` (optional)
- `altPhone` (optional)

---

## License

This project is proprietary to the Manitoba Metis Federation.
