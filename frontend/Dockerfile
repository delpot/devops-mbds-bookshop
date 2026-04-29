# Stage 1 : build de l'application React
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json .
RUN npm install
COPY public/ public/
COPY src/ src/
RUN npm run build

# Stage 2 : serveur nginx avec les fichiers statiques
FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
