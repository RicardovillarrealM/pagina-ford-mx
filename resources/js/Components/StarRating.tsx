import { Star } from 'lucide-react';

interface Props {
    rating: number;
    setRating?: (rating: number) => void;
    editable?: boolean;
    size?: number;
}

export default function StarRating({ rating, setRating, editable = false, size = 5 }: Props) {
    const handleRating = (index: number) => {
        if (editable && setRating) {
            setRating(index + 1);
        }
    };

    return (
        <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
                <Star
                    key={i}
                    className={`
                        ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'} 
                        ${editable ? 'cursor-pointer hover:scale-110 transition-transform' : ''}
                    `}
                    width={size * 4}
                    height={size * 4}
                    onClick={() => handleRating(i)}
                />
            ))}
        </div>
    );
}
