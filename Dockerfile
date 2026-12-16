FROM node:22-alpine

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./

RUN npm ci --omit=dev

COPY app.js server.js ./
COPY models ./models

USER node

EXPOSE 5000

CMD ["node", "server.js"]