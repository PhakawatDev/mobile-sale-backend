# Mobile Sale Backend

A Node.js/Express REST API for managing mobile phone inventory, sales, repairs, and supporting company administration. Data persistence is handled through Prisma ORM with a MongoDB data source, and JSON Web Tokens (JWT) provide authentication utilities for user sessions.

## Features

- **User management** – create, update, soft-delete, and authenticate administrative users with JWT-secured endpoints.
- **Inventory tracking** – register incoming devices, update their details, soft delete stock, and export filtered results to Excel files.
- **Sales workflow** – reserve in-stock products, confirm payments, retrieve histories, and compute yearly dashboard metrics.
- **Repair/service logging** – track repair jobs with pricing, remarks, and payment dates.
- **Company profile storage** – maintain a single company record with contact and tax information.

## Tech Stack

- Node.js & Express 5
- Prisma Client (MongoDB provider)
- JSON Web Token authentication
- XLSX export for reporting
- Dockerfile for containerized deployments

## Prerequisites

- Node.js 18+
- npm 9+
- Access to a MongoDB instance

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Create an environment file** (`.env`) with the following keys:
   ```env
   DATABASE_URL="mongodb+srv://<user>:<password>@<cluster>/<database>?retryWrites=true&w=majority"
   SECRET_KEY="replace-with-strong-secret"
   PORT=3001 # optional – defaults to 3001
   ```
3. **Generate the Prisma client**
   ```bash
   npx prisma generate
   ```
4. **Push the schema to MongoDB** (creates collections if they do not exist)
   ```bash
   npx prisma db push
   ```
5. **Start the development server**
   ```bash
   npm run dev
   ```
   or start the production build:
   ```bash
   npm start
   ```
6. The API will be available at `http://localhost:3001/` by default.

## API Overview

All endpoints are prefixed with `/api`. Selected routes include:

| Area | Method | Path | Description |
| ---- | ------ | ---- | ----------- |
| User | `POST` | `/api/user/signin` | Authenticate a user and return a JWT. |
| User | `GET` | `/api/user/info` | Retrieve authenticated user details. |
| User | `POST` | `/api/user/create` | Create a new administrative user. |
| Inventory | `POST` | `/api/buy/create` | Bulk register incoming stock units. |
| Inventory | `GET` | `/api/buy/list/:page/:limit` | Paginated list of in-stock products. |
| Inventory | `POST` | `/api/buy/export` | Export selected products to an Excel file stored in `/uploads`. |
| Sales | `POST` | `/api/sell/create` | Reserve an in-stock product for sale. |
| Sales | `GET` | `/api/sell/dashboard/:year` | Get revenue, repair count, and sales totals for a year. |
| Service | `POST` | `/api/service/create` | Log a repair job. |
| Service | `GET` | `/api/service/list` | List repairs ordered by most recent payment. |
| Company | `POST` | `/api/company/create` | Create or update the company profile. |
| Company | `GET` | `/api/company/list` | Retrieve the stored company profile. |

Consult the controller files for full request/response payload shapes.

## File Storage

Generated Excel exports are written to the `uploads/` directory and served via the static route `/api/uploads/<file-name>`.

## Docker Usage

A basic Dockerfile is provided. After defining your `.env` file, you can build and run the container:

```bash
docker build -t mobile-sale-api .
docker run --rm -p 3001:3001 --env-file .env mobile-sale-api
```

Override `DATABASE_URL` directly if you prefer:

```bash
docker run --rm -p 3001:3001 -e DATABASE_URL="mongodb+srv://..." -e SECRET_KEY="..." mobile-sale-api
```

## Prisma Schema

The Prisma schema models users, company, product inventory, sales, and service records. Review `prisma/schema.prisma` for full details.

## License

This project is released under the ISC License as specified in `package.json`. Add a dedicated license file if your distribution requires one.
