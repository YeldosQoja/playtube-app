FROM node:lts-krypton AS builder
WORKDIR /app

COPY package-lock.json package.json ./
RUN npm ci --cache .npm

COPY . .
RUN npm run build
RUN npm run makemigrations

FROM node:lts-krypton AS deploy
WORKDIR /app

COPY --from=builder /app/ /app/

CMD ["sh", "-c", "npm run migrate && npm run start"]