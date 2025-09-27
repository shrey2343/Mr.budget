# Mr.Budget - Personal Finance & Expense Tracking App

A comprehensive budget and finance application built with the MERN stack that not only tracks expenses but also provides AI-powered predictions and insights for better financial management.

## 🚀 Features

### Core Functionality
- **Expense Tracking**: Record and categorize income and expenses
- **Budget Management**: Set up and monitor spending limits
- **Category Management**: Organize expenses with custom categories
- **User Authentication**: Secure JWT-based authentication system

### Advanced Features
- **AI-Powered Predictions**: Machine learning algorithms predict future spending patterns
- **Spending Insights**: Analyze spending habits and trends
- **Budget Alerts**: Get notified when approaching or exceeding budget limits
- **Interactive Dashboard**: Visual charts and graphs for better financial overview
- **Multi-Currency Support**: Support for USD, EUR, GBP, INR, CAD, AUD

### Prediction Algorithms
- **Linear Regression**: Trend analysis for spending patterns
- **Moving Averages**: Smooth out spending fluctuations
- **Weighted Analysis**: Recent data has more influence on predictions
- **Category-wise Forecasting**: Predict spending by expense categories
- **Confidence Scoring**: Indicates prediction reliability

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **express-validator** for input validation
- **moment.js** for date handling

### Frontend
- **React 19** with modern hooks
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Recharts** for data visualization
- **React Hook Form** for form management
- **Axios** for API calls
- **Lucide React** for icons

## 📁 Project Structure

```
Mr.Budget/
├── backend/
│   ├── models/          # MongoDB models
│   │   ├── User.js
│   │   ├── Expense.js
│   │   ├── Category.js
│   │   └── Budget.js
│   ├── routes/          # API routes
│   │   ├── auth.js
│   │   ├── expenses.js
│   │   ├── categories.js
│   │   ├── budgets.js
│   │   └── predictions.js
│   ├── middleware/      # Custom middleware
│   │   └── auth.js
│   ├── app.js          # Main server file
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── contexts/    # React contexts
│   │   ├── utils/       # Utility functions
│   │   └── App.jsx
│   └── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd Mr.Budget
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   
   # Create environment file
   cp env.example .env
   
   # Edit .env with your configuration
   MONGODB_URI=mongodb://localhost:27017/mr-budget
   JWT_SECRET=your_super_secret_jwt_key_here
   PORT=5000
   NODE_ENV=development
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   
   # Create environment file
   cp env.example .env
   
   # Edit .env with your configuration
   VITE_API_URL=http://localhost:5000/api
   ```

4. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   ```

5. **Run the Application**
   
   **Backend (Terminal 1):**
   ```bash
   cd backend
   npm run dev
   ```
   
   **Frontend (Terminal 2):**
   ```bash
   cd frontend
   npm run dev
   ```

6. **Access the Application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Expenses
- `GET /api/expenses` - Get all expenses (with filters)
- `POST /api/expenses` - Create new expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense
- `GET /api/expenses/stats` - Get expense statistics

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create new category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Budgets
- `GET /api/budgets` - Get all budgets
- `POST /api/budgets` - Create new budget
- `PUT /api/budgets/:id` - Update budget
- `DELETE /api/budgets/:id` - Delete budget
- `GET /api/budgets/summary` - Get budget summary

### Predictions
- `GET /api/predictions/expense-forecast` - Get expense predictions
- `GET /api/predictions/budget-alerts` - Get budget alerts
- `GET /api/predictions/insights` - Get spending insights

## 🧠 Prediction Algorithm Details

### Linear Regression
- Analyzes historical spending data to identify trends
- Calculates slope and intercept for future predictions
- Provides R-squared value for confidence scoring

### Moving Averages
- Smooths out spending fluctuations
- Uses 3-period moving average by default
- Helps identify underlying spending patterns

### Weighted Analysis
- Recent data points have higher influence
- Prevents outdated data from skewing predictions
- Adapts to changing spending habits

### Category-wise Forecasting
- Separate predictions for each expense category
- Identifies which categories are trending up/down
- Helps with targeted budget adjustments

## 🎨 UI/UX Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark/Light Theme**: User preference support
- **Interactive Charts**: Recharts integration for data visualization
- **Real-time Updates**: Live budget and expense tracking
- **Toast Notifications**: User feedback for all actions
- **Loading States**: Smooth user experience during data fetching

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage
- **Input Validation**: express-validator for data sanitization
- **CORS Protection**: Configured for secure cross-origin requests
- **Protected Routes**: Frontend route protection

## 📈 Future Enhancements

- [ ] Receipt photo upload and OCR
- [ ] Bank account integration
- [ ] Investment tracking
- [ ] Bill reminders and automation
- [ ] Export to PDF/Excel
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Multi-user household support
- [ ] Goal setting and tracking
- [ ] Tax preparation features

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the existing issues on GitHub
2. Create a new issue with detailed information
3. Include error messages and steps to reproduce

## 🙏 Acknowledgments

- React team for the amazing framework
- MongoDB for the flexible database
- Tailwind CSS for the utility-first styling
- Recharts for the beautiful charts
- All open-source contributors

---

**Happy Budgeting! 💰**
