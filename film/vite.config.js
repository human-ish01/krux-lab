import { defineConfig } from 'vite';
import http from 'node:http';

// Hand Lab: a phone camera app over Wi-Fi (e.g. DroidCam at http://PHONE-IP:4747/video) sends an
// MJPEG stream from another address, and the browser will not let the page read the pixels of a
// picture from another address. This dev-server route passes the stream through this server, so
// the page sees it as its own. Only private network addresses are allowed.
const PRIVATE = /^(10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/;
function phoneCam() {
  const route = (req, res, next) => {
    if (!req.url.startsWith('/phonecam')) return next();
    const q = new URL(req.url, 'http://x').searchParams;
    const ip = q.get('ip') || '';
    const port = parseInt(q.get('port') || '4747', 10);
    const path = (q.get('path') || '/video').replace(/[^\w\/.?=&-]/g, '');
    if (!PRIVATE.test(ip) || !(port > 0 && port < 65536)) {
      res.statusCode = 400;
      return res.end('Only a phone on your own network (10.x, 172.16-31.x, 192.168.x) is allowed.');
    }
    const up = http.get({ host: ip, port, path, timeout: 5000 }, (r) => {
      // DroidCam answers with a small web page instead of video when another program
      // (such as its own PC app) is already using the phone's camera.
      if (/text\/html/.test(r.headers['content-type'] || '')) {
        let body = '';
        r.on('data', (c) => (body += c));
        r.on('end', () => {
          res.statusCode = 409;
          res.end(/busy/i.test(body) ? 'BUSY' : 'NOT_VIDEO');
        });
        return;
      }
      res.writeHead(r.statusCode || 502, { 'content-type': r.headers['content-type'] || 'application/octet-stream', 'cache-control': 'no-store' });
      r.pipe(res);
      req.on('close', () => up.destroy());
    });
    up.on('timeout', () => up.destroy(new Error('timeout')));
    up.on('error', (e) => {
      if (!res.headersSent) res.statusCode = 502;
      res.end(`Could not reach the phone at ${ip}:${port}: ${e.message}`);
    });
  };
  return {
    name: 'phone-cam',
    configureServer(server) {
      server.middlewares.use(route);
    },
    configurePreviewServer(server) {
      server.middlewares.use(route);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [phoneCam()],
  optimizeDeps: {
    // The MuJoCo package loads its own .wasm next to its .js; don't pre-bundle it.
    exclude: ['@mujoco/mujoco', 'onnxruntime-web', '@mediapipe/tasks-vision'],
  },
  build: {
    target: 'es2022',
    // Two pages: the film (index.html) and the Hand Lab (lab.html).
    rolldownOptions: { input: { film: 'index.html', lab: 'lab.html' } },
    chunkSizeWarningLimit: 4000,
  },
  // No live reload: a viewer mid-film should never be thrown back to the start
  // of a chapter because a file was saved. Refresh by hand to see changes.
  server: { port: 5199, strictPort: true, hmr: false },
});
