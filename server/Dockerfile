# The API image. Build it from the repository root, because it also needs docs/openapi.yaml:
#   docker build -f server/Dockerfile -t mini-store-api .
FROM node:22-slim

ENV NODE_ENV=production
WORKDIR /app/server

# Dependencies first: this layer is rebuilt only when the package files change.
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev

COPY server/src ./src
# The API serves its own reference page at /api/docs from this file.
COPY docs/openapi.yaml /app/docs/openapi.yaml

# Run as the unprivileged user that the Node image provides.
USER node
EXPOSE 4000
CMD ["node", "src/server.js"]
