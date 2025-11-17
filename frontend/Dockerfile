# syntax=docker/dockerfile:1

FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm install

FROM node:20-alpine AS dev
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV VITE_API_BASE_URL=http://localhost:8080/api/v1
ENV VITE_API_USERNAME=smartbudget
ENV VITE_API_PASSWORD=smartbudget
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]

FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG VITE_API_BASE_URL=http://localhost:8080/api/v1
ARG VITE_API_USERNAME=smartbudget
ARG VITE_API_PASSWORD=smartbudget
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_API_USERNAME=${VITE_API_USERNAME}
ENV VITE_API_PASSWORD=${VITE_API_PASSWORD}
RUN npm install
RUN npm run build

FROM nginx:1.27-alpine AS prod
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
