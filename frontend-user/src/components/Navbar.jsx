import React, { useContext, useState } from "react";
import { assets } from "../assets/assets";
import { Link, NavLink } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import "../styles/Navbar.css"; // import CSS thuần

const Navbar = () => {
  const [visible, setVisible] = useState(false);

  const { setShowSearch, getCartCount, navigate, token, setToken, setCartItems } =
    useContext(ShopContext);

  const logout = () => {
    navigate("/login");
    localStorage.removeItem("token");
    setToken("");
    setCartItems({});
  };

  return (
    <div className="navbar">
      <Link to="/">
        <img src={assets.logo} className="navbar__logo" alt="logo" />
      </Link>

      <ul className="navbar__links">
        <NavLink to="/" className="navbar__link">
          <p>HOME</p>
          <hr />
        </NavLink>
        <NavLink to="/collection" className="navbar__link">
          <p>COLLECTION</p>
          <hr />
        </NavLink>
        <NavLink to="/about" className="navbar__link">
          <p>ABOUT</p>
          <hr />
        </NavLink>
        <NavLink to="/contact" className="navbar__link">
          <p>CONTACT</p>
          <hr />
        </NavLink>
      </ul>

      <div className="navbar__actions">
        <img
          onClick={() => {
            setShowSearch(true);
            navigate("/collection");
          }}
          src={assets.search_icon}
          className="icon"
          alt="search"
        />

        <div className="profile">
          <img
            onClick={() => (token ? null : navigate("/login"))}
            className="icon"
            src={assets.profile_icon}
            alt="profile"
          />
          {token && (
            <div className="dropdown">
              <div className="dropdown__menu">
                <p onClick={() => navigate("/myprofile")}>My Profile</p>
                <p onClick={() => navigate("/orders")}>Orders</p>
                <p onClick={logout}>Logout</p>
              </div>
            </div>
          )}
        </div>

        <Link to="/cart" className="cart">
          <img src={assets.cart_icon} className="icon" alt="cart" />
          <p className="cart__count">{getCartCount()}</p>
        </Link>

        <img
          onClick={() => setVisible(true)}
          src={assets.menu_icon}
          className="icon menu"
          alt="menu"
        />
      </div>

      {/* Sidebar menu for small screens */}
      <div className={`sidebar ${visible ? "sidebar--open" : ""}`}>
        <div className="sidebar__content">
          <div onClick={() => setVisible(false)} className="sidebar__back">
            <img className="back__icon" src={assets.dropdown_icon} alt="back" />
            <p>Back</p>
          </div>
          <NavLink onClick={() => setVisible(false)} to="/">
            HOME
          </NavLink>
          <NavLink onClick={() => setVisible(false)} to="/collection">
            COLLECTION
          </NavLink>
          <NavLink onClick={() => setVisible(false)} to="/about">
            ABOUT
          </NavLink>
          <NavLink onClick={() => setVisible(false)} to="/contact">
            CONTACT
          </NavLink>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
