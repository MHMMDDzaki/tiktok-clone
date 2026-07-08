# Debian-slim (not alpine) so bcrypt's native build works without musl pain.
FROM node:20-slim

WORKDIR /app

# Install deps first for layer caching
COPY package*.json ./
RUN npm ci --omit=dev

# App source
COPY . .

# Uploaded videos live here; declare it so a volume can persist them
VOLUME ["/app/public/uploads/videos"]

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "app.js"]
