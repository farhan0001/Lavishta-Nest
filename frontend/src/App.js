import './App.css';
import Header from "./component/layout/Header/Header";
import { Route, Routes } from 'react-router-dom';
import WebFont from "webfontloader";
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import Footer from './component/layout/Footer/Footer';
import Home from "./component/Home/Home";
import ProductDetails from "./component/Product/ProductDetails";
import Products from "./component/Product/Products";
import Search from "./component/Product/Search";
import LoginSignUp from './component/User/LoginSignUp';
import store from "./store";
import { loadUser } from './actions/userAction';
import UserOptions from "./component/layout/Header/UserOptions";
import { useSelector } from 'react-redux';
import Profile from "./component/User/Profile";
import ProtectedRoute from './component/Route/ProtectedRoute';
import UpdateProfile from './component/User/UpdateProfile';
import UpdatePassword from './component/User/UpdatePassword';
import ForgotPassword from './component/User/ForgotPassword';
import ResetPassword from './component/User/ResetPassword';
import Cart from './component/Cart/Cart';
import Shipping from "./component/Cart/Shipping";
import ConfirmOrder from "./component/Cart/ConfirmOrder";
import axios from 'axios';
import Payment from './component/Cart/Payment';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import OrderSuccess from './component/Cart/OrderSuccess';
import MyOrders from './component/Order/MyOrders';
import OrderDetails from './component/Order/OrderDetails';
import Dashboard from "./component/Admin/Dashboard";
import ProductList from './component/Admin/ProductList';
import NewProduct from './component/Admin/NewProduct';
import UpdateProduct from './component/Admin/UpdateProduct';
import OrderList from './component/Admin/OrderList';
import ProcessOrder from "./component/Admin/ProcessOrder";
import UsersList from './component/Admin/UsersList';
import UpdateUser from './component/Admin/UpdateUser';
import ProductReviews from './component/Admin/ProductReviews';
import About from './component/layout/About/About';
import Contact from './component/layout/Contact/Contact';
import NotFound from './component/layout/Not Found/NotFound';
import Loader from './component/layout/Loader/Loader';

function App() {

  const { isAuthenticated, user } = useSelector(state => state.user);

  const [stripeApiKey, setStripeApiKey] = useState("");
  const [stripeKeyError, setStripeKeyError] = useState(false);

  useEffect(() => {
    WebFont.load({
      google: {
        families: ["Roboto", "Droid Sans", "Chilanka"],
      }
    });

    store.dispatch(loadUser());
  }, []);

  // The key endpoint requires login, so fetch it whenever the user becomes
  // authenticated (including logging in mid-visit), not only on first load.
  useEffect(() => {
    if (!isAuthenticated || stripeApiKey) return;

    let cancelled = false;
    setStripeKeyError(false);
    axios.get(`${process.env.REACT_APP_BACKEND_URI}/api/v1/stripeapikey`, { withCredentials: true })
      .then(({ data }) => {
        if (cancelled) return;
        if (data.stripeApiKey) {
          setStripeApiKey(data.stripeApiKey);
        } else {
          console.log("Stripe API key is not configured on the server");
          setStripeKeyError(true);
        }
      })
      .catch((error) => {
        if (cancelled) return;
        console.log(error.response?.data?.message || error.message);
        setStripeKeyError(true);
      });

    return () => { cancelled = true; };
  }, [isAuthenticated, stripeApiKey]);

  // loadStripe must be called once per key, not on every render.
  const stripePromise = useMemo(() => (stripeApiKey ? loadStripe(stripeApiKey) : null), [stripeApiKey]);

  let paymentElement;
  if (stripePromise) {
    paymentElement = <Elements stripe={stripePromise}><ProtectedRoute element={<Payment />} /></Elements>;
  } else if (stripeKeyError) {
    paymentElement = <ProtectedRoute element={<div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "2vmax", textAlign: "center" }}>Payment is unavailable right now. Please try again later.</div>} />;
  } else {
    paymentElement = <ProtectedRoute element={<Loader />} />;
  }

  window.addEventListener("contextmenu", (e) => e.preventDefault());

  return (
    <Fragment>
      <Header />
      {isAuthenticated && <UserOptions user={user} />}
      <Routes>
        <Route exact path="/" element={<Home />} />
        <Route exact path="/product/:id" element={<ProductDetails />} />
        <Route exact path="/products" element={<Products />} />
        <Route exact path="/products/:keyword" element={<Products />} />
        <Route exact path="/search" element={<Search />} />
        <Route exact path="/login" element={<LoginSignUp />} />
        <Route exact path="/about" element={<About />} />
        <Route exact path="/contact" element={<Contact />} />
        <Route exact path='/account' element={<ProtectedRoute element={<Profile />} />} />
        <Route exact path='/me/update' element={<ProtectedRoute element={<UpdateProfile />} />} />
        <Route exact path='/password/update' element={<ProtectedRoute element={<UpdatePassword />} />} />
        <Route exact path='/password/forgot' element={<ForgotPassword />} />
        <Route exact path='/password/reset/:token' element={<ResetPassword />} />
        <Route exact path='/Cart' element={<Cart />} />
        <Route exact path='/shipping' element={<ProtectedRoute element={<Shipping />} />} />
        <Route exact path='/order/confirm' element={<ProtectedRoute element={<ConfirmOrder />} />} />
        <Route exact path='/process/payment' element={paymentElement} />
        <Route excat path='/success' element={<ProtectedRoute element={<OrderSuccess />} />} />
        <Route excat path='/orders' element={<ProtectedRoute element={<MyOrders />} />} />
        <Route excat path='/order/:id' element={<ProtectedRoute element={<OrderDetails />} />} />
        <Route excat path='/admin/dashboard' element={<ProtectedRoute isAdmin={true} element={<Dashboard />} />} />
        <Route excat path='/admin/products' element={<ProtectedRoute isAdmin={true} element={<ProductList />} />} />
        <Route excat path='/admin/product' element={<ProtectedRoute isAdmin={true} element={<NewProduct />} />} />
        <Route excat path='/admin/product/:id' element={<ProtectedRoute isAdmin={true} element={<UpdateProduct />} />} />
        <Route excat path='/admin/orders' element={<ProtectedRoute isAdmin={true} element={<OrderList />} />} />
        <Route excat path='/admin/order/:id' element={<ProtectedRoute isAdmin={true} element={<ProcessOrder />} />} />
        <Route excat path='/admin/users' element={<ProtectedRoute isAdmin={true} element={<UsersList />} />} />
        <Route excat path='/admin/user/:id' element={<ProtectedRoute isAdmin={true} element={<UpdateUser />} />} />
        <Route excat path='/admin/reviews' element={<ProtectedRoute isAdmin={true} element={<ProductReviews />} />} />
        <Route exact path='*' element={<NotFound />} />
      </Routes>
      <Footer />
    </Fragment>
  );
}

export default App;
