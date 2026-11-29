/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'primary-gold': '#B69A65',
                'primary-gold-light': '#F0EBE3',
                'primary-gold-dark': '#967C4B',
                'ivory': '#FAF8F4',
                'cream': '#F0EBE3',
                'deep-black': '#171717',
                'soft-black': '#262626',
                'charcoal': '#171717',
                'warm-gray': '#6E695F',
                'soft-gray': '#F0EBE3',
                'off-white': '#FAF8F4',
                'pure-white': '#ffffff',
            },
            fontFamily: {
                display: ['Cormorant Garamond', 'serif'],
                heading: ['Outfit', 'Montserrat', 'sans-serif'],
                body: ['Inter', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
