# EduMentor: Professional Student Mentorship System

EduMentor is a premium, industry-ready MERN-stack platform connecting students with expert educators. This project follows a scalable architectural pattern with clear separation of concerns, optimized for both performance and maintainability.

---

## 🏗️ Project Architecture

The project is organized using a scalable, feature-based directory structure:

### Backend (`/server`)
- **`config/`**: Centralized configuration (Database, Cloud services).
- **`controllers/`**: Business logic separated from route definitions.
- **`middleware/`**: Custom Express middlewares (Auth, Validation, Logging).
- **`models/`**: Mongoose schemas for data persistence.
- **`routes/`**: Thin routing layer that delegates to controllers.
- **`services/`**: Reusable business logic (Email, SMS, Payment).
- **`utils/`**: Shared helper functions.
- **`validations/`**: Request schema validation using `express-validator`.

### Frontend (`/client`)
- **`src/components/common/`**: Reusable atomic UI components (Buttons, Inputs, Modals).
- **`src/components/layout/`**: Global layout components (Header, Sidebar, ProtectedRoutes).
- **`src/components/features/`**: Complex, domain-specific features (Charts, Search Filters).
- **`src/config/`**: App-level configuration (Sentry, Environment settings).
- **`src/contexts/`**: Global state management using React Context API.
- **`src/hooks/`**: Custom React hooks for shared logic.
- **`src/pages/`**: View components organized by user role.
- **`src/services/`**: Centralized API communication layer.
- **`src/utils/`**: Helper utilities for formatting, calculations, and accessibility.

---

## 🚀 Key Features

- **INR (₹) Integration**: Full localized support for the Indian education market.
- **Real-Time Communication**: Instant messaging and live meeting status updates.
- **WebRTC Video**: High-quality, peer-to-peer video conferencing.
- **Role-Based Access**: Specialized dashboards for Students, Teachers, and Admins.
- **Responsive Design**: Midnight Scholar theme optimized for all devices.

---

## 📥 Getting Started

### 1. Prerequisites
- **Node.js**: v18.0.0+
- **MongoDB**: Local instance or Atlas URI
- **Git**: For version control

### 2. Installation
```bash
# Clone the repository
git clone <repository-url>
cd EduMentor

# Install all dependencies
npm run install-all
```

### 3. Environment Setup
Create a `.env` file in the root directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/student-mentorship
JWT_SECRET=your_secure_key
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

### 4. Running the App
```bash
# Development (Concurrently)
npm run dev

# Production Build
npm run build
```

---

## 🛠️ Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run install-all` | Installs dependencies for root and client |
| `npm run dev` | Runs server and client in development mode |
| `npm run server` | Starts the Express backend only |
| `npm run client` | Starts the React frontend only |
| `npm run lint:fix` | Fixes code style and formatting issues |
| `node scripts/create-static-admin.js` | Initializes the system administrator account |

---

## 🛡️ Best Practices & Scalability
- **Thin Routes**: Routes only handle path definitions; all logic resides in controllers.
- **Security First**: Integrated `helmet`, `cors`, and `express-rate-limit`.
- **Atomic Components**: Reusable UI elements to maintain visual consistency.
- **Lazy Loading**: Code-splitting at the route level for faster initial load times.

---

## 📄 License
This project is licensed under the MIT License.
