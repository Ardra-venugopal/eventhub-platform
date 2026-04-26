# 📅 Event Management System

## 📌 Overview
This is a simple Event Management System built using Node.js for the backend and a basic frontend (HTML, CSS, JavaScript). The project allows users to create and view events with database integration.

It is developed as part of an internship/selection task to demonstrate full-stack development basics.

---

## ⚙️ Features
- Create new events
- View list of all events
- Store event details in MySQL database
- Fetch event data from backend using Node.js
- Basic frontend-backend integration

---

## 🛠️ Tech Stack
- Frontend: HTML, CSS, JavaScript  
- Backend: Node.js  
- Database: MySQL  
- Tools: VS Code, Git, GitHub  

---

## 🏗️ Project Structure
- Frontend handles user interface and interactions  
- Backend (Node.js) handles logic and database operations  
- MySQL database stores event information  

Flow:  
Frontend → Node.js Backend → MySQL Database → Backend → Frontend  

---

## 🔌 API Endpoints

The backend is built using Node.js and provides REST APIs for event management.

### ➕ Add Event
- **URL:** `/addEvent`
- **Method:** POST  
- **Description:** Adds a new event to the database  
- **Request Body:** event details (id, title, date, location, type, capacity, description)

---

### 📥 Get Events
- **URL:** `/events`
- **Method:** GET  
- **Description:** Fetches all events from the database ordered by date

---

### 🧪 Test Endpoint
- **URL:** `/test`
- **Method:** GET  
- **Description:** Used to check if the server is running

## 📌 Current Status
- Core event creation and display functionality implemented  
- Backend connected with MySQL database  
- Participant registration is currently handled at input level (not stored in database yet)  

---

## 🚀 Future Improvements
- Add user login and authentication system  
- Role-based access (Admin / Organizer / Participant)  
- Store participant registration data in database  
- Add event update and delete functionality  
- Improve dashboard for event tracking  

---