module.exports = {
  apps: [
    {
      name: 'trudat-cron-scheduler',
      script: './scripts/cron-scheduler.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        NEXT_PUBLIC_APP_URL: 'https://yourdomain.com',
        CRON_SECRET_KEY: process.env.CRON_SECRET_KEY
      },
      env_development: {
        NODE_ENV: 'development',
        NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        CRON_SECRET_KEY: process.env.CRON_SECRET_KEY
      },
      log_file: './logs/cron-scheduler.log',
      out_file: './logs/cron-scheduler-out.log',
      error_file: './logs/cron-scheduler-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    }
  ]
}; 