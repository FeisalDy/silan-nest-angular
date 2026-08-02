/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ['./src/**/*.{html,ts}'],
    theme: {
        extend: {
            colors: {
                silan: {
                    sepia: '#f4ecd8',
                    ink: '#433422',
                    earth: '#5d4037',
                    cream: '#fffdf7',
                },
            },
            boxShadow: {
                paper: '0 8px 24px rgba(67, 52, 34, 0.08)',
            },
        },
    },
    plugins: [],
};
