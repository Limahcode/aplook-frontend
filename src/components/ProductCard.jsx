import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { FaShoppingCart, FaStar } from 'react-icons/fa';
import { toast } from 'react-toastify';

const ProductCard = ({ product }) => {
    const { addToCart } = useCart();

    const handleAddToCart = () => {
        addToCart(product);
        toast.success(`${product.name} added to cart!`);
    };

    const renderStars = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;

        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                stars.push(<FaStar key={i} className="text-gold" />);
            } else if (i === fullStars && hasHalfStar) {
                stars.push(<FaStar key={i} className="text-gold opacity-50" />);
            } else {
                stars.push(<FaStar key={i} className="text-gray-300" />);
            }
        }
        return stars;
    };

    return (
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
            <Link to={`/products/${product.slug}`}>
                <div className="relative h-64 bg-gradient-to-br from-blue-50 to-amber-50 flex items-center justify-center p-4">
                    <img 
                        src={product.image_url || 'https://via.placeholder.com/400x300?text=No+Image'} 
                        alt={product.name}
                        className="max-h-full max-w-full object-contain"
                    />
                    {product.stock < 10 && product.stock > 0 && (
                        <span className="absolute top-4 right-4 bg-danger text-white px-3 py-1 rounded-full text-sm font-bold">
                            Only {product.stock} left!
                        </span>
                    )}
                    {product.stock === 0 && (
                        <span className="absolute top-4 right-4 bg-gray-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                            Out of Stock
                        </span>
                    )}
                </div>
            </Link>
            
            <div className="p-6">
                <div className="text-sm text-gold font-semibold mb-2">{product.brand}</div>
                
                <Link to={`/products/${product.slug}`}>
                    <h3 className="text-xl font-bold text-secondary mb-2 hover:text-primary transition line-clamp-2">
                        {product.name}
                    </h3>
                </Link>

                {/* Rating */}
                {product.average_rating > 0 && (
                    <div className="flex items-center gap-2 mb-3">
                        <div className="flex">
                            {renderStars(product.average_rating)}
                        </div>
                        <span className="text-sm text-gray-600">
                            {product.average_rating.toFixed(1)} ({product.total_reviews})
                        </span>
                    </div>
                )}
                
                <div className="flex items-center justify-between mb-4">
                    <div className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-gold">
                        ${product.price}
                    </div>
                </div>
                
                <button 
                    onClick={handleAddToCart}
                    disabled={product.stock === 0}
                    className={`w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all ${
                        product.stock === 0 
                            ? 'bg-gray-400 cursor-not-allowed' 
                            : 'bg-gradient-to-r from-gold to-gold-dark hover:from-gold-dark hover:to-gold hover:scale-105'
                    }`}
                >
                    <FaShoppingCart />
                    {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
            </div>
        </div>
    );
};

export default ProductCard;