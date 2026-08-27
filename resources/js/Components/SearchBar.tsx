import { useEffect, useState } from 'react';
import axios from 'axios';
import styles from '../../css/NavBar.module.css';
import SearchIcon from '@mui/icons-material/Search';


const SearchBar = () => {
  const [value, setValue] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (value.length < 2) {
        setSuggestions([]);
        return;
      }
      try {
        const { data } = await axios.get(
          `/api/products/search?q=${value}`
        );
        setSuggestions(data.products || []);
        setShowSuggestions(true);
      } catch (error) {
        console.log(error);
      }
    };

    const timeoutId = setTimeout(() => {
      if (value) fetchData();
    }, 300); // Debounce

    return () => clearTimeout(timeoutId);
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      window.location.href = `/categoria/todos?search=${encodeURIComponent(value)}`;
    }
  };

  return (
    <div className={styles.container} style={{ position: 'relative' }}>
      <SearchIcon style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: '#6B7280' }} />
      <input
        type="text"
        className={styles.textbox}
        placeholder="Buscar por nombre o # de parte..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
        onFocus={() => value.length >= 2 && setShowSuggestions(true)}
        style={{ paddingLeft: 34 }}
      />
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-white shadow-lg rounded-b-lg z-50 max-h-60 overflow-y-auto border border-t-0">
          {suggestions.map((product: any) => (
            <a
              key={product.id}
              href={`/producto/${product.id}`}
              className="block p-2 hover:bg-gray-100 flex items-center gap-2 border-b last:border-0"
            >
              <img src={product.thumbnail} alt={product.title} className="w-10 h-10 object-contain" />
              <div className="flex flex-col">
                <span className="text-sm font-bold text-[#060357]">{product.title}</span>
                <span className="text-xs text-gray-500">SKU: {product.sku}</span>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;