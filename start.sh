#!/bin/bash
# KRISHICONNECT – one-command start for macOS.
# Builds the React frontend and starts the Flask server on http://localhost:5001
set -e
cd "$(dirname "$0")"

echo "==> Setting up backend..."
cd backend
if [ ! -d venv ]; then
  python3 -m venv venv
fi
source venv/bin/activate
pip install -q -r requirements.txt
if [ ! -f database/krishiconnect.db ]; then
  python database/init_db.py
fi
cd ..

echo "==> Building frontend..."
cd frontend
if [ ! -d node_modules ]; then
  npm install
fi
npm run build
cd ..

echo ""
echo "==> KrishiConnect is starting at  http://localhost:5001"
echo "    Admin    : admin@krishiconnect.in    / admin123"
echo "    Farmer   : farmer@krishiconnect.in   / farmer123"
echo "    Customer : customer@krishiconnect.in / customer123"
echo "    Press Ctrl+C to stop."
echo ""
(sleep 3 && open http://localhost:5001) &
cd backend && python app.py
