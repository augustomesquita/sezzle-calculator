# syntax=docker/dockerfile:1

# --- Build stage: produce the static SPA bundle ---
FROM node:20-alpine AS build
WORKDIR /app

# Electron's binary is irrelevant to the web build; skip its large download.
ENV ELECTRON_SKIP_BINARY_DOWNLOAD=1

# Install deps from the lockfile first for cache-friendly layers.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# --- Runtime stage: serve the bundle with nginx ---
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
