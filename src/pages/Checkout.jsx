import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ordersAPI } from '../services/api';
import { toast } from 'react-toastify';
import { FaShoppingCart, FaTag, FaTimes } from 'react-icons/fa';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const Checkout = () => {
    const navigate = useNavigate();
    const { cart, isLoading, clearCart, getCartTotal } = useCart();
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        customer_name: user?.name || '',
        customer_email: user?.email || '',
        customer_phone: '',
        shipping_address: '',
    });

    const [couponCode, setCouponCode] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [couponLoading, setCouponLoading] = useState(false);
    const [loading, setLoading] = useState(false);

    // Show loading spinner while cart is loading
    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-amber-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading cart...</p>
                </div>
            </div>
        );
    }

    const subtotal = getCartTotal();
    const discountAmount = Number(appliedCoupon?.discount_amount || 0);
    const total = Number(appliedCoupon ? appliedCoupon.total : subtotal);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleApplyCoupon = async () => {
        if (!couponCode.trim()) {
            toast.error('Please enter a coupon code');
            return;
        }

        setCouponLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${API_URL}/api/coupons/validate`,
                {
                    code: couponCode.toUpperCase(),
                    subtotal: subtotal,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setAppliedCoupon(response.data.data);
            toast.success(response.data.message);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Invalid coupon code');
            setAppliedCoupon(null);
        } finally {
            setCouponLoading(false);
        }
    };

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null);
        setCouponCode('');
        toast.info('Coupon removed');
    };

    const handlePaymentSubmit = async (e) => {
        e.preventDefault();
        
        console.log('🚀 Place Order clicked!');
        console.log('Cart:', cart);
        console.log('Form Data:', formData);
        console.log('Applied Coupon:', appliedCoupon);
        console.log('Discount Amount:', discountAmount);
        console.log('Subtotal:', subtotal);

        if (cart.length === 0) {
            toast.error('Your cart is empty!');
            return;
        }

        setLoading(true);

        try {
            const orderData = {
                customer_name: formData.customer_name,
                customer_email: formData.customer_email,
                customer_phone: formData.customer_phone,
                shipping_address: formData.shipping_address,
                items: cart.map((item) => ({
                    product_id: item.id,
                    quantity: item.quantity,
                    price: item.price,
                })),
                coupon_id: appliedCoupon?.coupon_id || null,
                coupon_code: appliedCoupon?.code || null,
                discount_amount: Number(discountAmount),
                subtotal: Number(subtotal),
            };

            console.log('📦 Order Data:', orderData);

            const response = await ordersAPI.create(orderData);

            console.log('✅ Order Response:', response.data);

            toast.success('Order placed successfully!');
            clearCart();
            navigate(`/order-confirmation/${response.data.data.order_number}`);
        } catch (error) {
            console.error('❌ Checkout error:', error);
            console.error('Error response:', error.response);
            toast.error(error.response?.data?.message || 'Failed to process order');
        } finally {
            setLoading(false);
        }
    };

    if (cart.length === 0) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-amber-50 flex items-center justify-center">
                <div className="text-center">
                    <FaShoppingCart className="text-9xl text-gray-300 mx-auto mb-6" />
                    <h2 className="text-4xl font-bold text-gray-700 mb-4">Your cart is empty</h2>
                    <button
                        onClick={() => navigate('/products')}
                        className="bg-gradient-to-r from-primary to-gold text-white px-8 py-3 rounded-xl font-bold hover:scale-105 transition"
                    >
                        Start Shopping
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-amber-50 py-12 px-4">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-gold mb-8">
                    Checkout
                </h1>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Checkout Form */}
                    <div className="lg:col-span-2">
                        <form onSubmit={handlePaymentSubmit} className="bg-white rounded-2xl shadow-xl p-8">
                            <h2 className="text-2xl font-bold text-secondary mb-6">Shipping Information</h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="customer_name"
                                        value={formData.customer_name}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Email Address *
                                    </label>
                                    <input
                                        type="email"
                                        name="customer_email"
                                        value={formData.customer_email}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Phone Number *
                                    </label>
                                    <input
                                        type="tel"
                                        name="customer_phone"
                                        value={formData.customer_phone}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Shipping Address *
                                    </label>
                                    <textarea
                                        name="shipping_address"
                                        value={formData.shipping_address}
                                        onChange={handleChange}
                                        required
                                        rows={4}
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary focus:outline-none"
                                    />
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-xl p-8 sticky top-4">
                            <h2 className="text-2xl font-bold text-secondary mb-6">Order Summary</h2>

                            <div className="space-y-4 mb-6">
                                {cart.map((item) => (
                                    <div key={item.id} className="flex justify-between items-center">
                                        <div className="flex-1">
                                            <p className="font-semibold text-gray-800">{item.name}</p>
                                            <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                        </div>
                                        <p className="font-bold text-primary">
                                            ${(item.price * item.quantity).toFixed(2)}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Coupon Section */}
                            <div className="border-t-2 pt-6 mb-6">
                                <label className="block text-sm font-bold text-gray-700 mb-2">
                                    <FaTag className="inline mr-2" />
                                    Have a Coupon?
                                </label>
                                
                                {!appliedCoupon ? (
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={couponCode}
                                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                            placeholder="Enter coupon code"
                                            className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleApplyCoupon}
                                            disabled={couponLoading}
                                            className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-2 rounded-lg font-bold hover:scale-105 transition disabled:opacity-50"
                                        >
                                            {couponLoading ? 'Checking...' : 'Apply'}
                                        </button>
                                    </div>
                                ) : (
                                    <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="font-bold text-green-700 flex items-center gap-2">
                                                    <FaTag /> {appliedCoupon.code}
                                                </p>
                                                <p className="text-sm text-green-600">
                                                    {appliedCoupon.type === 'percentage' 
                                                        ? `${appliedCoupon.value}% off` 
                                                        : `$${appliedCoupon.value} off`}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={handleRemoveCoupon}
                                                className="text-red-500 hover:text-red-700"
                                            >
                                                <FaTimes size={20} />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="border-t-2 pt-6 space-y-3">
                                <div className="flex justify-between text-lg">
                                    <span className="text-gray-600">Subtotal:</span>
                                    <span className="font-bold">${subtotal.toFixed(2)}</span>
                                </div>

                                {appliedCoupon && (
                                    <div className="flex justify-between text-lg text-green-600">
                                        <span>Discount:</span>
                                        <span className="font-bold">-${Number(discountAmount).toFixed(2)}</span>
                                    </div>
                                )}

                                <div className="flex justify-between text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-gold">
                                    <span>Total:</span>
                                    <span>${total.toFixed(2)}</span>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={handlePaymentSubmit}
                                disabled={loading}
                                className="w-full mt-8 bg-gradient-to-r from-gold to-gold-dark text-white py-4 rounded-xl text-lg font-bold hover:scale-105 transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Processing...' : 'Place Order'}
                            </button>

                            <p className="text-xs text-gray-500 text-center mt-4">
                                By placing your order, you agree to our terms and conditions
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;