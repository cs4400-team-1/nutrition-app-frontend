FROM node:24-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
ARG VITE_COGNITO_USER_POOL_ID
ARG VITE_COGNITO_CLIENT_ID
ARG VITE_API_BASE_URL=""
ENV VITE_COGNITO_USER_POOL_ID=$VITE_COGNITO_USER_POOL_ID
ENV VITE_COGNITO_CLIENT_ID=$VITE_COGNITO_CLIENT_ID
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build

FROM node:24-alpine AS backend-build
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci
COPY backend/ ./
RUN npx prisma generate
RUN npm run build

FROM node:24-alpine
WORKDIR /app
RUN apk add --no-cache curl && \
    SUB="truststore.pki.rds" && \
    DOM="amazonaws.com" && \
    curl -fsSL "https://${SUB}.${DOM}/global/global-bundle.pem" -o /etc/ssl/certs/aws-rds.pem && \
    grep -q "BEGIN CERTIFICATE" /etc/ssl/certs/aws-rds.pem
ENV NODE_EXTRA_CA_CERTS=/etc/ssl/certs/aws-rds.pem
COPY backend/package*.json ./
RUN npm ci --omit=dev
COPY --from=backend-build /app/dist ./dist
COPY --from=backend-build /app/generated ./generated
COPY --from=backend-build /app/prisma ./prisma
COPY --from=backend-build /app/prisma.config.ts ./prisma.config.ts
COPY --from=frontend-build /app/frontend/dist ./public

ENV NODE_ENV=production
ENV PORT=5000
EXPOSE 5000
USER node
CMD ["npm", "start"]
