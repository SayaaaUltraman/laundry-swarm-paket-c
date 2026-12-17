# Stage 1: Install dependencies
FROM node:18-alpine AS builder
WORKDIR /app
COPY package.json ./
RUN npm install --production

# Stage 2: Runtime non-root
FROM node:18-alpine
RUN apk add --no-cache curl && \
    addgroup -S appgroup && adduser -S appuser -G appgroup
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY package.json server.js ./
RUN chown -R appuser:appgroup /app
USER appuser
EXPOSE 3002
HEALTHCHECK --interval=10s --timeout=5s --retries=3 --start-period=10s \
  CMD curl -f http://localhost:3002/health || exit 1
CMD ["npm", "start"]
