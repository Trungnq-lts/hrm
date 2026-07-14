FROM node:16-alpine as build-stage
WORKDIR /app
COPY . .

COPY ./.env.docker ./.env

RUN npm install -g npm@8.6.0
RUN npm install

RUN npm run build

# production stage
FROM nginx:1.17-alpine as production-stage
COPY --from=build-stage /app/dist /usr/share/nginx/html
CMD ["nginx", "-g", "daemon off;"]
