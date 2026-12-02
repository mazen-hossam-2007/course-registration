import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const STATIC_HTML_PAGES = [
  'login.html',
  'register.html',
  'student-dashboard.html',
  'courses.html',
  'course-details.html',
  'my-schedule.html',
  'admin-dashboard.html',
];

const STATIC_DIRS = ['css', 'js'];

export default defineConfig(() => {
  return {
    plugins: [
      {
        name: 'copy-vanilla-mpa-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) {
            fs.mkdirSync(distDir, {recursive: true});
          }

          for (const fileName of STATIC_HTML_PAGES) {
            const srcPath = path.resolve(__dirname, fileName);
            const destPath = path.resolve(distDir, fileName);
            if (fs.existsSync(srcPath)) {
              fs.copyFileSync(srcPath, destPath);
            }
          }

          for (const dirName of STATIC_DIRS) {
            const srcPath = path.resolve(__dirname, dirName);
            const destPath = path.resolve(distDir, dirName);
            if (fs.existsSync(srcPath)) {
              fs.cpSync(srcPath, destPath, {recursive: true, force: true});
            }
          }

          const readmeSrc = path.resolve(__dirname, 'README.md');
          if (fs.existsSync(readmeSrc)) {
            fs.copyFileSync(readmeSrc, path.resolve(distDir, 'README.md'));
          }

          const nojekyllSrc = path.resolve(__dirname, '.nojekyll');
          if (fs.existsSync(nojekyllSrc)) {
            fs.copyFileSync(nojekyllSrc, path.resolve(distDir, '.nojekyll'));
          }
        },
      },
    ],
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
