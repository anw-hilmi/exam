import { useState, useEffect } from 'react';

export default function useExternalScript(src, globalName) {
  const [loaded, setLoaded] = useState(() => Boolean(window[globalName]));

  useEffect(() => {
    if (window[globalName]) return;

    let script = document.querySelector(`script[src="${src}"]`);
    if (!script) {
      script = document.createElement('script');
      script.src = src;
      script.async = true;
      document.body.appendChild(script);
    }

    const handleLoad = () => setLoaded(true);
    script.addEventListener('load', handleLoad);

    return () => {
      script.removeEventListener('load', handleLoad);
    };
  }, [src, globalName]);

  return Boolean(window[globalName]) || loaded;
}