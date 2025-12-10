import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminAPI, categoriesAPI } from '../../services/api'; // Import API services
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaSave, FaTimes } from 'react-icons/fa';

const AdminProducts = () => {
    const { user, isAuthenticated, loading: authLoading } = useAuth();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        category_id: '',
        name: '',
        description: '',
        price: '',
        original_price: '',
        stock: '',
        brand: '',
        processor: '',
        ram: '',
        storage: '',
        display: '',
        graphics: '',
        is_featured: false,
        is_active: true,
    });

    useEffect(() => {
        if (isAuthenticated && user?.is_admin) {
            fetchData();
        }
    }, [isAuthenticated, user]);

    const fetchData = async () => {
        try {
            const [productsRes, categoriesRes] = await Promise.all([
                adminAPI.products.getAll(), // Use API service
                categoriesAPI.getAll(),     // Use API service
            ]);
            setProducts(productsRes.data.data);
            setCategories(categoriesRes.data.data);
        } catch (error) {
            console.error('Error fetching data:', error);
            toast.error('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value,
        });
    };

    const openAddModal = () => {
        setEditingProduct(null);
        setFormData({
            category_id: '',
            name: '',
            description: '',
            price: '',
            original_price: '',
            stock: '',
            brand: '',
            processor: '',
            ram: '',
            storage: '',
            display: '',
            graphics: '',
            is_featured: false,
            is_active: true,
        });
        setShowModal(true);
    };

    const openEditModal = (product) => {
        setEditingProduct(product);
        setFormData({
            category_id: product.category_id,
            name: product.name,
            description: product.description,
            price: product.price,
            original_price: product.original_price || '',
            stock: product.stock,
            brand: product.brand,
            processor: product.processor || '',
            ram: product.ram || '',
            storage: product.storage || '',
            display: product.display || '',
            graphics: product.graphics || '',
            is_featured: product.is_featured,
            is_active: product.is_active,
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingProduct) {
                // Update existing product
                await adminAPI.products.update(editingProduct.id, formData); // Use API service
                toast.success('Product updated successfully!');
            } else {
                // Create new product
                await adminAPI.products.create(formData); // Use API service
                toast.success('Product created successfully!');
            }
            setShowModal(false);
            fetchData();
        } catch (error) {
            console.error('Error saving product:', error);
            toast.error(error.response?.data?.message || 'Failed to save product');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;

        try {
            await adminAPI.products.delete(id); // Use API service
            toast.success('Product deleted successfully!');
            fetchData();
        } catch (error) {
            console.error('Error deleting product:', error);
            toast.error('Failed to delete product');
        }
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
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-gold">
                        Manage Products
                    </h1>
                    <button
                        onClick={openAddModal}
                        className="bg-gradient-to-r from-gold to-gold-dark text-white px-6 py-3 rounded-xl font-bold hover:scale-105 transition flex items-center gap-2"
                    >
                        <FaPlus /> Add Product
                    </button>
                </div>

                {/* Products Table */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gradient-to-r from-primary to-primary-dark text-white">
                                <tr>
                                    <th className="px-6 py-4 text-left">Product</th>
                                    <th className="px-6 py-4 text-left">Category</th>
                                    <th className="px-6 py-4 text-left">Brand</th>
                                    <th className="px-6 py-4 text-left">Price</th>
                                    <th className="px-6 py-4 text-left">Stock</th>
                                    <th className="px-6 py-4 text-left">Status</th>
                                    <th className="px-6 py-4 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {products.map((product) => (
                                    <tr key={product.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-bold text-secondary">{product.name}</p>
                                                {product.is_featured && (
                                                    <span className="text-xs bg-gold text-white px-2 py-1 rounded">Featured</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">{product.category?.name}</td>
                                        <td className="px-6 py-4">{product.brand}</td>
                                        <td className="px-6 py-4">
                                            <span className="font-bold">${product.price}</span>
                                            {product.original_price && (
                                                <span className="text-sm text-gray-500 line-through ml-2">
                                                    ${product.original_price}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={product.stock <= 5 ? 'text-danger font-bold' : ''}>
                                                {product.stock}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                                product.is_active 
                                                    ? 'bg-green-100 text-green-800' 
                                                    : 'bg-red-100 text-red-800'
                                            }`}>
                                                {product.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-center gap-2">
                                                <button
                                                    onClick={() => openEditModal(product)}
                                                    className="text-primary hover:text-gold transition"
                                                >
                                                    <FaEdit className="text-xl" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(product.id)}
                                                    className="text-danger hover:text-red-600 transition"
                                                >
                                                    <FaTrash className="text-xl" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-8">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-3xl font-bold text-secondary">
                                    {editingProduct ? 'Edit Product' : 'Add New Product'}
                                </h2>
                                <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                                    <FaTimes className="text-2xl" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    {/* Category */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Category *</label>
                                        <select
                                            name="category_id"
                                            value={formData.category_id}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                        >
                                            <option value="">Select Category</option>
                                            {categories.map((cat) => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Name */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Product Name *</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                        />
                                    </div>

                                    {/* Brand */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Brand *</label>
                                        <input
                                            type="text"
                                            name="brand"
                                            value={formData.brand}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                        />
                                    </div>

                                    {/* Price */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Price *</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            name="price"
                                            value={formData.price}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                        />
                                    </div>

                                    {/* Original Price */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Original Price</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            name="original_price"
                                            value={formData.original_price}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                        />
                                    </div>

                                    {/* Stock */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Stock *</label>
                                        <input
                                            type="number"
                                            name="stock"
                                            value={formData.stock}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                        />
                                    </div>

                                    {/* Processor */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Processor</label>
                                        <input
                                            type="text"
                                            name="processor"
                                            value={formData.processor}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                        />
                                    </div>

                                    {/* RAM */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">RAM</label>
                                        <input
                                            type="text"
                                            name="ram"
                                            value={formData.ram}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                        />
                                    </div>

                                    {/* Storage */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Storage</label>
                                        <input
                                            type="text"
                                            name="storage"
                                            value={formData.storage}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                        />
                                    </div>

                                    {/* Display */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Display</label>
                                        <input
                                            type="text"
                                            name="display"
                                            value={formData.display}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                        />
                                    </div>

                                    {/* Graphics */}
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Graphics</label>
                                        <input
                                            type="text"
                                            name="graphics"
                                            value={formData.graphics}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                        />
                                    </div>
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Description *</label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        required
                                        rows="4"
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                                    />
                                </div>

                                {/* Checkboxes */}
                                <div className="flex gap-6">
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            name="is_featured"
                                            checked={formData.is_featured}
                                            onChange={handleInputChange}
                                            className="w-5 h-5"
                                        />
                                        <span className="font-semibold">Featured Product</span>
                                    </label>

                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            name="is_active"
                                            checked={formData.is_active}
                                            onChange={handleInputChange}
                                            className="w-5 h-5"
                                        />
                                        <span className="font-semibold">Active</span>
                                    </label>
                                </div>

                                {/* Buttons */}
                                <div className="flex gap-4">
                                    <button
                                        type="submit"
                                        className="flex-1 bg-gradient-to-r from-primary to-primary-dark text-white px-6 py-3 rounded-xl font-bold hover:scale-105 transition flex items-center justify-center gap-2"
                                    >
                                        <FaSave /> {editingProduct ? 'Update Product' : 'Create Product'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="px-6 py-3 border-2 border-gray-300 rounded-xl font-bold hover:bg-gray-100 transition"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminProducts;