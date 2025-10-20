# Task Manager - MERN Stack Application 2025

A full-stack task management application built with MongoDB, Express.js, React, and Node.js.

## 🚀 Features

- ✅ Create, read, update, and delete tasks
- ✅ Mark tasks as completed/incomplete
- ✅ Real-time task statistics
- ✅ Responsive and modern UI
- ✅ RESTful API with proper error handling
- ✅ MongoDB database integration

## 🛠️ Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Axios** - HTTP client
- **CSS3** - Styling

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v16 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (v4.4 or higher)
- [Git](https://git-scm.com/)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd MERN-2025
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
# Create a .env file in the backend directory with the following content:
# MONGODB_URI=mongodb://localhost:27017/taskmanager
# PORT=5001
# NODE_ENV=development

# Start the backend server
npm run dev
```

The backend server will start on `http://localhost:5001`

### 3. Frontend Setup

```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the frontend development server
npm run dev
```

The frontend will start on `http://localhost:3000`

## 📁 Project Structure

```
MERN-2025/
├── backend/
│   ├── src/
│   │   ├── models/
│   │   │   └── taskModel.js          # MongoDB Task schema
│   │   ├── routes/
│   │   │   └── tasksRouters.js       # Task API routes
│   │   └── server.js                 # Express server setup
│   ├── package.json
│   └── .env.example                  # Environment variables template
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── TaskList.jsx          # Main task component
│   │   │   └── TaskList.css          # Task component styles
│   │   ├── App.jsx                   # Main App component
│   │   ├── App.css                   # App styles
│   │   ├── main.jsx                  # React entry point
│   │   └── index.css                 # Global styles
│   ├── index.html
│   ├── package.json
│   └── vite.config.js                # Vite configuration
└── README.md
```

## 🔧 API Endpoints

### Tasks API (`/api/tasks`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks |
| POST | `/api/tasks` | Create a new task |
| PUT | `/api/tasks/:id` | Update a task by ID |
| DELETE | `/api/tasks/:id` | Delete a task by ID |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Check server status |

## 📝 Environment Variables

Create a `.env` file in the `backend` directory:

```env
# MongoDB Connection String
MONGODB_URI=mongodb://localhost:27017/taskmanager

# Server Port
PORT=5001

# JWT Secret for authentication
JWT_SECRET=your-super-secret-jwt-key-here

# Environment
NODE_ENV=development
```

## 🎨 Usage

1. **Adding Tasks**: Type a task description in the input field and click "Thêm công việc" (Add Task)
2. **Completing Tasks**: Click the checkbox next to a task to mark it as completed
3. **Deleting Tasks**: Click the "Xóa" (Delete) button to remove a task
4. **View Statistics**: See total, completed, and pending task counts at the bottom

## 🚀 Deployment

### Backend Deployment

1. Set up a MongoDB Atlas cluster or use a cloud MongoDB service
2. Update the `MONGODB_URI` in your production environment
3. Deploy to platforms like Heroku, Railway, or DigitalOcean

### Frontend Deployment

1. Build the frontend: `npm run build`
2. Deploy the `dist` folder to platforms like Vercel, Netlify, or GitHub Pages

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**: Ensure MongoDB is running and the connection string is correct
2. **CORS Issues**: The backend includes CORS middleware, but ensure the frontend URL is allowed
3. **Port Conflicts**: Change the PORT in the .env file if 5001 is already in use

### Development Tips

- Use `npm run dev` for both backend and frontend for hot reloading
- Check the browser console and terminal for error messages
- Ensure both servers are running simultaneously

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 👨‍💻 Author

Created with ❤️ using the MERN stack in 2025.

---

**Happy Coding! 🎉**