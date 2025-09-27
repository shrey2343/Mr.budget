# Mr.Budget Setup Guide

## Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- Git

## Quick Setup

### 1. Environment Setup

Create the following environment files:

**Backend (.env in backend folder):**
```
MONGODB_URI=mongodb://localhost:27017/mr-budget
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production
PORT=5000
NODE_ENV=development
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
FRONTEND_URL=http://localhost:5173
```

**Frontend (.env in frontend folder):**
```
VITE_API_URL=http://localhost:5000/api
```

### 2. Install Dependencies

**Option A: Using the root package.json (Recommended)**
```bash
# Install all dependencies
npm run install:all

# Or install separately
npm run install:backend
npm run install:frontend
```

**Option B: Manual installation**
```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

### 3. Start the Application

**Option A: Start both servers (Recommended)**
```bash
npm run dev
```

**Option B: Start separately**
```bash
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend
npm run dev:frontend
```

### 4. Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Health Check: http://localhost:5000/api/health

## Troubleshooting

### PowerShell Execution Policy Issue
If you get PowerShell execution policy errors:

1. **Option A: Use Command Prompt instead of PowerShell**
   - Open Command Prompt (cmd)
   - Navigate to project directory
   - Run the commands

2. **Option B: Change PowerShell execution policy**
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
   ```

3. **Option C: Use npm with npx**
   ```bash
   npx npm install
   ```

### MongoDB Connection Issues
- Make sure MongoDB is running
- Check if the connection string is correct
- For cloud MongoDB, update the MONGODB_URI in .env

### Port Already in Use
- Backend (5000): Change PORT in backend/.env
- Frontend (5173): Vite will automatically use next available port

## Features Included

✅ **Authentication System**
- User registration and login
- Password reset via email
- JWT token authentication
- Protected routes

✅ **Expense Management**
- Add, edit, delete expenses
- Categorize expenses
- Search and filter
- Income/expense tracking

✅ **Budget Management**
- Create and manage budgets
- Budget progress tracking
- Budget alerts and warnings

✅ **Categories**
- Create custom categories
- Category-based spending analysis

✅ **Predictions & Analytics**
- Overspend prediction by 20th of month
- Spending insights and patterns
- Budget alerts and recommendations

✅ **Responsive UI**
- Modern, clean design
- Mobile-friendly
- Dark/light theme support
- Toast notifications

## API Endpoints

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me
- PUT /api/auth/profile
- POST /api/auth/forgot-password
- POST /api/auth/reset-password

### Expenses
- GET /api/expenses
- POST /api/expenses
- PUT /api/expenses/:id
- DELETE /api/expenses/:id
- GET /api/expenses/stats

### Budgets
- GET /api/budgets
- POST /api/budgets
- PUT /api/budgets/:id
- DELETE /api/budgets/:id
- GET /api/budgets/summary

### Categories
- GET /api/categories
- POST /api/categories
- PUT /api/categories/:id
- DELETE /api/categories/:id

### Predictions
- GET /api/predictions/overspend-forecast
- GET /api/predictions/expense-forecast
- GET /api/predictions/budget-alerts
- GET /api/predictions/insights

## Development

### Project Structure
```
mr-budget/
├── backend/           # Node.js/Express API
│   ├── models/        # MongoDB models
│   ├── routes/        # API routes
│   ├── middleware/    # Custom middleware
│   └── services/      # Business logic
├── frontend/          # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   └── utils/         # Utility functions
└── package.json       # Root package.json with scripts
```

### Available Scripts
- `npm run setup` - Run setup script
- `npm run install:all` - Install all dependencies
- `npm run dev` - Start both frontend and backend
- `npm run build:frontend` - Build frontend for production
- `npm run start:backend` - Start backend in production mode

## Production Deployment

1. Build the frontend:
   ```bash
   npm run build:frontend
   ```

2. Set production environment variables
3. Start the backend:
   ```bash
   npm run start:backend
   ```

4. Serve the frontend build files through a web server or CDN

## Support

If you encounter any issues:
1. Check the console for error messages
2. Verify all environment variables are set
3. Ensure MongoDB is running
4. Check if ports are available
5. Review the API endpoints documentation

Happy Budgeting! 💰
