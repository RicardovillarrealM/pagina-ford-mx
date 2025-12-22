import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import CartConfirmationModal from "@/Components/CartConfirmationModal";

interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  total: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [didLoad, setDidLoad] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [lastAddedItem, setLastAddedItem] = useState<{ name: string; image: string; price: number; quantity: number } | null>(null);

  // Cargar carrito desde localStorage al iniciar
  useEffect(() => {
    try {
      const raw = localStorage.getItem("cart.items");
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch (_) {
      // ignore
    }
    setDidLoad(true);
  }, []);

  // Persistir carrito en localStorage cuando cambie
  useEffect(() => {
    if (!didLoad) return;
    try {
      localStorage.setItem("cart.items", JSON.stringify(items));
    } catch (_) {
      // ignore
    }
  }, [didLoad, items]);

  const addToCart = (product: Omit<CartItem, "quantity">, quantity: number = 1) => {
    setItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === product.id);
      if (existingItem) {
        return prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevItems, { ...product, quantity }];
    });

    setLastAddedItem({
      name: product.name,
      image: product.image,
      price: product.price,
      quantity: quantity
    });
    setModalOpen(true);
  };

  const removeFromCart = (id: string) => {
    setItems((prevItems) => prevItems.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const closeModal = () => {
    setModalOpen(false);
    setLastAddedItem(null);
  };

  const clearCart = () => {
    setItems([]);
    try {
      localStorage.removeItem("cart.items");
    } catch (_) {
      // ignore
    }
  };

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, total }}
    >
      {children}
      <CartConfirmationModal 
        isOpen={modalOpen} 
        onClose={closeModal} 
        product={lastAddedItem} 
      />
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
