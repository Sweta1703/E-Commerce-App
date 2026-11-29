# E-commerce App — End-to-End Project Summary

## Overview
This repository implements a full-stack MERN E-commerce application with three distinct projects:
- `frontend/` — React user storefront for product browsing, cart checkout, and order history
- `backend/` — Express API server with MongoDB persistence, JWT authentication, Stripe payment support, and Cloudinary image handling
- `admin/` — React admin dashboard for product management, order review, and admin authentication

The app supports customer registration/login, product search, cart and checkout workflows, order placement, Stripe payment sessions, and admin-side product management.

---

## Root Files

- `.gitignore` — excludes `node_modules`, environment files, build artifacts, and local editor state from Git.
- `README.md` — repository-level documentation with feature overview, live demo links, and setup instructions.
- `END_TO_END_SUMMARY.md` — this file, containing a detailed project and file-level summary.

---

## Admin App Files

### Configuration
- `admin/.env` — environment variables for the admin frontend. Likely includes `VITE_BACKEND_URL` and any public deployment settings.
- `admin/.gitignore` — ignores `node_modules`, local build artifacts, and environment files.
- `admin/package.json` — admin app dependencies and scripts.
- `admin/package-lock.json` — exact dependency tree for reproducible installs.
- `admin/vercel.json` — Vercel deployment configuration for the admin app.
- `admin/vite.config.js` — Vite configuration used by the admin app.
- `admin/README.md` — default Vite React template documentation for the admin app.
- `admin/index.html` — HTML template for mounting the React admin app.

### Source Code
- `admin/src/main.jsx` — application entrypoint. Renders `<App />` inside `BrowserRouter` and loads global CSS.
- `admin/src/App.jsx` — top-level admin app component. Controls login state, token persistence, and admin routing.
- `admin/src/index.css` — admin app global styles.

### Admin Components
- `admin/src/components/Login.jsx` — admin login form, handles credential entry and token storage.
- `admin/src/components/Navbar.jsx` — top navigation bar displayed after admin login.
- `admin/src/components/Sidebar.jsx` — sidebar navigation links for admin routes.

### Admin Pages
- `admin/src/pages/Add.jsx` — product upload page. Allows image uploads, product details entry, and admin submit.
- `admin/src/pages/List.jsx` — product list page. Displays existing products with remove/edit actions.
- `admin/src/pages/Orders.jsx` — order management page. Displays orders and allows admin order status changes.

### Admin Assets
- `admin/src/assets/assets.js` — asset metadata for admin UI icons and images.
- `admin/src/assets/logo.png` — branding or dashboard logo.
- `admin/src/assets/add_icon.png` — icon used on the Add Product page.
- `admin/src/assets/order_icon.png` — order-related UI icon.
- `admin/src/assets/parcel_icon.svg` — packaging/order visual asset.
- `admin/src/assets/upload_area.png` — illustration used in the image upload area.
- `admin/public/vite.svg` — default Vite logo asset.

---

## Backend Files

### Configuration
- `backend/.env` — backend secret configuration. Expected values include:
  - `MONGODB_URI`
  - `JWT_SECRET`
  - `STRIPE_SECRET_KEY`
  - `CLOUDINARY_NAME`
  - `CLOUDINARY_API_KEY`
  - `CLOUDINARY_SECRET_KEY`
  - `ADMIN_EMAIL`
  - `ADMIN_PASSWORD`
- `backend/package.json` — backend dependencies and scripts.
- `backend/package-lock.json` — exact backend dependency tree.
- `backend/vercel.json` — Vercel configuration for backend deployment.

### Backend Entry
- `backend/server.js` — Express server bootstrap file.
  - imports dependencies and env config
  - connects to MongoDB and Cloudinary
  - configures Express JSON parsing and CORS
  - mounts API routers for `/api/user`, `/api/product`, `/api/cart`, `/api/order`
  - defines root route `GET /` returning "API Working"
  - starts server on `process.env.PORT || 4000`

### Backend Config
- `backend/config/mongodb.js` — MongoDB connector.
  - listens for `connected`
  - calls `mongoose.connect(process.env.MONGODB_URI)`
- `backend/config/cloudinary.js` — Cloudinary configuration.
  - sets `cloud_name`, `api_key`, and `api_secret`

### Backend Middleware
- `backend/middleware/auth.js` — user JWT auth middleware.
  - reads `token` from request headers
  - verifies JWT with `JWT_SECRET`
  - assigns `req.body.userId` from token payload
  - responds with unauthorized error when invalid
