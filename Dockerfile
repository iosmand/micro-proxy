FROM node:alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production && npm cache clean --force

COPY index.js ./
RUN rm -f package*.json

EXPOSE 3000

CMD ["node", "index.js"]