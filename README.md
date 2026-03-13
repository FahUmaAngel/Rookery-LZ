# Tactical Base Command Dashboard

A modern, reactionary dashboard for managing dispersed operational tactical bases (Väsbaser), aircraft fleet status, and incident tracking, built with React and Vite.

## 🚀 Quick Start

The application consists of a React frontend and a tactical data backend. Both need to be running for the dashboard to function correctly.

### Prerequisites
- Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

### Running Locally

```sh
# Step 1: Clone the repository and navigate to the project directory
git clone <YOUR_GIT_URL>
cd <YOUR_PROJECT_NAME>

# Step 2: Install dependencies
npm i

# Step 3: Start the tactical backend server
# This will start the backend on port 3002
npx tsx server/index.ts

# Step 4: Open a new terminal window and start the frontend React application
# This will start the Vite server on port 8080
npm run dev
```

## 🛠️ Technologies Used

This project is built with:
- **Vite** - Next Generation Frontend Tooling
- **TypeScript** - For type-safe code
- **React** - UI Library
- **shadcn/ui** - Re-usable components built using Radix UI and Tailwind CSS
- **Tailwind CSS** - Utility-first CSS framework
- **Elysia** - Backend API Server (running via bun/tsx)

## 📁 Project Structure
- `/src/pages` - Main dashboard views (Command Overview, Aircraft, Bases, Incidents, etc.)
- `/src/components` - Reusable UI components including the tactical Map and Navbar.
- `/server` - The backend API that serves mock tactical data to the frontend.
- `/src/data` - Local mock data structures.
