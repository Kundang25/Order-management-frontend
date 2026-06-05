import React, { useState, useEffect } from 'react';
import { X, Menu, LogOut, Home, LayoutDashboard, Package, BookOpen, Users, ShoppingBag, ClipboardList, BarChart } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Chef from "../../assets/Chief.jpg";
import { auth } from "../../firebase/firebase"; 
import { signOut } from "firebase/auth";

const NavbarLinks = [
  { title: "Home", path: "/HomePage", icon: Home },
  { title: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { title: "Inventory", path: "/Inventory", icon: Package },
  { title: "Menu", path: "/menu", icon: BookOpen },
  { title: "Contacts", path: "/contact-us", icon: Users },
  { title: "Combos", path: "/combos", icon: ShoppingBag },
  { title: "Orders", path: "/orders", icon: ClipboardList },
  { title: "Records", path: "/records", icon: BarChart },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login?logout=true');
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-white text-emerald-700 shadow-lg' 
        : 'bg-gradient-to-br from-emerald-500 to-green-400 text-white'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className={`h-12 w-12 overflow-hidden rounded-full border-2 ${
              scrolled ? 'border-emerald-500' : 'border-white'
            } transition-all duration-300`}>
              <img 
                src={Chef} 
                alt="Canteen Logo"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
            </div>
            <div className="flex flex-col">
              <span className={`text-xl font-bold font-serif tracking-tight ${
                scrolled ? 'text-emerald-700' : 'text-white'
              } group-hover:text-emerald-300 transition-colors duration-200`}>
                Canteen Hub
              </span>
              <span className={`text-xs ${
                scrolled ? 'text-emerald-600' : 'text-emerald-100'
              } font-medium`}>
                Management System
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center space-x-1 justify-end">
            {NavbarLinks.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path || "#"}
                  className={`flex items-center px-3 py-2 mx-1 rounded-md text-sm font-medium transition-all duration-200 ${
                    active 
                      ? scrolled 
                        ? 'bg-emerald-100 text-emerald-700 font-semibold' 
                        : 'bg-emerald-600 text-white font-semibold'
                      : scrolled
                        ? 'text-emerald-700 hover:bg-emerald-50' 
                        : 'text-white hover:bg-emerald-600/50'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-1.5" />
                  {link.title}
                </Link>
              );
            })}
            
            <button
              onClick={handleLogout}
              className={`flex items-center px-4 py-2 ml-2 rounded-md text-sm font-medium transition-all duration-200 ${
                scrolled 
                  ? 'bg-red-500 hover:bg-red-600 text-white' 
                  : 'bg-white text-red-500 hover:bg-red-50'
              }`}
            >
              <LogOut className="w-4 h-4 mr-1.5" />
              Logout
            </button>
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`inline-flex items-center justify-center p-2 rounded-md transition-all duration-200 focus:outline-none ${
                scrolled 
                  ? 'text-emerald-700 hover:bg-emerald-100' 
                  : 'text-white hover:bg-emerald-600'
              }`}
            >
              {isOpen ? (
                <X className="block h-6 w-6" />
              ) : (
                <Menu className="block h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div 
        className={`md:hidden transition-all duration-300 ease-in-out ${
          isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        } overflow-hidden ${scrolled ? 'bg-white' : 'bg-emerald-600'}`}
      >
        <div className="px-4 py-2 space-y-1">
          {NavbarLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.path);
            return (
              <Link
                key={link.path}
                to={link.path || "#"}
                className={`flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200 ${
                  active 
                    ? scrolled 
                      ? 'bg-emerald-100 text-emerald-700 font-semibold' 
                      : 'bg-emerald-700 text-white font-semibold'
                    : scrolled
                      ? 'text-emerald-700 hover:bg-emerald-50' 
                      : 'text-white hover:bg-emerald-700'
                }`}
                onClick={() => setIsOpen(false)}
              >
                <Icon className="w-4 h-4 mr-2" />
                {link.title}
              </Link>
            );
          })}
          
          <button
            onClick={handleLogout}
            className={`flex items-center w-full px-3 py-2.5 mt-2 rounded-md text-sm font-medium transition-all duration-200 ${
              scrolled 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'bg-white text-red-500 hover:bg-red-50'
            }`}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;