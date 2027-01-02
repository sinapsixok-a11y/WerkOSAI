FROM node:20-alpine AS builder
WORKDIR /app

# Install build dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy the full project (index.html, vite.config.ts, public/, server.ts, src/)
COPY . .
RUN npm run build

# Production image
FROM node:20-alpine AS runtime
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY package.json package-lock.json ./
# Only install production deps
RUN npm ci --omit=dev
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "dist/server.cjs"]
