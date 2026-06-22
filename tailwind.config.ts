import type { Config } from 'tailwindcss';
export default {content:['./app/**/*.{ts,tsx}','./components/**/*.{ts,tsx}'],theme:{extend:{colors:{ink:'#10231e',sage:'#5d796e',lime:'#d9ff85',cream:'#f6f3ed'},fontFamily:{sans:['var(--font-manrope)'],serif:['var(--font-playfair)']},boxShadow:{soft:'0 18px 60px rgba(16,35,30,.10)'}}},plugins:[]} satisfies Config;
