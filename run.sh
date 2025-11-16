#!/bin/sh
PORT=8000
start konsole -e "php -S 127.0.0.1:$PORT"
start x-www-browser http://127.0.0.1:$PORT/

