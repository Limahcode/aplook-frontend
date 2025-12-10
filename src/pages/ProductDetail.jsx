import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productsAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { FaStar, FaShoppingCart, FaArrowLeft, FaMinus, FaPlus } from 'react-icons/fa';
import ProductReviews from '../components/ProductReviews';

const ProductDetail = () => {
    const { slug } = useParams();
    const [product, setProduct] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await productsAPI.getBySlug(slug);
                setProduct(response.data.data);
            } catch (error) {
                console.error('Error fetching product:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [slug]);

    const handleAddToCart = () => {
        if (product) {
            addToCart(product, quantity);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-amber-50">
                <div className="text-3xl font-bold text-primary animate-pulse">Loading product...</div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-amber-50">
                <h2 className="text-4xl font-bold text-gray-700 mb-6">Product not found</h2>
                <Link to="/products" className="flex items-center gap-2 text-primary hover:text-gold font-bold text-lg transition">
                    <FaArrowLeft /> Back to Products
                </Link>
            </div>
        );
    }

    const discount = product.original_price
        ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
        : 0;

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-amber-50 py-12 px-4">
            <div className="max-w-7xl mx-auto">
                <Link to="/products" className="inline-flex items-center gap-2 text-primary hover:text-gold font-bold text-lg mb-8 transition">
                    <FaArrowLeft /> Back to Products
                </Link>

                {/* Product Details Card */}
                <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 grid md:grid-cols-2 gap-12 border-2 border-gold/20 mb-8">
                    {/* Product Image */}
                    <div className="relative">
                        <div className="bg-gradient-to-br from-blue-100 to-amber-100 rounded-2xl h-[500px] flex flex-col items-center justify-center shadow-inner">
                            <FaStar className="text-8xl text-gold mb-6 animate-pulse" />
                            <p className="text-3xl font-bold text-primary">{product.brand}</p>
                        </div>
                        {discount > 0 && (
                            <span className="absolute top-6 right-6 bg-gradient-to-r from-gold to-gold-dark text-white px-6 py-3 rounded-xl text-xl font-bold shadow-xl animate-bounce">
                                {discount}% OFF
                            </span>
                        )}
                    </div>

                    {/* Product Info */}
                    <div className="flex flex-col">
                        <span className="text-sm text-primary uppercase font-bold tracking-widest mb-2">
                            {product.category?.name}
                        </span>
                        <h1 className="text-4xl md:text-5xl font-extrabold text-secondary mb-6 leading-tight">
                            {product.name}
                        </h1>

                        <div className="mb-8">
                            <span className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-gold">
                                ${product.price}
                            </span>
                            {product.original_price && (
                                <span className="text-2xl text-gray-400 line-through ml-4">
                                    ${product.original_price}
                                </span>
                            )}
                        </div>

                        <p className="text-lg text-gray-700 mb-10 leading-relaxed">{product.description}</p>

                        {/* Specifications */}
                        <div className="mb-10">
                            <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-gold mb-4">
                                Specifications
                            </h3>
                            <div className="space-y-3">
                                {[
                                    { label: 'Processor', value: product.processor },
                                    { label: 'RAM', value: product.ram },
                                    { label: 'Storage', value: product.storage },
                                    { label: 'Display', value: product.display },
                                    { label: 'Graphics', value: product.graphics },
                                ].map((spec, index) => (
                                    <div key={index} className="bg-gradient-to-r from-blue-50 to-amber-50 p-4 rounded-xl border-l-4 border-gold">
                                        <strong className="text-primary">{spec.label}:</strong> {spec.value}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Stock Status */}
                        <div className="mb-8">
                            {product.stock > 0 ? (
                                <span className="text-success text-lg font-bold bg-green-50 px-4 py-2 rounded-lg inline-block">
                                    ✓ In Stock ({product.stock} available)
                                </span>
                            ) : (
                                <span className="text-danger text-lg font-bold bg-red-50 px-4 py-2 rounded-lg inline-block">
                                    ✗ Out of Stock
                                </span>
                            )}
                        </div>

                        {/* Quantity & Add to Cart */}
                        {product.stock > 0 && (
                            <div className="flex gap-4 flex-wrap">
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-bold text-gray-700">Quantity:</label>
                                    <div className="flex items-center border-2 border-gray-300 rounded-xl overflow-hidden bg-white shadow-md">
                                        <button
                                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            className="bg-gray-100 hover:bg-primary hover:text-white px-5 py-4 transition"
                                        >
                                            <FaMinus />
                                        </button>
                                        <span className="px-8 py-4 font-bold text-xl">{quantity}</span>
                                        <button
                                            onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                                            className="bg-gray-100 hover:bg-primary hover:text-white px-5 py-4 transition"
                                        >
                                            <FaPlus />
                                        </button>
                                    </div>
                                </div>

                                <button
                                    onClick={handleAddToCart}
                                    className="flex-1 bg-gradient-to-r from-gold to-gold-dark hover:from-gold-dark hover:to-gold text-white px-8 py-5 rounded-xl text-lg font-bold flex items-center justify-center gap-3 transition-all hover:scale-105 shadow-xl transform"
                                >
                                    <FaShoppingCart className="text-2xl" /> Add to Cart
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Reviews Section - Now inside the container */}
                <ProductReviews productId={product.id} />
            </div>
        </div>
    );
};

export default ProductDetail;