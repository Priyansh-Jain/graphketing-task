# The store image: the React app is built in the first stage and served by nginx in the second.

# --- Stage 1: build the static files -----------------------------------------
FROM node:22-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite copies VITE_* values into the JavaScript bundle, so they are needed while building.
# (A Stripe publishable key is public by design; it is safe in the bundle.)
ARG VITE_STRIPE_PUBLISHABLE_KEY=""
ARG VITE_API_URL=/api
ENV VITE_STRIPE_PUBLISHABLE_KEY=$VITE_STRIPE_PUBLISHABLE_KEY \
    VITE_API_URL=$VITE_API_URL
RUN npm run build

# --- Stage 2: serve them ------------------------------------------------------
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
