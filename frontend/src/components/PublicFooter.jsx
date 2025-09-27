import { Link } from 'react-router-dom';

export const PublicFooter = () => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-center">
          <div className="flex items-center space-x-6 mb-4 sm:mb-0">
            <Link to="/privacy-policy" className="text-sm text-gray-500 hover:text-primary-600">
              Privacy Policy
            </Link>
            <Link to="/terms-and-conditions" className="text-sm text-gray-500 hover:text-primary-600">
              Terms & Conditions
            </Link>
            <a href="mailto:support@mr-budget.com" className="text-sm text-gray-500 hover:text-primary-600">
              Support
            </a>
          </div>
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} Mr.Budget. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
