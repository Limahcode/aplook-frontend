import { useState, useEffect } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { FaBox, FaShoppingCart, FaUsers, FaDollarSign, FaExclamationTriangle } from 'react-icons/fa';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const AdminDashboard = () => {
    const { user, isAuthenticated, loading: authLoading } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isAuthenticated && user?.is_admin) {
            fetchStats();
        }
    }, [isAuthenticated, user]);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/api/admin/dashboard`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });
            setStats(response.data.data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setLoading(false);
        }
    };

    // Helper function to safely format currency
    const formatCurrency = (value) => {
        const numValue = parseFloat(value) || 0;
        return numValue.toFixed(2);
    };

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-amber-50">
                <div className="text-3xl font-bold text-primary animate-pulse">Loading...</div>
            </div>
        );
    }

    if (!isAuthenticated || !user?.is_admin) {
        return <Navigate to="/" />;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-amber-50 py-12 px-4">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-gold mb-12">
                    Admin Dashboard
                </h1>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    <div className="bg-white rounded-2xl shadow-xl p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-semibold">Total Products</p>
                                <p className="text-4xl font-extrabold text-primary mt-2">
                                    {stats?.total_products || 0}
                                </p>
                            </div>
                            <FaBox className="text-5xl text-primary opacity-20" />
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-semibold">Total Orders</p>
                                <p className="text-4xl font-extrabold text-gold mt-2">
                                    {stats?.total_orders || 0}
                                </p>
                            </div>
                            <FaShoppingCart className="text-5xl text-gold opacity-20" />
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-semibold">Total Users</p>
                                <p className="text-4xl font-extrabold text-success mt-2">
                                    {stats?.total_users || 0}
                                </p>
                            </div>
                            <FaUsers className="text-5xl text-success opacity-20" />
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-xl p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-semibold">Total Revenue</p>
                                <p className="text-4xl font-extrabold text-primary mt-2">
                                    ${formatCurrency(stats?.total_revenue)}
                                </p>
                            </div>
                            <FaDollarSign className="text-5xl text-primary opacity-20" />
                        </div>
                    </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-8">
                    {/* Recent Orders */}
                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-secondary">Recent Orders</h2>
                            <Link to="/admin/orders" className="text-primary hover:text-gold font-semibold">
                                View All →
                            </Link>
                        </div>
                        <div className="space-y-4">
                            {stats?.recent_orders && stats.recent_orders.length > 0 ? (
                                stats.recent_orders.map((order) => (
                                    <div key={order.id} className="border-b pb-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-bold text-primary">{order.order_number}</p>
                                                <p className="text-sm text-gray-600">{order.customer_name}</p>
                                            </div>
                                            <span className="text-lg font-bold">${formatCurrency(order.total_amount)}</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center py-8 text-gray-600">No recent orders</p>
                            )}
                        </div>
                    </div>

                    {/* Low Stock Alert */}
                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <h2 className="text-2xl font-bold text-secondary mb-6 flex items-center gap-2">
                            <FaExclamationTriangle className="text-danger" /> Low Stock Alert
                        </h2>
                        <div className="space-y-4">
                            {stats?.low_stock_products && stats.low_stock_products.length > 0 ? (
                                stats.low_stock_products.map((product) => (
                                    <div key={product.id} className="border-b pb-4">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-bold text-secondary">{product.name}</p>
                                                <p className="text-sm text-gray-600">{product.brand}</p>
                                            </div>
                                            <span className="text-lg font-bold text-danger">
                                                {product.stock} left
                                            </span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-600 text-center py-8">All products have sufficient stock</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="mt-12 grid md:grid-cols-2 gap-6">
                    <Link
                        to="/admin/products"
                        className="bg-gradient-to-r from-primary to-primary-dark text-white p-8 rounded-2xl shadow-xl hover:scale-105 transition text-center"
                    >
                        <FaBox className="text-5xl mx-auto mb-4" />
                        <h3 className="text-2xl font-bold">Manage Products</h3>
                        <p className="mt-2 opacity-90">Add, edit, or remove products</p>
                    </Link>

                    <Link
                        to="/admin/orders"
                        className="bg-gradient-to-r from-gold to-gold-dark text-white p-8 rounded-2xl shadow-xl hover:scale-105 transition text-center"
                    >
                        <FaShoppingCart className="text-5xl mx-auto mb-4" />
                        <h3 className="text-2xl font-bold">Manage Orders</h3>
                        <p className="mt-2 opacity-90">View and update order status</p>
                    </Link>
                </div>


                
            </div>
        </div>
    );
};

export default AdminDashboard;