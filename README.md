# EduMentor: Student Mentorship System

EduMentor is a premium MERN-stack platform designed to bridge the gap between students and expert educators. It features real-time communication, high-quality video conferencing, and a robust administrative backend, all optimized for the Indian education market with full **INR (₹) currency integration**.

---

## 🚀 Key Features

### 🔐 Multi-Role Authentication
- **Secure Access**: JWT-based authentication for Students, Teachers, and Admins.
- **Password Recovery**: OTP-based password reset via automated email integration.
- **Profile Management**: Personalized dashboards for every user role.

### 📅 Advanced Booking & Scheduling
- **Instant Booking**: Students can browse verified teachers and book sessions instantly.
- **Real-time Status**: Tracking system for Pending, Accepted, Rejected, and Completed sessions.
- **Local Currency**: All pricing, payments, and earnings are handled in **INR (₹)**.
- **Automatic Expiry Logic**: Intelligent session tracking to manage active and past meetings.

### 💬 Real-Time Communication
- **Smart Chat**: Instant messaging with online status and typing indicators.
- **Contextual Redirection**: Jump directly from a booking to a chat with your teacher or student.
- **Media Support**: Seamlessly share relevant links and information within the chat.

### 📹 Integrated Video Meetings
- **WebRTC Technology**: High-performance video and audio calls powered by `simple-peer`.
- **Join Logic**: "Join Now" buttons activate exactly 5 minutes before scheduled sessions.
- **Screen Sharing**: Fully supported for interactive learning experiences.

### 🛡️ Administrative Control
- **Comprehensive Oversight**: Admins can manage all users, monitor bookings, and view detailed financial analytics.
- **System Health**: Real-time monitoring of server and database status.
- **Activity Logging**: Detailed logs for sensitive administrative actions.

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Tailwind CSS, Framer Motion, Recharts |
| **Backend** | Node.js, Express.js, Socket.io |
| **Database** | MongoDB (Mongoose ODM) |
| **Real-time** | WebRTC, Socket.io-client |
| **Security** | Helmet, Express Rate Limit, JWT, Bcrypt |

---

## 📥 Setup & Installation

Follow these steps to set up EduMentor on a new system:

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **MongoDB**: Local instance (27017) or MongoDB Atlas URI
- **Git**: For version control

### 2. Clone and Install
```bash
# Clone the repository
git clone <repository-url>
cd student-mentorship-system

# Install all dependencies (Root and Client)
npm run install-all
```

### 3. Environment Configuration
You must set up environment variables for both the server and the client.

**Server (`/.env`):**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/student-mentorship
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
NODE_ENV=development
```

**Client (`/client/.env`):**
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

### 4. Database Seeding (Optional)
To create initial test users or an admin account:
```bash
# Create initial admin
node server/create-static-admin.js
```

### 5. Running the Application

**Development Mode (Concurrently):**
```bash
npm run dev
```
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`

---

## 📁 Project Structure

```text
├── client/                 # React Frontend
│   ├── public/             # Static assets & PWA manifest
│   └── src/
│       ├── components/     # UI, Layout, and Chart components
│       ├── contexts/       # Auth, Theme, and Socket contexts
│       ├── pages/          # Feature-specific route components
│       └── services/       # Centralized API (Axios) layer
├── server/                 # Express Backend
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API endpoints
│   ├── middleware/         # Auth and Security logic
│   └── index.js            # Entry point & Socket.io logic
├── uploads/                # User avatars and shared files
└── docker-compose.yml      # Container orchestration
```

---

## 📜 Available Commands

| Command | Description |
| :--- | :--- |
| `npm run install-all` | Installs root and client dependencies |
| `npm run dev` | Runs both server and client in development mode |
| `npm run server` | Starts only the Express backend |
| `npm run client` | Starts only the React frontend |
| `npm run build` | Builds the production-ready frontend |
| `npm run lint:fix` | Automatically fixes code style issues |

---

## 🔑 Default Admin Credentials
For testing purposes, you can use the following default administrator account:
- **Email**: `admin@system.com`
- **Password**: `admin123`

---

## 🛡️ Troubleshooting

- **DatePicker Error**: If the booking form crashes, ensure `react-datepicker` is correctly installed. The codebase includes safety guards for this component.
- **Port Conflict**: If port 3000 or 5000 is in use, you can change them in the respective `.env` files.
- **CORS Issues**: Ensure the `REACT_APP_API_URL` in the client matches the backend URL exactly.

---

## 🤝 Contributing
1. Fork the project.
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the Branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

---

## 📄 License
This project is licensed under the MIT License.
