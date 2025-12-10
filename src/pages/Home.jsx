import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsAPI, categoriesAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import { FaArrowRight, FaLaptop } from 'react-icons/fa';

const Home = () => {
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [productsRes, categoriesRes] = await Promise.all([
                    productsAPI.getFeatured(),
                    categoriesAPI.getAll(),
                ]);

                setFeaturedProducts(productsRes.data.data);
                setCategories(categoriesRes.data.data);
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-amber-50">
                <div className="text-3xl font-bold text-primary animate-pulse">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-amber-50">
            {/* Hero Section */}
            <section className="bg-gradient-to-r from-primary via-primary-light to-primary-dark text-white py-24 px-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-black opacity-10"></div>
                <div className="max-w-4xl mx-auto text-center relative z-10">
                    <FaLaptop className="text-8xl text-gold mx-auto mb-6 animate-bounce" />
                    <h1 className="text-5xl md:text-7xl font-extrabold mb-6 drop-shadow-lg">
                        Find Your Perfect Laptop
                    </h1>
                    <p className="text-xl md:text-2xl mb-10 opacity-95 font-light">
                        Premium laptops for gaming, business, and everyday use
                    </p>
                    <Link 
                        to="/products" 
                        className="inline-flex items-center gap-3 bg-gradient-to-r from-gold to-gold-dark hover:from-gold-dark hover:to-gold text-white px-10 py-5 rounded-full text-lg font-bold shadow-2xl transition-all hover:scale-110 transform"
                    >
                        Shop Now <FaArrowRight className="animate-pulse" />
                    </Link>
                </div>
            </section>

            {/* Categories Section */}
            <section className="max-w-7xl mx-auto px-4 py-20">
                <h2 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-gold mb-12 text-center">
                    Shop by Category
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {categories.map((category) => (
                        <Link
                            key={category.id}
                            to={`/products?category=${category.slug}`}
                            className="bg-white p-8 rounded-2xl text-center shadow-lg hover:shadow-2xl transition-all hover:-translate-y-2 border-2 border-transparent hover:border-gold group"
                        >
                            <h3 className="text-xl font-bold text-secondary mb-2 group-hover:text-primary transition">
                                {category.name}
                            </h3>
                            <p className="text-gold font-semibold">{category.products_count} Products</p>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Featured Products Section */}
            <section className="max-w-7xl mx-auto px-4 py-20 bg-white/50 rounded-3xl">
                <div className="flex justify-between items-center mb-12">
                    <h2 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-gold">
                        Featured Products
                    </h2>
                    <Link 
                        to="/products" 
                        className="flex items-center gap-2 text-gold hover:text-gold-dark font-bold text-lg transition group"
                    >
                        View All <FaArrowRight className="group-hover:translate-x-1 transition" />
                    </Link>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {featuredProducts.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </section>
        </div>
    );
};

export default Home;