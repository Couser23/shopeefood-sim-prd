import { useState } from 'react';

export default function FoodImage({
  src,
  alt,
  emoji = '🍽️',
  gradient = 'from-orange-400 to-red-500',
  className = '',
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br ${gradient} text-white select-none ${className}`}
        aria-label={alt}
      >
        <span className="text-3xl drop-shadow-sm">{emoji}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
