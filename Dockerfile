# ── Build the React client ──
FROM node:26-alpine AS build
WORKDIR /app
COPY package*.json ./
COPY client/package*.json ./client/
RUN npm ci && npm --prefix client ci
COPY . .
RUN npm run build

# ── Run the Express server ──
FROM node:26-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3001
COPY package*.json ./
RUN npm ci --omit=dev
COPY server ./server
COPY --from=build /app/client/dist ./client/dist
RUN mkdir -p server/data && chown -R node:node server/data
EXPOSE 3001
USER node
CMD ["node", "server/index.js"]
