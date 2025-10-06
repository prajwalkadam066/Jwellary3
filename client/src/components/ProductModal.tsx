import React, { useState } from 'react';
import { X, Star, Heart, Share2, Truck, Shield, RotateCcw, Award, Eye, EyeOff, Upload, Image as ImageIcon } from 'lucide-react';
import { Product } from '../types/product';
import AddToCartButton from './AddToCartButton';
import FavoriteButton from './FavoriteButton';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/NewAuthContext';

interface Review {
  id: number;
  name: string;
  rating: number;
  text: string;
  image?: string;
  date: string;
}

interface ProductModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
}

const ProductModal: React.FC<ProductModalProps> = ({ product, isOpen, onClose }) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'product' | 'model'>('product');
  const [activeTab, setActiveTab] = useState<'description' | 'specifications' | 'reviews'>('description');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewerName, setReviewerName] = useState('');
  const [reviewImage, setReviewImage] = useState<string | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const { addItem, toggleCart, state } = useCart();
  const { isAuthenticated, login } = useAuth();

  const formatPrice = (price: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(parseInt(price.replace(/[^\d]/g, '')));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!reviewerName.trim() || !reviewText.trim()) {
      alert('Please fill in all fields');
      return;
    }
    
    // Create new review
    const newReview: Review = {
      id: Date.now(),
      name: reviewerName,
      rating: reviewRating,
      text: reviewText,
      image: reviewImage || undefined,
      date: new Date().toLocaleDateString('en-IN', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })
    };
    
    // Add review to the list
    setReviews([newReview, ...reviews]);
    
    // Reset form
    setReviewText('');
    setReviewerName('');
    setReviewRating(5);
    setReviewImage(null);
    setShowReviewForm(false);
  };

  // Handle both products with images array and single image property
  const productImages = product.images && product.images.length > 0 ? product.images : [product.image];
  
  const currentImage = viewMode === 'model' && product.modelImage 
    ? product.modelImage 
    : productImages[selectedImageIndex];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] bg-black/60">
      <div className="bg-white w-screen h-screen flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-3 sm:p-4 md:p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
          <h2 className="text-lg sm:text-xl md:text-2xl font-serif font-bold text-gray-900 truncate pr-2">{product.name}</h2>
          <div className="flex items-center space-x-2">
            <div className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <FavoriteButton
                item={{
                  id: product.id,
                  name: product.name,
                  price: product.price,
                  originalPrice: product.originalPrice,
                  image: product.image,
                  category: product.category,
                  rating: product.rating,
                  reviews: product.reviews,
                }}
                size="md"
              />
            </div>
            <button 
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: product.name,
                    text: `Check out ${product.name} at Mrugaya Jewelry!`,
                    url: window.location.href
                  }).catch((err) => {
                    if (err.name !== 'AbortError') {
                      console.error('Error sharing:', err);
                    }
                  });
                } else {
                  // Fallback: Copy link to clipboard
                  navigator.clipboard.writeText(window.location.href).then(() => {
                    alert('Product link copied to clipboard!');
                  }).catch(() => {
                    alert('Share this product: ' + window.location.href);
                  });
                }
              }}
              data-testid="button-share-product"
            >
              <Share2 className="w-5 h-5 text-gray-600" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col lg:flex-row">
          {/* Image Section */}
          <div className="lg:w-1/2 p-3 sm:p-4 md:p-6 min-h-0">
            {/* View Mode Toggle */}
            <div className="flex items-center justify-center mb-3 sm:mb-4 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('product')}
                className={`flex items-center space-x-1 sm:space-x-2 px-2 sm:px-4 py-1.5 sm:py-2 rounded-md transition-all duration-200 text-xs sm:text-sm ${
                  viewMode === 'product' 
                    ? 'bg-white text-red-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>Product View</span>
              </button>
              {product.modelImage && (
                <button
                  onClick={() => setViewMode('model')}
                  className={`flex items-center space-x-1 sm:space-x-2 px-2 sm:px-4 py-1.5 sm:py-2 rounded-md transition-all duration-200 text-xs sm:text-sm ${
                    viewMode === 'model' 
                      ? 'bg-white text-red-600 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <EyeOff className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>View as Model</span>
                </button>
              )}
            </div>

            {/* Main Image */}
            <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden mb-4">
              <img
                src={currentImage}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Thumbnail Images */}
            {viewMode === 'product' && productImages.length > 1 && (
              <div className="flex space-x-2 overflow-x-auto">
                {productImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImageIndex(index)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImageIndex === index ? 'border-red-600' : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Model View Info */}
            {viewMode === 'model' && product.modelImage && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Eye className="w-5 h-5 text-amber-600" />
                  <h4 className="font-medium text-amber-900">Model View</h4>
                </div>
                <p className="text-sm text-amber-800">
                  See how this beautiful piece looks when worn. This gives you a better idea of the jewelry's appearance and proportions.
                </p>
              </div>
            )}
          </div>

          {/* Product Details Section */}
          <div className="lg:w-1/2 p-3 sm:p-4 md:p-6 lg:border-l border-t lg:border-t-0 border-gray-200 min-h-0">
            {/* Rating and Reviews */}
            <div className="flex items-center mb-4">
              <div className="flex items-center text-amber-500 mr-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-5 h-5 ${i < Math.floor(product.rating) ? 'fill-current' : ''}`} />
                ))}
              </div>
              <span className="text-gray-600">({product.reviews} reviews)</span>
              <span className="ml-2 text-sm text-green-600 font-medium">
                {product.inStock ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>

            {/* Price */}
            <div className="mb-4 sm:mb-6">
              <div className="flex items-center flex-wrap gap-2 sm:space-x-3 mb-2">
                <span className="text-2xl sm:text-3xl font-bold text-red-600">{formatPrice(product.price)}</span>
                <span className="text-lg sm:text-xl text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs sm:text-sm font-medium">
                  {Math.round((1 - parseInt(product.price.replace(/[^\d]/g, '')) / parseInt(product.originalPrice.replace(/[^\d]/g, ''))) * 100)}% OFF
                </span>
              </div>
              <p className="text-sm text-gray-600">Inclusive of all taxes</p>
            </div>

            {/* Add to Cart */}
            <div className="mb-8">
              <AddToCartButton
                item={{
                  id: product.id,
                  name: product.name,
                  price: product.price,
                  originalPrice: product.originalPrice,
                  image: product.image,
                  category: product.category,
                  rating: product.rating,
                  reviews: product.reviews,
                }}
                className="w-full py-4 text-lg"
              />
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Truck className="w-4 h-4" />
                <span>Free Delivery</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Shield className="w-4 h-4" />
                <span>Lifetime Warranty</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <RotateCcw className="w-4 h-4" />
                <span>Easy Returns</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Award className="w-4 h-4" />
                <span>Certified Quality</span>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
              <nav className="flex space-x-8">
                {['description', 'specifications', 'reviews'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm capitalize transition-colors ${
                      activeTab === tab
                        ? 'border-red-600 text-red-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="space-y-4">
              {activeTab === 'description' && (
                <div>
                  <p className="text-gray-700 leading-relaxed mb-4">{product.description}</p>
                  {product.tags && product.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {product.tags.map((tag) => (
                        <span
                          key={tag}
                          className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'specifications' && product.specifications && (
                <div className="space-y-3">
                  {product.specifications.material && (
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="font-medium text-gray-900">Material:</span>
                      <span className="text-gray-700">{product.specifications.material}</span>
                    </div>
                  )}
                  {product.specifications.weight && (
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="font-medium text-gray-900">Weight:</span>
                      <span className="text-gray-700">{product.specifications.weight}</span>
                    </div>
                  )}
                  {product.specifications.dimensions && (
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="font-medium text-gray-900">Dimensions:</span>
                      <span className="text-gray-700">{product.specifications.dimensions}</span>
                    </div>
                  )}
                  {product.specifications.purity && (
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="font-medium text-gray-900">Purity:</span>
                      <span className="text-gray-700">{product.specifications.purity}</span>
                    </div>
                  )}
                  {product.specifications?.gemstones && product.specifications.gemstones.length > 0 && (
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="font-medium text-gray-900">Gemstones:</span>
                      <span className="text-gray-700">{product.specifications.gemstones.join(', ')}</span>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div>
                  {!showReviewForm ? (
                    <div>
                      {/* Write Review Button */}
                      <div className="mb-6">
                        <button 
                          onClick={() => setShowReviewForm(true)}
                          className="w-full bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors font-medium"
                          data-testid="button-write-review"
                        >
                          Write a Review
                        </button>
                      </div>

                      {/* Reviews List */}
                      {reviews.length > 0 ? (
                        <div className="space-y-4">
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Customer Reviews ({reviews.length})
                          </h3>
                          {reviews.map((review) => (
                            <div key={review.id} className="border-b border-gray-200 pb-4">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <p className="font-medium text-gray-900">{review.name}</p>
                                  <div className="flex items-center mt-1">
                                    {[...Array(5)].map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`w-4 h-4 ${
                                          i < review.rating
                                            ? 'fill-amber-500 text-amber-500'
                                            : 'text-gray-300'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </div>
                                <span className="text-sm text-gray-500">{review.date}</span>
                              </div>
                              <p className="text-gray-700 mb-2">{review.text}</p>
                              {review.image && (
                                <img
                                  src={review.image}
                                  alt="Review"
                                  className="w-32 h-32 object-cover rounded-lg border border-gray-200"
                                  data-testid={`review-image-${review.id}`}
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <Star className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
                          <p className="text-gray-600">Be the first to review this product!</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitReview} className="space-y-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Write Your Review</h3>
                      
                      {/* Rating Selection */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Your Rating
                        </label>
                        <div className="flex items-center space-x-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReviewRating(star)}
                              className="focus:outline-none transition-colors"
                              data-testid={`star-rating-${star}`}
                            >
                              <Star
                                className={`w-8 h-8 ${
                                  star <= reviewRating
                                    ? 'fill-amber-500 text-amber-500'
                                    : 'text-gray-300'
                                }`}
                              />
                            </button>
                          ))}
                          <span className="ml-2 text-sm text-gray-600">({reviewRating} stars)</span>
                        </div>
                      </div>

                      {/* Name Input */}
                      <div>
                        <label htmlFor="reviewerName" className="block text-sm font-medium text-gray-700 mb-2">
                          Your Name
                        </label>
                        <input
                          id="reviewerName"
                          type="text"
                          value={reviewerName}
                          onChange={(e) => setReviewerName(e.target.value)}
                          placeholder="Enter your name"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent"
                          data-testid="input-reviewer-name"
                          required
                        />
                      </div>

                      {/* Review Text */}
                      <div>
                        <label htmlFor="reviewText" className="block text-sm font-medium text-gray-700 mb-2">
                          Your Review
                        </label>
                        <textarea
                          id="reviewText"
                          value={reviewText}
                          onChange={(e) => setReviewText(e.target.value)}
                          placeholder="Share your experience with this product..."
                          rows={4}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent resize-none"
                          data-testid="input-review-text"
                          required
                        />
                      </div>

                      {/* Image Upload */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Share an Image (Optional)
                        </label>
                        <div className="flex items-center space-x-3">
                          <label className="flex items-center space-x-2 px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg hover:border-red-600 cursor-pointer transition-colors">
                            <Upload className="w-5 h-5 text-gray-600" />
                            <span className="text-sm text-gray-600">Choose Image</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              className="hidden"
                              data-testid="input-review-image"
                            />
                          </label>
                          {reviewImage && (
                            <div className="relative">
                              <img 
                                src={reviewImage} 
                                alt="Review preview" 
                                className="w-16 h-16 object-cover rounded-lg border-2 border-gray-300"
                              />
                              <button
                                type="button"
                                onClick={() => setReviewImage(null)}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center hover:bg-red-600"
                                data-testid="button-remove-image"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </div>
                        {reviewImage && (
                          <p className="text-xs text-green-600 mt-2">✓ Image uploaded successfully</p>
                        )}
                      </div>

                      {/* Buttons */}
                      <div className="flex space-x-3">
                        <button
                          type="submit"
                          className="flex-1 bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors font-medium"
                          data-testid="button-submit-review"
                        >
                          Submit Review
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowReviewForm(false);
                            setReviewText('');
                            setReviewerName('');
                            setReviewRating(5);
                            setReviewImage(null);
                          }}
                          className="flex-1 border-2 border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                          data-testid="button-cancel-review"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;