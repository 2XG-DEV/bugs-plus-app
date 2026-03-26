# ---- Development ----
FROM node:24-alpine AS dev

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# Source code is mounted as a volume for hot reloading (see docker-compose)
EXPOSE 5173

CMD ["npx", "vite", "--host", "0.0.0.0"]

# ---- Production ----
FROM node:24-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_NODE_API_URL
ARG VITE_ENGINE_API_URL

RUN npm run build

FROM nginx:alpine AS prod

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
