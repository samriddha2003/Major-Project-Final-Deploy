
import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { LogOut, Bot, Stethoscope, FileText, LayoutDashboard, HeartPulse, Sun, Moon, Menu, X, LifeBuoy } from 'lucide-react';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setIsMobileMenuOpen(false);
    navigate('/login');
  };
  
  const handleMobileNavClick = (path: string) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  const commonLinkClasses = "flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium transition-colors";
  const activeLinkClasses = "bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white";
  const inactiveLinkClasses = "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800";
  
  const navLink = (to: string, icon: React.ReactNode, text: string) => (
    <NavLink 
      to={to} 
      className={({ isActive }) => `${commonLinkClasses} ${isActive ? activeLinkClasses : inactiveLinkClasses}`}
      onClick={() => isMobileMenuOpen && setIsMobileMenuOpen(false)}
    >
      {icon} {text}
    </NavLink>
  );

  const renderNavLinks = (isMobile: boolean) => (
    <>
      {user ? (
        <>
          {navLink("/dashboard", <LayoutDashboard size={isMobile ? 20 : 18} />, "Dashboard")}
          {navLink("/questionnaire", <FileText size={isMobile ? 20 : 18} />, "Assessment")}
          {navLink("/doctors", <Stethoscope size={isMobile ? 20 : 18} />, "Find Doctors")}
          {navLink("/chat", <Bot size={isMobile ? 20 : 18} />, "Chat")}
        </>
      ) : null}
    </>
  );

  const DesktopNav = () => (
    <div className="hidden md:flex items-center space-x-2">
      {navLink("/lifestyle", <HeartPulse size={18} />, "Lifestyle")}
      {navLink("/help", <LifeBuoy size={18} />, "Crisis Help")}
      {renderNavLinks(false)}
      {user ? (
        <button onClick={handleLogout} className={`${commonLinkClasses} ${inactiveLinkClasses}`}>
          <LogOut size={18} /> Logout
        </button>
      ) : (
        <>
          <NavLink to="/login" className={({ isActive }) => `${commonLinkClasses} ${isActive ? activeLinkClasses : inactiveLinkClasses}`}>Login</NavLink>
          <NavLink to="/register" className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors bg-teal-500 text-white hover:bg-teal-600">Register</NavLink>
        </>
      )}
      <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
      </button>
    </div>
  );

  const MobileMenu = () => (
     <div className={`absolute top-0 inset-x-0 p-2 transition transform origin-top-right md:hidden ${isMobileMenuOpen ? 'block' : 'hidden'} z-50`}>
        <div className="rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 bg-white dark:bg-slate-900 divide-y-2 divide-slate-100 dark:divide-slate-800">
            <div className="pt-5 pb-6 px-5">
                <div className="flex items-center justify-between">
                    <NavLink to="/" className="flex items-center gap-2 text-xl font-bold text-teal-600 dark:text-teal-400" onClick={() => setIsMobileMenuOpen(false)}>
                        <Bot size={28} />
                        <span>MindWell AI</span>
                    </NavLink>
                    <div className="-mr-2 flex items-center gap-2">
                      <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                      </button>
                      <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 rounded-md inline-flex items-center justify-center text-slate-400 hover:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none">
                          <X className="h-6 w-6" aria-hidden="true" />
                      </button>
                    </div>
                </div>
                <div className="mt-6">
                    <nav className="grid gap-y-2">
                        {renderNavLinks(true)}
                        <hr className="my-2 border-slate-200 dark:border-slate-700" />
                        <h3 className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Resources</h3>
                        {navLink("/lifestyle", <HeartPulse size={20} />, "Lifestyle")}
                        {navLink("/help", <LifeBuoy size={20} />, "Crisis Help")}
                        <hr className="my-2 border-slate-200 dark:border-slate-700" />
                        {user ? (
                             <button onClick={handleLogout} className={`${commonLinkClasses} ${inactiveLinkClasses} justify-start w-full`}>
                                <LogOut size={20} /> Logout
                            </button>
                        ) : (
                             <div className="pt-4">
                                <button onClick={() => handleMobileNavClick('/register')} className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-full shadow-sm text-base font-medium text-white bg-teal-600 hover:bg-teal-700">Get Started</button>
                                <p className="mt-4 text-center text-base font-medium text-slate-500 dark:text-slate-400">
                                    Existing user?{' '}
                                    <button onClick={() => handleMobileNavClick('/login')} className="text-teal-600 dark:text-teal-400 hover:text-teal-500 font-semibold">
                                        Sign in
                                    </button>
                                </p>
                            </div>
                        )}
                    </nav>
                </div>
            </div>
        </div>
    </div>
  )

  return (
    <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-sm sticky top-0 z-40">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <NavLink to="/" className="flex-shrink-0 flex items-center gap-2 text-xl font-bold text-teal-600 dark:text-teal-400">
            <Bot size={28} />
            <span className="hidden sm:inline">MindWell AI</span>
          </NavLink>
          <DesktopNav />
          <div className="flex items-center md:hidden">
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none">
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        </div>
      </nav>
      <MobileMenu />
    </header>
  );
};

export default Header;