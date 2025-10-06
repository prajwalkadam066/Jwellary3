// import React, { useState } from 'react';
// import { Link, useLocation } from 'wouter';
// import { Search, User, ShoppingCart, Heart, Menu, X, ChevronDown, LogOut } from 'lucide-react';
// import { useCart } from '../context/CartContext';
// import { useFavorites } from '../context/FavoritesContext';
// import { useAuthContext } from '../context/AuthContext';
// import { categories } from '../data/products';

// const Header = () => {
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
//   const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
//   const [userDropdownOpen, setUserDropdownOpen] = useState(false);
//   const { state, toggleCart } = useCart();
//   const { state: favoritesState, toggleFavorites } = useFavorites();
//   const { isAuthenticated, user, logout, login } = useAuthContext();
//   const [, setLocation] = useLocation();

//   const handleCategoryClick = (categoryId: string, subcategoryId?: string) => {
//     const url = subcategoryId ? `/category/${categoryId}/${subcategoryId}` : `/category/${categoryId}`;
//     // Use Link navigation instead of window.location
//     setIsMobileMenuOpen(false);
//     setActiveDropdown(null);
//   };

//   return (
//     <header className="sticky top-0 z-50 bg-white shadow-lg border-b border-amber-200">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="flex items-center justify-between h-24">
//           {/* Logo */}
//           <div className="flex items-center">
//             {/* Clickable logo that redirects to home page */}
//             <Link to="/" className="flex items-center" aria-label="Go to homepage">
//               <img src="/logo4.png" alt="Mrugaya Jewelry - Company Logo" className="h-24 w-auto hover:opacity-90 transition-opacity duration-200" />
//             </Link>
//           </div>




//           {/* Desktop Navigation */}
//           <nav className="hidden lg:flex space-x-8">
//             {/* Home navigation link */}
//             <Link 
//               to="/" 
//               className="text-gray-800 hover:text-red-900 font-medium transition-colors duration-200"
//             >
//               Home
//             </Link>
            
//             {categories.map((category) => (
//               <div
//                 key={category.id}
//                 className="relative group"
//                 onMouseEnter={() => setActiveDropdown(category.id)}
//                 onMouseLeave={() => setActiveDropdown(null)}
//               >
//                 <button className="flex items-center space-x-1 text-gray-800 hover:text-red-900 font-medium transition-colors duration-200">
//                   <span>{category.name}</span>
//                   {category.subcategories && category.subcategories.length > 0 && <ChevronDown className="w-4 h-4" />}
//                 </button>
                
//                 {activeDropdown === category.id && category.subcategories && category.subcategories.length > 0 && (
//                   <div className="absolute top-full left-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-amber-200 py-2">
//                     <Link
//                       href={`/category/${category.id}`}
//                       className="block w-full text-left px-4 py-2 text-sm font-medium text-red-900 hover:bg-amber-50 transition-colors duration-200"
//                       onClick={() => { setIsMobileMenuOpen(false); setActiveDropdown(null); }}
//                     >
//                       View All {category.name}
//                     </Link>
//                     <div className="border-t border-gray-100 my-1"></div>
//                     {category.subcategories.map((subcategory) => (
//                       <Link
//                         key={subcategory.id}
//                         href={`/category/${category.id}/${subcategory.id}`}
//                         className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-red-900 transition-colors duration-200"
//                         onClick={() => { setIsMobileMenuOpen(false); setActiveDropdown(null); }}
//                       >
//                         {subcategory.name}
//                       </Link>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             ))}
//           </nav>

//           {/* Right Icons */}
//           <div className="flex items-center space-x-4">
//             <button className="p-2 text-gray-700 hover:text-red-900 transition-colors duration-200">
//               <Search className="w-5 h-5" />
//             </button>
//             {/* User Authentication */}
//             <div className="relative">
//               {isAuthenticated ? (
//                 <div>
//                   <button
//                     onClick={() => setUserDropdownOpen(!userDropdownOpen)}
//                     className="flex items-center space-x-2 p-2 text-gray-700 hover:text-red-900 transition-colors duration-200"
//                     data-testid="button-user-menu"
//                   >
//                     {user?.picture ? (
//                       <img
//                         src={user.picture}
//                         alt={user.name || 'User'}
//                         className="w-6 h-6 rounded-full"
//                       />
//                     ) : (
//                       <User className="w-5 h-5" />
//                     )}
//                     <ChevronDown className="w-3 h-3" />
//                   </button>
                  