- `backend/middleware/adminAuth.js` — admin auth middleware.
  - verifies admin token against `ADMIN_EMAIL + ADMIN_PASSWORD`
  - denies access if token is missing or invalid
- `backend/middleware/multer.js` — multer file upload storage.
  - configures disk storage and preserves original filenames
  - used by admin product image uploads

### Backend Models
- `backend/models/userModel.js` — User schema.
  - `name`, `email`, `password`, `cartData`
  - `cartData` stored as object and preserved with `minimize:false`
- `backend/models/productModel.js` — Product schema.
  - `name`, `description`, `price`, `image`, `category`, `subCategory`, `sizes`, `bestseller`, `date`
- `backend/models/orderModel.js` — Order schema.
  - `userId`, `items`, `amount`, `address`, `status`, `paymentMethod`, `date`

### Backend Controllers
- `backend/controllers/userController.js` — user and admin auth logic.
  - `registerUser` validates email/password, hashes password with bcrypt, creates user, returns JWT
  - `loginUser` checks credentials, returns JWT on success
  - `adminLogin` verifies admin credentials from env and returns token
- `backend/controllers/productController.js` — product CRUD operations.
  - `addProduct` uploads up to 4 images to Cloudinary, parses product form fields, saves product document
  - `listProducts` returns all products
  - `removeProduct` deletes a product by ID
  - `singleProduct` returns a single product by ID
- `backend/controllers/cartController.js` — cart persistence.
  - `addToCart` updates the user document cartData with item counts by size
  - `updateCart` changes quantity of a cart item
  - `getUserCart` returns cart data for the authenticated user
- `backend/controllers/orderController.js` — order and payment workflow.
  - `placeOrder` saves COD orders, clears user cart
  - `placeOrderStripe` creates Stripe checkout sessions with order and delivery charge, saves pending order
  - `verifyStripe` validates payment success and updates order/payment status
  - `allOrders` returns all orders for admin overview
  - `userOrders` returns orders for the authenticated customer
  - `updateStatus` updates order status from admin side

### Backend Routes
- `backend/routes/userRoute.js` — user routes.
  - `POST /register`
  - `POST /login`
  - `POST /admin`
- `backend/routes/productRoute.js` — product routes.
  - `POST /add` (admin only + image upload)
  - `POST /remove` (admin only)
  - `POST /single`
  - `GET /list`
- `backend/routes/cartRoute.js` — cart routes.
  - `POST /get` (auth)
  - `POST /add` (auth)
  - `POST /update` (auth)
- `backend/routes/orderRoute.js` — order routes.
  - `POST /list` (admin)
  - `POST /status` (admin)
  - `POST /place` (auth, COD)
  - `POST /stripe` (auth, Stripe checkout)
  - `POST /userorders` (auth)
  - `POST /verifyStripe` (auth)

---

## Frontend Files

### Configuration
- `frontend/.env` — frontend environment settings. Likely includes `VITE_BACKEND_URL`.
- `frontend/.gitignore` — ignores `node_modules`, `dist`, and local environment files.
- `frontend/eslint.config.js` — ESLint configuration for the frontend.
- `frontend/package.json` — React dependencies and scripts.
- `frontend/package-lock.json` — frontend dependency lockfile.
- `frontend/vercel.json` — Vercel deployment config for frontend.
- `frontend/vite.config.js` — Vite configuration for frontend development and build.
- `frontend/index.html` — HTML shell for the React app.
- `frontend/README.md` — Vite template documentation.

### Frontend Entry & Global Styles
- `frontend/src/main.jsx` — application entrypoint. Wraps `App` with `BrowserRouter` and loads `index.css`.
- `frontend/src/App.jsx` — main layout and route definitions.
  - renders `Navbar`, `SearchBar`, `Footer`
  - defines routes for `Home`, `Collection`, `About`, `Contact`, `Product`, `Cart`, `Login`, `PlaceOrder`, `Order`, and `Verify`
- `frontend/src/index.css` — base styling for the frontend app.

### Frontend Context
- `frontend/src/context/ShopContext.jsx` — global shop context.
  - maintains product list, cart items, search state, auth token, and backend URL
  - loads product list from backend on mount
  - syncs cart changes to backend when user is authenticated
  - stores auth token in localStorage
  - provides helper functions: `addToCart`, `getCartCount`, `updateQuantity`, `getCartAmount`, `getUserCart`

