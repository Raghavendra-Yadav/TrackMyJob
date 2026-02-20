# TrackMyJob

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

**TrackMyJob** is a modern, open-source web application designed to streamline the job search process. By replacing traditional spreadsheets with a powerful Kanban-style tracker, it allows job seekers to visualize their progress, manage applications across different stages, and land their dream role with precision.

---

## Table of Contents

1. [Features](#features)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Prerequisites](#prerequisites)
5. [Installation](#installation)
6. [Configuration](#configuration)
7. [Usage](#usage)
8. [API Documentation](#api-documentation)
9. [Testing](#testing)
10. [Contributing](#contributing)
11. [License](#license)
12. [Contact Support](#contact-support)

---

## Features

- **Kanban Board:** Visualize your application pipeline. Seamlessly drag and drop applications across stages (e.g., "Applied", "Interview", "Offer").
- **Application Statistics:** Track daily progress, view activity heatmaps, calculate application streaks, and analyze your overall success rates.
- **Resume Management:** Easily upload, parse, and manage your resumes to tailor applications more effectively.
- **Secure & Private:** Ensure your data is secure with robust authentication using Better-Auth.
- **Modern UI:** Enjoy a responsive, beautifully styled interface with light and dark mode, powered by Next.js and Tailwind CSS.

---

## Technology Stack

- **Frontend:** [Next.js 15](https://nextjs.org/) (App Router), [React 19](https://react.dev/), [Tailwind CSS v4](https://tailwindcss.com/)
- **UI Components:** [Radix UI](https://www.radix-ui.com/), [Lucide React](https://lucide.dev/), [dnd-kit](https://dndkit.com/) (Drag and drop operations)
- **Backend:** Next.js API Routes, Node.js
- **Database:** [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/)
- **Authentication:** [Better-Auth](https://better-auth.com/)
- **Utilities:** `pdf-parse`, `multer` (for resume processing), `sonner` (toast notifications)

---

## Project Structure

```text
TrackMyJob/
├── app/                  # Next.js App Router (pages and API routes)
│   ├── api/              # Backend API routes (auth, stats, resumes, user)
│   ├── dashboard/        # Main Kanban board and application tracker
│   ├── reports/          # Application statistics and streaks
│   ├── resumes/          # Resume upload and management
│   ├── settings/         # User profile and settings
│   └── sign-in/          # Authentication pages
├── components/           # Reusable React components (UI, Kanban, Dialogs)
│   └── ui/               # Primary UI building blocks (Buttons, Inputs, etc.)
├── lib/                  # Utility functions, DB setup, and schemas
│   ├── auth/             # Better-Auth initialization and configuration
│   └── models/           # Mongoose schemas (Board, Column, JobApplication, Resume)
├── public/               # Static assets (images, icons)
└── scripts/              # Database seeding and initialization scripts
```

---

## Prerequisites

Before getting started, ensure you have the following installed on your machine:
- **Node.js**: v20.0.0 or higher
- **MongoDB**: A running MongoDB instance or a MongoDB Atlas cluster URI
- **npm**, **yarn**, or **pnpm** package manager

---

## Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Raghavendra-Yadav/TrackMyJob.git
   cd TrackMyJob
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

---

## Configuration

Create a `.env.local` file in the root directory and configure the following environment variables:

```env
# MongoDB Connection String
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/YourDatabaseName

# Better-Auth Configuration
BETTER_AUTH_SECRET=generate_a_secure_random_string_here
BETTER_AUTH_URL=http://localhost:3000
```

*Note: Replace `<username>`, `<password>`, and `generate_a_secure_random_string_here` with your actual credentials. You can generate a strong secret key using `openssl rand -hex 32`.*

---

## Usage

1. **Start the development server:**
   ```bash
   npm run dev
   ```

2. **Access the application:**
   Open [http://localhost:3000](http://localhost:3000) in your web browser.

3. **Database Seeding (Optional but recommended):**
   To seed your database with default application columns (e.g., "Applied", "Interviewing", "Offers"), run the seeding script:
   ```bash
   npm run seed:jobs
   ```

---

## API Documentation

The application exposes Next.js API Routes located in `app/api/`. Below are the primary endpoints and their functionalities:

### Authentication (`/api/auth/*`)
Managed dynamically by Better-Auth for session handling, sign-ins, and sign-outs.

### Resumes (`/api/resumes`)
- **`GET /api/resumes`**: Fetch a list of all resumes for the authenticated user.
- **`POST /api/resumes`**: Upload and parse a new resume PDF file (uses Multi-part form data).
- **`GET /api/resumes/[id]`**: Retrieve details for a specific uploaded resume.
- **`DELETE /api/resumes/[id]`**: Delete a given resume record.

### Statistics (`/api/stats`)
- **`GET /api/stats`**: Retrieve comprehensive application statistics, including total applications, daily streaks, goals, and calendar heatmap distributions.

### User (`/api/user`)
- **`PUT/PATCH /api/user/*`**: Update user-specific configurations, such as avatar choices, application daily goals, or basic profile data.

---

## Testing

This project leverages Next.js linting to maintain code quality. To run the linter and evaluate constraints:

```bash
npm run lint
```

*(Additional unit tests or end-to-end tests should be executed according to any newly integrated testing frameworks like Jest or Cypress.)*

---

## Contributing

We welcome community contributions! To contribute to TrackMyJob:

1. Fork the repository.
2. Create your feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request detailing what your changes do.

---

## License

This project is licensed under the MIT License. See the `LICENSE` file for more details.

---

## Contact Support

For bugs, feature requests, or any questions regarding TrackMyJob, please open an issue on the [GitHub Repository](https://github.com/Raghavendra-Yadav/TrackMyJob) or reach out directly to the maintainers.