//                   {userDropdownOpen && (
//                     <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
//                       <div className="px-4 py-3 border-b border-gray-100">
//                         <p className="text-sm font-medium text-gray-900">{user?.name || 'User'}</p>
//                         <p className="text-sm text-gray-500 truncate">{user?.email}</p>
//                       </div>
//                       <div className="py-1">
//                         <button 
//                           onClick={() => { setLocation('/OrdersPage'); setUserDropdownOpen(false); }}
//                           className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
//                         >
//                           My Orders
//                         </button>
//                         <button 
//                           onClick={() => { setLocation('/userProfile'); setUserDropdownOpen(false); }}
//                           className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
//                         >
//                           Account Settings
//                         </button>
//                         <div className="border-t border-gray-100 my-1"></div>
//                         <button
//                           onClick={logout}
//                           className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center"
//                           data-testid="button-logout"
//                         >
//                           <LogOut className="w-4 h-4 mr-2" />
//                           Sign Out
//                         </button>
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               ) : (
//                 <Link
//                   href="/login"
//                   className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 font-medium"
//                   data-testid="button-login"
//                 >
//                   <User className="w-4 h-4" />
//                   <span>Sign In</span>
//                 </Link>
//               )}
//             </div>
//             <button 
//               onClick={toggleFavorites}
//               className="p-2 text-gray-700 hover:text-red-900 transition-colors duration-200 relative group"
//             >
//               <Heart className="w-5 h-5" />
//               {favoritesState.count > 0 && (
//                 <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center animate-pulse">
//                   {favoritesState.count}
//                 </span>
//               )}
              
//               {/* Tooltip */}
//               <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
//                 My Favorites ({favoritesState.count})
//               </div>
//             </button>
//             <button 
//               onClick={toggleCart}
//               className="p-2 text-gray-700 hover:text-red-900 transition-colors duration-200 relative"
//             >
//               <ShoppingCart className="w-5 h-5" />
//               {state.itemCount > 0 && (
//                 <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center animate-pulse">
//                   {state.itemCount}
//                 </span>
//               )}
//             </button>

//             {/* Mobile Menu Button */}
//             <button
//               className="lg:hidden p-2"
//               onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
//             >
//               {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Mobile Menu */}
//       {isMobileMenuOpen && (
//         <div className="lg:hidden bg-white border-t border-amber-200">
//           <div className="px-4 pt-2 pb-4 space-y-2">
//             {categories.map((category) => (
//               <div key={category.id} className="border-b border-amber-100 pb-2">
//                 <button 
//                   onClick={() => handleCategoryClick(category.id)}
//                   className="w-full text-left font-medium text-gray-800 py-2 hover:text-red-900"
//                 >
//                   {category.name}
//                 </button>
//                 {category.subcategories && category.subcategories.length > 0 && (
//                   <div className="pl-4 space-y-1">
//                     {category.subcategories.map((subcategory) => (
//                       <button
//                         key={subcategory.id}
//                         onClick={() => handleCategoryClick(category.id, subcategory.id)}
//                         className="block py-1 text-sm text-gray-600 hover:text-red-900"
//                       >
//                         {subcategory.name}
//                       </button>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
//       )}
//     </header>
//   );
// };

// export default Header;
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { Search, User, ShoppingCart, Heart, Menu, X, ChevronDown, LogOut, Share2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/NewAuthContext';
import { categories, products } from '../data/products';
import FavoriteButton from './FavoriteButton';
import { Product } from '../types/product';

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [showFeaturedSection, setShowFeaturedSection] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const { state, toggleCart } = useCart();
  const { state: favoritesState, toggleFavorites } = useFavorites();
  const { isAuthenticated, user, logout } = useAuth();
  const [, setLocation] = useLocation();
  
  // Get a featured product (first featured product from products)
  const featuredProduct = products.find(p => p.featured);

  // Search functionality
  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      const query = searchQuery.toLowerCase();
      const results = products.filter(product => 
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.tags?.some(tag => tag.toLowerCase().includes(query))
      );
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  const handleSearchOpen = () => {
    setIsSearchOpen(true);
  };

  const handleSearchClose = () => {
    setIsSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleProductClick = (productId: number) => {
    handleSearchClose();
    // Find the product and navigate to its category page
    const product = products.find(p => p.id === productId);
    if (product) {
      setLocation(`/category/${product.category}/${product.subcategory}`);
    }
  };

  const handleCategoryClick = (categoryId: string, subcategoryId?: string) => {
    const url = subcategoryId ? `/category/${categoryId}/${subcategoryId}` : `/category/${categoryId}`;
    setLocation(url);
    setIsMobileMenuOpen(false);
    setActiveDropdown(null);
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-lg border-b border-amber-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-24">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center" aria-label="Go to homepage">
              <img src="/logo4.png" alt="Mrugaya Jewelry - Company Logo" className="h-24 w-auto hover:opacity-90 transition-opacity duration-200" />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex space-x-8">
            <Link 
              to="/" 
              className="text-gray-800 hover:text-red-900 font-medium transition-colors duration-200"
            >
              Home
            </Link>
            
            {categories.map((category) => (
              <div
                key={category.id}
                className="relative group"
                onMouseEnter={() => setActiveDropdown(category.id)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <button className="flex items-center space-x-1 text-gray-800 hover:text-red-900 font-medium transition-colors duration-200">
                  <span>{category.name}</span>
                  {category.subcategories && category.subcategories.length > 0 && <ChevronDown className="w-4 h-4" />}
                </button>
                
                {activeDropdown === category.id && category.subcategories && category.subcategories.length > 0 && (
                  <div className="absolute top-full left-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-amber-200 py-2">
                    <Link
                      to={`/category/${category.id}`}
                      className="block w-full text-left px-4 py-2 text-sm font-medium text-red-900 hover:bg-amber-50 transition-colors duration-200"
                      onClick={() => { setIsMobileMenuOpen(false); setActiveDropdown(null); }}
                    >
                      View All {category.name}
                    </Link>
                    <div className="border-t border-gray-100 my-1"></div>
                    {category.subcategories.map((subcategory) => (
                      <Link
                        key={subcategory.id}
                        to={`/category/${category.id}/${subcategory.id}`}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-red-900 transition-colors duration-200"
                        onClick={() => { setIsMobileMenuOpen(false); setActiveDropdown(null); }}
                      >
                        {subcategory.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Right Icons */}
          <div className="flex items-center space-x-4">
            <button 
              onClick={handleSearchOpen}
              className="p-2 text-gray-700 hover:text-red-900 transition-colors duration-200"
              data-testid="button-search"
            >
              <Search className="w-5 h-5" />
            </button>
            
            {/* User Authentication */}
            <div className="relative">
              {isAuthenticated ? (
                <div>
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center space-x-2 p-2 text-gray-700 hover:text-red-900 transition-colors duration-200"
                    data-testid="button-user-menu"
                  >
                    {user?.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt={user.name || 'User'}
                        className="w-6 h-6 rounded-full"
                      />
                    ) : (
                      <User className="w-5 h-5" />
                    )}
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  
                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900">{user?.name || 'User'}</p>
                        <p className="text-sm text-gray-500 truncate">{user?.email}</p>
                      </div>
                      <div className="py-1">
                        <Link
                          href="/orders"
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setUserDropdownOpen(false)}
                        >
                          My Orders
                        </Link>
                        <Link
                          href="/profile"
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setUserDropdownOpen(false)}
                        >
                          Profile
                        </Link>
                        <div className="border-t border-gray-100 my-1"></div>
                        <button
                          onClick={logout}
                          className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center"
                          data-testid="button-logout"
                        >
                          <LogOut className="w-4 h-4 mr-2" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 font-medium"
                  data-testid="button-login"
                >
                  <User className="w-4 h-4" />
                  <span>Sign In</span>
                </Link>
              )}
            </div>
            
            <button 
              onClick={toggleFavorites}
              className="p-2 text-gray-700 hover:text-red-900 transition-colors duration-200 relative group"
            >
              <Heart className="w-5 h-5" />
              {favoritesState.count > 0 && (
                <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center animate-pulse">
                  {favoritesState.count}
                </span>
              )}
              
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                My Favorites ({favoritesState.count})
              </div>
            </button>
            
            <button 
              onClick={toggleCart}
              className="p-2 text-gray-700 hover:text-red-900 transition-colors duration-200 relative"
            >
              <ShoppingCart className="w-5 h-5" />
              {state.itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center animate-pulse">
                  {state.itemCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-amber-200">
          <div className="px-4 pt-2 pb-4 space-y-2">
            <Link 
              to="/" 
              className="block font-medium text-gray-800 py-2 hover:text-red-900 border-b border-amber-100"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Home
            </Link>
            
            {categories.map((category) => (
              <div key={category.id} className="border-b border-amber-100 pb-2">
                <Link
                  to={`/category/${category.id}`}
                  className="block font-medium text-gray-800 py-2 hover:text-red-900"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {category.name}
                </Link>
                {category.subcategories && category.subcategories.length > 0 && (
                  <div className="pl-4 space-y-1">
                    {category.subcategories.map((subcategory) => (
                      <Link
                        key={subcategory.id}
                        to={`/category/${category.id}/${subcategory.id}`}
                        className="block py-1 text-sm text-gray-600 hover:text-red-900"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {subcategory.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Featured Product Section - Similar to ProductModal Header */}
      {showFeaturedSection && featuredProduct && (
        <div className="bg-gradient-to-r from-amber-50 to-red-50 border-t border-amber-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between p-3 sm:p-4">
              <h3 className="text-sm sm:text-base md:text-lg font-serif font-bold text-gray-900 truncate pr-2">
                Featured: {featuredProduct.name}
              </h3>
              <div className="flex items-center space-x-2">
                <div className="p-2 hover:bg-white/50 rounded-full transition-colors" data-testid="featured-favorite">
                  <FavoriteButton
                    item={{
                      id: featuredProduct.id,
                      name: featuredProduct.name,
                      price: featuredProduct.price,
                      originalPrice: featuredProduct.originalPrice,
                      image: featuredProduct.image,
                      category: featuredProduct.category,
                      rating: featuredProduct.rating,
                      reviews: featuredProduct.reviews,
                    }}
                    size="sm"
                  />
                </div>
                <button 
                  className="p-2 hover:bg-white/50 rounded-full transition-colors"
                  data-testid="button-share-featured"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: featuredProduct.name,
                        text: `Check out ${featuredProduct.name} at Mrugaya Jewelry!`,
                        url: window.location.href
                      });
                    } else {
                      alert('Share feature: Copy this link to share the product!');
                    }
                  }}
                >
                  <Share2 className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                </button>
                <button
                  onClick={() => setShowFeaturedSection(false)}
                  className="p-2 hover:bg-white/50 rounded-full transition-colors"
                  data-testid="button-close-featured"
                >
                  <X className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search Modal */}
      {isSearchOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[100] flex items-start justify-center pt-20">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-3xl mx-4 max-h-[80vh] overflow-hidden">
            {/* Search Header */}
            <div className="p-4 border-b border-gray-200 flex items-center space-x-3">
              <Search className="w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search for jewelry..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className="flex-1 outline-none text-lg"
                data-testid="input-search"
              />
              <button
                onClick={handleSearchClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                data-testid="button-close-search"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            {/* Search Results */}
            <div className="overflow-y-auto max-h-[calc(80vh-80px)]">
              {searchQuery.trim().length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Search className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-lg">Start typing to search for jewelry...</p>
                  <p className="text-sm mt-2">Try searching by name, category, or material</p>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <div className="text-4xl mb-3">😔</div>
                  <p className="text-lg font-medium">No results found</p>
                  <p className="text-sm mt-2">Try different keywords or browse our categories</p>
                </div>
              ) : (
                <div className="p-4">
                  <p className="text-sm text-gray-600 mb-4">
                    Found {searchResults.length} {searchResults.length === 1 ? 'result' : 'results'}
                  </p>
                  <div className="space-y-3">
                    {searchResults.map((product) => (
                      <div
                        key={product.id}
                        onClick={() => handleProductClick(product.id)}
                        className="flex items-center space-x-4 p-3 hover:bg-amber-50 rounded-lg cursor-pointer transition-colors"
                        data-testid={`search-result-${product.id}`}
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900 mb-1">{product.name}</h3>
                          <p className="text-sm text-gray-600 line-clamp-1 mb-2">{product.description}</p>
                          <div className="flex items-center space-x-3">
                            <span className="text-lg font-bold text-red-600">{product.price}</span>
                            {product.originalPrice !== product.price && (
                              <span className="text-sm text-gray-400 line-through">{product.originalPrice}</span>
                            )}
                            <span className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded">
                              {categories.find(c => c.id === product.category)?.name}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;