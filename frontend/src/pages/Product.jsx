import React, { useContext, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext'
import { assets } from '../assets/assets';
import RelatedProducts from '../components/RelatedProducts';

const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];

const sortSizes = (sizes = []) => {
  return [...sizes].sort((a, b) => {
    const iA = sizeOrder.indexOf(String(a).toUpperCase());
    const iB = sizeOrder.indexOf(String(b).toUpperCase());
    if (iA !== -1 && iB !== -1) return iA - iB;
    if (iA !== -1) return -1;
    if (iB !== -1) return 1;
    const numA = parseFloat(a);
    const numB = parseFloat(b);
    if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
    return String(a).localeCompare(String(b));
  });
};

const Product = () => {
const {productId} = useParams();
const {products, currency, addToCart, toggleWishlist, isInWishlist} = useContext(ShopContext);
const [productData, setProductData] = useState(false);
const[image, setImage] = useState('');
const [size, setSize] = useState('');

const fetchProductData = async () => {
  products.map((item) => {
    if (item._id === productId) {
      setProductData(item);
      setImage(item.image[0]);
      return null;
    }
  });
};

useEffect(() => {
  fetchProductData();
}, [productId]);

  return productData ? (
    <div className='pt-10 border-t-2 transition-opacity ease-in duration-500 opacity-100'>
      {/* Product Data */}
      <div className='flex flex-col md:flex-row gap-12'>
        {/* Product Images */}
        <div className='flex-1 flex flex-col-reverse gap-3 sm:flex-row'>
          <div className='flex md:flex-col gap-3 md:w-[18%] w-full overflow-x-auto md:overflow-y-auto'>
            {
              productData.image.map((item, index) => (
                <img key={index} src={item} alt="" className='w-[24%] sm:w-full sm:mb-3 flex-shrink-0 cursor-pointer' onClick={() => setImage(item)} />
              ))
            }
          </div>
          <div className='w-full sm:w-[80%]'>
            <img className='w-full h-auto' src={image} alt=""/>
          </div>
        </div>
        {/* Product Details */}
        <div className='flex-1'>
          <h1 className='font-medium text-2xl mt-2'>{productData.name}</h1>
          <div className='flex items-center gap-1 mb-2'>
            <img src={assets.star_icon} alt="" className="w-3 5" />
            <img src={assets.star_icon} alt="" className="w-3 5" />
            <img src={assets.star_icon} alt="" className="w-3 5" />
            <img src={assets.star_icon} alt="" className="w-3 5" />
            <img src={assets.star_icon_dull_icon} alt="" className="w-3 5" />
            <p className='pl-2'>(122)</p>
          </div>
          <p className='mt-5 text-3xl font-medium'>{currency}{productData.price}</p>
          <p className='mt-5 text-gray-500 md:w-4/5'>{productData.description}</p>
          <div className='flex flex-col gap-4 my-8'>
            <p>Select Size</p>
            <div className='flex gap-2'>
              {sortSizes(productData.sizes).map((item, index) => (
                <button onClick={() => setSize(item)} className={`border py-2 px-4 bg-gray-100 ${item === size ? "border-orange font-semibold" : ""}`} key={index}>{item}</button>
              ))}
            </div>
          </div>
          <div className='flex items-center gap-3 mt-4'>
            <div onClick={() => addToCart(productData._id, size)} className='border border-black text-white px-8 py-3 text-sm bg-black active:bg-gray-700 inline-block cursor-pointer'>
              ADD TO CART
            </div>
            <button
              onClick={() => toggleWishlist(productData._id)}
              className={`py-2.5 px-4 border rounded transition-all flex items-center gap-2 cursor-pointer ${
                isInWishlist(productData._id)
                  ? 'bg-pink-50 border-[#C586A5] text-[#C586A5]'
                  : 'bg-gray-50 border-gray-300 hover:bg-gray-100 text-gray-700'
              }`}
              title={isInWishlist(productData._id) ? "Remove from Wishlist" : "Add to Wishlist"}
            >
              <img src={assets.wishlist_icon} alt="Wishlist" className='w-5 h-5' />
              <span className='text-xs font-medium'>
                {isInWishlist(productData._id) ? "Wishlisted" : "Add to Wishlist"}
              </span>
            </button>
          </div>
          <hr className='mt-8 sm:w-4/5'/>
          <div className='text-sm text-gray-500 mt-5 flex flex-col gap-1'>
            <p>100% Original Product</p>
            <p>Cash on Delivery Available on this product.</p>
            <p>Easy Return & Exchange policiy within 7 days</p>
          </div>
        </div>
      </div>
      {/* Product Reviews */}
      <div className='mt-20'>
        <div className='flex'>
          <b className='border px-5 py-3 text-sm'>Description</b>
          <p className='border px-5 py-3 text-sm'>Reviews (122)</p>
        </div>
        <div className='flex flex-col gap-4 border px-6 py-6 text-sm text-gray-500'>
          <p>Discover timeless style and everyday essentials at FOREVER — where fashion meets affordability.</p>
          <p>Shop with confidence, delivered with care — your journey starts here.</p>
        </div>
      </div>
      {/* Similar Products */}
      <RelatedProducts category={productData.category} subCategory={productData.subCategory} />
    </div>
  ) : <div className='opacity-50'>Loading...</div>;
}

export default Product
