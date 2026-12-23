# Kestrel Goods

Kestrel Goods is a responsive full-stack shopping storefront built with React, TypeScript, Vite, Express, and Tailwind CSS. The application uses a server-side REST API to load products and manage an in-process shopping cart.

## Features

- Browse a curated product catalog from the DummyJSON product database
- Search products by title, brand, category, or keyword
- Filter products by category and sort the catalog
- View product details, ratings, reviews, stock, shipping, and return information
- Add products to the cart and update or remove quantities
- View live cart totals, estimated tax, shipping, and free-shipping progress
- Use hash-based navigation for Home, Products, and Cart pages
- Responsive desktop and mobile interface with loading, empty, and error states

## Technology Stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS 4 |
| Backend | Node.js, Express |
| Product data | DummyJSON REST API |
| Icons | Lucide React |

## Project Structure

```text
src/
  components/       Reusable React interface components
  pages/            Home, Products, and Cart views
  services/         Centralized frontend API client
  types/            Shared TypeScript interfaces
server/
  controllers/      HTTP request handlers
  routes/           Express product and cart routes
  services/         DummyJSON upstream integration
  data/             In-memory cart store
server.ts           Development and production server entry point
```

## Prerequisites

- Node.js 18 or newer
- npm
- Internet access for DummyJSON product data

## Run Locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Open `http://localhost:3000`.

The development server runs Vite middleware and the Express API on the same origin.

## Optional Environment Variables

Create a `.env` file in the project root if you need to override the defaults:

```env
PORT=3000
DUMMYJSON_BASE_URL=https://dummyjson.com
```

- `PORT` changes the HTTP server port.
- `DUMMYJSON_BASE_URL` is optional and must resolve to `https://dummyjson.com` for security allow-list reasons.

No Gemini API key is required for this application.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run the React app and Express API in development mode |
| `npm run build` | Create a production build in `dist/` |
| `npm start` | Start the server |
| `npm run preview` | Preview the Vite build |
| `npm run lint` | Run TypeScript type checking |

For a production build:

```bash
npm run build
```

On Windows PowerShell:

```powershell
$env:NODE_ENV="production"
npm start
```

## REST API

### Product routes

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/products` | List products; supports `limit` and `skip` query parameters |
| `GET` | `/products/search?q=phone` | Search products |
| `GET` | `/products/:id` | Get a product by ID |

### Cart routes

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/cart` | Get cart items and summary |
| `GET` | `/cart/summary` | Get calculated cart totals |
| `POST` | `/cart` | Add a product; body: `{ "productId": 1, "quantity": 1 }` |
| `PUT` | `/cart/:id` | Update quantity; body: `{ "quantity": 2 }` |
| `DELETE` | `/cart/:id` | Remove one product |
| `DELETE` | `/cart` | Clear the cart |

## Cart Behavior

- The cart is stored in server memory and resets when the server restarts.
- Product prices and stock come from the upstream DummyJSON data on the server.
- A maximum of 99 units is allowed per product.
- Quantities cannot exceed available stock.
- Free shipping applies at ₹2,499 or more.
- Standard shipping is ₹149 below the free-shipping threshold.
- Estimated tax is calculated at 8% of the subtotal.

## Screenshots

### Storefront

![Kestrel Goods storefront](./screenshots/Screenshot%202026-12-23%20095809.png)

### Product Browsing

![Product browsing and filtering](./screenshots/Screenshot%202026-12-23%20095825.png)

### Search and Discovery

![Product search](./screenshots/Screenshot%202026-12-23%20095840.png)

### Product Details

![Product detail modal](./screenshots/Screenshot%202026-12-23%20095859.png)

### Shopping Cart

![Shopping cart](./screenshots/Screenshot%202026-12-23%20095919.png)

### Cart Totals

![Cart totals and shipping calculation](./screenshots/Screenshot%202026-12-23%20095950.png)

### Responsive Views

![Responsive application view](./screenshots/Screenshot%202026-12-23%20100025.png)

## AI Studio

Original project: https://ai.studio/apps/da0975e8-d40f-4d7f-b140-a3dfe6e4aa67
