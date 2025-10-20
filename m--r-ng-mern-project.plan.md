<!-- fbc3225f-38c2-49e8-98a3-f834f22ce70a 4a79af95-fdfd-47bf-b85a-060c51f5bc66 -->
# Kế hoạch mở rộng dự án MERN Task Manager

## Phase 1: User Authentication & Authorization

### Backend

- Tạo User model (`backend/src/models/userModel.js`) với các trường: username, email, password (hashed), avatar
- Cài đặt thêm dependencies: `bcryptjs`, `jsonwebtoken`, `express-validator`
- Tạo auth routes (`backend/src/routes/authRoutes.js`): register, login, logout, get profile
- Tạo auth middleware (`backend/src/middleware/authMiddleware.js`) để bảo vệ routes
- Cập nhật Task model thêm trường `userId` để liên kết task với user
- Cập nhật task routes để sử dụng auth middleware và filter tasks theo user

### Frontend

- Tạo AuthContext (`frontend/src/context/AuthContext.jsx`) để quản lý authentication state
- Tạo Login component (`frontend/src/components/Auth/Login.jsx`)
- Tạo Register component (`frontend/src/components/Auth/Register.jsx`)
- Tạo PrivateRoute component để bảo vệ routes
- Cập nhật axios config để tự động gửi JWT token
- Thêm user profile section với avatar và logout button

## Phase 2: Enhanced Task Features

### Backend

- Mở rộng Task model với các trường mới:
  - `description`: mô tả chi tiết
  - `priority`: low/medium/high
  - `dueDate`: deadline
  - `category`: danh mục (Work, Personal, Shopping, etc.)
  - `tags`: array of strings
  - `status`: todo/in-progress/completed/archived
- Thêm API endpoints cho filtering, sorting, và searching tasks
- Tạo Category model và routes để quản lý categories

### Frontend

- Tạo TaskForm component với đầy đủ fields (description, priority, due date, category, tags)
- Tạo TaskDetail modal để xem/chỉnh sửa task chi tiết
- Thêm filter bar với options: category, priority, status, date range
- Thêm search functionality
- Thêm sorting options (by date, priority, title)
- Color-code tasks theo priority
- Hiển thị due date với warning cho overdue tasks

## Phase 3: Collaboration Features

### Backend

- Tạo TaskShare model để quản lý shared tasks
- Thêm fields vào Task model: `sharedWith` (array of userIds), `assignedTo`, `comments`
- Tạo Comment model với userId, taskId, content, timestamp
- API endpoints: share task, assign task, add/delete comments
- Real-time notifications (optional: Socket.io)

### Frontend

- Tạo ShareTask component với user search/selection
- Tạo Comments section trong TaskDetail
- Hiển thị assigned user avatar
- Notification badge cho shared/assigned tasks
- Filter để xem "My Tasks", "Shared with me", "Assigned to me"

## Phase 4: UI/UX Improvements

### Frontend

- Implement Dark Mode với toggle button
  - Tạo ThemeContext
  - Dark theme CSS variables
  - Persist theme preference in localStorage
- Drag-and-drop functionality để sắp xếp tasks (react-beautiful-dnd)
- Task list views: List view, Grid view, Kanban board
- Animation và transitions (Framer Motion hoặc React Spring)
- Responsive design improvements cho mobile
- Calendar view để xem tasks theo timeline
- Dashboard với statistics và charts (Chart.js hoặc Recharts)
- Export tasks to CSV/PDF

### Additional Features

- Toast notifications cho actions (react-toastify)
- Keyboard shortcuts
- Task templates
- Recurring tasks
- Subtasks/checklist within tasks

## Phase 5: Testing & Deployment

- Viết tests cho backend API (Jest/Supertest)
- Viết tests cho frontend components (React Testing Library)
- Setup CI/CD pipeline
- Deploy backend lên Railway/Render
- Deploy frontend lên Vercel/Netlify
- Setup MongoDB Atlas cho production
- Environment configuration cho development/production

## Key Files to Create/Modify

**Backend:**

- `backend/src/models/userModel.js` (new)
- `backend/src/models/taskModel.js` (modify)
- `backend/src/models/categoryModel.js` (new)
- `backend/src/models/commentModel.js` (new)
- `backend/src/routes/authRoutes.js` (new)
- `backend/src/middleware/authMiddleware.js` (new)
- `backend/src/routes/tasksRouters.js` (modify)
- `backend/src/server.js` (modify)

**Frontend:**

- `frontend/src/context/AuthContext.jsx` (new)
- `frontend/src/context/ThemeContext.jsx` (new)
- `frontend/src/components/Auth/Login.jsx` (new)
- `frontend/src/components/Auth/Register.jsx` (new)
- `frontend/src/components/TaskForm.jsx` (new)
- `frontend/src/components/TaskDetail.jsx` (new)
- `frontend/src/components/FilterBar.jsx` (new)
- `frontend/src/components/KanbanBoard.jsx` (new)
- `frontend/src/components/Dashboard.jsx` (new)
- `frontend/src/components/TaskList.jsx` (modify)
- `frontend/src/App.jsx` (modify)

## Dependencies to Add

**Backend:**

```json
"bcryptjs": "^2.4.3",
"jsonwebtoken": "^9.0.2",
"express-validator": "^7.0.1"
```

**Frontend:**

```json
"react-router-dom": "^6.20.0",
"react-beautiful-dnd": "^13.1.1",
"react-toastify": "^9.1.3",
"date-fns": "^2.30.0",
"recharts": "^2.10.0"
```

### To-dos

- [x] Implement user authentication backend (models, routes, middleware)
- [x] Implement authentication frontend (login, register, context)
- [x] Add enhanced task features (priority, due date, category, tags)
- [ ] Implement filtering, sorting, and search functionality
- [ ] Add collaboration features (sharing, assignments, comments)
- [ ] Implement dark mode with theme toggle
- [ ] Add drag-and-drop, multiple views (grid, kanban), and animations
- [ ] Create dashboard with statistics and charts