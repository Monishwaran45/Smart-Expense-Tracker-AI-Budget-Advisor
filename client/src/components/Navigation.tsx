import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navigation: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <span className="text-2xl mr-2">💰</span>
              <h1 className="text-white text-xl font-bold">Expense Tracker</h1>
            </div>
            <div className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-4">
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 focus-visible-ring ${
                      isActive
                        ? 'bg-blue-800 text-white shadow-md'
                        : 'text-blue-100 hover:bg-blue-500 hover:text-white'
                    }`
                  }
                  aria-label="Dashboard"
                >
                  📊 Dashboard
                </NavLink>
                <NavLink
                  to="/expenses"
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 focus-visible-ring ${
                      isActive
                        ? 'bg-blue-800 text-white shadow-md'
                        : 'text-blue-100 hover:bg-blue-500 hover:text-white'
                    }`
                  }
                  aria-label="Expenses"
                >
                  💳 Expenses
                </NavLink>
                <NavLink
                  to="/ai-advisor"
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 focus-visible-ring ${
                      isActive
                        ? 'bg-blue-800 text-white shadow-md'
                        : 'text-blue-100 hover:bg-blue-500 hover:text-white'
                    }`
                  }
                  aria-label="AI Advisor"
                >
                  🤖 AI Advisor
                </NavLink>
              </div>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <span className="text-blue-100 text-sm">
              Welcome, {user?.name || 'User'}
            </span>
            <button
              onClick={handleLogout}
              className="btn bg-blue-800 hover:bg-blue-900 text-white px-4 py-2 rounded-md text-sm font-medium transition-all shadow-md focus-visible-ring"
              aria-label="Logout"
            >
              Logout
            </button>
          </div>
          <div className="md:hidden flex items-center">
            <button
              onClick={toggleMobileMenu}
              className="text-blue-100 hover:text-white p-2 rounded-md focus-visible-ring"
              aria-label="Toggle mobile menu"
              aria-expanded={mobileMenuOpen}
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {mobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>
      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fade-in">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <NavLink
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-800 text-white'
                    : 'text-blue-100 hover:bg-blue-500 hover:text-white'
                }`
              }
            >
              📊 Dashboard
            </NavLink>
            <NavLink
              to="/expenses"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-800 text-white'
                    : 'text-blue-100 hover:bg-blue-500 hover:text-white'
                }`
              }
            >
              💳 Expenses
            </NavLink>
            <NavLink
              to="/ai-advisor"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-800 text-white'
                    : 'text-blue-100 hover:bg-blue-500 hover:text-white'
                }`
              }
            >
              🤖 AI Advisor
            </NavLink>
            <div className="border-t border-blue-500 mt-2 pt-2">
              <div className="px-3 py-2 text-blue-100 text-sm">
                Welcome, {user?.name || 'User'}
              </div>
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-blue-100 hover:bg-blue-500 hover:text-white transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;
