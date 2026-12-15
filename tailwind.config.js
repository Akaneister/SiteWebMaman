/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.html', './src/scripts/**/*.js'],
  theme: {
    extend: {
      // Couleurs tirées du logo. L'orange est réservé aux actions (réserver, envoyer).
      colors: {
        marine: '#0B1C38',
        encre: '#24344F',
        ardoise: '#55647C',
        ocean: '#1F5F8B',
        ciel: '#E5EFF6',
        trait: '#CBD9E4',
        orange: '#F8A426',
        'orange-fonce': '#E88F0C',
      },
      fontFamily: {
        titre: ['Gabarito', 'Trebuchet MS', 'sans-serif'],
        sans: ['Atkinson', 'Segoe UI', 'Verdana', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
