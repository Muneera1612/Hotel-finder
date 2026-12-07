#Hotel Finderr : Hotel List Page(CRUD)

A Full-Stack hotel lidting app:React + Redux frontend, Node.js + Express + PostgreSQL backend.

Live demo
Frontend: https://react-project-chi-eosin.vercel.app
API: https://hotel-api-97uc.onrender.com/api/hotels
The backend is on a free plan and sleeps when idle, so the first load can take up to a minute.

Features
Add / Edit hotel with one reusable form(image upload with preview, validation)
Card-based hotel list with search by title, price range filter and pagination
Deletea with confirmation and success popup
Detail page with map(Leaflet + browser Geolocation API) and dynamic meta tags(React Helmet)
Responsive UI, alt text on all images, single page app (React Router)
REST API with validation, image upload (multer) and native SQL(no ORM)
Tech Stack
Frontend: REACT(vite), Redux Toolkit, React Router, axios, react-helmet-async, Leaflet
Backend: Node.js, Express, PostgreSQL (pg), multer, express-validator
Project structure
frontend/  React app(src/conponents, paages, features/hotels, services, hooks, utils)
backend/    Express API (src/routes, controllers, middleware, config, sql)
Prerequisites
Node.js 18+, PostgreSQL, npm

Setup
1. Database
Create a database named hotel_db, then run these files in pgAdmin's Query Tool (or psql):

backend/src/sql/schema.sql (creates the hotels table)
backend/src/sql/seed.sql (optional, adds 12 sample hotels)
2. Backend
cd backend
npm install
copy .env.example .env      (then put your PostgreSQL password in .env)
npm run dev
Runs on http://localhost:5000

3. Frontend
cd frontend
npm install
copy .env.example .env
npm run dev
Runs on http://localhost:5173

API
Method	Endpoint	Description
GET	/api/hotels	List hotels. Query: title, minPrice, maxPrice, offset, limit
GET	/api/hotels/:id	Get one hotel
POST	/api/hotels	Create hotel (multipart/form-data, image required)
PUT	/api/hotels/:id	Update hotel (image optional)
DELETE	/api/hotels/:id	Delete hotel and its image file
Form fields: title, description, latitude, longitude, price, image (JPG/PNG/WEBP, max 2 MB).

Notes
Uploaded images are stored in backend/uploads and served from /uploads; only the path is saved in PostgreSQL.
Search, price filter and page number live in the URL, so pages can be shared and refreshed.
Seed hotels use remote placeholder images.
