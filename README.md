# SkillSwap – Student Skill Exchange Platform

## About the Project

SkillSwap is a web-based student skill exchange platform that helps college students connect with each other to share knowledge and learn new skills.

Students can register, explore other students, discover skill matches, and send connection requests. The platform encourages collaborative learning without involving money.

## Features

- Student Registration and Login
- Explore Registered Students
- Search Students by Skills
- Find Mutual Skill Matches
- Send Connection Requests
- Accept or Reject Connection Requests
- View My Connections
- Logout Functionality

## Technologies Used

**Frontend:**
- HTML
- CSS
- JavaScript

**Backend:**
- Python
- Flask

**Database:**
- SQLite

## Project Structure

```text
SkillSwap/
│
├── backend/
│   └── app.py
│
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── script.js
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── explore.html
│   ├── requests.html
│   └── connections.html
│
├── venv/
├── skillswap.db
└── README.md
```

## How to Run the Project

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the Project

Open the SkillSwap folder in Visual Studio Code.

### 3. Install Required Packages

```bash
pip install flask flask-cors
```

### 4. Start the Backend

From the main SkillSwap folder, run:

```bash
python backend/app.py
```

### 5. Start the Frontend

Open `frontend/index.html` using the VS Code Live Server extension.

### 6. Explore SkillSwap

Register as a student, log in, explore other students, and exchange connection requests.

## Project Objective

The main objective of SkillSwap is to create a collaborative learning environment where students can share their knowledge, develop new skills, and build meaningful academic connections.

## Future Enhancements

- Real-time chat between connected students
- Improved authentication and security
- Student profile management
- Notifications for connection requests
- Advanced skill recommendation system

## Author

Developed as a student web development project.