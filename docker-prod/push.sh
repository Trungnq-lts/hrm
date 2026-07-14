if [ -n "$*" ]; then
	msg="$*"
fi
cd ./backend
yarn format
cd ../frontend
yarn format
cd ../
git add .
git commit -m "$msg" 
git push
