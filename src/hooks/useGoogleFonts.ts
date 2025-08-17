import { useState, useEffect } from 'react';
import { GoogleFont } from '@/types/editor';

const GOOGLE_FONTS_API_KEY = 'AIzaSyBxQqQqQqQqQqQqQqQqQqQqQqQqQqQqQ';

interface GoogleFontsAPIResponse {
  items: Array<{
    family: string;
    variants?: string[];
    category?: string;
  }>;
}

export function useGoogleFonts() {
  const [fonts, setFonts] = useState<GoogleFont[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const loadFonts = async () => {
      try {
        setLoading(true);
        
        const response = await fetch(
          `https://www.googleapis.com/webfonts/v1/webfonts?key=${GOOGLE_FONTS_API_KEY}&sort=popularity`
        );
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data: GoogleFontsAPIResponse = await response.json();
        const fontList = data.items.slice(0, 50).map((font) => ({
          family: font.family,
          variants: font.variants || ['regular'],
          category: font.category || 'sans-serif'
        }));
        
        setFonts(fontList);
        setError(null);
      } catch (err) {
        console.warn('Failed to load Google Fonts, using fallback fonts:', err);
        
        const fallbackFonts: GoogleFont[] = [
          { family: 'Arial', variants: ['regular', 'bold'], category: 'sans-serif' },
          { family: 'Helvetica', variants: ['regular', 'bold'], category: 'sans-serif' },
          { family: 'Times New Roman', variants: ['regular', 'bold'], category: 'serif' },
          { family: 'Georgia', variants: ['regular', 'bold'], category: 'serif' },
          { family: 'Verdana', variants: ['regular', 'bold'], category: 'sans-serif' },
          { family: 'Courier New', variants: ['regular', 'bold'], category: 'monospace' },
          { family: 'Impact', variants: ['regular'], category: 'sans-serif' },
          { family: 'Comic Sans MS', variants: ['regular'], category: 'cursive' },
          { family: 'Tahoma', variants: ['regular', 'bold'], category: 'sans-serif' },
          { family: 'Trebuchet MS', variants: ['regular', 'bold'], category: 'sans-serif' },
          { family: 'Lucida Console', variants: ['regular'], category: 'monospace' },
          { family: 'Palatino', variants: ['regular', 'bold'], category: 'serif' }
        ];
        
        setFonts(fallbackFonts);
        setError('Using fallback fonts (Google Fonts API unavailable)');
      } finally {
        setLoading(false);
      }
    };

    loadFonts();
  }, []);

  return { fonts, loading, error };
} 