import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Toaster, toast } from 'react-hot-toast';
import CartToast from "@/Components/CartToast";
import { X } from 'lucide-react';

interface User {
  name: string;
  email: string;
}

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
  setAuthUser: (user: User | null) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [didLoad, setDidLoad] = useState(false);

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
    // Verificar si el usuario está logueado
    if (!authUser) {
      toast.custom((t) => (
        <div className={`${t.visible ? 'animate-enter' : 'animate-leave'
          } max-w-md w-full bg-red-500 shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}>
          <div className="flex-1 w-0 p-4">
            <div className="flex items-start">
              <div className="ml-3 flex-1">
                <p className="text-sm font-bold text-white">
                  Debes iniciar sesión para agregar productos al carrito
                </p>
              </div>
            </div>
          </div>
          <div className="flex border-l border-red-600">
            <button
              onClick={() => toast.dismiss(t.id)}
              className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-medium text-white hover:text-red-200 focus:outline-none"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      ), {
        position: "top-center",
        duration: 4000,
      });
      return;
    }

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

    // Trigger Custom Toast
    toast.custom((t) => (
      <CartToast
        t={t}
        product={{
          name: product.name,
          image: product.image,
          price: product.price,
          quantity: quantity
        }}
      />
    ), {
      duration: 4000,
      position: 'top-right',
    });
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
      value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, total, setAuthUser }}
    >
      {orderedChildren(children)}
    </CartContext.Provider>
  );
}

// Helper to wrap children with Toaster without breaking layout
function orderedChildren(children: ReactNode) {
  return (
    <>
      {children}
      <Toaster
        position="top-right"
        containerStyle={{
          top: 155, // Adjusted to 155px
          position: 'fixed',
          zIndex: 99999,
        }}
      />
    </>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
