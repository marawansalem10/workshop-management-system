FROM node:20-alpine AS builder
WORKDIR /app

COPY backend/package*.json backend/
COPY frontend/package*.json frontend/

RUN npm install --prefix backend
RUN npm install --prefix frontend

COPY backend backend
COPY frontend frontend

RUN npm run build --prefix frontend

FROM node:20-alpine
WORKDIR /app

COPY --from=builder /app/backend/package*.json ./backend/
RUN npm install --omit=dev --prefix backend

COPY --from=builder /app/backend ./backend
COPY --from=builder /app/frontend/dist ./frontend/dist

ENV NODE_ENV=production
WORKDIR /app/backend

EXPOSE 5000

CMD ["node", "server.js"]

