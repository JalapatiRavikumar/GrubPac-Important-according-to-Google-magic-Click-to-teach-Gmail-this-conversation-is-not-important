# Content Broadcasting System - Backend

## Overview
A Node.js/Express backend for a Content Broadcasting System where teachers upload subject-based media, principals approve them, and a dynamic stateless scheduler rotates active content publicly based on time durations and time windows.

## Tech Stack
- **Node.js & Express**: Core backend framework.
- **PostgreSQL**: Relational database.
- **JWT & bcryptjs**: Authentication and security.
- **Multer**: Local file storage.

## Features
- Role-Based Access Control (Principal, Teacher).
- Content upload with image-only validation & 10MB limit.
- Multi-step approval workflow.
- **Dynamic Stateless Scheduling**: Calculates active content per subject directly at the API endpoint, scaling perfectly without cron-jobs.

## Setup Instructions

1. **Clone the repository:**
   \`\`\`bash
   git clone <repo-url>
   cd <repo>
   \`\`\`

2. **Install Dependencies:**
   \`\`\`bash
   npm install
   \`\`\`

3. **Database Setup (PostgreSQL):**
   - Create a PostgreSQL database.
   - Run the SQL script found in \`src/models/init.sql\` to create the necessary tables.

4. **Environment Variables:**
   - Copy \`.env.example\` to \`.env\`:
     \`\`\`bash
     cp .env.example .env
     \`\`\`
   - Update credentials in \`.env\`.

5. **Run the Application:**
   \`\`\`bash
   npm run dev
   \`\`\`
   - By default, it runs on port 5000.

## API Documentation & Usage

**Authentication**
- \`POST /api/auth/register\` : Register a user (Requires JSON: \`name, email, password, role\`). Role must be 'teacher' or 'principal'.
- \`POST /api/auth/login\` : Login a user (Requires JSON: \`email, password\`).

**Teacher Flow**
- \`POST /api/content/upload\` (Auth: Teacher, form-data: \`file, title, subject, start_time, end_time, duration\`)
- \`GET /api/content/my-content\` (Auth: Teacher)

**Principal Flow**
- \`GET /api/content/pending\` (Auth: Principal)
- \`GET /api/content/all\` (Auth: Principal)
- \`PUT /api/content/review/:id\` (Auth: Principal, Requires JSON: \`status\` ('approved' or 'rejected'), \`rejection_reason\` (if rejected))

**Public Broadcasting API**
- \`GET /api/content/live/:teacherId\`
- \`GET /api/content/live/:teacherId?subject=Maths\` (Filters by subject)
Returns the currently active content mapped by the teacher according to the schedule.

## Assumptions
- PostgreSQL is used.
- Times provided are expected to be in standard SQL Timestamp format or ISO 8601.
- Duration is in minutes.
- The `start_time` and `end_time` logic bounds when the cycle executes. The rotation within that window is calculated using modulo arithmetic against the total cycle duration.
