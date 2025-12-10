import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaTag, FaCalendar, FaUsers, FaPercent, FaDollarSign } from 'react-icons/fa';

const AdminCoupons = () => {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCoupon, setEditingCoupon] = useState(null);
    const [formData, setFormData] = useState({
        code: '',
        type: 'percentage',
        value: '',
        min_purchase: '',
        max_discount: '',
        usage_limit: '',
        per_user_limit: '',
        starts_at: '',
        expires_at: '',
        description: '',
    });

    useEffect(() => {
        fetchCoupons();
    }, []);

    const fetchCoupons = async () => {
        try {
            setLoading(true);
            const response = await adminAPI.coupons.getAll();
            setCoupons(response.data.data);
        } catch (error) {
            toast.error('Failed to fetch coupons');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const data = {
                ...formData,
                code: formData.code.toUpperCase(),
                value: parseFloat(formData.value),
                min_purchase: formData.min_purchase ? parseFloat(formData.min_purchase) : null,
                max_discount: formData.max_discount ? parseFloat(formData.max_discount) : null,
                usage_limit: formData.usage_limit ? parseInt(formData.usage_limit) : null,
                per_user_limit: formData.per_user_limit ? parseInt(formData.per_user_limit) : null,
                starts_at: formData.starts_at || null,
                expires_at: formData.expires_at || null,
            };

            if (editingCoupon) {
                await adminAPI.coupons.update(editingCoupon.id, data);
                toast.success('Coupon updated successfully!');
            } else {
                await adminAPI.coupons.create(data);
                toast.success('Coupon created successfully!');
            }

            setShowModal(false);
            resetForm();
            fetchCoupons();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save coupon');
            console.error(error);
        }
    };

    const handleEdit = (coupon) => {
        setEditingCoupon(coupon);
        setFormData({
            code: coupon.code,
            type: coupon.type,
            value: coupon.value,
            min_purchase: coupon.min_purchase || '',
            max_discount: coupon.max_discount || '',
            usage_limit: coupon.usage_limit || '',
            per_user_limit: coupon.per_user_limit || '',
            starts_at: coupon.starts_at ? coupon.starts_at.split('T')[0] : '',
            expires_at: coupon.expires_at ? coupon.expires_at.split('T')[0] : '',
            description: coupon.description || '',
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this coupon?')) return;

        try {
            await adminAPI.coupons.delete(id);
            toast.success('Coupon deleted successfully!');
            fetchCoupons();
        } catch (error) {
            toast.error('Failed to delete coupon');
            console.error(error);
        }
    };

    const resetForm = () => {
        setFormData({
            code: '',
            type: 'percentage',
            value: '',
            min_purchase: '',
            max_discount: '',
            usage_limit: '',
            per_user_limit: '',
            starts_at: '',
            expires_at: '',
            description: '',
        });
        setEditingCoupon(null);
    };

    const handleAddNew = () => {
        resetForm();
        setShowModal(true);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-4xl font-bold text-gray-800">Coupon Management</h1>
                <button
                    onClick={handleAddNew}
                    className="bg-gradient-to-r from-primary to-gold text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:scale-105 transition"
                >
                    <FaPlus /> Create Coupon
                </button>
            </div>

            {/* Coupons Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {coupons.map((coupon) => (
                    <div
                        key={coupon.id}
                        className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-2">
                                <FaTag className="text-primary text-xl" />
                                <h3 className="text-2xl font-bold text-gray-800">{coupon.code}</h3>
                            </div>
                            <span
                                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                    coupon.is_active
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-red-100 text-red-700'
                                }`}
                            >
                                {coupon.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>

                        <div className="space-y-2 mb-4">
                            <div className="flex items-center gap-2 text-gray-600">
                                {coupon.type === 'percentage' ? (
                                    <>
                                        <FaPercent className="text-primary" />
                                        <span className="font-semibold">{coupon.value}% off</span>
                                    </>
                                ) : (
                                    <>
                                        <FaDollarSign className="text-primary" />
                                        <span className="font-semibold">${coupon.value} off</span>
                                    </>
                                )}
                            </div>

                            {coupon.min_purchase && (
                                <p className="text-sm text-gray-600">
                                    Min. purchase: ${coupon.min_purchase}
                                </p>
                            )}

                            {coupon.max_discount && (
                                <p className="text-sm text-gray-600">
                                    Max. discount: ${coupon.max_discount}
                                </p>
                            )}

                            {coupon.expires_at && (
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <FaCalendar className="text-primary" />
                                    <span>
                                        Expires: {new Date(coupon.expires_at).toLocaleDateString()}
                                    </span>
                                </div>
                            )}

                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <FaUsers className="text-primary" />
                                <span>
                                    Used: {coupon.usage_count || 0}
                                    {coupon.usage_limit && ` / ${coupon.usage_limit}`}
                                </span>
                            </div>

                            {coupon.description && (
                                <p className="text-sm text-gray-500 italic mt-2">
                                    {coupon.description}
                                </p>
                            )}
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => handleEdit(coupon)}
                                className="flex-1 bg-blue-500 text-white py-2 rounded-lg font-semibold hover:bg-blue-600 transition flex items-center justify-center gap-2"
                            >
                                <FaEdit /> Edit
                            </button>
                            <button
                                onClick={() => handleDelete(coupon.id)}
                                className="flex-1 bg-red-500 text-white py-2 rounded-lg font-semibold hover:bg-red-600 transition flex items-center justify-center gap-2"
                            >
                                <FaTrash /> Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {coupons.length === 0 && (
                <div className="text-center py-12">
                    <FaTag className="text-9xl text-gray-300 mx-auto mb-4" />
                    <p className="text-2xl text-gray-500">No coupons yet</p>
                    <button
                        onClick={handleAddNew}
                        className="mt-4 bg-primary text-white px-6 py-3 rounded-xl font-bold hover:scale-105 transition"
                    >
                        Create Your First Coupon
                    </button>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-8">
                            <h2 className="text-3xl font-bold text-gray-800 mb-6">
                                {editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}
                            </h2>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Coupon Code */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Coupon Code *
                                    </label>
                                    <input
                                        type="text"
                                        name="code"
                                        value={formData.code}
                                        onChange={handleInputChange}
                                        required
                                        placeholder="e.g., SAVE20"
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary focus:outline-none uppercase"
                                    />
                                </div>

                                {/* Type and Value */}
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            Discount Type *
                                        </label>
                                        <select
                                            name="type"
                                            value={formData.type}
                                            onChange={handleInputChange}
                                            required
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary focus:outline-none"
                                        >
                                            <option value="percentage">Percentage</option>
                                            <option value="fixed">Fixed Amount</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            {formData.type === 'percentage' ? 'Percentage (%)' : 'Amount ($)'} *
                                        </label>
                                        <input
                                            type="number"
                                            name="value"
                                            value={formData.value}
                                            onChange={handleInputChange}
                                            required
                                            step="0.01"
                                            min="0"
                                            placeholder={formData.type === 'percentage' ? '10' : '50'}
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary focus:outline-none"
                                        />
                                    </div>
                                </div>

                                {/* Min Purchase and Max Discount */}
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            Minimum Purchase ($)
                                        </label>
                                        <input
                                            type="number"
                                            name="min_purchase"
                                            value={formData.min_purchase}
                                            onChange={handleInputChange}
                                            step="0.01"
                                            min="0"
                                            placeholder="Optional"
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary focus:outline-none"
                                        />
                                    </div>

                                    {formData.type === 'percentage' && (
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">
                                                Max Discount ($)
                                            </label>
                                            <input
                                                type="number"
                                                name="max_discount"
                                                value={formData.max_discount}
                                                onChange={handleInputChange}
                                                step="0.01"
                                                min="0"
                                                placeholder="Optional"
                                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary focus:outline-none"
                                            />
                                        </div>
                                    )}
                                </div>

                                {/* Usage Limits */}
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            Total Usage Limit
                                        </label>
                                        <input
                                            type="number"
                                            name="usage_limit"
                                            value={formData.usage_limit}
                                            onChange={handleInputChange}
                                            min="1"
                                            placeholder="Unlimited"
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary focus:outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            Per User Limit
                                        </label>
                                        <input
                                            type="number"
                                            name="per_user_limit"
                                            value={formData.per_user_limit}
                                            onChange={handleInputChange}
                                            min="1"
                                            placeholder="Unlimited"
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary focus:outline-none"
                                        />
                                    </div>
                                </div>

                                {/* Date Range */}
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            Start Date
                                        </label>
                                        <input
                                            type="date"
                                            name="starts_at"
                                            value={formData.starts_at}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary focus:outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            Expiry Date
                                        </label>
                                        <input
                                            type="date"
                                            name="expires_at"
                                            value={formData.expires_at}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary focus:outline-none"
                                        />
                                    </div>
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Description
                                    </label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        rows={3}
                                        placeholder="Optional description for this coupon"
                                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-primary focus:outline-none"
                                    />
                                </div>

                                {/* Buttons */}
                                <div className="flex gap-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowModal(false);
                                            resetForm();
                                        }}
                                        className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-300 transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-gradient-to-r from-primary to-gold text-white py-3 rounded-xl font-bold hover:scale-105 transition"
                                    >
                                        {editingCoupon ? 'Update' : 'Create'} Coupon
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminCoupons;