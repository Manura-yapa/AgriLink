# AgriLink

AgriLink is a farmer-to-market direct trade platform designed to help Sri Lankan farmers sell fresh produce directly to individuals, restaurants, and wholesalers, eliminating unnecessary intermediaries and fair pricing exploitation.

Farmers publish crops with quantity, price, location, description, harvest date, and photos. Buyers can search, filter, view produce details, and place orders with guaranteed atomic inventory protection that completely prevents overselling.

---

## Features and Completed Capabilities

### 1. Farmer Produce Management
- Farmer registration and secure sign-in with bcrypt password encryption.
- Add new crops with photos (upload local file, paste image URL, or pick from presets), unit price, category, quantity, unit, location, and description.
- Edit crop details at any time.
- Quick Hide and Unhide toggle to control crop visibility in the marketplace without deleting records.
- Delete crop listings safely (protected against deletion when active orders exist).

### 2. Buyer Marketplace & Ordering
- Full-text search by crop name, category, location, or description.
- Filter by category (`Vegetables`, `Fruits`, `Grains`, `Spices`, `Tubers`).
- Filter by custom price range (Min and Max Price in Rs.).
- Sort by Newest, Price (Low to High), Price (High to Low), or Available Stock.
- Detailed produce modal showing harvest date, farmer bio, and location.
- Guaranteed order placement with real-time stock calculation.

### 3. Concurrency Protection & Zero Overselling Guarantee
- Order placements use atomic document-level operations (`findOneAndUpdate` with `{ quantity: { $gte: requestedQty } }` and `$inc: { quantity: -requestedQty }`).
- Guaranteed mathematically and proven by automated concurrency testing: multiple simultaneous orders can never exceed inventory.
- When inventory reaches 0, crops are automatically marked as `sold`.

### 4. Order Management and Stock Restoration
- Both farmers and buyers can track order status: `pending`, `confirmed`, `shipped`, `completed`, and `cancelled`.
- Farmers can advance order status (`Confirm`, `Mark Shipped`, `Mark Delivered`).
- Cancelling an order by either farmer or buyer automatically restores the reserved quantity back to available inventory in real time.

### 5. Admin Master Control System
- Dedicated Administrator Console (`/admin`) for total platform governance.
- Manage all users: promote or change roles between farmer, buyer, and admin, or remove accounts.
- Moderate all crops: search across all farmers, hide or unhide any listing, and delete non-compliant crops.
- Global order control: update status across any transaction with guaranteed stock restoration on cancellation.
- System overview metrics with user breakdown, listing status distribution, and trade revenue.

### 6. Complete Frontend Experience
- Landing page with hero banner, live produce showcase, platform value pillars, and workflow steps.
- Farmer Dashboard with real-time KPI metrics (active listings, orders, revenue), listing controls, and sales fulfillment.
- Buyer Marketplace and Order History with status tracking.
- Admin Console for complete administrative governance over users, produce, and orders.
- User Profile page to view and update personal contact information and change passwords.
- Agriculture-themed 404 Not Found page.
- Fully responsive across phone, tablet, and desktop screens.
- Comprehensive loading spinners, empty states, and error alerts everywhere.

### 7. Automated Testing and Database Seeding
- Automated test suite covering concurrency protection, admin control, bcrypt security, JWT validation, and search filtering.
- One-command database seed script with sample farmers, buyers, admin, diverse crops with photos, and realistic orders.

---

## Architecture and Stack

```mermaid
flowchart LR
    Browser["Buyer or Farmer Web Browser"]
    UI["React 19 + Vite + Tailwind CSS"]
    API["Node.js + Express.js REST API"]
    DB[("MongoDB with Mongoose")]

    Browser --> UI
    UI -->|HTTP JSON API| API
    API -->|Atomic Operations| DB
```

| Component | Technology |
| --- | --- |
| Frontend | React 19, Tailwind CSS, Vite, Lucide Icons, React Router 7 |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT) + BcryptJS password hashing |
| Concurrency Control | MongoDB atomic conditional updates (`findOneAndUpdate` with `$inc`) |
| Testing | Node.js built-in test runner (`node --test`) |
| Containers | Docker & Docker Compose |

