import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productsAPI, categoriesAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import axios from 'axios';
import { FaFilter, FaTimes } from 'react-icons/fa';

const Products = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);

    // Filters
    const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
    const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || 'all');
    const [priceRange, setPriceRange] = useState({
        min: searchParams.get('min_price') || '',
        max: searchParams.get('max_price') || ''
    });
    const [sortBy, setSortBy] = useState(searchParams.get('sort_by') || 'latest');
    const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');

    useEffect(() => {
        fetchData();
    }, [searchParams]);

    const fetchData = async () => {
        try {
            setLoading(true);

            // Build query params
            const params = {};
            if (searchParams.get('search')) params.search = searchParams.get('search');
            if (selectedCategory !== 'all') params.category = selectedCategory;
            if (selectedBrand !== 'all') params.brand = selectedBrand;
            if (priceRange.min) params.min_price = priceRange.min;
            if (priceRange.max) params.max_price = priceRange.max;
            if (sortBy) params.sort_by = sortBy;

            const [productsRes, categoriesRes, brandsRes] = await Promise.all([
                axios.get('http://localhost:8000/api/products', { params }),
                categoriesAPI.getAll(),
                axios.get('http://localhost:8000/api/brands'),
            ]);

            setProducts(productsRes.data.data);
            setCategories(categoriesRes.data.data);
            setBrands(brandsRes.data.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        const params = {};
        if (searchTerm) params.search = searchTerm;
        if (selectedCategory !== 'all') params.category = selectedCategory;
        if (selectedBrand !== 'all') params.brand = selectedBrand;
        if (priceRange.min) params.min_price = priceRange.min;
        if (priceRange.max) params.max_price = priceRange.max;
        if (sortBy) params.sort_by = sortBy;

        setSearchParams(params);
    };

    const clearFilters = () => {
        setSelectedCategory('all');
        setSelectedBrand('all');
        setPriceRange({ min: '', max: '' });
        setSortBy('latest');
        setSearchTerm('');
        setSearchParams({});
    };

    useEffect(() => {
        applyFilters();
    }, [selectedCategory, selectedBrand, priceRange, sortBy]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-amber-50">
                <div className="text-3xl font-bold text-primary animate-pulse">Loading products...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-amber-50 py-8 px-4">
            {/* Header */}
            <div className="max-w-7xl mx-auto mb-8">
                <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-gold mb-4">
                    {searchParams.get('search') 
                        ? `Search Results for "${searchParams.get('search')}"` 
                        : 'All Laptops'}
                </h1>
                <p className="text-xl text-gray-600">
                    {products.length} {products.length === 1 ? 'product' : 'products'} found
                </p>
            </div>

            <div className="max-w-7xl mx-auto">
                <div className="lg:grid lg:grid-cols-4 lg:gap-8">
                    {/* Filters Sidebar */}
                    <div className="lg:col-span-1 mb-8 lg:mb-0">
                        {/* Mobile Filter Toggle */}
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="lg:hidden w-full bg-white px-6 py-3 rounded-xl shadow-md font-bold text-secondary mb-4 flex items-center justify-center gap-2"
                        >
                            <FaFilter /> {showFilters ? 'Hide' : 'Show'} Filters
                        </button>

                        {/* Filters */}
                        <div className={`bg-white rounded-2xl shadow-xl p-6 space-y-6 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                            <div className="flex justify-between items-center">
                                <h3 className="text-2xl font-bold text-secondary">Filters</h3>
                                <button
                                    onClick={clearFilters}
                                    className="text-danger hover:text-red-600 text-sm font-semibold flex items-center gap-1"
                                >
                                    <FaTimes /> Clear
                                </button>
                            </div>

                            {/* Sort */}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Sort By</label>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                >
                                    <option value="latest">Latest</option>
                                    <option value="price_asc">Price: Low to High</option>
                                    <option value="price_desc">Price: High to Low</option>
                                    <option value="name">Name: A to Z</option>
                                </select>
                            </div>

                            {/* Category Filter */}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Category</label>
                                <div className="space-y-2">
                                    <label className="flex items-center">
                                        <input
                                            type="radio"
                                            value="all"
                                            checked={selectedCategory === 'all'}
                                            onChange={(e) => setSelectedCategory(e.target.value)}
                                            className="mr-2"
                                        />
                                        All Categories
                                    </label>
                                    {categories.map((category) => (
                                        <label key={category.id} className="flex items-center">
                                            <input
                                                type="radio"
                                                value={category.slug}
                                                checked={selectedCategory === category.slug}
                                                onChange={(e) => setSelectedCategory(e.target.value)}
                                                className="mr-2"
                                            />
                                            {category.name} ({category.products_count})
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Brand Filter */}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Brand</label>
                                <select
                                    value={selectedBrand}
                                    onChange={(e) => setSelectedBrand(e.target.value)}
                                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                >
                                    <option value="all">All Brands</option>
                                    {brands.map((brand) => (
                                        <option key={brand} value={brand}>
                                            {brand}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Price Range */}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Price Range</label>
                                <div className="flex gap-2">
                                    <input
                                        type="number"
                                        placeholder="Min"
                                        value={priceRange.min}
                                        onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                                        className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                    />
                                    <span className="self-center">-</span>
                                    <input
                                        type="number"
                                        placeholder="Max"
                                        value={priceRange.max}
                                        onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                                        className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Products Grid */}
                    <div className="lg:col-span-3">
                        {products.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {products.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
                                <p className="text-2xl text-gray-600 mb-4">No products found</p>
                                <p className="text-gray-500 mb-6">Try adjusting your filters or search term</p>
                                <button
                                    onClick={clearFilters}
                                    className="bg-gradient-to-r from-gold to-gold-dark text-white px-8 py-3 rounded-lg font-bold hover:scale-105 transition"
                                >
                                    Clear Filters
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Products;