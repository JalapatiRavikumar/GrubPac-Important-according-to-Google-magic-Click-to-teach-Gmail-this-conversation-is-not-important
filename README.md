# Content Broadcasting System

A complete full-stack web application for an institutional Content Broadcasting System, featuring a robust Node.js backend and a modern React frontend. 

Teachers can upload subject-based media content, Principals can review and approve it, and a dynamic, stateless scheduling engine publicly broadcasts active content based on specific time constraints and rotational durations.

## Project Structure

The project is split into two distinct applications:
- \`/backend\`: Node.js, Express, PostgreSQL, JWT Authentication, and File Uploads.
- \`/frontend\`: React, Vite, Axios, React Router, and a custom CSS Glassmorphism UI.

---

## 🚀 1. Backend Setup

The backend handles all business logic, role-based access control, file storage, and stateless rotational scheduling.

### Prerequisites
- Node.js installed
- PostgreSQL database (or NeonDB/Supabase)

### Setup Steps
1. Navigate to the backend directory:
   \`\`\`bash
   cd backend
   \`\`\`
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`
3. Set up your environment variables:
   Create a \`.env\` file in the \`backend\` directory (use \`.env.example\` as a reference) and define your \`DATABASE_URL\` and \`JWT_SECRET\`.
4. Initialize the database schema:
   \`\`\`bash
   node init-db.js
   \`\`\`
5. Start the server:
   \`\`\`bash
   npm run dev
   \`\`\`
   *(The API will be available on http://localhost:5000)*

---

## 🎨 2. Frontend Setup

The frontend provides a vibrant, modern UI with role-based dashboards for Teachers and Principals, plus a public Live Broadcast viewer.

### Setup Steps
1. Navigate to the frontend directory:
   \`\`\`bash
   cd frontend
   \`\`\`
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`
3. Start the development server:
   \`\`\`bash
   npm run dev
   \`\`\`
   *(The React App will be available on http://localhost:5173)*

---

## 🔑 Features & User Roles

### **Principal**
- Secure login portal.
- Dedicated dashboard to view **Pending** and **All Content**.
- Ability to Approve or Reject content (with mandatory rejection reasons).

### **Teacher**
- Secure login portal.
- Upload content specifying: **Title, Subject, File, Start Time, End Time, and Duration**.
- View content status (Pending, Approved, Rejected).
- Access their unique Live Broadcast link.

### **Public Broadcast Viewer**
- A stateless polling viewer that automatically cycles through active, approved content based on mathematical time calculations.
- Supports querying by specific subjects (e.g., \`?subject=Maths\`).

---

## 🏛 Architecture Notes
- **Stateless Scheduling**: Instead of heavy background cron jobs, the API determines which content is "active" at the exact millisecond a request is made using modulo arithmetic against the total cycle duration of active elements in that time window.
- **Authentication**: JWT-based stateless authentication strictly separating Principal and Teacher domains via custom RBAC middleware.
- **Database**: Fully normalized PostgreSQL schema mapping Users, Content, Content_Slots, and Content_Schedule.
