# SmartBudget AI - Personal Finance Management

A comprehensive personal finance management application with AI-powered insights, built with React, TypeScript, and MySQL.

## Features

- 💰 **Transaction Management** - Track income and expenses with AI categorization
- 📊 **Budget Planning** - Set and monitor spending limits with visual progress
- 🎯 **Financial Goals** - Create and track savings goals with progress monitoring
- 📅 **Bill Reminders** - Never miss a payment with smart notifications
- 🏦 **Account Management** - Manage multiple financial accounts
- 🤖 **AI Insights** - Powered by Google Gemini for personalized recommendations
- 📈 **Analytics & Reports** - Comprehensive financial analysis and export options

## Prerequisites

- Node.js 18+ and npm
- MySQL 8.0+
- Google Gemini API key (optional, for AI features)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd smartbudget-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up MySQL Database**
   ```sql
   CREATE DATABASE smartbudget;
   CREATE USER 'smartbudget_user'@'localhost' IDENTIFIED BY 'your_password';
   GRANT ALL PRIVILEGES ON smartbudget.* TO 'smartbudget_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

4. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   VITE_MYSQL_HOST=localhost
   VITE_MYSQL_PORT=3306
   VITE_MYSQL_USER=smartbudget_user
   VITE_MYSQL_PASSWORD=your_password
   VITE_MYSQL_DATABASE=smartbudget
   VITE_JWT_SECRET=your-super-secret-jwt-key
   VITE_GEMINI_API_KEY=your_gemini_api_key
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

## Database Schema

The application automatically creates the following tables:

- `users` - User accounts and profiles
- `transactions` - Financial transactions
- `budgets` - Budget categories and limits
- `financial_goals` - Savings goals and targets
- `bill_reminders` - Bill tracking and notifications
- `accounts` - Financial account management

## AI Features

To enable AI-powered features:

1. Get a Google Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Add it to your `.env` file or configure it in the Settings panel
3. Enjoy enhanced transaction categorization and personalized insights

## Usage

1. **Sign Up/Sign In** - Create an account or log in
2. **Add Transactions** - Record your income and expenses
3. **Set Budgets** - Create spending limits for different categories
4. **Track Goals** - Set financial goals and monitor progress
5. **Manage Bills** - Add recurring bills and get reminders
6. **View Analytics** - Analyze your spending patterns and get AI insights

## Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Database**: MySQL 8.0
- **Authentication**: JWT tokens with bcrypt
- **AI**: Google Gemini API
- **Charts**: Recharts
- **Forms**: React Hook Form with Yup validation
- **Build Tool**: Vite

## Security Features

- Password hashing with bcrypt
- JWT-based authentication
- SQL injection protection with parameterized queries
- Input validation and sanitization
- Secure environment variable handling

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, please open an issue on GitHub or contact the development team.