FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build --legacy-peer-deps

EXPOSE 3000
CMD ["npm", "start"]
