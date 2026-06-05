import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = 3000;
const polyfillPath = path.resolve(new URL('.', import.meta.url).pathname, 'patching-polyfill.js');

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === '/' || url.pathname === '/index.html') {
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Transfer-Encoding': 'chunked'
    });

    res.write(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Streaming Photo Gallery</title>
        <style>
          body {
              font-family: system-ui, sans-serif;
              max-width: 800px;
              margin: 40px auto;
              padding: 0 20px;
              background: #f9f9f9;
          }

          #status-container {
              padding: 20px;
              background: #fff;
              border-radius: 8px;
              box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
              text-align: center;
              margin-bottom: 20px;
          }

          .spinner {
              display: inline-block;
              width: 24px;
              height: 24px;
              border: 3px solid #eee;
              border-top-color: #0070f3;
              border-radius: 50%;
              animation: spin 1s linear infinite;
              margin-right: 10px;
              vertical-align: middle;
          }

          @keyframes spin {
              to { transform: rotate(360deg); }
          }

          .gallery {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 16px;
              opacity: 0;
              animation: fadeIn 0.5s ease forwards;
              animation-fill-mode: forwards;
          }

          .photo-card {
              background: white;
              padding: 10px;
              border-radius: 8px;
              box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
          }

          .photo-card img {
              width: 100%;
              height: 150px;
              object-fit: cover;
              border-radius: 4px;
              background: #eee;
          }

          .skeleton-img {
            width: 100%;
            height: 150px;
            background: #e0e0e0;
            border-radius: 4px;
          }

          .skeleton-text {
            height: 16px;
            background: #e0e0e0;
            margin-top: 12px;
            border-radius: 4px;
            width: 70%;
          }

          @keyframes fadeIn {
              to { opacity: 1; }
          }

          .pulse {
            animation: pulse 1.5s infinite ease-in-out;
          }

          @keyframes pulse {
            0% { opacity: 0.6; }
            50% { opacity: 1; }
            100% { opacity: 0.6; }
          }

          .hidden {
              display: none !important;
          }
        </style>
        <script src="/patching-polyfill.js" async></script>
      </head>
      <body>
        <h1>My Streamed Album</h1>

        <div id="status-container">
        <?start name="status">
          <div class="spinner"></div>
          <span id="status-text">Fetching your photos...</span>
        <?end>
        </div>

        <div class="gallery">
          <div class="photo-card">
          <?start name="photo1">
            <div class="skeleton-img pulse"></div>
            <div class="skeleton-text pulse"></div>
          <?end>
          </div>
          <div class="photo-card">
          <?start name="photo2">
            <div class="skeleton-img pulse"></div>
            <div class="skeleton-text pulse"></div>
          <?end>
          </div>
          <div class="photo-card">
          <?start name="photo3">
            <div class="skeleton-img pulse"></div>
            <div class="skeleton-text pulse"></div>
          <?end>
          </div>
          <div class="photo-card">
          <?start name="photo4">
            <div class="skeleton-img pulse"></div>
            <div class="skeleton-text pulse"></div>
          <?end>
          </div>
        </div>
    `);

    const writeChunk = (chunk) => {
      if (!res.destroyed) {
        res.write(chunk);
      }
    };

    setTimeout(() => {
      writeChunk(`
        <template for="photo1">
          <img src="https://picsum.photos/id/10/300/200" alt="Landscape">
          <p>Forest & Mountain</p>
        </template>
      `);
    }, 10000);

    setTimeout(() => {
      writeChunk(`
        <template for="photo3">
          <img src="https://picsum.photos/id/16/300/200" alt="Ocean">
          <p>Rocky Pier</p>
        </template>
      `);
    }, 15000);

    setTimeout(() => {
      writeChunk(`
        <template for="photo2">
          <img src="https://picsum.photos/id/28/300/200" alt="Forest">
          <p>Pine Trees</p>
        </template>
      `);
    }, 20000);

    setTimeout(() => {
      writeChunk(`
        <template for="photo4">
          <img src="https://picsum.photos/id/25/300/200" alt="Plant">
          <p>Green Leaves</p>
        </template>

        <template for="status">
          Loading complete
        </template>
      </body>
      </html>
      `);
      if (!res.destroyed) {
        res.end();
      }
    }, 25000);

  } else if (url.pathname === '/patching-polyfill.js') {
    fs.readFile(polyfillPath, 'utf8', (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
      res.end(data);
    });
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});