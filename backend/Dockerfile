FROM node:22-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy" node ./node_modules/prisma/build/index.js generate
RUN npm run build

EXPOSE 5000

CMD ["sh", "-c", "node ./node_modules/prisma/build/index.js db push && npm start"]
