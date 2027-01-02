import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['"Inter"', ...defaultTheme.fontFamily.sans],
                mono: ['"JetBrains Mono"', ...defaultTheme.fontFamily.mono],
                display: ['"Space Grotesk"', '"Inter"', ...defaultTheme.fontFamily.sans],
                editorial: ['"Plus Jakarta Sans"', '"Inter"', ...defaultTheme.fontFamily.sans],
                'serif-accent': ['"Instrument Serif"', 'Georgia', 'serif'],
            },
        },
    },

    plugins: [forms],
};
