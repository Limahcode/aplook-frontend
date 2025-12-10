import { Link } from 'react-router-dom';
import { FaShoppingCart, FaLaptop, FaUser, FaSignOutAlt, FaSignInAlt, FaCog } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import SearchBar from './SearchBar';

const Navbar = () => {
    const { getCartCount } = useCart();
    const { user, logout, isAuthenticated } = useAuth();

    return (
        <nav className="bg-gradient-to-r from-primary-dark to-primary shadow-lg sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-3 text-white text-xl font-bold hover:text-gold transition">
                        <FaLaptop className="text-3xl text-gold" />
                        <span className="hidden md:block">Aplook</span>
                    </Link>

                    {/* Search Bar */}
                    <SearchBar />

                    {/* Menu */}
                    <div className="flex items-center gap-4 md:gap-6">
                        <Link to="/" className="hidden md:block text-white hover:text-gold transition font-medium">
                            Home
                        </Link>
                        <Link to="/products" className="hidden md:block text-white hover:text-gold transition font-medium">
                            Products
                        </Link>
                        
                        {/* Auth Links */}
                        {isAuthenticated ? (
                            <>
                                {/* Admin Link */}
                                {user?.is_admin && (
                                    <Link
                                        to="/admin/dashboard"
                                        className="hidden lg:flex text-white hover:text-gold transition font-medium items-center gap-2"
                                    >
                                        <FaCog /> Admin
                                    </Link>
                                )}
                                <Link
                                    to="/admin/coupons"
                                        className="hidden lg:flex text-white hover:text-gold transition font-medium items-center gap-2"
                                >
                                    Manage Coupons
                                </Link>
                                {/* User Dashboard */}
                                <Link to="/dashboard" className="hidden lg:flex text-white hover:text-gold transition font-medium items-center gap-2">
                                    <FaUser /> {user?.name}
                                </Link>

                                {/* Logout */}
                                <button
                                    onClick={logout}
                                    className="hidden md:flex text-white hover:text-gold transition font-medium items-center gap-2"
                                >
                                    <FaSignOutAlt />
                                </button>
                            </>
                        ) : (
                            <Link to="/login" className="text-white hover:text-gold transition font-medium flex items-center gap-2">
                                <FaSignInAlt /> <span className="hidden md:inline">Login</span>
                            </Link>
                        )}

                        {/* Cart */}
                        <Link to="/cart" className="text-white hover:text-gold transition relative">
                            <FaShoppingCart className="text-2xl" />
                            {getCartCount() > 0 && (
                                <span className="absolute -top-2 -right-2 bg-gold text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                                    {getCartCount()}
                                </span>
                            )}
                        </Link>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;