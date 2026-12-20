#!/bin/sh
cd "$(dirname "$0")" || exit 1
[ -f .env ] || cp .env.example .env
node server.js
