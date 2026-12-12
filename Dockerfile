FROM node:22-bookworm-slim

LABEL maintainer="Jean Henry <jean.henry0201contato@gmail.com>"

WORKDIR /application

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY public ./public
COPY server ./server

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "server/src/server.js"]