import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { FaSpinner, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { useCart } from '../context/CartContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const PaymentCallback = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { clearCart } = useCart();
    const [status, setStatus] = useState('processing');
    const [message, setMessage] = useState('Verifying your payment...');
    const [orderNumber, setOrderNumber] = useState(null);

    useEffect(() => {
        console.log('=== PAYMENT CALLBACK MOUNTED ===');
        console.log('Search Params:', searchParams.toString());
        verifyPayment();
    }, []);

    const verifyPayment = async () => {
        try {
            const token = localStorage.getItem('token');
            
            const reference = searchParams.get('reference') || 
                            searchParams.get('trxref') || 
                            searchParams.get('tx_ref') ||
                            searchParams.get('transaction_id');
            
            const sessionId = searchParams.get('session_id');
            const urlStatus = searchParams.get('status');

            console.log('Reference:', reference);
            console.log('Status from URL:', urlStatus);

            if (urlStatus === 'cancelled') {
                setStatus('failed');
                setMessage('Payment was cancelled');
                return;
            }

            if (!reference && !sessionId) {
                setStatus('failed');
                setMessage('Invalid payment reference');
                return;
            }

            console.log('Verifying payment with backend...');

            const response = await axios.post(
                `${API_URL}/api/payment/verify`,
                { reference: reference || sessionId },
                {
                    headers: token ? { 'Authorization': `Bearer ${token}` } : {}
                }
            );

            console.log('Verification response:', response.data);

            if (response.data.success) {
                const orderNum = response.data.data.order.order_number;
                
                console.log('Payment successful!');
                console.log('Order Number:', orderNum);
                
                setStatus('success');
                setMessage('Payment successful! Your order has been confirmed.');
                setOrderNumber(orderNum);
                
                // Clear cart
                console.log('Clearing cart...');
                clearCart();
                console.log('Cart cleared!');
                
                // Auto-redirect removed - user will click buttons instead
            } else {
                console.log('Payment verification failed');
                setStatus('failed');
                setMessage(response.data.message || 'Payment verification failed');
            }
        } catch (error) {
            console.error('Payment verification error:', error);
            setStatus('failed');
            setMessage(error.response?.data?.message || 'Payment verification failed');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-amber-50 px-4">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-12 text-center">
                {status === 'processing' && (
                    <>
                        <FaSpinner className="text-8xl text-primary mx-auto mb-6 animate-spin" />
                        <h2 className="text-3xl font-bold text-secondary mb-4">Processing Payment</h2>
                        <p className="text-xl text-gray-600">{message}</p>
                        <div className="mt-8 flex justify-center gap-2">
                            <div className="w-3 h-3 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                            <div className="w-3 h-3 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            <div className="w-3 h-3 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                        </div>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <FaCheckCircle className="text-8xl text-success mx-auto mb-6 animate-bounce" />
                        <h2 className="text-3xl font-bold text-success mb-4">Payment Successful!</h2>
                        <p className="text-xl text-gray-600 mb-6">{message}</p>
                        {orderNumber && (
                            <div className="bg-gradient-to-r from-blue-50 to-amber-50 rounded-xl p-4 mb-6">
                                <p className="text-sm text-gray-600 mb-1">Order Number</p>
                                <p className="text-2xl font-bold text-primary">{orderNumber}</p>
                            </div>
                        )}
                        
                        {/* Manual navigation buttons instead of auto-redirect */}
                        <div className="flex flex-col gap-4 mt-6">
                            <button
                                onClick={() => navigate(`/order-confirmation/${orderNumber}`)}
                                className="bg-gradient-to-r from-primary to-primary-dark text-white px-8 py-4 rounded-xl font-bold hover:scale-105 transition shadow-lg"
                            >
                                View Order Details
                            </button>
                            <button
                                onClick={() => navigate('/products')}
                                className="bg-gradient-to-r from-gold to-gold-dark text-white px-8 py-4 rounded-xl font-bold hover:scale-105 transition shadow-lg"
                            >
                                Continue Shopping
                            </button>
                            <button
                                onClick={() => navigate('/')}
                                className="text-primary hover:text-gold font-semibold text-lg"
                            >
                                Back to Home
                            </button>
                        </div>
                    </>
                )}

                {status === 'failed' && (
                    <>
                        <FaTimesCircle className="text-8xl text-danger mx-auto mb-6" />
                        <h2 className="text-3xl font-bold text-danger mb-4">Payment Failed</h2>
                        <p className="text-xl text-gray-600 mb-8">{message}</p>
                        <div className="flex flex-col gap-4">
                            <button
                                onClick={() => navigate('/cart')}
                                className="bg-gradient-to-r from-primary to-primary-dark text-white px-8 py-3 rounded-lg font-bold hover:scale-105 transition"
                            >
                                Back to Cart
                            </button>
                            <button
                                onClick={() => navigate('/')}
                                className="text-primary hover:text-gold font-semibold"
                            >
                                Back to Home
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default PaymentCallback;