# Konteks build = folder induk (typewarrior-rpg), karena aturan skor dipakai bersama game.
#   docker build -f papan-skor/Dockerfile -t papan-skor .
FROM node:24-alpine
WORKDIR /app/papan-skor
COPY papan-skor/package.json papan-skor/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY contoh-dungeon/package.json /app/contoh-dungeon/package.json
COPY contoh-dungeon/src/aturanakhir.js /app/contoh-dungeon/src/aturanakhir.js
COPY papan-skor/*.js ./
USER node
ENV PORT=3000
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:3000/api/sehat || exit 1
CMD ["node", "server.js"]
