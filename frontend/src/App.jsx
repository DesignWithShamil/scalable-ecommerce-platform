import { Route, Routes } from "react-router-dom";

import Register from "./pages/auth/Register";
import Resetpassword from "./pages/auth/Reset_password";
import Home from "./pages/Home";
import Layout from "./pages/Layout";
import Profile from "./pages/Profile";
import Login from "./pages/auth/login";

import Dashboard from "./pages/Admin/Dashborad";
import AdminLayout from "./pages/Admin/Layout";
import AdminProfile from "./pages/Admin/profile";

import Type from "./pages/Admin/MultyItem/Type";
import Category from "./pages/Admin/MultyItem/Category";
import Subcategory from "./pages/Admin/MultyItem/Subcategory";
import AttributeValue from "./pages/Admin/MultyItem/Attributevalue";
import AttributeType from "./pages/Admin/MultyItem/Attributetype";
import ProductCreatePage from "./pages/Admin/Product/Productadd";
import ProductList from "./pages/Admin/Product/Productlist";
import ProductEdit from "./pages/Admin/Product/Productedit";
import Customerlist from "./pages/Admin/Customerlist";
import Products from "./pages/product/Products";
import ProductDetail from "./pages/product/ProductDetail";
import Wishlist from "./pages/wishlist/Wishlist";
import Cart from "./pages/order/cart";
import AddressList from "./pages/order/adresslist";

function App() {
  return (
    <Routes>
      {/* Admin Routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route path="Dashboard" element={<Dashboard />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="Customerlist" element={<Customerlist />} />

        <Route path="types" element={<Type />} />
        <Route path="categories" element={<Category />} />
        <Route path="subcategories" element={<Subcategory />} />

        <Route path="attribute-types" element={<AttributeType />} />
        <Route path="attribute-values" element={<AttributeValue />} />
        <Route path="products" element={<ProductCreatePage />} />
        <Route path="productslist" element={<ProductList />} />
        <Route path="productsedit/:id" element={<ProductEdit />} />
      </Route>
      {/* User Layout */}
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/Products" element={<Products />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/products/:sku/:variantSku" element={<ProductDetail />} />
        <Route path="/Profile" element={<Profile />} />
        <Route path="/Cart" element={<Cart />} />
        <Route path="/address" element={<AddressList />} />
      </Route>
      {/* Auth Pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/Resetpassword" element={<Resetpassword />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}

export default App;
