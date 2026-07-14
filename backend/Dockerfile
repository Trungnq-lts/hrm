FROM node:16-alpine3.14 AS development

WORKDIR /usr/src/app

COPY package*.json ./

# RUN npm 
RUN npm install glob rimraf

RUN npm install --only=development

COPY . .

RUN rm -rf dist

RUN npm run build

RUN ls -a

FROM node:16-alpine3.14 as production

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}


RUN apk add --no-cache openssl

ENV DOCKERIZE_VERSION v0.6.1
RUN wget https://github.com/jwilder/dockerize/releases/download/$DOCKERIZE_VERSION/dockerize-alpine-linux-amd64-$DOCKERIZE_VERSION.tar.gz \
  && tar -C /usr/local/bin -xzvf dockerize-alpine-linux-amd64-$DOCKERIZE_VERSION.tar.gz \
  && rm dockerize-alpine-linux-amd64-$DOCKERIZE_VERSION.tar.gz

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install --only=production

RUN npm install -g ts-node
# COPY . .

COPY ./docker-entrypoint.sh ./
COPY --from=development /usr/src/app/dist ./dist

RUN ["chmod", "+x", "/usr/src/app/docker-entrypoint.sh"]
ENTRYPOINT ["sh", "./docker-entrypoint.sh"]

EXPOSE 3000
