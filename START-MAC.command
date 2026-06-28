#!/bin/bash
# ============================================================
# JEANNY FUNNEL STUDIO — Mac Launcher
# Double-click this file to start the app
# (You may need to right-click > Open the first time)
# ============================================================

# Change to the folder where this script lives
cd "$(dirname "$0")"

echo ""
echo " ============================================="
echo "  JEANNY FUNNEL STUDIO"
echo "  jeannystudio.co.nz"
echo " ============================================="
echo ""

# Check Node.js is installed
if ! command -v node &> /dev/null; then
  echo " ERROR: Node.js is not installed."
  echo " Download it from: https://nodejs.org"
  echo ""
  read -p "Press Enter to close..."
  exit 1
fi

# Check .env exists
if [ ! -f ".env" ]; then
  echo " WARNING: No .env file found."
  echo " Copy .env.example to .env and add your API key."
  echo ""
  read -p "Press Enter to close..."
  exit 1
fi

# Install packages on first run
if [ ! -d "node_modules" ]; then
  echo " Installing packages... (first run only)"
  npm install
  echo ""
fi

echo " Starting Jeanny Funnel Studio..."
echo " Open your browser at: http://localhost:3000"
echo ""
echo " Press Ctrl+C to stop the server."
echo ""

node server/index.js