---

## Data Model

```mermaid
erDiagram
    USER {
        ObjectId id PK
        string name
        string email UK
        string password "bcrypt hash"
        string role "farmer, buyer, admin"
        string phone
        string address
        string bio
        datetime createdAt
        datetime updatedAt
    }

    CROP {
        ObjectId id PK
        ObjectId farmer FK
        string name
        string category
        number quantity
        string unit
        number pricePerUnit
        string location
        string image
        string description
        datetime harvestDate
        string status "available, hidden, sold, reserved"
        datetime createdAt
        datetime updatedAt
    }

    ORDER {
        ObjectId id PK
        ObjectId buyer FK
        ObjectId farmer FK
        ObjectId crop FK
        number quantity
        number total
        string deliveryAddress
        string notes
        string status "pending, confirmed, shipped, completed, cancelled"
        datetime createdAt
        datetime updatedAt
    }

    USER ||--o{ CROP : lists
    USER ||--o{ ORDER : places_as_buyer
    USER ||--o{ ORDER : fulfills_as_farmer
    CROP ||--o{ ORDER : ordered_in
```

---

## Seed Data and Demo Credentials

Run the database seed script to populate realistic sample data:

```powershell
cd backend
npm run seed
```

### Ready-to-Use Demo Accounts

| Role | Email | Password | Details |
| --- | --- | --- | --- |
| Farmer | `kamal@farmer.com` | `farmer123` | Polonnaruwa (Paddy & Organic Grains) |
| Farmer | `sunethra@farmer.com` | `farmer123` | Nuwara Eliya (Highland Vegetables) |
| Farmer | `nimal@farmer.com` | `farmer123` | Matale (Ceylon Spices & Fruits) |
| Buyer | `dilshan@buyer.com` | `buyer123` | Restaurant procurement manager |
| Buyer | `anoma@buyer.com` | `buyer123` | Wholesale fresh produce buyer |
| Admin | `admin@agrilink.com` | `admin123` | Platform Administrator |

---

## Automated Test Suites

AgriLink includes automated test suites with a specific concurrency test that verifies the zero-overselling guarantee:

```powershell
cd backend
npm test
```

### What the Tests Verify:
1. **Concurrency and Zero Oversell**: Simulates 10 concurrent buyers attempting to buy more units than available in inventory simultaneously; asserts that atomic locks allow only valid stock to sell and reject all excess requests.
2. **Stock Restoration**: Asserts that order cancellation restores the exact quantity to the crop document.
3. **Password Security**: Validates bcrypt salting and hashing.
4. **Token Verification**: Validates JWT signing, expiration, and payload decoding.
5. **Crop Search & Filtering**: Validates category, name, and price filtering logic.

---

## Quick Start with Docker

### 1. Start Services

```powershell
docker compose up --build
```

### 2. Access the Application

- **Frontend Web UI**: <http://localhost:5173>
- **Backend API Status**: <http://localhost:5000/api/status>
- **MongoDB**: `mongodb://localhost:27017/agrilink_db`

### 3. Populate Sample Data in Docker

```powershell
docker exec -it agrilink_backend npm run seed
```

---

## Running Locally Without Docker

### Prerequisites
- Node.js (v18+)
- Local MongoDB running on `mongodb://127.0.0.1:27017/agrilink_db`

### 1. Backend Setup

```powershell
cd backend
npm install
npm run seed
npm run dev
```

The backend server runs on `http://localhost:5000`.

### 2. Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

The frontend application runs on `http://localhost:5173`.

### 3. Production Verification Commands

```powershell
# Run backend tests
cd backend
npm test

# Run frontend lint and build
cd ../frontend
npm run lint
npm run build
```

---

## Jenkins CI/CD Readiness

This repository is structured for streamlined Jenkins CI/CD integration:
- Unit & Concurrency tests run via standard `npm test`.
- Frontend code quality is verified via `npm run lint`.
- Production bundle verification via `npm run build`.
- Docker Compose handles multi-container deployment.
