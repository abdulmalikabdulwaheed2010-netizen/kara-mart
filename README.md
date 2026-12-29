# KARA MART

KARA MART is a full-stack e-commerce application built with React, Vite, Node.js, Express and MongoDB. It includes customer authentication, product browsing/search/category filtering, cart and checkout, order history, an admin dashboard, product CRUD, order management, and persistent product image uploads.

## Project structure

- `frontend/` - React/Vite customer and admin interface
- `backend/` - Express API, MongoDB models/controllers, authentication and uploads
- `api/index.js` - Vercel serverless entry for the Express app
- `vercel.json` - One-project frontend/static and serverless API routing
- `package.json` - Root backend dependencies and frontend production build command

## Local development

1. Install dependencies:
   - `npm --prefix frontend install`
   - `npm --prefix backend install`
2. Copy `backend/.env.example` to `backend/.env` and configure MongoDB/JWT values.
3. Copy `frontend/.env.example` to `frontend/.env` only when overriding API routing.
4. Start the API: `npm --prefix backend run dev`
5. Start the frontend: `npm --prefix frontend run dev`

The Vite development server proxies `/api` to `http://localhost:5000`.

## Environment variables

Backend:

- `MONGO_URI` - MongoDB Atlas connection string
- `JWT_SECRET` - long random secret used to sign authentication tokens
- `CLIENT_URL` - allowed frontend origin
- `CLOUDINARY_CLOUD_NAME` - Cloudinary cloud name
- `CLOUDINARY_API_KEY` - Cloudinary API key
- `CLOUDINARY_API_SECRET` - Cloudinary API secret
- `CLOUDINARY_URL` - optional single Cloudinary API environment variable containing cloud name, API key and API secret

Frontend:

- `VITE_API_URL` - API base URL; default `/api`
- `VITE_API_ORIGIN` - optional origin used to resolve local upload paths

Production uses one Vercel domain. The frontend calls `/api`, and `vercel.json` routes API requests to the Express serverless function.

## Production image storage

Cloudinary is used for persistent image storage on Vercel. A free Cloudinary account is sufficient for testing. Create an account, then add the three Cloudinary variables to Vercel Production environment variables and to local `backend/.env` for migration/local testing.

Local development without Cloudinary variables continues to use `backend/uploads/` disk storage. On Vercel, Cloudinary variables are required for image uploads.

Existing local `/uploads/...` product records can be migrated with:

`npm --prefix backend run migrate:uploads`

This script requires `MONGO_URI` and Cloudinary variables in `backend/.env`.

## Vercel deployment

The repository root is the Vercel project root. Configure:

- `MONGO_URI`
- `JWT_SECRET`
- `CLIENT_URL` - the live Vercel website URL
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

MongoDB Atlas Network Access must allow connections from Vercel. For serverless deployments, use `0.0.0.0/0` only if your Atlas security policy permits it; otherwise use Atlas network access options available to your account.

## Security

Never commit `.env` files, MongoDB credentials, JWT secrets, Cloudinary secrets, or passwords. `.gitignore` excludes environment files and uploaded files. Use `.env.example` placeholders only.
