import React, { createContext, useContext, useEffect, useState } from 'react';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kara-cart')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('kara-cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product) => {
    const productId = product._id || product.id;

    if (!productId || !/^[a-fA-F0-9]{24}$/.test(String(productId))) {
      console.error('Invalid MongoDB product ID:', product);
      return;
    }

    setCart(current => {
      const existing = current.find(
        item => String(item.id) === String(productId)
      );

      if (existing) {
        return current.map(item =>
          String(item.id) === String(productId)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...current,
        {
          ...product,
          id: String(productId),
          quantity: 1
        }
      ];
    });
  };

  const updateQuantity = (id, amount) => {
    setCart(current =>
      current
        .map(item =>
          String(item.id) === String(id)
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart(current =>
      current.filter(item => String(item.id) !== String(id))
    );
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity, 0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity, 0
  );

  return (
    <StoreContext.Provider value={{
      cart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      cartCount,
      cartTotal
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);

  if (!context) {
    throw new Error('useStore must be used inside StoreProvider');
  }

  return context;
}