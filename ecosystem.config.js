const path = require('path');
const root = __dirname;

module.exports = {
  apps: [
    {
      name: 'isv-backend',
      script: 'server.js',
      cwd: path.join(root, 'backend'),
    },
    {
      name: 'isv-frontend',
      script: path.join(root, 'frontend', 'node_modules', 'vite', 'bin', 'vite.js'),
      cwd: path.join(root, 'frontend'),
    },
    {
      name: 'isv-tunel',
      script: 'C:\\tools\\ngrok.exe',
      interpreter: 'none',
      args: 'http --domain=xerox-baffle-saddled.ngrok-free.dev 5173',
      cwd: root,
    },
  ],
};
