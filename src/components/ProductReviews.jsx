import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaStar, FaRegStar, FaThumbsUp, FaCheckCircle, FaEdit, FaTrash } from 'react-icons/fa';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const ProductReviews = ({ productId }) => {
    const { user, isAuthenticated } = useAuth();
    const [reviews, setReviews] = useState([]);
    const [stats, setStats] = useState({
        average_rating: 0,
        total_reviews: 0,
        rating_distribution: {}
    });
    const [loading, setLoading] = useState(true);
    const [canReview, setCanReview] = useState(false);
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [filter, setFilter] = useState('recent');
    const [ratingFilter, setRatingFilter] = useState(null);
    
    const [reviewForm, setReviewForm] = useState({
        rating: 5,
        title: '',
        comment: ''
    });

    useEffect(() => {
        fetchReviews();
        if (isAuthenticated) {
            checkCanReview();
        }
    }, [productId, filter, ratingFilter, isAuthenticated]);

    const fetchReviews = async () => {
        try {
            const params = {
                sort_by: filter,
                ...(ratingFilter && { rating: ratingFilter })
            };

            const response = await axios.get(`${API_URL}/api/products/${productId}/reviews`, { params });
            
            setReviews(response.data.data.reviews.data);
            setStats({
                average_rating: response.data.data.average_rating,
                total_reviews: response.data.data.total_reviews,
                rating_distribution: response.data.data.rating_distribution
            });
        } catch (error) {
            console.error('Error fetching reviews:', error);
        } finally {
            setLoading(false);
        }
    };

    const checkCanReview = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/api/products/${productId}/can-review`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCanReview(response.data.can_review);
        } catch (error) {
            console.error('Error checking review permission:', error);
        }
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        
        if (!isAuthenticated) {
            toast.error('Please login to write a review');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            await axios.post(
                `${API_URL}/api/products/${productId}/reviews`,
                reviewForm,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            toast.success('Review submitted successfully!');
            setShowReviewForm(false);
            setReviewForm({ rating: 5, title: '', comment: '' });
            fetchReviews();
            setCanReview(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit review');
        }
    };

    const handleMarkHelpful = async (reviewId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(
                `${API_URL}/api/reviews/${reviewId}/helpful`,
                {},
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            fetchReviews();
        } catch (error) {
            if (!isAuthenticated) {
                toast.error('Please login to mark reviews as helpful');
            }
        }
    };

    const handleRatingFilterClick = (rating) => {
        if (ratingFilter === rating) {
            setRatingFilter(null); // Clear filter if same rating clicked
        } else {
            setRatingFilter(rating); // Set new filter
        }
    };

    const renderStars = (rating, size = 'text-xl') => {
        return (
            <div className={`flex gap-1 ${size}`}>
                {[1, 2, 3, 4, 5].map((star) => (
                    star <= rating ? (
                        <FaStar key={star} className="text-gold" />
                    ) : (
                        <FaRegStar key={star} className="text-gray-300" />
                    )
                ))}
            </div>
        );
    };

    const renderRatingBar = (rating, count) => {
        const total = stats.total_reviews || 1;
        const percentage = (count / total) * 100;
        const isActive = ratingFilter === rating;

        return (
            <div 
                onClick={() => handleRatingFilterClick(rating)}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                    isActive 
                        ? 'bg-gold/20 ring-2 ring-gold' 
                        : 'hover:bg-gray-50'
                }`}
            >
                <span className={`text-sm font-semibold w-12 ${isActive ? 'text-gold' : ''}`}>
                    {rating} star
                </span>
                <div className="flex-1 bg-gray-200 rounded-full h-3">
                    <div 
                        className={`h-3 rounded-full transition-all ${
                            isActive ? 'bg-gold' : 'bg-gold/60'
                        }`}
                        style={{ width: `${percentage}%` }}
                    ></div>
                </div>
                <span className={`text-sm w-12 text-right ${isActive ? 'text-gold font-bold' : 'text-gray-600'}`}>
                    {count || 0}
                </span>
            </div>
        );
    };

    if (loading) {
        return <div className="text-center py-8">Loading reviews...</div>;
    }

    return (
        <div className="bg-white rounded-2xl shadow-lg p-8 mt-8">
            <h2 className="text-3xl font-bold text-secondary mb-6">Customer Reviews</h2>

            {/* Rating Summary */}
            <div className="grid md:grid-cols-2 gap-8 mb-8 pb-8 border-b-2">
                {/* Average Rating */}
                <div className="text-center">
                    <div className="text-6xl font-extrabold text-primary mb-2">
                        {stats.average_rating.toFixed(1)}
                    </div>
                    {renderStars(Math.round(stats.average_rating), 'text-3xl')}
                    <p className="text-gray-600 mt-2">{stats.total_reviews} reviews</p>
                </div>

                {/* Rating Distribution */}
                <div className="space-y-2">
                    <p className="text-sm text-gray-600 mb-3">Click on a rating to filter reviews</p>
                    {[5, 4, 3, 2, 1].map((rating) => (
                        <div key={rating}>
                            {renderRatingBar(rating, stats.rating_distribution[rating] || 0)}
                        </div>
                    ))}
                </div>
            </div>

            {/* Write Review Button */}
            {isAuthenticated && canReview && !showReviewForm && (
                <button
                    onClick={() => setShowReviewForm(true)}
                    className="mb-6 bg-gradient-to-r from-primary to-primary-dark text-white px-6 py-3 rounded-lg font-bold hover:scale-105 transition"
                >
                    Write a Review
                </button>
            )}

            {!isAuthenticated && (
                <div className="mb-6 bg-blue-50 border-2 border-primary rounded-lg p-4">
                    <p className="text-primary font-semibold">
                        Please <a href="/login" className="underline">login</a> to write a review
                    </p>
                </div>
            )}

            {/* Review Form */}
            {showReviewForm && (
                <form onSubmit={handleSubmitReview} className="bg-blue-50 rounded-xl p-6 mb-8">
                    <h3 className="text-xl font-bold text-secondary mb-4">Write Your Review</h3>
                    
                    {/* Rating */}
                    <div className="mb-4">
                        <label className="block text-sm font-bold text-gray-700 mb-2">Rating</label>
                        <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                                    className="text-3xl transition-transform hover:scale-110"
                                >
                                    {star <= reviewForm.rating ? (
                                        <FaStar className="text-gold" />
                                    ) : (
                                        <FaRegStar className="text-gray-300" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Title */}
                    <div className="mb-4">
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Review Title (Optional)
                        </label>
                        <input
                            type="text"
                            value={reviewForm.title}
                            onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                            placeholder="Sum up your experience"
                        />
                    </div>

                    {/* Comment */}
                    <div className="mb-4">
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                            Your Review *
                        </label>
                        <textarea
                            value={reviewForm.comment}
                            onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                            required
                            minLength={10}
                            rows={5}
                            className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                            placeholder="Tell others about your experience with this product (minimum 10 characters)"
                        />
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="submit"
                            className="bg-gradient-to-r from-primary to-primary-dark text-white px-6 py-2 rounded-lg font-bold hover:scale-105 transition"
                        >
                            Submit Review
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowReviewForm(false)}
                            className="px-6 py-2 border-2 border-gray-300 rounded-lg font-bold hover:bg-gray-100 transition"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {/* Active Filter Badge & Sort */}
            <div className="flex flex-wrap gap-4 mb-6 items-center">
                {/* Active Filter Badge */}
                {ratingFilter && (
                    <div className="flex items-center gap-2 bg-gold/20 border-2 border-gold px-4 py-2 rounded-lg">
                        <span className="font-semibold">Showing {ratingFilter}-star reviews</span>
                        <button
                            onClick={() => setRatingFilter(null)}
                            className="text-gold hover:text-gold-dark font-bold text-lg"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Sort Dropdown */}
                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-primary focus:outline-none"
                >
                    <option value="recent">Most Recent</option>
                    <option value="helpful">Most Helpful</option>
                    <option value="rating_high">Highest Rating</option>
                    <option value="rating_low">Lowest Rating</option>
                </select>
            </div>

            {/* Reviews List */}
            <div className="space-y-6">
                {reviews.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                        <p className="text-xl mb-2">
                            {ratingFilter 
                                ? `No ${ratingFilter}-star reviews yet` 
                                : 'No reviews yet'}
                        </p>
                        <p>
                            {ratingFilter 
                                ? 'Try selecting a different rating' 
                                : 'Be the first to review this product!'}
                        </p>
                    </div>
                ) : (
                    reviews.map((review) => (
                        <div key={review.id} className="border-b pb-6">
                            <div className="flex items-start justify-between mb-3">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className="font-bold text-lg">{review.user.name}</span>
                                        {review.verified_purchase && (
                                            <span className="flex items-center gap-1 text-success text-sm">
                                                <FaCheckCircle /> Verified Purchase
                                            </span>
                                        )}
                                    </div>
                                    {renderStars(review.rating)}
                                </div>
                                <span className="text-sm text-gray-500">
                                    {new Date(review.created_at).toLocaleDateString()}
                                </span>
                            </div>

                            {review.title && (
                                <h4 className="font-bold text-lg mb-2">{review.title}</h4>
                            )}

                            <p className="text-gray-700 mb-4">{review.comment}</p>

                            <div className="flex gap-4">
                                <button
                                    onClick={() => handleMarkHelpful(review.id)}
                                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-primary transition"
                                >
                                    <FaThumbsUp /> Helpful ({review.helpful_count})
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ProductReviews;

