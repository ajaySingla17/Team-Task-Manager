# Team Task Manager

A full-stack web application for managing team projects and tasks efficiently. Built with MERN (MongoDB, Express, React, Node.js).

## Features

✅ **User Authentication**
- User registration and login with JWT
- Secure password hashing with bcrypt
- Protected API routes

✅ **Project Management**
- Create and manage projects
- Add/remove team members (Admin only)
- View assigned projects
- Real-time member list

✅ **Task Management**
- Create tasks with title, description, due date, and priority
- Assign tasks to team members
- Update task status (To Do, In Progress, Done)
- Edit and delete tasks
- Kanban-style task board

✅ **Dashboard**
- View total tasks count
- Task statistics by status
- Overdue tasks tracking
- Tasks per user overview
- Quick overview of assigned tasks

✅ **Role-Based Access**
- Admin: Full control over projects and tasks
- Member: Can view and update assigned tasks

## Tech Stack

### Backend
- **Node.js** & **Express.js** - Server framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### Frontend
- **React** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **CSS3** - Styling

## Project Structure

```
EtharaAI/
├── server/                 # Backend
│   ├── config/            # Database configuration
│   ├── models/            # MongoDB schemas
│   ├── controllers/       # Business logic
│   ├── routes/            # API endpoints
│   ├── middleware/        # Authentication & validation
│   ├── server.js          # Main server file
│   └── package.json
│
└── client/                # Frontend
    ├── src/
    │   ├── components/    # Reusable React components
    │   ├── pages/         # Page components
    │   ├── services/      # API calls
    │   ├── styles/        # Global styles
    │   ├── App.js         # Main app component
    │   └── index.js       # React entry point
    └── package.json
```

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- MongoDB (local or cloud instance)

## Installation & Setup

### 1. Clone the repository
```bash
cd EtharaAI
```

### 2. Backend Setup

#### Install dependencies
```bash
cd server
npm install
```

#### Configure environment variables
Create a `.env` file in the server directory:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/team-task-manager
JWT_SECRET=your_super_secret_jwt_key_change_in_production
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

**To set up MongoDB:**
- **Local MongoDB**: Download and install from [mongodb.com](https://www.mongodb.com/try/download/community)
- **MongoDB Atlas (Cloud)**: Create a free account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)

#### Start the backend server
```bash
npm run dev
```
The server will run on `http://localhost:5000`

### 3. Frontend Setup

#### Open a new terminal and navigate to client
```bash
cd client
npm install
```

#### Start the React development server
```bash
npm start
```
The application will open at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Projects
- `GET /api/projects` - Get all user projects (protected)
- `POST /api/projects` - Create new project (protected)
- `GET /api/projects/:id` - Get specific project (protected)
- `POST /api/projects/:id/members` - Add member (protected, admin only)
- `DELETE /api/projects/:id/members` - Remove member (protected, admin only)
- `DELETE /api/projects/:id` - Delete project (protected, admin only)

### Tasks
- `GET /api/tasks/project/:projectId` - Get project tasks (protected)
- `GET /api/tasks/user/assigned` - Get user's assigned tasks (protected)
- `POST /api/tasks` - Create new task (protected)
- `PUT /api/tasks/:id` - Update task (protected)
- `DELETE /api/tasks/:id` - Delete task (protected)
- `GET /api/tasks/dashboard/stats` - Get dashboard statistics (protected)

## Usage

### 1. Register & Login
- Go to `http://localhost:3000/register` to create an account
- Login with your credentials

### 2. Create a Project
- Click "New Project" on the Projects page
- Fill in the project name and description
- You automatically become the Admin

### 3. Manage Team Members
- On the Projects page, click "Manage" on your project
- Add members by their email or user ID
- Remove members (Admin only)

### 4. Create & Manage Tasks
- Click on a project to view its tasks
- Create a new task with title, description, assignee, priority, and due date
- Update task status using the Kanban board
- Edit or delete tasks

### 5. View Dashboard
- The Dashboard shows statistics:
  - Total tasks
  - Tasks by status
  - Overdue tasks
  - Your assigned tasks

## Key Features Explained

### Authentication Flow
1. User registers with name, email, and password
2. Password is hashed using bcryptjs (10 salt rounds)
3. JWT token is generated upon successful login
4. Token is stored in localStorage and sent with each request
5. Protected routes validate the token via middleware

### Role-Based Access Control
- **Admin**: Created projects, full control over members and tasks
- **Member**: Added to project, can view and update assigned tasks

### Task Management
- Tasks have status, priority, due date, and assignee
- Kanban board visualization with drag-and-drop status updates
- Automatic overdue tracking

## Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### Project
```javascript
{
  name: String,
  description: String,
  admin: ObjectId (User),
  members: [ObjectId] (User),
  createdAt: Date,
  updatedAt: Date
}
```

### Task
```javascript
{
  title: String,
  description: String,
  project: ObjectId,
  assignedTo: ObjectId (User),
  createdBy: ObjectId (User),
  status: String (To Do, In Progress, Done),
  priority: String (Low, Medium, High),
  dueDate: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running locally or check your connection string in `.env`
- For MongoDB Atlas, whitelist your IP address in the security settings

### CORS Error
- Ensure `CLIENT_URL` in `.env` matches your frontend URL
- Check that CORS middleware is properly configured in server.js

### Token Issues
- Clear localStorage and login again
- Check JWT_SECRET in `.env` hasn't changed

### Port Already in Use
- Change the PORT in `.env` to an available port
- Kill the process using the port: `lsof -ti :5000 | xargs kill -9` (Mac/Linux)

## Deployment

For deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md) (Railway deployment guide)

## Future Enhancements

- File attachments for tasks
- Comments and activity logs
- Email notifications
- Task filtering and sorting
- Recurring tasks
- Time tracking
- Mobile app

## Contributing

This is an educational project. Feel free to fork and customize as needed.

## License

MIT License - feel free to use this project for learning purposes.

## Support

For questions or issues, please create an issue in the repository.

---

**Happy Task Managing! 🚀**
