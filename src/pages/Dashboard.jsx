import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { FaUser, FaEnvelope, FaShoppingBag, FaBox, FaClock } from 'react-icons/fa';

const Dashboard = () => {
    const { user, isAuthenticated, loading: authLoading } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isAuthenticated) {
            fetchOrders();
        }
    }, [isAuthenticated]);

    const fetchOrders = async () => {
        try {
            const response = await axios.get('http://localhost:8000/api/my-orders');
            setOrders(response.data.data);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-2xl text-gray-600">Loading...</div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    const getStatusColor = (status) => {
        const colors = {
            pending: 'bg-yellow-100 text-yellow-800',
            processing: 'bg-blue-100 text-blue-800',
            shipped: 'bg-purple-100 text-purple-800',
            delivered: 'bg-green-100 text-green-800',
            cancelled: 'bg-red-100 text-red-800',
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-amber-50 py-12 px-4">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-gold mb-12">
                    My Dashboard
                </h1>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Profile Section */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-xl p-8">
                            <div className="text-center mb-6">
                                <div className="w-24 h-24 bg-gradient-to-r from-primary to-gold rounded-full flex items-center justify-center mx-auto mb-4">
                                    <FaUser className="text-4xl text-white" />
                                </div>
                                <h2 className="text-2xl font-bold text-secondary mb-2">{user?.name}</h2>
                                <p className="text-gray-600 flex items-center justify-center gap-2">
                                    <FaEnvelope /> {user?.email}
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div className="bg-gradient-to-r from-blue-50 to-amber-50 rounded-lg p-4">
                                    <p className="text-sm text-gray-600 mb-1">Total Orders</p>
                                    <p className="text-3xl font-bold text-primary">{orders.length}</p>
                                </div>

                                <div className="bg-gradient-to-r from-blue-50 to-amber-50 rounded-lg p-4">
                                    <p className="text-sm text-gray-600 mb-1">Member Since</p>
                                    <p className="text-lg font-bold text-secondary">
                                        {new Date(user?.created_at).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Orders Section */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-2xl shadow-xl p-8">
                            <h2 className="text-3xl font-bold text-secondary mb-6 flex items-center gap-3">
                                <FaShoppingBag className="text-gold" /> Order History
                            </h2>

                            {loading ? (
                                <p className="text-center text-gray-600 py-8">Loading orders...</p>
                            ) : orders.length === 0 ? (
                                <div className="text-center py-12">
                                    <FaBox className="text-6xl text-gray-300 mx-auto mb-4" />
                                    <p className="text-xl text-gray-600 mb-6">No orders yet</p>
                                    <Link
                                        to="/products"
                                        className="inline-block bg-gradient-to-r from-gold to-gold-dark text-white px-8 py-3 rounded-lg font-bold hover:scale-105 transition"
                                    >
                                        Start Shopping
                                    </Link>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {orders.map((order) => (
                                        <div
                                            key={order.id}
                                            className="border-2 border-gray-200 rounded-xl p-6 hover:border-gold transition"
                                        >
                                            {/* Order Header */}
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <Link
                                                        to={`/order-confirmation/${order.order_number}`}
                                                        className="text-xl font-bold text-primary hover:text-gold transition"
                                                    >
                                                        {order.order_number}
                                                    </Link>
                                                    <p className="text-sm text-gray-600 flex items-center gap-2 mt-1">
                                                        <FaClock /> {new Date(order.created_at).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <span className={`px-4 py-2 rounded-full text-sm font-bold ${getStatusColor(order.status)}`}>
                                                    {order.status.toUpperCase()}
                                                </span>
                                            </div>

                                            {/* Order Items */}
                                            <div className="space-y-3 mb-4">
                                                {order.order_items.map((item) => (
                                                    <div key={item.id} className="flex justify-between text-sm">
                                                        <span className="text-gray-700">
                                                            {item.product.name} × {item.quantity}
                                                        </span>
                                                        <span className="font-semibold">
                                                            ${(item.price * item.quantity).toFixed(2)}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Order Total */}
                                            <div className="pt-4 border-t-2 border-gray-200 flex justify-between items-center">
                                                <span className="font-bold text-gray-700">Total:</span>
                                                <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-gold">
                                                    ${order.total_amount}
                                                </span>
                                            </div>

                                            {/* View Details Link */}
                                            <Link
                                                to={`/order-confirmation/${order.order_number}`}
                                                className="block mt-4 text-center text-primary hover:text-gold font-semibold transition"
                                            >
                                                View Details →
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;