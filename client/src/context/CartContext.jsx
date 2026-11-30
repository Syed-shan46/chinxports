import { createContext, useContext, useEffect, useState } from "react";
import { BASE_URL } from "../config";
import { convertToINR } from "../utils/priceUtils";


const CartContext = createContext();
export const useCart = () => useContext(CartContext);

const getProductMoq = (product) => {
  const raw = Number(product?.minQty);
  return raw > 1 ? raw : 6;
};

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem("cart");
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed)
        ? parsed.map((item) => {
            const moq = Number(item.minQty) > 1 ? Number(item.minQty) : 6;
            const qty = Math.max(moq, Number(item.quantity) || moq);
            return { ...item, minQty: moq, quantity: qty };
          })
        : [];
    } catch {
      return [];
    }
  });

  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [pendingItem, setPendingItem] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isPartnerModalOpen, setIsPartnerModalOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ show: false, message: "", timestamp: 0 });

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Sync cart item prices with latest product pricing on mount
  useEffect(() => {
    if (cart.length === 0) return;
    let cancelled = false;

    Promise.all(
      cart.map(async (item) => {
        try {
          const res = await fetch(`${BASE_URL}/api/products/${item.productId}`);
          if (!res.ok) return item;
          const data = await res.json();
          const product = data.product || data;
          if (product && product.price !== undefined) {
            const moq = getProductMoq(product);
            return { ...item, price: convertToINR(product.price), minQty: moq };
          }
        } catch {
          // keep existing item on network error
        }
        return item;
      })
    ).then((updatedCart) => {
      if (cancelled) return;
      const changed = updatedCart.some((u, idx) => u.price !== cart[idx]?.price || u.minQty !== cart[idx]?.minQty);
      if (changed) setCart(updatedCart);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Add item
  const add = (product, quantity, price) => {
    const productCatId = product.mainCategory?._id || product.mainCategory;

    // Logic: Check if cart has items from a DIFFERENT category
    if (cart.length > 0) {
      const firstItemCatId = cart[0].mainCategory;
      if (firstItemCatId !== productCatId) {
        // Mismatch! Show professional replace popup
        setPendingItem({ product, quantity, price, mainCategory: productCatId });
        setShowReplaceModal(true);
        return;
      }
    }

    // Standard Add Logic
    const moq = getProductMoq(product);
    const addQty = Math.max(moq, Number(quantity) || moq);

    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product._id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product._id
            ? { ...item, quantity: item.quantity + addQty, price, minQty: moq }
            : item
        );
      } else {
        return [
          ...prev,
          {
            productId: product._id,
            productName: product.productName,
            imageUrl: product.imageUrl?.[0] || "",
            price: price,
            quantity: addQty,
            mainCategory: productCatId, // Store mapping for logic
            minQty: moq
          },
        ];
      }
    });
  };

  const confirmReplace = () => {
    if (!pendingItem) return;
    const { product, quantity, price, mainCategory } = pendingItem;
    const moq = getProductMoq(product);
    const addQty = Math.max(moq, Number(quantity) || moq);
    // Clear and add new
    setCart([{
      productId: product._id,
      productName: product.productName,
      imageUrl: product.imageUrl?.[0] || "",
      price: price,
      quantity: addQty,
      mainCategory: mainCategory,
      minQty: moq
    }]);
    setShowReplaceModal(false);
    setPendingItem(null);
  };

  // Update item qty
  const update = (productId, quantity) => {
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity } : item))
    );
  };

  // Remove item
  const removeItem = (productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  // Clear cart
  const clear = () => setCart([]);

  return (
    <CartContext.Provider value={{ 
      cart, 
      add, 
      update, 
      removeItem, 
      clear,
      showReplaceModal,
      setShowReplaceModal,
      confirmReplace,
      pendingItem,
      isDrawerOpen,
      setIsDrawerOpen,
      isPartnerModalOpen,
      setIsPartnerModalOpen,
      snackbar,
      setSnackbar
    }}>
      {children}
    </CartContext.Provider>
  );
}
