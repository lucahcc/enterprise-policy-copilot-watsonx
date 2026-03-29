export default {
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            colors: {
                ink: '#0f172a',
                slate: '#3b4a63',
                mist: '#edf3f8',
                line: '#d5dde8',
                accent: '#136f63',
                sand: '#fff6e8',
                danger: '#b42318',
            },
            boxShadow: {
                panel: '0 12px 32px rgba(15, 23, 42, 0.08)',
            },
            fontFamily: {
                sans: ['Segoe UI', 'Tahoma', 'Geneva', 'Verdana', 'sans-serif'],
            },
        },
    },
    plugins: [],
};
