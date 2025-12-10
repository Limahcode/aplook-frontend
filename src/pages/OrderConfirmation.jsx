import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FaCheckCircle, FaHome, FaShoppingBag } from 'react-icons/fa';

const OrderConfirmation = () => {
    const { orderNumber } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const response = await axios.get(`http://localhost:8000/api/orders/${orderNumber}`);
                setOrder(response.data.data);
            } catch (error) {
                console.error('Error fetching order:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchOrder();
    }, [orderNumber]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-amber-50">
                <div className="text-3xl font-bold text-primary animate-pulse">Loading order...</div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-amber-50">
                <h2 className="text-4xl font-bold text-gray-700 mb-4">Order not found</h2>
                <Link to="/" className="text-primary hover:text-gold font-bold">Go to Home</Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-amber-50 py-12 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Success Message */}
                <div className="bg-white rounded-3xl shadow-2xl p-12 text-center mb-8">
                    <FaCheckCircle className="text-8xl text-success mx-auto mb-6 animate-bounce" />
                    <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-gold mb-4">
                        Order Confirmed!
                    </h1>
                    <p className="text-xl text-gray-600 mb-6">
                        Thank you for your purchase, {order.customer_name}!
                    </p>
                    <div className="bg-gradient-to-r from-blue-50 to-amber-50 rounded-xl p-6 inline-block">
                        <p className="text-sm text-gray-600 mb-2">Order Number</p>
                        <p className="text-3xl font-bold text-primary">{order.order_number}</p>
                    </div>
                </div>

                {/* Order Details */}
                <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
                    <h2 className="text-2xl font-bold text-secondary mb-6">Order Details</h2>

                    <div className="grid md:grid-cols-2 gap-6 mb-8">
                        <div>
                            <h3 className="font-bold text-gray-700 mb-2">Customer Information</h3>
                            <p className="text-gray-600">{order.customer_name}</p>
                            <p className="text-gray-600">{order.customer_email}</p>
                            <p className="text-gray-600">{order.customer_phone}</p>
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-700 mb-2">Shipping Address</h3>
                            <p className="text-gray-600">{order.shipping_address}</p>
                        </div>
                    </div>

                    {/* Order Items */}
                    <h3 className="font-bold text-gray-700 mb-4">Items Ordered</h3>
                    <div className="space-y-4">
                        {order.order_items.map((item) => (
                            <div key={item.id} className="flex justify-between items-center border-b pb-4">
                                <div>
                                    <p className="font-bold text-secondary">{item.product.name}</p>
                                    <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                                </div>
                                <p className="font-bold text-primary">
                                    ${(item.price * item.quantity).toFixed(2)}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 pt-6 border-t-2">
                        <div className="flex justify-between text-2xl font-extrabold">
                            <span>Total:</span>
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-gold">
                                ${order.total_amount}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link
                        to="/"
                        className="flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-primary-dark text-white px-8 py-4 rounded-xl font-bold hover:scale-105 transition"
                    >
                        <FaHome /> Back to Home
                    </Link>
                    <Link
                        to="/products"
                        className="flex items-center justify-center gap-2 bg-gradient-to-r from-gold to-gold-dark text-white px-8 py-4 rounded-xl font-bold hover:scale-105 transition"
                    >
                        <FaShoppingBag /> Continue Shopping
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default OrderConfirmation;