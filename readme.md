# Swag Blogger / Quill

A full-stack blogging platform that allows users to create, publish, explore and interact with blog posts. Built with a custom-developed backend and an AI-assisted frontend development workflow.

## About the Project

Swag Blogger is a blogging application designed to provide users with a simple platform to share their thoughts, ideas and experiences through blog posts.

The application supports user authentication, personalized profiles, post creation and browsing. It also includes a visitor mode, allowing users to explore published content without creating an account.

The project focuses on implementing practical full-stack development concepts, including REST APIs, database management, authentication, middleware and frontend-backend integration.

## Features

- **User Authentication:** Secure user registration and login.
- **JWT Authentication:** Token-based authentication for protected operations.
- **Create Posts:** Authenticated users can publish blog posts.
- **Explore Blogs:** Browse and read published posts.
- **Individual Blog Pages:** View complete blog content and author information.
- **User Profiles:** View posts associated with individual users.
- **Visitor Mode:** Explore available content without logging in.
- **Protected Operations:** Restrict content creation and other authenticated actions to logged-in users.

## Tech Stack

### Backend

- Node.js
- Express.js
- MySQL
- JSON Web Tokens (JWT)
- bcrypt
- REST API Architecture

### Frontend

- React.js
- JavaScript
- Vite
- Tailwind CSS
- Axios
- React Router DOM
- Context API

## Development & Implementation

One of the key aspects of this project is the separation of backend and frontend development.

### Backend - Developed Independently

The entire backend was designed and coded by me, without using AI tools.

This included:

- Designing and implementing RESTful APIs.
- Building authentication and authorization mechanisms.
- Implementing JWT-based authentication middleware.
- Integrating MySQL with the Express application.
- Writing database queries and implementing CRUD operations.
- Developing controllers and route structures.
- Handling server-side validation and error responses.

### Frontend - Built Using Antigravity

The frontend was developed using **Google Antigravity**, specifically the **Gemini Helium** model, an AI-powered development environment, on top of the independently developed backend.

The frontend integrates with the existing backend APIs to provide the application interface and user experience.

This approach allowed me to independently implement the backend architecture while leveraging AI-assisted development for frontend implementation.

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MySQL

### Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   ```

2. Navigate to the project directory:

   ```bash
   cd swag-blogger
   ```

3. Install dependencies for the backend:

   ```bash
   npm install
   ```

4. Configure your backend environment variables in `.env`:

   ```env
   PORT=8080
   DB_HOST=localhost
   DB_USER=your_mysql_username
   DB_PASSWORD=your_mysql_password
   DB_NAME=swag_blogger
   JWT_SECRET=your_jwt_secret
   ```

5. Start the backend server:

   ```bash
   npm run dev
   ```

6. Configure the frontend environment variables with the backend API URL:

   ```env
   VITE_API_URL=http://localhost:8080/api
   ```

7. Install frontend dependencies and start the frontend:

   ```bash
   npm install
   npm run dev
   ```

_Note: Run the installation and startup commands from the respective backend and frontend directories. Adjust environment variables according to your local configuration._

## Learning Outcomes

Through this project, I explored and implemented:

- Backend architecture and REST API development.
- Authentication and authorization using JWT.
- Password hashing and verification using bcrypt.
- Relational database integration using MySQL.
- API integration between frontend and backend.
- Middleware-based request handling.
- Full-stack application development and debugging.
- AI-assisted software development workflows.

## Project Status

Currently under development. More features, improvements and optimizations are planned.

---

**Built with curiosity, code and a little AI assistance.**

Backend: Independently developed by me.  
Frontend: Developed using Google Antigravity.
