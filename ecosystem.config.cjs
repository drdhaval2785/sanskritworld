// PM2 process config for sanskritworld-next
// Use: pm2 start ecosystem.config.cjs --env production
//      pm2 reload sanskritworld
//      pm2 logs sanskritworld
//
// .cjs extension is required because the project's package.json declares
// "type": "module" — PM2 expects CommonJS for the ecosystem file.

module.exports = {
  apps: [
    {
      name: 'sanskritworld',
      cwd: __dirname,
      // Run pnpm's "start" script which already wires NODE_OPTIONS via cross-env
      script: 'pnpm',
      args: 'start',
      // Single instance — switch to 'cluster' + instances:'max' only if Payload is
      // configured for it (it works, but local file uploads & some plugins need care).
      exec_mode: 'fork',
      instances: 1,
      // Restart policy
      autorestart: true,
      max_restarts: 10,
      min_uptime: '30s',
      restart_delay: 2000,
      // Auto-restart if memory exceeds threshold (PDF processing can spike)
      max_memory_restart: '1500M',
      // Logs
      out_file: './logs/pm2-out.log',
      error_file: './logs/pm2-err.log',
      merge_logs: true,
      time: true,
      env: {
        NODE_ENV: 'production',
        PORT: 5007,
      },
    },
  ],
}