### Frontend Components
- `frontend/src/components/Navbar.jsx` — main navigation bar. Likely shows links to pages, category navigation, and cart count.
- `frontend/src/components/SearchBar.jsx` — search input and filtering UI.
- `frontend/src/components/ProductItem.jsx` — individual product card for listing views.
- `frontend/src/components/BestSeller.jsx` — featured best-selling product section.
- `frontend/src/components/LatestCollection.jsx` — latest product collection UI.
- `frontend/src/components/Hero.jsx` — homepage hero section.
- `frontend/src/components/Footer.jsx` — footer content and site links.
- `frontend/src/components/CartTotal.jsx` — cart total summary and checkout button.
- `frontend/src/components/RelatedProducts.jsx` — related product suggestions.
- `frontend/src/components/NewsLetterBox.jsx` — newsletter signup section.
- `frontend/src/components/Ourpolicy.jsx` — policy or trust message section.
- `frontend/src/components/Title.jsx` — section title component.

### Frontend Pages
- `frontend/src/pages/Home.jsx` — homepage with hero, featured products, and site highlights.
- `frontend/src/pages/Collection.jsx` — catalog page listing available products.
- `frontend/src/pages/About.jsx` — about page describing the brand or service.
- `frontend/src/pages/Contact.jsx` — contact page with support or inquiry form.
- `frontend/src/pages/Product.jsx` — individual product detail page.
- `frontend/src/pages/Cart.jsx` — shopping cart page for reviewing items and quantities.
- `frontend/src/pages/Login.jsx` — customer login page.
- `frontend/src/pages/PlaceOrder.jsx` — checkout page for COD or Stripe payment.
- `frontend/src/pages/Order.jsx` — customer orders page showing past orders.
- `frontend/src/pages/Verify.jsx` — payment verification page following Stripe checkout.

### Frontend Assets
- `frontend/src/assets/assets.js` — asset registry for product, icon, and UI media paths.
- `frontend/src/assets/*.png`, `*.svg` — image assets used in the frontend UI, including hero images, product icons, payment logos, and category graphics.
- `frontend/public/vite.svg` — default Vite logo in the public folder.

---

## Key Features by File Location

### Admin
- `admin/src/App.jsx` handles token-based admin login and route guarding.
- `admin/src/pages/Add.jsx` uses the backend admin product API with image upload fields.
- `admin/src/pages/Orders.jsx` depends on `backend/routes/orderRoute.js` for admin order listing and status updates.

### Backend
- `backend/server.js` wires all middleware and routes.
- `backend/controllers/orderController.js` implements both COD and Stripe flows.
- `backend/middleware/auth.js` and `adminAuth.js` protect customer and admin routes separately.

### Frontend
- `frontend/src/context/ShopContext.jsx` is the central state manager for cart and product data.
- `frontend/src/pages/Verify.jsx` is the callback page for handling Stripe payment responses.
- `frontend/src/components/ProductItem.jsx` and `RelatedProducts.jsx` are responsible for product presentation and cross-sell recommendations.

---

## Installation & Local Run

1. Clone repository:
   ```bash
   git clone <repo-url>
   cd "E-commerce App"
   ```

2. Install dependencies in each project folder:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   cd ../admin && npm install
   ```

3. Create `.env` files in `backend/`, `frontend/`, and `admin/`.
   - `backend/.env` should include MongoDB, JWT, Stripe, Cloudinary, and admin credentials.
   - `frontend/.env` and `admin/.env` should include `VITE_BACKEND_URL`.

4. Run the backend and frontend apps:
   ```bash
   cd backend && npm run server
   cd ../frontend && npm run dev
   cd ../admin && npm run dev
   ```

---

## Notes for Continuing from Another Account

If the current Copilot session or token expires, reopen this repository and use `END_TO_END_SUMMARY.md` as the starting context.

Steps:
1. Open the repository root in the new account/session.
2. Read `README.md`, `END_TO_END_SUMMARY.md`, and confirm the file structure.
3. Mention the project has three apps: `backend`, `frontend`, `admin`.
4. Share the exact issue or task and refer to this summary for context.

---

## Recommended Next Actions

- Validate backend env values and database connection.
- Confirm Stripe and Cloudinary credentials are configured for payments and uploads.
- Test customer workflows: login, add to cart, place order, payment verify.
- Test admin workflows: login, add/remove products, update order status.
- Add environment variable examples or sample `.env.example` files if desired.
