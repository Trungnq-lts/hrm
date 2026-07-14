git pull
nvm install 16
nvm use 16
node -v
cd ./backend
yarn
rm -rf dist
yarn build
pm2 restart backend
cd ../frontend
yarn
yarn build
