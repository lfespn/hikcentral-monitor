HikCentral Access Control Dashboard - Deployment Guide
This guide details how to set up and run the Access Control Dashboard.

1. Prerequisites
Since your environment does not currently have Node.js installed, you must install it first.

Download Node.js: Go to nodejs.org and download the "LTS" (Long Term Support) version for Windows.
Install: Run the installer. Ensure "Add to PATH" is selected during installation.
Verify: Open a new PowerShell/Command Prompt window and run:
powershell
node --version
npm --version
You should see version numbers (e.g., v20.x.x).
2. Project Structure
The project is located at: C:\Users\Admin\.gemini\antigravity\scratch\hikcentral-monitor

text
hikcentral-monitor/
├── backend/                # Node.js Server (API Proxy & Signatures)
│   ├── .env                # Configuration File (AppKey, Secret)
│   ├── hikcentral.js       # HikCentral Signature Logic
│   ├── server.js           # Main Server Entry Point
│   └── package.json        # Dependencies
│
└── frontend/               # React Dashboard (UI)
    ├── src/                # Source Code
    │   ├── App.jsx         # Main Dashboard Logic
    │   └── components/     # UI Components
    ├── vite.config.js      # Proxy Configuration
    └── package.json        # Dependencies
3. Installation Steps
Backend Setup
Open a terminal in the backend folder:
powershell
cd C:\Users\Admin\.gemini\antigravity\scratch\hikcentral-monitor\backend
Install dependencies:
powershell
npm install
Configure Environment:
Open the .env file in a text editor.
Update HIK_APP_KEY, HIK_APP_SECRET, and HIK_BASE_URL with your actual HikCentral credentials and IP.
Frontend Setup
Open a new terminal in the frontend folder:
powershell
cd C:\Users\Admin\.gemini\antigravity\scratch\hikcentral-monitor\frontend
Install dependencies:
powershell
npm install
4. Running the Application
You need to run both the backend and frontend simultaneously.

Start Backend: In the backend terminal, run:

powershell
npm start
You should see: Server running on http://localhost:3000

Start Frontend: In the frontend terminal, run:

powershell
npm run dev
You should see a local URL (e.g., http://localhost:5173).

Access Dashboard: Open the frontend URL in your browser.

5. Troubleshooting
API Errors: Check the backend terminal. If you see "Signature Mismatch", double-check your AppKey/Secret.
Network: Ensure the machine running this code can ping the HikCentral server 192.168.1.x.
SSL: The backend is configured to ignore self-signed certificate errors (rejectUnauthorized: false).
