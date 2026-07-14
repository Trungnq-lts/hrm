#!/bin/bash
# docker-entrypoint.sh for node.js

echo "wait db server"
dockerize -wait tcp://mydb:3306 -timeout 20s


echo "start migrate"
npm run migrate:docker:up
# npm run ts-node ./node_modules/typeorm/cli.js migration:run -d ./typeorm/ormconfig.json

echo "Run server"
node ./dist/main.js
