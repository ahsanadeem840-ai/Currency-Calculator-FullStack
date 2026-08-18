# Global Currency Calculator (GCC)

Global Currency Calculator is a premium, full-stack currency and multi-calculator dashboard suite designed with clean architecture and professional DevOps workflows.

## 🚀 Features

- **Daily Scientific Calculator**: Core standard and scientific math evaluation including memory keys, radians/degrees support, and copy features.
- **Real-Time Currency Exchange**: Live exchange rates with favorites pinning, country search, and standard unit comparisons.
- **Sleek Multi-Tools**: Includes dynamic Unit Converter, BMI calculator, and birthday countdown Age Calculator.
- **Admin Performance Center**: Visualizes usage logs (usage volume trends & top currencies) with Recharts charts.
- **Robust DevOps Integration**: Pre-configured Docker multi-container compose orchestration and GitHub Actions CI/CD workflows.
- **High-Performance APIs**: Built with Zod schemas, rate limiters, Swagger documentation, and fail-safe Redis caching.

---

## 📂 Project Structure

```text
/
├── backend/
│   ├── src/
│   │   ├── config/          # Databases & Cache Clients
│   │   ├── controllers/     # MVC Logic Controllers
│   │   ├── middleware/      # Rate-limiting, Zod Validators, Error Handlers
│   │   ├── models/          # Schemas (Calculation, CurrencyConversion)
│   │   ├── routes/          # REST API endpoints
│   │   └── services/        # Live Exchange API & Caching
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js App Router (Layout, Providers, Pages)
│   │   ├── components/      # Modular tools & Charts
│   │   └── services/        # API Client with LocalStorage fallback
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml       # Production/Local orchestrator
└── README.md
```

---

## 🛠️ Getting Started

### Prerequisites
- **Node.js** (v20 or higher)
- **MongoDB** (Running locally on default port 27017, or an Atlas URI)
- **Redis** (Optional: Running locally on default port 6379)
- **Docker & Docker Compose** (Optional: for containerized deployment)

---

### Local Installation & Startup

#### 1. Setup Backend Server
```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Run backend in development mode
npm run dev
```
*The server starts on `http://localhost:5000` with Swagger docs available at `http://localhost:5000/api-docs`.*

#### 2. Setup Frontend Client
```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Run frontend in development mode
npm run dev
```
*The React client launches on `http://localhost:3000`.*

---

### 🐳 Docker Containers Startup

To run the entire full stack (Next.js, Express, MongoDB, and Redis) instantly without manual database setups:

```bash
docker-compose up --build
```
This builds and orchestrates:
- MongoDB at `localhost:27017`
- Redis at `localhost:6379`
- Backend API at `localhost:5000`
- Frontend Web app at `localhost:3000`

## 📸 Project Screenshots

### 🏠 Currency Calculator
![Currency Calculator](screenshots/home.png)

### 💱 Currency Selection
![Currency Selection](screenshots/currency-selection.png)

### 💰 Conversion Result
![Conversion Result](screenshots/conversion-result.png)

### 🔐 Login
![Login](screenshots/login.png)

### 📊 Dashboard
![Dashboard](screenshots/dashboard.png)

### 📜 Conversion History
![Conversion History](screenshots/history.png)