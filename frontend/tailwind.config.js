export default {
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            colors: {
                ink: '#162130',
                slate: '#64748b',
                mist: '#edf3f8',
                line: '#d9e1ea',
                accent: '#116a60',
                sand: '#f6ede0',
                danger: '#b42318',
            },
            fontFamily: {
                sans: ['Inter', 'Segoe UI', 'Helvetica Neue', 'Arial', 'sans-serif'],
            },
        },
    },
    plugins: [],
};
