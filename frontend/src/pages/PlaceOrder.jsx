import React, { useState, useContext, useEffect } from 'react'
import Title from '../components/Title'
import CartTotal from '../components/CartTotal'
import { assets } from '../assets/assets'
import { ShopContext } from '../context/ShopContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const PlaceOrder = () => {
  const [method, setMethod] = useState('cod');
  const { navigate, backendUrl, token, cartItems, setCartItems, getCartAmount, delivery_fee, products, userData, setUserData } = useContext(ShopContext);

  const hasSavedAddress = Boolean(
    userData?.address &&
    (userData.address.street || userData.address.city || userData.address.zipcode || userData.address.zipCode)
  );

  const [addressMode, setAddressMode] = useState('saved');
  const [saveToProfile, setSaveToProfile] = useState(true);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
    phone: ''
  })

  // Synchronize formData with userData when profile loads or updates
  useEffect(() => {
    if (userData) {
      const hasSaved = Boolean(
        userData.address &&
        (userData.address.street || userData.address.city || userData.address.zipcode || userData.address.zipCode)
      );

      const nameParts = (userData.name || '').trim().split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';

      if (hasSaved) {
        setAddressMode('saved');
        setFormData({
          firstName,
          lastName,
          email: userData.email || '',
          street: userData.address?.street || '',
          city: userData.address?.city || '',
          state: userData.address?.state || '',
          zipCode: userData.address?.zipcode || userData.address?.zipCode || '',
          country: userData.address?.country || 'India',
          phone: userData.phone || ''
        });
      } else {
        setAddressMode('new');
        setFormData(prev => ({
          ...prev,
          firstName: prev.firstName || firstName,
          lastName: prev.lastName || lastName,
          email: prev.email || userData.email || '',
          phone: prev.phone || userData.phone || '',
          country: prev.country || 'India'
        }));
      }
    }
  }, [userData]);

  const handleSelectSavedAddress = () => {
    setAddressMode('saved');
    if (userData) {
      const nameParts = (userData.name || '').trim().split(' ');
      setFormData({
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        email: userData.email || '',
        street: userData.address?.street || '',
        city: userData.address?.city || '',
        state: userData.address?.state || '',
        zipCode: userData.address?.zipcode || userData.address?.zipCode || '',
        country: userData.address?.country || 'India',
        phone: userData.phone || ''
      });
    }
  };

  const handleSelectNewAddress = () => {
    setAddressMode('new');
    setFormData(prev => ({
      firstName: prev.firstName || (userData?.name ? userData.name.trim().split(' ')[0] : ''),
      lastName: prev.lastName || (userData?.name ? userData.name.trim().split(' ').slice(1).join(' ') : ''),
      email: prev.email || userData?.email || '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'India',
      phone: prev.phone || userData?.phone || ''
    }));
  };

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setFormData(data => ({ ...data, [name]: value }));
  }

  const onSubmitHandler = async (event) => {
    event.preventDefault();

    // Validate fields
    if (!formData.firstName || !formData.street || !formData.city || !formData.state || !formData.zipCode || !formData.phone) {
      toast.error('Please fill in all required delivery details');
      return;
    }

    try {
      let orderItems = [];
      for (const items in cartItems) {
        for (const item in cartItems[items]) {
          if (cartItems[items][item] > 0) {
            const itemInfo = structuredClone(products.find(product => product._id === items));
            if (itemInfo) {
              itemInfo.size = item;
              itemInfo.quantity = cartItems[items][item];
              orderItems.push(itemInfo);
            }
          }
        }
      }

      if (orderItems.length === 0) {
        toast.error('Your cart is empty');
        return;
      }

      // If user entered a new address and opted to save it to their profile
      if (token && addressMode === 'new' && saveToProfile) {
        try {
          const updateRes = await axios.post(
            backendUrl + '/api/user/update-profile',
            {
              address: {
                street: formData.street,
                city: formData.city,
                state: formData.state,
                zipcode: formData.zipCode,
                country: formData.country || 'India'
              },
              phone: formData.phone
            },
            { headers: { token } }
          );
          if (updateRes.data.success && updateRes.data.user) {
            setUserData(updateRes.data.user);
          }
        } catch (e) {
          console.log('Could not save address to profile:', e);
        }
      }

      const orderAddress = {
        ...formData,
        zipcode: formData.zipCode // support both casings for backend & admin views
      };

      let orderData = {
        address: orderAddress,
        items: orderItems,
        amount: getCartAmount() + delivery_fee,
      }

      switch (method) {
        // API calls for COD
        case 'cod':
          const response = await axios.post(backendUrl + '/api/order/place', orderData, { headers: { token } });
          if (response.data.success) {
            setCartItems({});
            navigate('/orders');
          } else {
            toast.error(response.data.message);
          }
          break;
        case 'stripe':
          const responseStripe = await axios.post(backendUrl + '/api/order/stripe', orderData, { headers: { token } });
          if (responseStripe.data.success) {
            const { session_url } = responseStripe.data;
            window.location.replace(session_url);
          } else {
            toast.error(responseStripe.data.message);
          }
          break;
        default:
          break;
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  }

  return (
    <form onSubmit={onSubmitHandler} className='flex flex-col sm:flex-row justify-between gap-6 pt-5 sm:pt-14 min-h-[80vh] border-top'>
      {/* Left Side: Delivery Information */}
      <div className='flex flex-col gap-4 w-full sm:max-w-[480px]'>
        <div className='text-xl sm:text-2xl my-3'>
          <Title text1={'DELIVERY'} text2={'INFORMATION'} />
        </div>

        {/* Address Selection Tabs if user is logged in */}
        {token && (
          <div className='flex items-center gap-2 p-1 bg-gray-100 rounded-lg mb-2'>
            <button
              type='button'
              onClick={handleSelectSavedAddress}
              disabled={!hasSavedAddress}
              className={`flex-1 py-2 px-3 text-xs sm:text-sm font-semibold rounded-md transition cursor-pointer flex items-center justify-center gap-1.5 ${
                addressMode === 'saved' && hasSavedAddress
                  ? 'bg-black text-white shadow-xs'
                  : hasSavedAddress
                    ? 'text-gray-700 hover:text-black'
                    : 'text-gray-400 cursor-not-allowed'
              }`}
              title={!hasSavedAddress ? 'No address saved in profile yet' : ''}
            >
              <span>🏠</span> Saved Address {!hasSavedAddress && '(None)'}
            </button>
            <button
              type='button'
              onClick={handleSelectNewAddress}
              className={`flex-1 py-2 px-3 text-xs sm:text-sm font-semibold rounded-md transition cursor-pointer flex items-center justify-center gap-1.5 ${
                addressMode === 'new'
                  ? 'bg-black text-white shadow-xs'
                  : 'text-gray-700 hover:text-black'
              }`}
            >
              <span>➕</span> Add New Address
            </button>
          </div>
        )}

        {/* Display Saved Address Card */}
        {token && addressMode === 'saved' && hasSavedAddress ? (
          <div className='border-2 border-black rounded-xl p-4 bg-gray-50/70 shadow-2xs relative'>
            <div className='flex items-start justify-between gap-2 mb-3'>
              <span className='inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold bg-emerald-100 text-emerald-800 rounded-full'>
                ✓ Using Profile Address
              </span>
              <button
                type='button'
                onClick={handleSelectNewAddress}
                className='text-xs text-[#C586A5] font-semibold hover:underline cursor-pointer'
              >
                + Enter New Address
              </button>
            </div>

            <h4 className='font-bold text-gray-900 text-base'>
              {formData.firstName} {formData.lastName}
            </h4>
            <p className='text-gray-700 text-sm mt-1 leading-relaxed'>
              {formData.street}<br />
              {formData.city}, {formData.state} - {formData.zipCode}<br />
              {formData.country || 'India'}
            </p>

            <div className='mt-3 pt-3 border-t border-gray-200 text-xs text-gray-600 flex flex-col gap-1'>
              <p><span className='font-medium text-gray-800'>Phone:</span> {formData.phone || 'Not provided'}</p>
              <p><span className='font-medium text-gray-800'>Email:</span> {formData.email}</p>
            </div>

            <div className='mt-3 pt-2 text-[11px] text-gray-500 flex items-center justify-between'>
              <span>Need to change details?</span>
              <span
                onClick={() => navigate('/profile')}
                className='text-black font-semibold hover:underline cursor-pointer'
              >
                Edit in Profile &rsaquo;
              </span>
            </div>
          </div>
        ) : (
          /* Input Form for New Address */
          <div className='flex flex-col gap-3'>
            {token && !hasSavedAddress && (
              <div className='p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 flex items-start gap-2'>
                <span className='text-base leading-none'>💡</span>
                <span>You don't have a saved address in your profile yet. Enter your delivery address below and we'll save it for future orders.</span>
              </div>
            )}

            <div className='flex gap-3'>
              <input required onChange={onChangeHandler} name='firstName' value={formData.firstName} type="text" placeholder='First Name' className='border border-gray-300 rounded py-1.5 px-3.5 w-full text-sm' />
              <input required onChange={onChangeHandler} name='lastName' value={formData.lastName} type="text" placeholder='Last Name' className='border border-gray-300 rounded py-1.5 px-3.5 w-full text-sm' />
            </div>
            <input required onChange={onChangeHandler} name='email' value={formData.email} type="email" placeholder='Email address' className='border border-gray-300 rounded py-1.5 px-3.5 w-full text-sm' />
            <input required onChange={onChangeHandler} name='street' value={formData.street} type="text" placeholder='Street Address / Flat No / Area' className='border border-gray-300 rounded py-1.5 px-3.5 w-full text-sm' />
            <div className='flex gap-3'>
              <input required onChange={onChangeHandler} name='city' value={formData.city} type="text" placeholder='City' className='border border-gray-300 rounded py-1.5 px-3.5 w-full text-sm' />
              <input required onChange={onChangeHandler} name='state' value={formData.state} type="text" placeholder='State' className='border border-gray-300 rounded py-1.5 px-3.5 w-full text-sm' />
            </div>
            <div className='flex gap-3'>
              <input required onChange={onChangeHandler} name='zipCode' value={formData.zipCode} type="text" placeholder='Zip / Pincode' className='border border-gray-300 rounded py-1.5 px-3.5 w-full text-sm' />
              <input required onChange={onChangeHandler} name='country' value={formData.country} type="text" placeholder='Country' className='border border-gray-300 rounded py-1.5 px-3.5 w-full text-sm' />
            </div>
            <input required onChange={onChangeHandler} name='phone' value={formData.phone} type="tel" placeholder='Contact Number' className='border border-gray-300 rounded py-1.5 px-3.5 w-full text-sm' />

            {token && (
              <label className='flex items-center gap-2 text-xs text-gray-700 cursor-pointer pt-1'>
                <input
                  type='checkbox'
                  checked={saveToProfile}
                  onChange={(e) => setSaveToProfile(e.target.checked)}
                  className='rounded border-gray-300 text-black focus:ring-black cursor-pointer'
                />
                Save this address to my profile for future orders
              </label>
            )}

            {token && hasSavedAddress && (
              <button
                type='button'
                onClick={handleSelectSavedAddress}
                className='text-xs text-left text-gray-500 hover:text-black hover:underline cursor-pointer mt-1'
              >
                &larr; Use saved profile address instead
              </button>
            )}
          </div>
        )}
      </div>

      {/* Right Side: Cart Totals & Payment */}
      <div className='mt-8 sm:mt-0 flex-1 sm:max-w-[480px]'>
        <div className='min-w-80'>
          <CartTotal />
        </div>
        <div className='mt-12'>
          <Title text1={'PAYMENT'} text2={'METHOD'} />
          <div className='flex gap-3 flex-col lg:flex-row'>
            <div onClick={() => setMethod('stripe')} className='flex items-center gap-3 border p-2 px-3 cursor-pointer rounded'>
              <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'stripe' ? 'bg-green-400' : ''}`}></p>
              <img className='h-5 mx-4' src={assets.stripe_logo} alt="" />
            </div>
            <div onClick={() => setMethod('cod')} className='flex items-center gap-3 border p-2 px-3 cursor-pointer rounded'>
              <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'cod' ? 'bg-green-400' : ''}`}></p>
              <p className='text-gray-500 text-sm font-medium mx-4'>CASH ON DELIVERY</p>
            </div>
          </div>
          <div className='w-full text-end mt-8'>
            <button type='submit' className='bg-black text-white px-16 py-3 text-sm font-medium hover:bg-gray-800 transition cursor-pointer rounded'>
              PLACE ORDER
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}

export default PlaceOrder
