import React, { useState, useContext, useRef, useEffect } from 'react'
import { assets } from '../assets/assets'
import { Link, NavLink } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext';

const Navbar = () => {
  const [visible, setVisible] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef(null);
  const {setShowSearch, getCartCount, getWishlistCount, navigate, token, setToken, setCartItems } = useContext(ShopContext);

  const logout = () => {
    navigate('/login')
    localStorage.removeItem('token')
    setToken('')
    setCartItems({})
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex items-center justify-between py-5 font-medium"> 
      <Link to="/"><img src={assets.logo} className="w-36" alt="Logo" /></Link>
      {/* Nav Links */}
      <ul className="hidden sm:flex gap-5 text-sm text-gray-700">
        <NavLink to="/" className="group flex flex-col items-center gap-1">
          <p>HOME</p>
          <hr className="hidden w-2/4 border-none h-[1.5px] bg-gray-700 group-[[aria-current=page]]:block" />
        </NavLink>
        <NavLink to="/collection" className="group flex flex-col items-center gap-1">
          <p>COLLECTION</p>
          <hr className="hidden w-2/4 border-none h-[1.5px] bg-gray-700 group-[[aria-current=page]]:block" />
        </NavLink>
        <NavLink to="/about" className="group flex flex-col items-center gap-1">
          <p>ABOUT</p>
          <hr className="hidden w-2/4 border-none h-[1.5px] bg-gray-700 group-[[aria-current=page]]:block" />
        </NavLink>
        <NavLink to="/contact" className="group flex flex-col items-center gap-1">
          <p>CONTACT</p>
          <hr className="hidden w-2/4 border-none h-[1.5px] bg-gray-700 group-[[aria-current=page]]:block" />
        </NavLink>
      </ul>
      {/* Icons */}
      <div className="flex items-center gap-6">
        <img onClick={() => setShowSearch(true)} src={assets.search_icon} alt="Search" className="w-5 min-w-5 cursor-pointer" />
        
        {/* Wishlist */}
        <Link to="/wishlist" className="relative" title="Wishlist">
          <img src={assets.wishlist_icon} alt="Wishlist" className="w-5 min-w-5 cursor-pointer" />
          {getWishlistCount() > 0 && (
            <p className="absolute right-[-5px] bottom-[-5px] w-4 text-center leading-4 bg-black text-white aspect-square rounded-full text-[8px]">
              {getWishlistCount()}
            </p>
          )}
        </Link>

        {/* Profile Dropdown */}
        <div ref={profileRef} className="relative">
          <img 
            onClick={() => {
              if (!token) {
                navigate('/login');
              } else {
                setProfileMenuOpen((prev) => !prev);
              }
            }} 
            className="w-5 min-w-5 cursor-pointer" 
            src={assets.profile_icon} 
            alt="profile" 
          />
          {/* Dropdown Menu */}
          {token && profileMenuOpen && (
            <div className="absolute dropdown-menu right-0 pt-3 z-50">
              <div className="flex flex-col gap-2 w-36 py-3 px-5 bg-slate-100 text-gray-600 rounded shadow-md border border-gray-200">
                <p 
                  onClick={() => {
                    navigate('/profile');
                    setProfileMenuOpen(false);
                  }} 
                  className="cursor-pointer hover:text-black py-0.5"
                >
                  My Profile
                </p>
                <p 
                  onClick={() => {
                    navigate('/orders');
                    setProfileMenuOpen(false);
                  }} 
                  className="cursor-pointer hover:text-black py-0.5"
                >
                  My Orders
                </p>
                <p 
                  onClick={() => {
                    logout();
                    setProfileMenuOpen(false);
                  }} 
                  className="cursor-pointer hover:text-red-600 text-red-500 py-0.5"
                >
                  Logout
                </p>
              </div>
            </div>
          )} 
        </div>
        {/* Cart */}
        <Link to="/Cart" className="relative">
          <img src={assets.cart_icon} alt="Cart" className="w-5 min-w-5 cursor-pointer" />
          <p className="absolute right-[-5px] bottom-[-5px] w-4 text-center leading-4 bg-black text-white aspect-square rounded-full text-[8px]">
            {getCartCount()}
          </p>
        </Link>
        {/* Mobile Menu */}
        <img onClick={() => setVisible(true)} src={assets.menu_icon} alt="" className="w-5 sm:hidden cursor-pointer"/>
      </div>
      {/* Sidebar Menu */}
      <div className={`absolute top-0 right-0 bottom-0 overflow-hidden bg-white transition-all ${visible ? 'w-full' : 'w-0' }`}>
        <div className='flex flex-col text-gray-600'>
          <div onClick={() => setVisible(false)} className='flex item-center gap-4 p-3 cursor-pointer'>
            <img className='h-4 rotate-180' src={assets.dropdown_icon} alt=""/>
            <p>Back</p>
          </div>
          <NavLink onClick={() => setVisible(false)} className='block py-2 pl-6 border'to='/'>HOME</NavLink>
          <NavLink onClick={() => setVisible(false)} className='block py-2 pl-6 border'to='/collection'>COLLECTION</NavLink>
          <NavLink onClick={() => setVisible(false)} className='block py-2 pl-6 border'to='/about'>ABOUT</NavLink>
          <NavLink onClick={() => setVisible(false)} className='block py-2 pl-6 border'to='/contact'>CONTACT</NavLink>
          <NavLink onClick={() => setVisible(false)} className='block py-2 pl-6 border'to='/wishlist'>WISHLIST ({getWishlistCount()})</NavLink>
        </div>
      </div>
    </div>
  )
}

export default Navbar
