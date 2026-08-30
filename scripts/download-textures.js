#!/usr/bin/env node
/**
 * AirVeil Texture Downloader
 * Downloads free NASA Blue Marble Earth textures for the 3D globe.
 * Run once with: node scripts/download-textures.js
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

const TEXTURES_DIR = path.join(__dirname, '..', 'public', 'textures');

// High-quality free textures from NASA and public sources
const TEXTURES = [
  {
    name: 'earth_daymap.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/The_Blue_Marble_%28remastered%29.jpg/2048px-The_Blue_Marble_%28remastered%29.jpg',
    description: 'Earth day texture (NASA Blue Marble)',
  },
  {
    name: 'earth_nightmap.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/The_earth_at_night.jpg/2048px-The_earth_at_night.jpg',
    description: 'Earth night lights texture',
  },
];

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(dest)) {
      console.log(`  ✓ Already exists: ${path.basename(dest)}`);
      resolve();
      return;
    }

    const file = fs.createWriteStream(dest);
    console.log(`  ↓ Downloading: ${path.basename(dest)}`);

    function tryDownload(url, redirectCount = 0) {
      if (redirectCount > 5) {
        reject(new Error('Too many redirects'));
        return;
      }

      https.get(url, { headers: { 'User-Agent': 'AirVeil/1.0' } }, (res) => {
        if (res.statusCode === 301 || res.statusCode === 302) {
          tryDownload(res.headers.location, redirectCount + 1);
          return;
        }

        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode} for ${url}`));
          return;
        }

        const total = parseInt(res.headers['content-length'] || '0');
        let downloaded = 0;

        res.on('data', (chunk) => {
          downloaded += chunk.length;
          if (total > 0) {
            const pct = Math.round((downloaded / total) * 100);
            process.stdout.write(`\r  ↓ ${path.basename(dest)}: ${pct}%`);
          }
        });

        res.pipe(file);
        file.on('finish', () => {
          console.log(`\n  ✓ Saved: ${path.basename(dest)}`);
          resolve();
        });
      }).on('error', reject);
    }

    tryDownload(url);
    file.on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function main() {
  console.log('\n🌍 AirVeil Texture Downloader\n');
  fs.mkdirSync(TEXTURES_DIR, { recursive: true });

  for (const texture of TEXTURES) {
    const dest = path.join(TEXTURES_DIR, texture.name);
    console.log(`\n${texture.description}`);
    try {
      await downloadFile(texture.url, dest);
    } catch (err) {
      console.error(`  ✗ Failed: ${err.message}`);
      console.log(`  ℹ The globe will use a fallback canvas texture instead.`);
    }
  }

  console.log('\n✅ Texture setup complete!\n');
}

main().catch(console.error);
