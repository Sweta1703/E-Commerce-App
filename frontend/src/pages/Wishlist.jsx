import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from '../components/Title'
import { Link } from 'react-router-dom'
import { assets } from '../assets/assets'

const Wishlist = () => {
  const { products, currency, wishlist, toggleWishlist, navigate } = useContext(ShopContext)
  const [wishlistProducts, setWishlistProducts] = useState([])

  useEffect(() => {
    if (products.length > 0) {
      const filtered = products.filter((item) => wishlist.includes(item._id))
      setWishlistProducts(filtered)
    }
  }, [products, wishlist])

  return (
    <div className='border-t pt-14 min-h-[60vh]'>
      <div className='text-2xl mb-6'>
        <Title text1={'MY'} text2={'WISHLIST'} />
      </div>

      {wishlistProducts.length === 0 ? (
        <div className='flex flex-col items-center justify-center py-20 text-center gap-4 text-gray-500'>
          <img src={assets.wishlist_icon} alt='Empty Wishlist' className='w-16 h-16 opacity-30 mb-2' />
          <p className='text-xl font-medium text-gray-700'>Your Wishlist is Empty</p>
          <p className='text-sm max-w-md text-gray-500'>
            Explore our collections and save your favorite styles to review or purchase anytime!
          </p>
          <button
            onClick={() => navigate('/collection')}
            className='mt-4 bg-black text-white px-8 py-3 text-sm font-medium hover:bg-gray-800 transition cursor-pointer'
          >
            EXPLORE COLLECTION
          </button>
        </div>
      ) : (
        <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6'>
          {wishlistProducts.map((item) => (
            <div
              key={item._id}
              className='border border-gray-200 rounded-md p-3 relative flex flex-col justify-between hover:shadow-md transition bg-white'
            >
              {/* Remove button */}
              <button
                onClick={() => toggleWishlist(item._id)}
                className='absolute top-2 right-2 bg-white/90 hover:bg-red-50 p-1.5 rounded-full shadow-xs cursor-pointer text-gray-500 hover:text-red-600 transition-colors z-10'
                title='Remove from Wishlist'
              >
                <img src={assets.bin_icon} alt='Remove' className='w-4 h-4' />
              </button>

              {/* Product Info Link */}
              <Link to={`/product/${item._id}`} className='cursor-pointer block'>
                <div className='overflow-hidden rounded'>
                  <img
                    className='hover:scale-105 transition ease-in-out w-full aspect-square object-cover'
                    src={item.image[0]}
                    alt={item.name}
                  />
                </div>
                <p className='pt-3 pb-1 text-sm font-medium text-gray-800 line-clamp-1'>
                  {item.name}
                </p>
                <p className='text-sm font-semibold text-gray-900'>
                  {currency}{item.price}
                </p>
              </Link>

              {/* Action Button */}
              <div className='mt-3'>
                <button
                  onClick={() => navigate(`/product/${item._id}`)}
                  className='w-full py-2 text-xs font-medium bg-black text-white hover:bg-gray-800 transition cursor-pointer rounded'
                >
                  VIEW PRODUCT
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Wishlist
