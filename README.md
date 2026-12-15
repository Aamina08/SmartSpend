# SmartSpend – Personal Finance Management System

SmartSpend is a full-stack personal finance management web application developed using the MERN stack. It helps users track income and expenses, manage monthly budgets, monitor spending patterns, and understand their financial activities through an interactive dashboard.

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Objectives](#3-objectives)
4. [Features](#4-features)
5. [Technology Stack](#5-technology-stack)
6. [Application Architecture](#6-application-architecture)
7. [Project Structure](#7-project-structure)
8. [Installation and Setup](#8-installation-and-setup)
9. [API Overview](#9-api-overview)
10. [Testing and Validation](#10-testing-and-validation)
11. [Application Screenshots](#11-application-screenshots)
12. [AI-Assisted Development Experience – Code0](#12-ai-assisted-development-experience--code0)
13. [Future Enhancements](#13-future-enhancements)
14. [Conclusion](#14-conclusion)

---

## 1. Project Overview

SmartSpend is a personal finance management application designed to simplify the process of tracking and managing daily financial activities.

Users can record income and expenses, organize transactions by category, create monthly budgets, and monitor their financial progress. The application provides an interactive dashboard and financial reports to help users understand their spending habits.

The application is developed using MongoDB, Express.js, React.js, and Node.js (MERN stack).

## 2. Problem Statement

Managing personal finances manually can be difficult when handling multiple income sources, daily expenses, and monthly spending limits.

Traditional methods such as notebooks and spreadsheets require manual calculations and make it difficult to monitor spending patterns and maintain budgets.

SmartSpend addresses these challenges by providing a centralized digital platform for recording transactions, managing budgets, and viewing financial summaries.

## 3. Objectives

- Simplify income and expense tracking.
- Provide a centralized personal finance management platform.
- Help users maintain monthly spending limits.
- Monitor category-wise expenses.
- Display financial summaries through interactive charts.
- Maintain secure, user-specific financial records.
- Provide a responsive and user-friendly interface.

## 4. Features

### 4.1 User Authentication

- User registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Token validity of seven days.
- Protected backend routes.
- User-specific access to financial records.

### 4.2 Interactive Dashboard

- Display total income, total expenses, and available balance.
- Show current-month expenses.
- Visualize income versus expenses.
- Display category-wise expense breakdown.
- Show recent transactions.

### 4.3 Transaction Management

- Add income and expense transactions.
- Edit existing transactions.
- Delete transactions.
- Search transactions.
- Filter transactions by type.
- Store transaction amount, category, date, and optional notes.

### 4.4 Monthly Budget Management

- Create monthly budgets based on spending categories.
- Set spending limits for individual categories.
- Monitor expenses against allocated budgets.
- Display remaining budget and utilization percentage.
- Provide alerts when spending approaches or exceeds the budget limit.

### 4.5 Financial Reports

- View income and expense summaries.
- Analyze financial activity over six months.
- View current-month category-wise expenses.
- Display financial information using interactive charts.

### 4.6 Notification Center

- View application notifications.
- Receive relevant budget-related alerts.
- Monitor important financial updates.

### 4.7 Responsive User Interface

- Dashboard with navigation.
- Responsive layouts for desktop and mobile devices.
- Indian Rupee (₹) currency formatting.
- Simple and user-friendly interface.

## 5. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | CSS |
| API Integration | Axios |
| Navigation | React Router DOM |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JSON Web Token (JWT) |
| Password Security | bcryptjs |
| Development Tools | VS Code, Git, GitHub, Code0 |

## 6. Application Architecture

SmartSpend follows a client-server architecture with three main layers.

### Frontend Layer

The React.js frontend provides the user interface, handles user interactions, and communicates with the backend through HTTP requests using Axios.

### Backend Layer

The Node.js and Express.js backend handles API requests, authentication, validation, and application business logic.

### Database Layer

MongoDB stores user information, transaction records, and monthly budget details. Mongoose is used for schema definition and database operations.

### Authentication Layer

JWT is used to authenticate users and protect private API endpoints. Passwords are hashed using bcryptjs before being stored in the database.

### Architecture Flow

```text
                  USER
                    |
                    v
            React.js Frontend
                    |
                    v
              Axios Requests
                    |
                    v
            Express.js REST APIs
                    |
                    v
          Authentication Middleware
                    |
                    v
             Backend Controllers
                    |
                    v
              Mongoose Models
                    |
                    v
                 MongoDB
                    |
                    v
             Database Operations
                    |
                    v
              JSON Response
                    |
                    v
            React.js Frontend
                    |
                    v
             Updated Interface
```

### Request Processing

1. The user interacts with the React application.
2. Axios sends an HTTP request to the backend.
3. Express.js receives and routes the request.
4. Authentication middleware verifies the JWT for protected operations.
5. Controllers validate the request and execute the required logic.
6. Mongoose communicates with MongoDB.
7. MongoDB returns the requested data or operation result.
8. The backend sends a JSON response.
9. React updates the interface based on the response.

## 7. Project Structure

```text
SmartSpend/
│
├── .github/
│
├── client/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── .gitignore
├── README.md
│
├── Login.png
├── Register.png
├── Dashboard.png
├── Transactions.png
├── Budgets.png
├── Reports.png
└── Notifications.png
```

*Note: The project structure above represents the main application folders. Individual files and subfolders may vary depending on the implementation.*

## 8. Installation and Setup

### Prerequisites

- Node.js and npm.
- MongoDB installed locally or a MongoDB Atlas account.
- Git.
- Visual Studio Code or another code editor.

### Step 1: Clone the Repository

```bash
git clone https://github.com/Aamina08/SmartSpend.git
cd SmartSpend
```

### Step 2: Install Frontend Dependencies

```bash
cd client
npm install
```

### Step 3: Install Backend Dependencies

Open another terminal and navigate to the server directory:

```bash
cd server
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Replace the placeholder values with your MongoDB connection string and a secure JWT secret.

Do not upload the `.env` file or expose database credentials in the GitHub repository.

### Step 5: Start the Backend Server

From the `server` directory, run:

```bash
npm run dev
```

The backend server runs at:

```text
http://localhost:5000
```

### Step 6: Start the Frontend Application

Open another terminal and navigate to the `client` directory:

```bash
cd client
npm run dev
```

Open the local URL displayed by Vite in your browser. The default development URL is:

```text
http://localhost:5173
```

## 9. API Overview

The backend provides RESTful APIs for authentication, transaction management, budgets, and dashboard information.

| API Endpoint | Purpose |
|---|---|
| `/api/auth` | User registration and authentication |
| `/api/transactions` | Transaction management |
| `/api/budgets` | Monthly budget management |
| `/api/dashboard/summary` | Dashboard financial summary |

Protected endpoints require valid authentication.

## 10. Testing and Validation

The application should be tested across the following areas.

### Authentication Testing

- User registration.
- Login with valid credentials.
- Rejection of invalid credentials.
- Password hashing verification.
- Protected API access.
- User-specific data access.

### Transaction Testing

- Income and expense creation.
- Transaction updates and deletion.
- Search and filtering.
- Validation of transaction amounts and required fields.

### Budget Testing

- Budget creation.
- Spending and remaining-balance calculations.
- Budget threshold alerts.
- Budget calculations after transaction changes.

### Dashboard and Report Testing

- Income and expense totals.
- Available balance calculation.
- Monthly expense summaries.
- Chart data accuracy.
- Category-wise expense calculations.

### Error Handling

- Missing required fields.
- Invalid input values.
- Unauthorized API requests.
- Database connection errors.
- API failure handling.

Testing results should be updated after executing the test cases.

| Test Area | Result |
|---|---|
| Authentication | Update after testing |
| Transaction Management | Update after testing |
| Budget Management | Update after testing |
| Dashboard | Update after testing |
| Financial Reports | Update after testing |
| Notifications | Update after testing |

## 11. Application Screenshots

The following screenshots showcase the main pages and functionalities of the SmartSpend application.

### 11.1 Login Page

![SmartSpend Login Page](Login.png)

### 11.2 Registration Page

![SmartSpend Registration Page](Register.png)

### 11.3 Dashboard

![SmartSpend Dashboard](Dashboard.png)

### 11.4 Transaction Management

![SmartSpend Transactions](Transactions.png)

### 11.5 Budget Management

![SmartSpend Budget Management](Budgets.png)

### 11.6 Financial Reports

![SmartSpend Financial Reports](Reports.png)

### 11.7 Notification Center

![SmartSpend Notifications](Notifications.png)

## 12. AI-Assisted Development Experience – Code0

Code0 was used as an AI-assisted development tool during the SmartSpend project to support development planning, feature enhancement, and code assistance.

### Task 1: Smart Notification Center

**Objective:** Enhance the existing notification bell icon by implementing a functional notification center.

**Requirements discussed:**
- Generate budget alerts when spending reaches 80% and 100% of the allocated budget.
- Provide notifications for relevant transaction events.
- Display the unread notification count on the notification bell.
- Allow users to mark individual notifications as read.
- Provide an option to mark all notifications as read.
- Maintain user-specific notifications.
- Prevent duplicate budget alerts.
- Integrate the notification dropdown with the backend and frontend.

**Verification:** Document the actual implementation and testing performed, including which notification events and notification management actions were verified.

### AI-Assisted Development Approach

- Used AI assistance to explore development requirements.
- Prepared feature-specific implementation requirements.
- Reviewed suggested code and implementation approaches.
- Checked application behaviour through testing and debugging.

AI-generated suggestions were treated as development assistance, and implementation results were reviewed rather than accepted without verification.

## 13. Future Enhancements

- Export financial reports as PDF or Excel files.
- Add recurring transaction support.
- Provide personalized spending insights.
- Add additional financial analytics.
- Improve notification and reminder functionality.
- Introduce additional dashboard customization options.

## 14. Conclusion

SmartSpend is a personal finance management application designed to simplify income and expense tracking, monthly budgeting, and financial reporting.

The project demonstrates full-stack web development concepts, including React.js frontend development, REST API integration, Node.js and Express.js backend development, MongoDB database management, authentication, and application validation.

Developing SmartSpend provided practical experience in building and integrating frontend, backend, and database components into a complete web application.

---

**Project Name:** SmartSpend – Personal Finance Management System

**Technology:** MERN Stack
