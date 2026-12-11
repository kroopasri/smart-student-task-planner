# 🎓 Smart Student Task Planner
> **A modern, responsive full-stack academic management platform designed for college students.**

![Spring Boot](https://img.shields.io/badge/Backend-Spring%20Boot%203.2-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![Java](https://img.shields.io/badge/Language-Java%2017-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![MySQL](https://img.shields.io/badge/Database-MySQL%208.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Spring Security](https://img.shields.io/badge/Security-Spring%20Security%206%20%2B%20JWT-6DB33F?style=for-the-badge&logo=springsecurity&logoColor=white)
![Frontend](https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3%20%7C%20JavaScript-2563EB?style=for-the-badge&logo=javascript&logoColor=white)

---

## 📖 1. Project Overview

**Smart Student Task Planner** empowers college and university students to efficiently manage their academic coursework, assignments, midterm & final exams, capstone projects, and daily study schedules in one unified platform.

### ✨ Key Features & Viva Highlights:
1. **Secure Student Authentication**: Student registration and login powered by **Spring Security** and **BCrypt** salted password hashing. Stateless **JWT (JSON Web Token)** authentication guarantees that students access strictly their own coursework (zero data leakage across students).
2. **Dynamic Academic Dashboard**:
   - Four real-time metric cards: *Total Tasks*, *Pending Tasks*, *Completed Tasks*, and *Overdue Tasks* (with visual pulsing warnings).
   - **Today's Academic Progress** percentage bar and **Overall Semester Completion Rate**.
   - **Weekly Productivity Distribution Chart** plotting completed tasks vs. due dates over the past 7 days.
   - Dynamic **Motivational Message Engine** that provides personalized encouragement based on current academic progress and overdue status.
3. **Explainable Smart Recommendation**:
   - A rule-based, transparent decision engine that analyzes deadlines, priority weights (*High*, *Medium*, *Low*), and active progress to pinpoint the single most critical task the student should tackle next.
   - Requires zero paid external AI APIs — completely self-contained and easy to explain during project defense!
4. **Full Coursework Management (CRUD)**:
   - Create, Read, Update, Delete assignments, exams, and projects.
   - Real-time instant search by title, course subject, or description.
   - Multi-attribute filters (*Status*, *Priority*, *Category*, *Subject*).
   - Dual view modes: **Grid Cards View** and **Data Table View**.
   - Interactive checkbox with 1-click status toggling (*Completed* ↔ *Pending*).
5. **Interactive Monthly Calendar**:
   - Visual monthly calendar grid showing academic deadlines color-coded by priority.
   - Month-by-month navigation with a quick "Today" shortcut.
   - Click any day cell to add a deadline pre-populated with that date.
6. **Student Profile & Account Settings**:
   - View student identity, college department, semester, and join date.
   - Update student profile information and change passwords with BCrypt verification.

---

## 🏛️ 2. Architecture & Tech Stack

```
   ┌──────────────────────────────────────────────────────────────┐
   │             Responsive Frontend (HTML5, CSS3, JS)            │
   │      Dashboard  •  My Tasks  •  Calendar  •  Profile         │
   └──────────────────────────────┬───────────────────────────────┘
                                  │ HTTP / JSON (REST APIs)
                                  ▼
   ┌──────────────────────────────────────────────────────────────┐
   │       Servlet Container (Apache Tomcat on Port 8080)         │
   │               JwtAuthenticationFilter (Servlet Filter)       │
   └──────────────────────────────┬───────────────────────────────┘
                                  ▼
   ┌──────────────────────────────────────────────────────────────┐
   │                 Spring Boot REST Controllers                 │
   │      AuthController • TaskController • UserController        │
   └──────────────────────────────┬───────────────────────────────┘
                                  ▼
   ┌──────────────────────────────────────────────────────────────┐
   │                    Business Service Layer                    │
   │      AuthService • TaskService • DashboardService            │
   └──────────────────────────────┬───────────────────────────────┘
                                  ▼
   ┌──────────────────────────────────────────────────────────────┐
   │            Spring Data JPA / Hibernate Repositories          │
   └──────────────────────────────┬───────────────────────────────┘
                                  ▼
   ┌──────────────────────────────────────────────────────────────┐
   │                     MySQL Database 8.0                       │
   │               Tables: `users`  &  `tasks`                    │
   └──────────────────────────────────────────────────────────────┘
```

- **Frontend**: Clean Vanilla JavaScript (ES6+), Modern Vanilla CSS3 design system with blue/purple theme, HTML5 semantic structure.
- **Backend**: Java 17, Spring Boot 3.2.5, Spring Security 6, Spring Data JPA, Servlet Filters (`OncePerRequestFilter`), Jakarta Validation, JJWT 0.11.5.
- **Database**: MySQL 8.0+ (`smart_student_planner`).
- **Build Tool**: Apache Maven (`pom.xml`).
- **Testing**: Postman Collection (`postman_collection.json`).

---

## 🗄️ 3. Database Setup (MySQL Workbench)

### Step 1: Open MySQL Workbench
1. Launch **MySQL Workbench** and connect to your local MySQL server (typically `localhost:3306`).
2. Open a new SQL Query tab (`Ctrl + T`).

### Step 2: Execute Schema & Sample Data
1. Open the file [`database/schema.sql`](file:///database/schema.sql) in MySQL Workbench and click the **Lightning Bolt (Execute)** icon. This creates:
   - Database: `smart_student_planner`
   - Table: `users` (with unique email constraint, BCrypt password column)
   - Table: `tasks` (foreign key to `users` with cascade delete, composite indexes for high query performance)
2. Open the file [`database/sample_data.sql`](file:///database/sample_data.sql) and execute it. This inserts:
   - **Demo Student**: `student@college.edu` (Password: `password123`)
   - **8 Sample Academic Tasks**: High-priority tasks due today, upcoming exams, project milestones, overdue assignments, and completed tasks for charting.

> **Note for Viva**: The application also includes an automatic `CommandLineRunner` in `SmartStudentPlannerApplication.java`. If the database is completely empty upon startup, Spring Boot automatically seeds the demo student and coursework!

---

## ⚙️ 4. Configuration (`application.properties`)

The database credentials are set in [`src/main/resources/application.properties`](file:///src/main/resources/application.properties):

```properties
# MySQL Connection Configuration
spring.datasource.url=jdbc:mysql://localhost:3306/smart_student_planner?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true&createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=root
```

> 💡 **Tip**: If your local MySQL root password is not `root`, either change the `spring.datasource.password` in `application.properties` or set the environment variable `DB_PASSWORD=your_password` in your terminal.

---

## 🚀 5. How to Run in VS Code

### Prerequisites:
- **Java Development Kit (JDK) 17 or higher**
- **Apache Maven 3.8+**
- **MySQL Server 8.0+**
- **VS Code** with *Extension Pack for Java* (recommended)

### Method A: Running via Terminal
1. Open the project root folder in VS Code (`File > Open Folder`).
2. Open the integrated terminal (`Ctrl + ~`).
3. Build and run the Spring Boot application:
   ```bash
   mvn clean spring-boot:run
   ```
4. Once you see:
   ```
   Smart Student Task Planner is running!
   Access Web Application: http://localhost:8080/
   Default Student Login: student@college.edu | password123
   ```
5. Open your browser and navigate to:
   👉 **`http://localhost:8080/`**

### Method B: Running via VS Code Java Extensions
1. In the VS Code Explorer, navigate to:
   `src/main/java/com/planner/SmartStudentPlannerApplication.java`
2. Click the **Run** button above `public static void main(String[] args)`.
3. Open `http://localhost:8080/` in any web browser.

### Method C: Running Frontend Independently (Optional)
If you prefer running the frontend separately from the backend using **VS Code Live Server**:
1. Right-click [`frontend/index.html`](file:///frontend/index.html) or [`frontend/login.html`](file:///frontend/login.html).
2. Select **"Open with Live Server"** (port 5500).
3. The frontend's `config.js` will automatically detect port 5500 and route API calls to `http://localhost:8080/api`.

---

## 🔑 6. Default Demo Student Credentials

| Field | Value |
| :--- | :--- |
| **Email** | `student@college.edu` |
| **Password** | `password123` |
| **Name** | Alex Morgan |
| **Department** | Computer Science & Engineering |
| **Semester** | Semester 5 |
| **One-Click Fill** | Click **"Fill Demo Student"** on the login page! |

---

## 📮 7. API Testing with Postman

A complete, pre-configured Postman Collection is included in the project root:
📂 [`postman_collection.json`](file:///postman_collection.json)

### How to Import & Test:
1. Open **Postman**.
2. Click **Import** (top-left) and select [`postman_collection.json`](file:///postman_collection.json).
3. Run the requests in order:

### Quick Reference of REST Endpoints:

#### A. Authentication
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/register` | Register a new student account | ❌ No |
| `POST` | `/api/auth/login` | Log in and receive JWT token | ❌ No |
| `GET` | `/api/auth/me` | Fetch currently logged-in student info | ✅ Yes |

#### B. Dashboard & Smart Recommendations
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/dashboard/stats` | Aggregated metrics, charts, & motivational quotes | ✅ Yes |
| `GET` | `/api/tasks/smart-recommendation` | Rule-based top task to focus on next | ✅ Yes |
| `GET` | `/api/tasks/upcoming` | Tasks with deadlines in next 7 days | ✅ Yes |

#### C. Coursework & Task Management (CRUD)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/tasks` | Get all tasks (supports `status`, `priority`, `search`, `sortBy`) | ✅ Yes |
| `GET` | `/api/tasks/{id}` | Get single task by ID | ✅ Yes |
| `POST` | `/api/tasks` | Create a new coursework item | ✅ Yes |
| `PUT` | `/api/tasks/{id}` | Update existing task details | ✅ Yes |
| `PATCH` | `/api/tasks/{id}/status` | Update task status (`PENDING`, `IN_PROGRESS`, `COMPLETED`) | ✅ Yes |
| `DELETE` | `/api/tasks/{id}` | Delete a task (with student ownership validation) | ✅ Yes |
| `GET` | `/api/tasks/subjects` | List student's distinct course subjects | ✅ Yes |

#### D. Profile Management
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/users/profile` | Retrieve student profile and credentials | ✅ Yes |
| `PUT` | `/api/users/profile` | Update student name, department, semester | ✅ Yes |
| `PUT` | `/api/users/profile/password` | Change password with BCrypt verification | ✅ Yes |

---

## 🎯 8. Project Viva Questions & Answers

### Q1: How does the system ensure one student cannot view or edit another student's tasks?
> **Answer**: Every incoming HTTP request passes through `JwtAuthenticationFilter`. The filter extracts the student's email from the verified token and loads the `UserPrincipal`. In the `TaskService` and `TaskRepository`, all database queries are explicitly scoped to `user.getId()`. Even if an attacker attempts `GET /api/tasks/99`, the query `findByIdAndUserId(99, loggedInUserId)` returns `404 Not Found`, enforcing strict student data isolation.

### Q2: Why use JWT tokens instead of HTTP session cookies?
> **Answer**: JWT enables a stateless REST architecture. The Spring Boot backend doesn't need to maintain session state in server memory, making the API easily scalable, mobile-ready, and simple to test via Postman or third-party clients.

### Q3: How does the Smart Recommendation feature work?
> **Answer**: `TaskService.getSmartRecommendation()` uses an explainable multi-factor scoring model:
> 1. Overdue uncompleted tasks receive immediate top urgency score (+70).
> 2. Upcoming tasks are weighted by priority (High = 50, Medium = 30, Low = 10).
> 3. Deadline proximity adds dynamic weights (due in <12h adds +55, <24h adds +40).
> 4. In-progress tasks receive a momentum boost (+15).
> The highest-scored task is returned alongside a human-readable explanation of *why* it was selected.

### Q4: Why use BCrypt for password storage?
> **Answer**: BCrypt incorporates a random 128-bit salt and an adaptive work factor (cost = 10 rounds). It protects passwords against rainbow table lookups and brute-force attacks.

---

## 📁 9. Repository Structure

```
smart_student_task_planner/
├── pom.xml                                   # Maven dependencies & build configuration
├── README.md                                 # Complete documentation & viva guide
├── postman_collection.json                   # Postman collection for all REST endpoints
├── database/
│   ├── schema.sql                            # DDL script creating users and tasks tables
│   └── sample_data.sql                       # DML script with demo student & sample coursework
├── src/main/java/com/planner/
│   ├── SmartStudentPlannerApplication.java    # Main Spring Boot entry point & data seeder
│   ├── config/
│   │   ├── SecurityConfig.java               # Spring Security 6 & CORS configuration
│   │   └── WebMvcConfig.java                 # Static resource routing
│   ├── controller/
│   │   ├── AuthController.java               # Authentication endpoints
│   │   ├── TaskController.java               # Task CRUD & filter endpoints
│   │   ├── DashboardController.java          # Aggregated dashboard metrics
│   │   └── UserController.java               # Profile & password management
│   ├── dto/                                  # Data Transfer Objects & validation
│   ├── entity/                               # JPA Entities (User, Task, Enums)
│   ├── exception/                            # Global exception handling & custom errors
│   ├── repository/                           # Spring Data JPA repositories
│   ├── security/                             # JWT Service & Servlet Auth Filter
│   └── service/                              # Core business logic & recommendation engine
├── src/main/resources/
│   ├── application.properties                # MySQL connection, JPA, & JWT settings
│   └── static/                               # Spring Boot bundled web frontend
│       ├── css/                              # Modern responsive CSS stylesheets
│       ├── js/                               # Vanilla JS API client & page controllers
│       ├── index.html                        # Intelligent routing page
│       ├── login.html                        # Student sign in page
│       ├── register.html                     # Account registration page
│       ├── dashboard.html                    # Academic metrics dashboard
│       ├── tasks.html                        # Coursework management page
│       ├── calendar.html                     # Monthly deadline calendar
│       └── profile.html                      # Student profile & settings
└── frontend/                                 # Standalone copy for VS Code Live Server
```

---
*Built with ❤️ for College Students and Academic Excellence.*
