# Konteks build = folder induk (typewarrior-rpg), karena game meminjam ../perabot-kombat-3d/src.
#   docker build -f contoh-dungeon/Dockerfile -t typewarrior .
FROM node:24-alpine AS build
WORKDIR /app/contoh-dungeon
COPY contoh-dungeon/package.json contoh-dungeon/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY perabot-kombat-3d/src /app/perabot-kombat-3d/src
COPY contoh-dungeon/*.html contoh-dungeon/vite.config.js ./
COPY contoh-dungeon/src ./src
COPY contoh-dungeon/public ./public
RUN npm run build
# Versi .gz dibuat sekali di sini, jadi server tidak perlu mengompres saat melayani (gzip_static).
RUN find dist -type f \( -name '*.html' -o -name '*.js' -o -name '*.css' -o -name '*.json' -o -name '*.glb' \) -exec gzip -9 -k {} +

FROM nginx:1.29-alpine
COPY contoh-dungeon/docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/contoh-dungeon/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1/sehat || exit 1
