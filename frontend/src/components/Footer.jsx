import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Mr.Budget</h3>
            <p className="text-gray-600 text-sm mb-4">
              Your personal finance companion for smarter budgeting, expense tracking, and financial insights.
            </p>
            <p className="text-gray-500 text-sm">
              © {new Date().getFullYear()} Mr.Budget. All rights reserved.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/dashboard" className="text-sm text-gray-600 hover:text-primary-600">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/expenses" className="text-sm text-gray-600 hover:text-primary-600">
                  Expenses
                </Link>
              </li>
              <li>
                <Link to="/budgets" className="text-sm text-gray-600 hover:text-primary-600">
                  Budgets
                </Link>
              </li>
              <li>
                <Link to="/predictions" className="text-sm text-gray-600 hover:text-primary-600">
                  Predictions
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-4">Legal</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/privacy-policy" className="text-sm text-gray-600 hover:text-primary-600">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="text-sm text-gray-600 hover:text-primary-600">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <a href="mailto:support@mr-budget.com" className="text-sm text-gray-600 hover:text-primary-600">
                  Support
                </a>
              </li>
              <li>
                <a href="mailto:contact@mr-budget.com" className="text-sm text-gray-600 hover:text-primary-600">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-8 border-t border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-center">
            <p className="text-sm text-gray-500">
              Built with ❤️ for better financial management
            </p>
            <div className="mt-4 sm:mt-0 flex space-x-6">
              <Link to="/privacy-policy" className="text-sm text-gray-500 hover:text-primary-600">
                Privacy
              </Link>
              <Link to="/terms-and-conditions" className="text-sm text-gray-500 hover:text-primary-600">
                Terms
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
