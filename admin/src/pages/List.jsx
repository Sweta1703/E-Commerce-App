import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { backendUrl, currency } from '../App'
import { toast } from 'react-toastify'
import { assets } from '../assets/assets'

const List = ({ token }) => {
  const [list, setList] = useState([])
  const [editProduct, setEditProduct] = useState(null)
  const [loading, setLoading] = useState(false)

  // Edit form state
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('Men')
  const [subCategory, setSubCategory] = useState('Topwear')
  const [bestseller, setBestseller] = useState(false)
  const [sizes, setSizes] = useState([])
  const [existingImages, setExistingImages] = useState([])
  const [image1, setImage1] = useState(false)
  const [image2, setImage2] = useState(false)
  const [image3, setImage3] = useState(false)
  const [image4, setImage4] = useState(false)

  const fetchList = async () => {
    try {
      const response = await axios.get(backendUrl + '/api/product/list')
      if (response.data.success) {
        setList(response.data.products)
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.log(error)
      toast.error(error.message)
    }
  }

  const removeProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return
    try {
      const response = await axios.post(
        backendUrl + '/api/product/remove',
        { id },
        { headers: { token } }
      )
      if (response.data.success) {
        toast.success(response.data.message)
        await fetchList()
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.log(error)
      toast.error(error.message)
    }
  }

  const handleEditClick = (item) => {
    setEditProduct(item)
    setName(item.name || '')
    setDescription(item.description || '')
    setPrice(item.price || '')
    setCategory(item.category || 'Men')
    setSubCategory(item.subCategory || 'Topwear')
    setBestseller(item.bestseller || false)
    setSizes(Array.isArray(item.sizes) ? item.sizes : [])
    setExistingImages(Array.isArray(item.image) ? [...item.image] : [])
    setImage1(false)
    setImage2(false)
    setImage3(false)
    setImage4(false)
  }

  const handleRemoveExistingImage = (indexToRemove) => {
    setExistingImages((prev) => prev.filter((_, idx) => idx !== indexToRemove))
  }

  const handleUpdateProduct = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('id', editProduct._id)
      formData.append('name', name)
      formData.append('description', description)
      formData.append('price', price)
      formData.append('category', category)
      formData.append('subCategory', subCategory)
      formData.append('bestseller', bestseller)
      formData.append('sizes', JSON.stringify(sizes))
      formData.append('existingImages', JSON.stringify(existingImages))

      if (image1) formData.append('image1', image1)
      if (image2) formData.append('image2', image2)
      if (image3) formData.append('image3', image3)
      if (image4) formData.append('image4', image4)

      const response = await axios.post(
        backendUrl + '/api/product/update',
        formData,
        { headers: { token } }
      )

      if (response.data.success) {
        toast.success(response.data.message || 'Product updated successfully')
        setEditProduct(null)
        await fetchList()
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.log(error)
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchList()
  }, [])

  return (
    <>
      <p className='mb-2 font-medium text-lg'>All Products List</p>
      <div className='flex flex-col gap-2'>
        {/* ------- List Table Title ------- */}
        <div className='hidden md:grid grid-cols-[1fr_3fr_1fr_1fr_1.2fr] items-center py-2 px-3 border bg-gray-100 text-sm font-semibold'>
          <b>Image</b>
          <b>Name</b>
          <b>Category</b>
          <b>Price</b>
          <b className='text-center'>Action</b>
        </div>

        {/* ------Product List------ */}
        {list.map((item, index) => (
          <div
            className='grid grid-cols-[1fr_3fr_1fr] md:grid-cols-[1fr_3fr_1fr_1fr_1.2fr] items-center gap-2 py-2 px-3 border text-sm hover:bg-gray-50'
            key={index}
          >
            <img className='w-12 h-12 object-cover rounded' src={item.image[0]} alt='' />
            <p className='font-medium'>{item.name}</p>
            <p className='text-gray-600'>{item.category}</p>
            <p className='font-semibold text-gray-800'>
              {currency}{item.price}
            </p>
            <div className='flex items-center justify-end md:justify-center gap-2'>
              <button
                onClick={() => handleEditClick(item)}
                className='px-3 py-1 text-xs bg-black hover:bg-gray-800 text-white rounded font-medium transition-colors cursor-pointer shadow-xs'
              >
                Edit
              </button>
              <button
                onClick={() => removeProduct(item._id)}
                className='px-2.5 py-1 text-xs text-red-600 hover:text-red-800 hover:bg-red-50 border border-red-200 rounded font-semibold cursor-pointer transition-colors'
                title='Delete product'
              >
                X
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ------ Edit Product Modal ------ */}
      {editProduct && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto'>
          <div className='bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-6 relative border border-gray-200'>
            <div className='flex items-center justify-between pb-3 border-b mb-4'>
              <h2 className='text-xl font-bold text-gray-800'>Edit Product Details</h2>
              <button
                onClick={() => setEditProduct(null)}
                className='text-gray-400 hover:text-gray-700 text-2xl font-bold px-2 cursor-pointer'
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleUpdateProduct} className='flex flex-col gap-4 text-sm'>
              {/* Product Name */}
              <div>
                <label className='block font-medium mb-1 text-gray-700'>Product Name</label>
                <input
                  type='text'
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className='w-full px-3 py-2 border rounded focus:outline-none focus:ring-1 focus:ring-black'
                  placeholder='Product name'
                  required
                />
              </div>

              {/* Product Description */}
              <div>
                <label className='block font-medium mb-1 text-gray-700'>Product Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className='w-full px-3 py-2 border rounded focus:outline-none focus:ring-1 focus:ring-black min-h-[90px]'
                  placeholder='Write product description'
                  required
                />
              </div>

              {/* Category, SubCategory, Price */}
              <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
                <div>
                  <label className='block font-medium mb-1 text-gray-700'>Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className='w-full px-3 py-2 border rounded focus:outline-none focus:ring-1 focus:ring-black'
                  >
                    <option value='Men'>Men</option>
                    <option value='Women'>Women</option>
                    <option value='Kids'>Kids</option>
                  </select>
                </div>

                <div>
                  <label className='block font-medium mb-1 text-gray-700'>SubCategory</label>
                  <select
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    className='w-full px-3 py-2 border rounded focus:outline-none focus:ring-1 focus:ring-black'
                  >
                    <option value='Topwear'>Topwear</option>
                    <option value='Bottomwear'>Bottomwear</option>
                    <option value='Winterwear'>Winterwear</option>
                  </select>
                </div>

                <div>
                  <label className='block font-medium mb-1 text-gray-700'>
                    Price ({currency})
                  </label>
                  <input
                    type='number'
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className='w-full px-3 py-2 border rounded focus:outline-none focus:ring-1 focus:ring-black'
                    placeholder='25'
                    required
                  />
                </div>
              </div>

              {/* Sizes Selection */}
              <div>
                <label className='block font-medium mb-1 text-gray-700'>Available Sizes</label>
                <div className='flex gap-2'>
                  {['S', 'M', 'L', 'XL', 'XXL'].map((sz) => (
                    <div
                      key={sz}
                      onClick={() =>
                        setSizes((prev) => {
                          const updated = prev.includes(sz)
                            ? prev.filter((item) => item !== sz)
                            : [...prev, sz];
                          const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
                          return updated.sort((a, b) => sizeOrder.indexOf(a) - sizeOrder.indexOf(b));
                        })
                      }
                      className={`px-3 py-1 cursor-pointer rounded font-medium border text-xs ${
                        sizes.includes(sz)
                          ? 'bg-black text-white border-black'
                          : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                      }`}
                    >
                      {sz}
                    </div>
                  ))}
                </div>
              </div>

              {/* Bestseller Checkbox */}
              <div className='flex items-center gap-2'>
                <input
                  type='checkbox'
                  id='edit-bestseller'
                  checked={bestseller}
                  onChange={(e) => setBestseller(e.target.checked)}
                  className='w-4 h-4 cursor-pointer accent-black'
                />
                <label htmlFor='edit-bestseller' className='cursor-pointer text-gray-700 font-medium'>
                  Add to Bestseller
                </label>
              </div>

              {/* Existing Images */}
              {existingImages.length > 0 && (
                <div>
                  <label className='block font-medium mb-1 text-gray-700'>
                    Current Images (Click &times; to remove)
                  </label>
                  <div className='flex flex-wrap gap-2'>
                    {existingImages.map((imgUrl, idx) => (
                      <div key={idx} className='relative w-16 h-16 border rounded overflow-hidden group'>
                        <img src={imgUrl} alt='' className='w-full h-full object-cover' />
                        <button
                          type='button'
                          onClick={() => handleRemoveExistingImage(idx)}
                          className='absolute top-0 right-0 bg-red-600 text-white w-5 h-5 text-xs flex items-center justify-center font-bold hover:bg-red-700 cursor-pointer'
                          title='Remove image'
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload New Images */}
              <div>
                <label className='block font-medium mb-1 text-gray-700'>
                  Add / Replace Images (Optional)
                </label>
                <div className='flex gap-2'>
                  <label htmlFor='edit_image1' className='cursor-pointer'>
                    <img
                      className='w-16 h-16 object-cover border rounded'
                      src={!image1 ? assets.upload_area : URL.createObjectURL(image1)}
                      alt=''
                    />
                    <input
                      onChange={(e) => setImage1(e.target.files[0])}
                      type='file'
                      id='edit_image1'
                      hidden
                    />
                  </label>
                  <label htmlFor='edit_image2' className='cursor-pointer'>
                    <img
                      className='w-16 h-16 object-cover border rounded'
                      src={!image2 ? assets.upload_area : URL.createObjectURL(image2)}
                      alt=''
                    />
                    <input
                      onChange={(e) => setImage2(e.target.files[0])}
                      type='file'
                      id='edit_image2'
                      hidden
                    />
                  </label>
                  <label htmlFor='edit_image3' className='cursor-pointer'>
                    <img
                      className='w-16 h-16 object-cover border rounded'
                      src={!image3 ? assets.upload_area : URL.createObjectURL(image3)}
                      alt=''
                    />
                    <input
                      onChange={(e) => setImage3(e.target.files[0])}
                      type='file'
                      id='edit_image3'
                      hidden
                    />
                  </label>
                  <label htmlFor='edit_image4' className='cursor-pointer'>
                    <img
                      className='w-16 h-16 object-cover border rounded'
                      src={!image4 ? assets.upload_area : URL.createObjectURL(image4)}
                      alt=''
                    />
                    <input
                      onChange={(e) => setImage4(e.target.files[0])}
                      type='file'
                      id='edit_image4'
                      hidden
                    />
                  </label>
                </div>
              </div>

              {/* Modal Actions */}
              <div className='flex justify-end gap-3 pt-3 border-t mt-2'>
                <button
                  type='button'
                  onClick={() => setEditProduct(null)}
                  className='px-4 py-2 border rounded text-gray-700 hover:bg-gray-100 cursor-pointer font-medium'
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  className='px-5 py-2 bg-black hover:bg-gray-800 text-white rounded font-medium cursor-pointer transition-colors'
                  disabled={loading}
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default List
