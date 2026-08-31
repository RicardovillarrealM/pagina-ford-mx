import { useEffect, useState } from 'react';
import axios from 'axios';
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
          `/api/products/search?q=${encodeURIComponent(value)}`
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
    <div className="w-full relative">
      <SearchIcon 
        style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#6B7280', fontSize: '20px' }} 
      />
      <input
        type="text"
        className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-base sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#060357] focus:ring-1 focus:ring-[#060357] transition-all bg-white box-border"
        placeholder="Buscar refacción o # de parte..."
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
        onFocus={() => value.length >= 2 && setShowSuggestions(true)}
      />
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-white shadow-xl rounded-b-lg z-50 max-h-60 overflow-y-auto border border-gray-200 mt-1">
          {suggestions.map((product: any) => (
            <a
              key={product.id}
              href={`/producto/${product.id}`}
              className="block p-2 hover:bg-gray-50 flex items-center gap-3 border-b border-gray-100 last:border-0 transition-colors"
            >
              <img src={product.thumbnail} alt={product.title} className="w-10 h-10 object-contain rounded flex-shrink-0" />
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-sm font-semibold text-[#060357] truncate">{product.title}</span>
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