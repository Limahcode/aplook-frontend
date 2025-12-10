import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { FaShoppingCart, FaTrash, FaMinus, FaPlus } from 'react-icons/fa';

const Cart = () => {
    const navigate = useNavigate();
    const { cart, isLoading, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();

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

    if (cart.length === 0) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-amber-50 flex items-center justify-center">
                <div className="text-center">
                    <FaShoppingCart className="text-9xl text-gray-300 mx-auto mb-6" />
                    <h2 className="text-4xl font-bold text-gray-700 mb-4">Your cart is empty</h2>
                    <p className="text-gray-500 mb-8">Looks like you haven't added any items yet</p>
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
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-gold">
                        Shopping Cart
                    </h1>
                    <button
                        onClick={clearCart}
                        className="text-red-500 hover:text-red-700 font-semibold flex items-center gap-2"
                    >
                        <FaTrash /> Clear Cart
                    </button>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Cart Items */}
                    <div className="lg:col-span-2 space-y-4">
                        {cart.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white rounded-2xl shadow-lg p-6 flex flex-col md:flex-row items-center gap-6 hover:shadow-xl transition"
                            >
                                {/* Product Image */}
                                <img
                                    src={item.image_url || 'https://placehold.co/200x150/0066cc/ffffff?text=No+Image'}
                                    alt={item.name}
                                    className="w-32 h-24 object-cover rounded-lg"
                                    onError={(e) => {
                                        e.target.src = 'https://placehold.co/200x150/0066cc/ffffff?text=No+Image';
                                    }}
                                />

                                {/* Product Info */}
                                <div className="flex-1">
                                    <h3 className="text-xl font-bold text-gray-800 mb-2">{item.name}</h3>
                                    <p className="text-gray-600 mb-2">
                                        {item.brand && `${item.brand} • `}
                                        {item.processor && item.processor}
                                    </p>
                                    <p className="text-2xl font-bold text-primary">${item.price}</p>
                                </div>

                                {/* Quantity Controls */}
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-4 py-2">
                                        <button
                                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                            className="text-primary hover:text-primary-dark transition"
                                        >
                                            <FaMinus />
                                        </button>
                                        <span className="font-bold text-lg w-8 text-center">{item.quantity}</span>
                                        <button
                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                            className="text-primary hover:text-primary-dark transition"
                                        >
                                            <FaPlus />
                                        </button>
                                    </div>

                                    <button
                                        onClick={() => removeFromCart(item.id)}
                                        className="text-red-500 hover:text-red-700 p-3 rounded-lg hover:bg-red-50 transition"
                                    >
                                        <FaTrash size={20} />
                                    </button>
                                </div>

                                {/* Item Total */}
                                <div className="text-right">
                                    <p className="text-gray-600 text-sm">Item Total</p>
                                    <p className="text-2xl font-bold text-primary">
                                        ${(item.price * item.quantity).toFixed(2)}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-xl p-8 sticky top-4">
                            <h2 className="text-2xl font-bold text-secondary mb-6">Order Summary</h2>

                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between text-gray-600">
                                    <span>Items ({cart.reduce((sum, item) => sum + item.quantity, 0)})</span>
                                    <span className="font-semibold">${getCartTotal().toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Shipping</span>
                                    <span className="font-semibold text-green-600">FREE</span>
                                </div>
                                <div className="border-t-2 pt-4 flex justify-between text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-gold">
                                    <span>Total</span>
                                    <span>${getCartTotal().toFixed(2)}</span>
                                </div>
                            </div>

                            <button
                                onClick={() => navigate('/checkout')}
                                className="w-full bg-gradient-to-r from-gold to-gold-dark text-white py-4 rounded-xl text-lg font-bold hover:scale-105 transition shadow-lg"
                            >
                                Proceed to Checkout
                            </button>

                            <button
                                onClick={() => navigate('/products')}
                                className="w-full mt-4 bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-200 transition"
                            >
                                Continue Shopping
                            </button>

                            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                                <p className="text-sm text-blue-800">
                                    <strong>💳 Secure Checkout</strong>
                                    <br />
                                    Your payment information is safe and secure
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;