# ── STAGE 1: compile React app ────────────────────────────────────────────
FROM node:18-alpine AS builder

WORKDIR /app

# cache deps
COPY package*.json ./
RUN npm ci

# copy source & build
COPY . .
RUN npm run build

# ── STAGE 2: serve with nginx ─────────────────────────────────────────────
FROM nginx:stable-alpine

# remove default static
RUN rm -rf /usr/share/nginx/html/*

# copy build output
COPY --from=builder /app/build /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
