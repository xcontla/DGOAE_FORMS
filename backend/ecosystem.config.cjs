// pm2 start ecosystem.config.cjs
// `interpreter` permite usar Node 24 solo para este backend aunque el servidor
// tenga otra versión por defecto (ajusta la ruta a tu instalación de nvm).
module.exports = {
  apps: [
    {
      name: "dgoae-forms-api",
      script: "src/server.js",
      cwd: __dirname,
      interpreter: process.env.NODE24_BIN || "node",
      env: { NODE_ENV: "production" },
      max_memory_restart: "300M",
    },
  ],
};
