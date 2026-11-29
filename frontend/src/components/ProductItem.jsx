import React, { useContext } from 'react'
import { ShopContext } from '../context/ShopContext';
import { Link } from 'react-router-dom';
import { assets } from '../assets/assets';

const ProductItem = ({ id, image, name, price }) => {
  const { currency, toggleWishlist, isInWishlist } = useContext(ShopContext);

  return (
    <div className='relative group'>
      <Link className='text-gray-700 cursor-pointer block' to={`/product/${id}`}>
        <div className='overflow-hidden rounded'>
          <img className='hover:scale-110 transition ease-in-out w-full object-cover' src={image[0]} alt='' />
        </div>
        <p className='pt-3 pb-1 text-sm'>{name}</p>
        <p className='text-sm font-medium'>{currency}{price}</p>
      </Link>
      <button
        type='button'
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          toggleWishlist(id)
        }}
        className={`absolute top-2 right-2 p-1.5 rounded-full bg-white/90 shadow-sm hover:scale-110 transition-all cursor-pointer ${
          isInWishlist(id) ? 'ring-2 ring-[#C586A5] bg-pink-50' : 'opacity-75 hover:opacity-100'
        }`}
        title={isInWishlist(id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
      >
        <img src={assets.wishlist_icon} alt='Wishlist' className='w-4 h-4' />
      </button>
    </div>
  )
}

export default ProductItem
