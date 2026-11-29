import React, { useContext, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import { assets } from '../assets/assets'
import axios from 'axios'
import { toast } from 'react-toastify'

const Profile = () => {
  const { userData, setUserData, token, logout, navigate, currency, getCartCount, getWishlistCount, backendUrl } = useContext(ShopContext)

  const [editModalOpen, setEditModalOpen] = useState(false)
  const [couponsModalOpen, setCouponsModalOpen] = useState(false)
  const [addressModalOpen, setAddressModalOpen] = useState(false)

  // Profile Edit State
  const [name, setName] = useState(userData?.name || '')
  const [email, setEmail] = useState(userData?.email || '')
  const [phone, setPhone] = useState(userData?.phone || '')
  const [street, setStreet] = useState(userData?.address?.street || '')
  const [city, setCity] = useState(userData?.address?.city || '')
  const [state, setState] = useState(userData?.address?.state || '')
  const [zipcode, setZipcode] = useState(userData?.address?.zipcode || '')
  const [country, setCountry] = useState(userData?.address?.country || 'India')
  const [saving, setSaving] = useState(false)

  // If user is not logged in, show a friendly login prompt
  if (!token) {
    return (
      <div className='flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center'>
        <div className='w-20 h-20 rounded-full bg-pink-100 flex items-center justify-center text-3xl'>
          👤
        </div>
        <h2 className='text-2xl font-semibold text-gray-800'>Access Your Profile</h2>
        <p className='text-gray-500 max-w-sm'>
          Log in or create an account to view your profile, manage your orders, and access exclusive perks!
        </p>
        <button
          onClick={() => navigate('/login')}
          className='bg-black text-white px-8 py-3 text-sm font-medium hover:bg-gray-800 transition cursor-pointer rounded'
        >
          LOGIN / SIGN UP
        </button>
      </div>
    )
  }

  const userInitial = userData?.name ? userData.name.charAt(0).toUpperCase() : 'U'
  const displayName = userData?.name || 'Valued Customer'
  const displayEmail = userData?.email || 'user@forever.com'

  const handleOpenEdit = () => {
    setName(userData?.name || '')
    setEmail(userData?.email || '')
    setPhone(userData?.phone || '')
    setEditModalOpen(true)
  }

  const handleOpenAddress = () => {
    setStreet(userData?.address?.street || '')
    setCity(userData?.address?.city || '')
    setState(userData?.address?.state || '')
    setZipcode(userData?.address?.zipcode || userData?.address?.zipCode || '')
    setCountry(userData?.address?.country || 'India')
    setAddressModalOpen(true)
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const response = await axios.post(
        backendUrl + '/api/user/update-profile',
        { name, email, phone },
        { headers: { token } }
      )
      if (response.data.success) {
        setUserData(response.data.user)
        toast.success('Profile updated successfully')
        setEditModalOpen(false)
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.log(error)
      toast.error(error.message)
    } finally {
      setSaving(false)
    }
  }

  const handleSaveAddress = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const address = { street, city, state, zipcode, zipCode: zipcode, country: country || 'India' }
      const response = await axios.post(
        backendUrl + '/api/user/update-profile',
        { address },
        { headers: { token } }
      )
      if (response.data.success) {
        setUserData(response.data.user)
        toast.success('Address updated successfully')
        setAddressModalOpen(false)
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.log(error)
      toast.error(error.message)
    } finally {
      setSaving(false)
    }
  }

  const copyCoupon = (code) => {
    navigator.clipboard.writeText(code)
    toast.success(`Coupon code ${code} copied!`)
  }

  return (
    <div className='max-w-2xl mx-auto my-6 pb-16 font-sans'>
      {/* Top Bar */}
      <div className='flex items-center justify-between pb-4 mb-4 border-b border-gray-200'>
        <button
          onClick={() => navigate(-1)}
          className='flex items-center gap-2 text-gray-700 hover:text-black font-medium text-sm cursor-pointer'
        >
          <span className='text-lg'>&larr;</span> Back
        </button>
        <h1 className='text-xl font-bold text-gray-800 tracking-tight'>My Profile</h1>
        <div className='flex items-center gap-2'>
          <div className='flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full text-xs font-semibold'>
            <span>💵</span> {currency}100 Credits
          </div>
          <button
            onClick={() => navigate('/contact')}
            className='flex items-center gap-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition'
          >
            <span>🎧</span> Help
          </button>
        </div>
      </div>

      {/* Hero / Avatar Banner */}
      <div className='bg-gradient-to-br from-[#ffebf5]/70 via-purple-50/40 to-slate-50 border border-pink-100/80 rounded-2xl p-6 text-center shadow-xs relative overflow-hidden mb-5'>
        {/* Decorative background glow */}
        <div className='absolute -top-12 -right-12 w-36 h-36 bg-[#C586A5]/20 rounded-full blur-2xl pointer-events-none'></div>
        <div className='absolute -bottom-12 -left-12 w-36 h-36 bg-purple-200/30 rounded-full blur-2xl pointer-events-none'></div>

        <div className='relative z-10 flex flex-col items-center'>
          <div className='w-20 h-20 rounded-full bg-gradient-to-tr from-[#C586A5] to-pink-300 text-white flex items-center justify-center text-3xl font-bold shadow-md ring-4 ring-white mb-3'>
            {userInitial}
          </div>
          <h2 className='text-2xl font-bold text-gray-900 tracking-tight'>{displayName}</h2>
          <p className='text-sm text-gray-600 mt-0.5'>{displayEmail}</p>

          {/* Member badges */}
          <div className='flex items-center gap-2 mt-3'>
            <span className='inline-flex items-center gap-1 text-[11px] font-bold bg-[#ffebf5] text-[#C586A5] border border-[#C586A5]/40 px-3 py-0.5 rounded-full uppercase tracking-wider'>
              <span>✨</span> Forever Insider
            </span>
            <span className='inline-flex items-center text-[11px] font-semibold bg-white text-gray-700 border border-gray-200 px-3 py-0.5 rounded-full shadow-2xs'>
              Member Level: Gold
            </span>
          </div>
        </div>
      </div>

      {/* User Preferences Card */}
      <div className='bg-white border border-gray-200 rounded-xl p-4 shadow-2xs mb-5 flex items-center justify-between hover:border-gray-300 transition'>
        <div className='flex items-center gap-3'>
          <div className='w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center font-bold text-sm'>
            {userInitial}
          </div>
          <div>
            <p className='text-sm font-semibold text-gray-800'>{displayName}'s Preferences</p>
            <p className='text-xs text-gray-500'>
              {userData?.phone ? `Phone: ${userData.phone}` : 'Add phone number, size preferences & shipping'}
            </p>
          </div>
        </div>
        <button
          onClick={handleOpenEdit}
          className='text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-md cursor-pointer transition'
        >
          Edit Profile
        </button>
      </div>

      {/* Section 1: Orders & Shopping */}
      <div className='bg-white border border-gray-200 rounded-xl overflow-hidden shadow-2xs mb-5 divide-y divide-gray-100'>
        <div
          onClick={() => navigate('/orders')}
          className='flex items-center justify-between p-4 hover:bg-gray-50/80 cursor-pointer transition'
        >
          <div className='flex items-center gap-3'>
            <div className='w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-lg'>
              📦
            </div>
            <div>
              <p className='text-sm font-semibold text-gray-800'>My Orders</p>
              <p className='text-xs text-gray-500'>Track current shipments & view purchase history</p>
            </div>
          </div>
          <span className='text-gray-400 font-bold text-sm'>&rsaquo;</span>
        </div>

        <div
          onClick={() => navigate('/wishlist')}
          className='flex items-center justify-between p-4 hover:bg-gray-50/80 cursor-pointer transition'
        >
          <div className='flex items-center gap-3'>
            <div className='w-9 h-9 rounded-lg bg-pink-50 text-pink-600 flex items-center justify-center text-lg'>
              ❤️
            </div>
            <div>
              <p className='text-sm font-semibold text-gray-800'>
                My Wishlist{' '}
                {getWishlistCount() > 0 && (
                  <span className='ml-1 text-xs bg-pink-100 text-[#C586A5] px-2 py-0.5 rounded-full font-bold'>
                    {getWishlistCount()}
                  </span>
                )}
              </p>
              <p className='text-xs text-gray-500'>Your saved styles and shortlisted favorites</p>
            </div>
          </div>
          <span className='text-gray-400 font-bold text-sm'>&rsaquo;</span>
        </div>

        <div
          onClick={() => navigate('/Cart')}
          className='flex items-center justify-between p-4 hover:bg-gray-50/80 cursor-pointer transition'
        >
          <div className='flex items-center gap-3'>
            <div className='w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center text-lg'>
              🛍️
            </div>
            <div>
              <p className='text-sm font-semibold text-gray-800'>
                Shopping Bag{' '}
                {getCartCount() > 0 && (
                  <span className='ml-1 text-xs bg-black text-white px-2 py-0.5 rounded-full font-bold'>
                    {getCartCount()}
                  </span>
                )}
              </p>
              <p className='text-xs text-gray-500'>Review items ready for checkout</p>
            </div>
          </div>
          <span className='text-gray-400 font-bold text-sm'>&rsaquo;</span>
        </div>
      </div>

      {/* Section 2: Rewards & Coupons */}
      <div className='bg-white border border-gray-200 rounded-xl p-4 shadow-2xs mb-5'>
        <p className='text-xs font-bold text-gray-400 tracking-wider uppercase mb-3'>
          🎟️ Rewards & Coupons
        </p>
        <div className='grid grid-cols-2 sm:grid-cols-3 gap-2.5'>
          <div
            onClick={() => setCouponsModalOpen(true)}
            className='border border-gray-200 rounded-lg p-3 hover:border-pink-300 hover:bg-pink-50/30 cursor-pointer transition flex flex-col justify-between'
          >
            <div className='text-lg mb-1'>🏷️</div>
            <p className='text-xs font-semibold text-gray-800'>Coupons</p>
            <p className='text-[11px] text-pink-600 font-medium'>2 Available &rsaquo;</p>
          </div>

          <div
            onClick={() => toast.info(`You have ${currency}100 Forever Cash ready to use at checkout!`)}
            className='border border-gray-200 rounded-lg p-3 hover:border-emerald-300 hover:bg-emerald-50/30 cursor-pointer transition flex flex-col justify-between'
          >
            <div className='text-lg mb-1'>💵</div>
            <p className='text-xs font-semibold text-gray-800'>Forever Cash</p>
            <p className='text-[11px] text-emerald-600 font-medium'>{currency}100 &rsaquo;</p>
          </div>

          <div
            onClick={() => toast.info('You have 250 Loyalty Club points!')}
            className='border border-gray-200 rounded-lg p-3 hover:border-amber-300 hover:bg-amber-50/30 cursor-pointer transition flex flex-col justify-between col-span-2 sm:col-span-1'
          >
            <div className='text-lg mb-1'>🏆</div>
            <p className='text-xs font-semibold text-gray-800'>Loyalty Points</p>
            <p className='text-[11px] text-amber-600 font-medium'>250 Pts &rsaquo;</p>
          </div>
        </div>
      </div>

      {/* Section 3: Account & Addresses */}
      <div className='bg-white border border-gray-200 rounded-xl overflow-hidden shadow-2xs mb-6 divide-y divide-gray-100'>
        <div
          onClick={handleOpenAddress}
          className='flex items-center justify-between p-4 hover:bg-gray-50/80 cursor-pointer transition'
        >
          <div className='flex items-center gap-3'>
            <div className='w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center text-lg'>
              📍
            </div>
            <div>
              <p className='text-sm font-semibold text-gray-800'>Saved Delivery Address</p>
              <p className='text-xs text-gray-500'>
                {userData?.address?.street
                  ? `${userData.address.street}, ${userData.address.city || ''}`
                  : 'Manage shipping address for faster 1-click checkout'}
              </p>
            </div>
          </div>
          <span className='text-gray-400 font-bold text-sm'>&rsaquo;</span>
        </div>

        <div
          onClick={() => navigate('/contact')}
          className='flex items-center justify-between p-4 hover:bg-gray-50/80 cursor-pointer transition'
        >
          <div className='flex items-center gap-3'>
            <div className='w-9 h-9 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center text-lg'>
              💬
            </div>
            <div>
              <p className='text-sm font-semibold text-gray-800'>Help Centre & 24/7 Support</p>
              <p className='text-xs text-gray-500'>Questions about orders, refunds or styling advice</p>
            </div>
          </div>
          <span className='text-gray-400 font-bold text-sm'>&rsaquo;</span>
        </div>

        <div
          onClick={() => navigate('/about')}
          className='flex items-center justify-between p-4 hover:bg-gray-50/80 cursor-pointer transition'
        >
          <div className='flex items-center gap-3'>
            <div className='w-9 h-9 rounded-lg bg-slate-100 text-gray-600 flex items-center justify-center text-lg'>
              ℹ️
            </div>
            <div>
              <p className='text-sm font-semibold text-gray-800'>About Forever & Policies</p>
              <p className='text-xs text-gray-500'>Learn more about our brand story, terms & privacy</p>
            </div>
          </div>
          <span className='text-gray-400 font-bold text-sm'>&rsaquo;</span>
        </div>
      </div>

      {/* Logout Button */}
      <div className='mt-8 text-center'>
        <button
          onClick={logout}
          className='w-full py-3.5 border-2 border-red-400 hover:border-red-500 text-red-600 hover:bg-red-50 font-bold text-sm rounded-xl tracking-wider uppercase transition cursor-pointer shadow-2xs'
        >
          LOG OUT
        </button>
        <p className='text-[11px] text-gray-400 tracking-wider uppercase mt-4'>
          FOREVER APP VERSION 4.2.0
        </p>
      </div>

      {/* Edit Profile Modal */}
      {editModalOpen && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4'>
          <div className='bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative border border-gray-200'>
            <div className='flex items-center justify-between pb-3 border-b mb-4'>
              <h3 className='text-lg font-bold text-gray-800'>Edit Profile Details</h3>
              <button
                onClick={() => setEditModalOpen(false)}
                className='text-gray-400 hover:text-gray-700 text-2xl font-bold cursor-pointer'
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className='flex flex-col gap-4 text-sm'>
              <div>
                <label className='block font-medium text-gray-700 mb-1'>Full Name</label>
                <input
                  type='text'
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className='w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-black'
                  placeholder='Your full name'
                  required
                />
              </div>

              <div>
                <label className='block font-medium text-gray-700 mb-1'>Email Address</label>
                <input
                  type='email'
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className='w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-black'
                  placeholder='your.email@example.com'
                  required
                />
              </div>

              <div>
                <label className='block font-medium text-gray-700 mb-1'>Phone Number</label>
                <input
                  type='tel'
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className='w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-black'
                  placeholder='+91 9876543210'
                />
              </div>

              <div className='flex justify-end gap-2 pt-3 border-t mt-2'>
                <button
                  type='button'
                  onClick={() => setEditModalOpen(false)}
                  className='px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-100 cursor-pointer'
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  className='px-5 py-2 bg-black hover:bg-gray-800 text-white rounded-md font-medium cursor-pointer'
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delivery Address Modal */}
      {addressModalOpen && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4'>
          <div className='bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative border border-gray-200'>
            <div className='flex items-center justify-between pb-3 border-b mb-4'>
              <h3 className='text-lg font-bold text-gray-800'>Delivery Address</h3>
              <button
                onClick={() => setAddressModalOpen(false)}
                className='text-gray-400 hover:text-gray-700 text-2xl font-bold cursor-pointer'
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSaveAddress} className='flex flex-col gap-3 text-sm'>
              <div>
                <label className='block font-medium text-gray-700 mb-1'>Street Address</label>
                <input
                  type='text'
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className='w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-black'
                  placeholder='House / Flat no, Street, Area'
                  required
                />
              </div>

              <div className='grid grid-cols-2 gap-3'>
                <div>
                  <label className='block font-medium text-gray-700 mb-1'>City</label>
                  <input
                    type='text'
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className='w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-black'
                    placeholder='City'
                    required
                  />
                </div>
                <div>
                  <label className='block font-medium text-gray-700 mb-1'>State</label>
                  <input
                    type='text'
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className='w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-black'
                    placeholder='State'
                    required
                  />
                </div>
              </div>

              <div className='grid grid-cols-2 gap-3'>
                <div>
                  <label className='block font-medium text-gray-700 mb-1'>Pincode / Zipcode</label>
                  <input
                    type='text'
                    value={zipcode}
                    onChange={(e) => setZipcode(e.target.value)}
                    className='w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-black'
                    placeholder='700001'
                    required
                  />
                </div>
                <div>
                  <label className='block font-medium text-gray-700 mb-1'>Country</label>
                  <input
                    type='text'
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className='w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-black'
                    placeholder='India'
                    required
                  />
                </div>
              </div>

              <div className='flex justify-end gap-2 pt-3 border-t mt-2'>
                <button
                  type='button'
                  onClick={() => setAddressModalOpen(false)}
                  className='px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-100 cursor-pointer'
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  className='px-5 py-2 bg-black hover:bg-gray-800 text-white rounded-md font-medium cursor-pointer'
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Address'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Active Coupons Modal */}
      {couponsModalOpen && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4'>
          <div className='bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative border border-gray-200'>
            <div className='flex items-center justify-between pb-3 border-b mb-4'>
              <h3 className='text-lg font-bold text-gray-800'>Active Discount Coupons</h3>
              <button
                onClick={() => setCouponsModalOpen(false)}
                className='text-gray-400 hover:text-gray-700 text-2xl font-bold cursor-pointer'
              >
                &times;
              </button>
            </div>
            <div className='flex flex-col gap-3'>
              <div className='border-2 border-dashed border-[#C586A5] bg-[#ffebf5]/30 rounded-xl p-3.5 flex items-center justify-between'>
                <div>
                  <p className='font-bold text-[#C586A5] text-base'>FOREVER10</p>
                  <p className='text-xs text-gray-600'>Get 10% instant discount on orders above ₹499</p>
                </div>
                <button
                  onClick={() => copyCoupon('FOREVER10')}
                  className='px-3 py-1 bg-black text-white text-xs font-semibold rounded hover:bg-gray-800 cursor-pointer'
                >
                  COPY
                </button>
              </div>

              <div className='border-2 border-dashed border-emerald-400 bg-emerald-50/40 rounded-xl p-3.5 flex items-center justify-between'>
                <div>
                  <p className='font-bold text-emerald-700 text-base'>FREESHIP</p>
                  <p className='text-xs text-gray-600'>Enjoy free delivery on your entire purchase</p>
                </div>
                <button
                  onClick={() => copyCoupon('FREESHIP')}
                  className='px-3 py-1 bg-black text-white text-xs font-semibold rounded hover:bg-gray-800 cursor-pointer'
                >
                  COPY
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Profile
