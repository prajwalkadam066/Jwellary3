import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { categories } from '../data/products';
import AOS from 'aos';
import 'aos/dist/aos.css';

const CategoriesPage = () => {
  const [, setLocation] = useLocation();
  const [currentSlide, setCurrentSlide] = useState(0);

  // Banner images for slideshow
  const bannerImages = [
    {
      src: '/piku_tai3.png',
      alt: 'Jewellery that defines your grace',
      title: 'Traditional Maharashtrian Jewelry',
      subtitle: 'Crafted with heritage and love'
    },
    {
      src: '/nm1.JPG', 
      alt: 'Elegance crafted for every moment',
      title: 'Timeless Collections',
      subtitle: 'Discover your perfect piece'
    },
    {
      src: '/nm2.JPG',
      alt: 'Beautiful jewelry collections',
      title: 'Exquisite Craftsmanship',
      subtitle: 'Every piece tells a story'
    }
  ];

  useEffect(() => {
    // Initialize AOS
    AOS.init({
      duration: 1200,
      easing: 'ease-out-cubic',
      once: true,
      offset: 100
    });

    // Auto-slide functionality
    const slideInterval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % bannerImages.length);
    }, 4000); // Change slide every 4 seconds

    return () => clearInterval(slideInterval);
  }, []);

  // Fix scroll to top when component loads
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleCategoryClick = (categoryId: string) => {
    setLocation(`/category/${categoryId}`);
  };

  const goToSlide = (slideIndex: number) => {
    setCurrentSlide(slideIndex);
  };

  const nextSlide = () => {
    setCurrentSlide(prev => (prev + 1) % bannerImages.length);
  };

  const prevSlide = () => {
    setCurrentSlide(prev => (prev - 1 + bannerImages.length) % bannerImages.length);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      {/* Enhanced Auto Slideshow with Text Overlays */}
      <div className="relative w-full h-screen overflow-hidden">
        {bannerImages.map((banner, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={banner.src}
              alt={banner.alt}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/30 backdrop-blur-[1.6px]"></div>
            
            {/* Text Overlay - Centered and Balanced with Enhanced Visibility */}
            <div className="absolute inset-0 flex items-center justify-center text-center px-6 pt-20">
              <div className="max-w-3xl">
                {/* Top badge with black blur effect */}
                <div className="inline-flex items-center px-6 py-2 bg-black/40 backdrop-blur-md rounded-full mb-6">
                  <Sparkles className="w-5 h-5 text-amber-400 mr-2" />
                  <span className="text-amber-300 font-medium tracking-wider uppercase text-sm">
                    Sparkle In Traditional Elegance
                  </span>
                </div>
                
                {/* Main title */}
                <div className="px-8 py-8">
                  <h2 className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-700 to-amber-500 mb-4 drop-shadow-[0_4px_16px_rgba(0,0,0,1)] leading-tight">
                    {banner.title}
                  </h2>
                  <p className="text-xl md:text-2xl lg:text-3xl text-amber-200 font-medium drop-shadow-[0_2px_12px_rgba(0,0,0,1)]">
                    {banner.subtitle}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Navigation Arrows */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-2 transition-all duration-200"
        >
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-2 transition-all duration-200"
        >
          <ChevronRight className="w-6 h-6 text-white" />
        </button>

        {/* Dots Navigation */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {bannerImages.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-200 ${
                index === currentSlide 
                  ? 'bg-white scale-110' 
                  : 'bg-white/50 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Hero Section */}
      <div className="text-center mb-8 px-4 sm:px-6 lg:px-8 py-12">
        <div 
          className="inline-flex items-center mb-6"
          data-aos="fade-down"
        >
          <Sparkles className="w-8 h-8 text-amber-400 mr-3" />
          <span className="text-amber-400 font-medium tracking-wider uppercase text-sm">
            All Collections
          </span>
        </div>
        <h1 
          className="text-5xl lg:text-7xl font-serif font-bold text-gray-900 leading-tight mb-6"
          data-aos="fade-up"
          data-aos-delay="200"
        >
          Browse Our
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-700 to-amber-500">Jewelry Collections</span>
        </h1>
        <p 
          className="text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed"
          data-aos="fade-up"
          data-aos-delay="400"
        >
          Discover the finest traditional Maharashtrian jewelry, crafted with love and heritage. 
          Each collection tells a story of timeless elegance and cultural richness.
        </p>
      </div>

      {/* Categories Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {categories.map((category, index) => {
            return (
              <div
                key={category.id}
                onClick={() => handleCategoryClick(category.id)}
                className="group cursor-pointer transform transition-all duration-500 hover:scale-105 hover:-translate-y-2"
                data-testid={`category-${category.id}`}
                data-aos="fade-up"
                data-aos-delay={index * 200}
                data-aos-duration="1200"
                data-aos-easing="ease-out-cubic"
              >
                {/* Larger Circular Image Container */}
                <div className="relative mb-6">
                  <div className="w-56 h-56 mx-auto rounded-full overflow-hidden border-4 border-amber-300 shadow-xl group-hover:border-amber-400 group-hover:shadow-2xl group-hover:shadow-amber-500/40 transition-all duration-500 bg-gradient-to-br from-amber-50 to-red-50 p-3">
                    <div className="w-full h-full rounded-full overflow-hidden">
                      <img
                        src={category.image}
                        alt={category.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        data-testid={`img-category-${category.id}`}
                      />
                    </div>
                  </div>
                  
                  {/* Jewelry Sparkle Effect */}
                  <div className="absolute inset-0 rounded-full bg-gradient-to-t from-amber-600/0 via-amber-400/0 to-amber-600/0 group-hover:from-amber-600/15 group-hover:via-amber-400/10 group-hover:to-amber-600/15 transition-all duration-700"></div>
                  
                  {/* Animated Hover Overlay with Slide & Scale */}
                  <div className="absolute inset-0 rounded-full bg-gradient-to-t from-amber-900/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                    <span className="text-white text-sm font-medium bg-amber-600/90 px-4 py-2 rounded-full backdrop-blur-sm shadow-lg translate-y-8 scale-75 group-hover:translate-y-0 group-hover:scale-100 transition-all duration-500 ease-out">
                      View Collection
                    </span>
                  </div>
                </div>

                {/* Category Name */}
                <div className="text-center">
                  <h3 
                    className="text-xl font-serif font-bold text-gray-900 group-hover:text-red-600 transition-colors duration-200 mb-3"
                    data-testid={`text-category-name-${category.id}`}
                  >
                    {category.name}
                  </h3>
                  <p className="text-base text-gray-600 group-hover:text-gray-800 transition-colors duration-200 line-clamp-2">
                    {category.description}
                  </p>
                </div>

                {/* Simple Decorative Elements */}
                <div className="flex justify-center mt-4 space-x-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                  <div className="w-2 h-2 bg-amber-600 rounded-full"></div>
                  <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Featured Section */}
      <div 
        className="bg-gradient-to-r from-red-600 to-amber-600 py-16"
        data-aos="fade-up"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 
            className="text-3xl font-serif font-bold text-white mb-4"
            data-aos="fade-up"
            data-aos-delay="200"
          >
            Handcrafted with Love
          </h2>
          <p 
            className="text-amber-100 text-lg max-w-2xl mx-auto mb-8"
            data-aos="fade-up"
            data-aos-delay="400"
          >
            Every piece in our collection is meticulously crafted by skilled artisans, 
            preserving the traditional techniques passed down through generations.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-white">
            <div 
              className="text-center"
              data-aos="zoom-in"
              data-aos-delay="600"
            >
              <div className="text-3xl font-bold mb-2">100+</div>
              <div className="text-amber-200">Unique Designs</div>
            </div>
            <div 
              className="text-center"
              data-aos="zoom-in"
              data-aos-delay="800"
            >
              <div className="text-3xl font-bold mb-2">500+</div>
              <div className="text-amber-200">Happy Customers</div>
            </div>
            <div 
              className="text-center"
              data-aos="zoom-in"
              data-aos-delay="1000"
            >
              <div className="text-3xl font-bold mb-2">25+</div>
              <div className="text-amber-200">Years of Experience</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoriesPage;