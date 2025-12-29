# syntax=docker/dockerfile:1
FROM node:20-alpine AS builder

# Build the React client
WORKDIR /usr/src/app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

# Setup production server
FROM node:20-alpine
WORKDIR /usr/src/app

# Copy server files
COPY package*.json ./
COPY server.js ./
COPY controllers/ ./controllers/
COPY lib/ ./lib/
COPY data/ ./data/
COPY routes/ ./routes/

# Copy built React client
COPY --from=builder /usr/src/app/client/dist ./client/dist

ENV NODE_ENV=production

# Install production dependencies
RUN npm ci --omit=dev

EXPOSE 8080
CMD [ "node", "server.js" ]
