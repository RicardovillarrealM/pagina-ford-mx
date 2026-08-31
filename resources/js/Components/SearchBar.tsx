import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import SearchIcon from '@mui/icons-material/Search';
import { X, ChevronRight } from 'lucide-react';

const SearchBar = () => {
  const [value, setValue] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (value.trim().length < 2) {
        setSuggestions([]);
        return;
      }
      try {
        const { data } = await axios.get(
          `/api/products/search?q=${encodeURIComponent(value.trim())}`
        );
        setSuggestions(data.products || []);
        setShowSuggestions(true);
      } catch (error) {
        console.error("Error en búsqueda:", error);
      }
    };

    const timeoutId = setTimeout(() => {
      if (value.trim()) fetchData();
    }, 250);

    return () => clearTimeout(timeoutId);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = () => {
    if (value.trim()) {
      setShowSuggestions(false);
      window.location.href = `/categoria/todos?search=${encodeURIComponent(value.trim())}`;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="w-full relative" ref={containerRef}>
      <div className="flex items-center w-full bg-gray-50/80 hover:bg-white focus-within:bg-white border-2 border-gray-200 focus-within:border-[#060357] focus-within:ring-2 focus-within:ring-[#060357]/15 rounded-xl transition-all shadow-sm overflow-hidden box-border">
        <div className="pl-3 pr-1 text-gray-400 flex items-center justify-center flex-shrink-0">
          <SearchIcon style={{ fontSize: '20px' }} />
        </div>

        <input
          type="text"
          className="w-full py-2 sm:py-2.5 px-2 bg-transparent text-base sm:text-sm text-gray-900 placeholder-gray-400 focus:outline-none box-border"
          placeholder="Buscar refacción, # de parte o SKU..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => value.trim().length >= 2 && setShowSuggestions(true)}
          aria-label="Buscar refacciones"
        />

        {value && (
          <button
            type="button"
            onClick={() => {
              setValue('');
              setSuggestions([]);
            }}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full transition-colors mr-1 flex-shrink-0"
            aria-label="Limpiar búsqueda"
          >
            <X size={16} />
          </button>
        )}

        <button
          type="button"
          onClick={handleSearch}
          className="hidden sm:flex items-center gap-1 bg-[#060357] hover:bg-blue-900 text-white px-4 py-2.5 text-xs font-bold transition-colors tracking-wide flex-shrink-0 h-full cursor-pointer"
        >
          <span>BUSCAR</span>
        </button>
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-white shadow-2xl rounded-xl z-50 max-h-80 overflow-y-auto border border-gray-200 mt-1.5 divide-y divide-gray-100 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="px-3 py-2 bg-gray-50 text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center justify-between">
            <span>Resultados sugeridos ({suggestions.length})</span>
            <span className="text-[10px] text-gray-400 font-normal">Presiona Enter para ver todo</span>
          </div>

          {suggestions.map((product: any) => (
            <a
              key={product.id}
              href={`/producto/${product.id}`}
              className="p-2.5 hover:bg-blue-50/60 flex items-center gap-3 transition-colors group"
            >
              <div className="w-11 h-11 rounded-lg bg-white border border-gray-100 flex items-center justify-center p-1 flex-shrink-0 group-hover:border-blue-200">
                <img 
                  src={product.thumbnail || product.imagen_url || '/placeholder.png'} 
                  alt={product.title || product.nombre} 
                  className="w-full h-full object-contain" 
                />
              </div>

              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-xs sm:text-sm font-semibold text-gray-900 group-hover:text-[#060357] truncate transition-colors">
                  {product.title || product.nombre}
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[11px] font-mono text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                    SKU: {product.sku || product.numero_parte || 'N/A'}
                  </span>
                  {product.precio && (
                    <span className="text-xs font-bold text-[#060357]">
                      ${parseFloat(product.precio).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
                    </span>
                  )}
                </div>
              </div>

              <ChevronRight size={16} className="text-gray-400 group-hover:text-[#060357] group-hover:translate-x-0.5 transition-all flex-shrink-0" />
            </a>
          ))}

          <button
            type="button"
            onClick={handleSearch}
            className="w-full p-2.5 text-center text-xs font-bold text-[#060357] hover:bg-blue-50 transition-colors bg-gray-50/50 block"
          >
            Ver todos los resultados para "{value}" →
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchBar;