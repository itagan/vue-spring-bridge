# Stage 1: Build Vue 3 + Vite static assets
FROM node:22-alpine AS builder
WORKDIR /workspace
COPY backend ./backend
COPY deploy ./deploy
COPY frontend/package*.json ./frontend/
RUN npm --prefix frontend ci
COPY frontend ./frontend
RUN npm --prefix frontend run build

# Stage 2: Serve static bundle & proxy /api to Spring Boot backend
FROM nginx:1.27-alpine
COPY deploy/nginx.docker.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /workspace/frontend/dist /usr/share/nginx/html
EXPOSE 80
