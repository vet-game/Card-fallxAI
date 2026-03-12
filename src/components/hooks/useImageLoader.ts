'use client';

import { useState, useEffect } from 'react';

const useImageLoader = (images: string[] = [], delay: number) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), delay);
    return () => clearTimeout(timer);
  }, [images, delay]);

  return { isLoading };
};

export default useImageLoader;
