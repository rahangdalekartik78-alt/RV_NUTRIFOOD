# RV Nutrifood frontend (React + Vite + Tailwind CSS 4)

Needs Node.js 18 or newer.

    npm install
    npm run dev       # http://localhost:5173
    npm run build     # production files in dist/

To open on a phone on the same Wi-Fi: `npm run dev -- --host`, then use the Network URL.

- Intro screen: `src/components/SplashScreen.jsx` (change 2200 to set its length; tap to skip).
- Page sections: `src/components/`, product data: `src/data/products.js`, styles: `src/index.css`.
- Sign-in and cart are front-end demos only; there is no server or payment.
