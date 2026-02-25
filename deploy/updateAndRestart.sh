#!/bin/bash

# any future command that fails will exit the script
set -e

cd ~/pms-web
sudo git stash
sudo git pull
sudo npm install
sudo pm2 restart pms-web --update-env