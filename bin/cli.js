#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { execSync } = require('child_process');

function askProjectName(defaultName) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    rl.question(`Project directory (${defaultName}): `, (answer) => {
      rl.close();
      const trimmed = answer.trim();
      resolve(trimmed || defaultName);
    });
  });
}

async function main() {
  let targetArg = process.argv[2];

  if (targetArg === '--help' || targetArg === '-h') {
    console.log('Usage: npx create-express-mvc-prisma [project-directory]');
    process.exit(0);
  }

  if (!targetArg) {
    targetArg = await askProjectName('my-app');
  }

  const templateRoot = path.resolve(__dirname, '..');
  const targetDir = path.resolve(process.cwd(), targetArg);
  const projectName = path.basename(targetDir);

  if (fs.existsSync(targetDir)) {
    const existing = fs.readdirSync(targetDir);
    if (existing.length > 0) {
      console.error(`Error: Directory "${targetArg}" already exists and is not empty.`);
      process.exit(1);
    }
  } else {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const COPY_ITEMS = [
    'src',
    'tests',
    'tsconfig.json',
    'README.md',
    '.env.example',
  ];

  const IGNORE_NAMES = new Set(['node_modules', 'dist', '.git', '.env', 'bin']);

  function copyRecursive(src, dest) {
    const stat = fs.statSync(src);
    if (stat.isDirectory()) {
      fs.mkdirSync(dest, { recursive: true });
      for (const entry of fs.readdirSync(src)) {
        if (IGNORE_NAMES.has(entry)) continue;
        copyRecursive(path.join(src, entry), path.join(dest, entry));
      }
      return;
    }
    fs.copyFileSync(src, dest);
  }

  console.log(`\nCreating "${projectName}" at ${targetDir}...`);

  for (const item of COPY_ITEMS) {
    const srcPath = path.join(templateRoot, item);
    if (fs.existsSync(srcPath)) {
      copyRecursive(srcPath, path.join(targetDir, item));
    }
  }

  // Copy prisma schema and seed only (skip local sqlite .db files)
  const prismaDest = path.join(targetDir, 'prisma');
  fs.mkdirSync(prismaDest, { recursive: true });
  for (const prismaFile of ['schema.prisma', 'seed.ts']) {
    const srcFile = path.join(templateRoot, 'prisma', prismaFile);
    if (fs.existsSync(srcFile)) {
      fs.copyFileSync(srcFile, path.join(prismaDest, prismaFile));
    }
  }

  // Create .gitignore (npm publish may strip .gitignore, so include a safe fallback)
  const gitignoreSrc = path.join(templateRoot, '.gitignore');
  const gitignoreDest = path.join(targetDir, '.gitignore');
  if (fs.existsSync(gitignoreSrc)) {
    fs.copyFileSync(gitignoreSrc, gitignoreDest);
  } else {
    fs.writeFileSync(
      gitignoreDest,
      ['node_modules/', 'dist/', 'uploads/', 'prisma/*.db', 'prisma/*.db-journal', '.env', 'coverage/'].join('\n') + '\n'
    );
  }

  // Create .env from .env.example
  const envExamplePath = path.join(targetDir, '.env.example');
  const envPath = path.join(targetDir, '.env');
  if (fs.existsSync(envExamplePath) && !fs.existsSync(envPath)) {
    fs.copyFileSync(envExamplePath, envPath);
  }

  // Customize package.json for the newly scaffolded app
  const pkgSrc = JSON.parse(fs.readFileSync(path.join(templateRoot, 'package.json'), 'utf8'));
  pkgSrc.name = projectName;
  delete pkgSrc.bin;
  delete pkgSrc.files;
  fs.writeFileSync(path.join(targetDir, 'package.json'), JSON.stringify(pkgSrc, null, 2) + '\n');

  let installed = false;
  console.log('\nInstalling dependencies...\n');
  try {
    execSync('npm install', { cwd: targetDir, stdio: 'inherit' });
    installed = true;
  } catch {
    console.warn('\nWarning: "npm install" failed. You can run it manually in the project directory.');
  }

  console.log(`\nDone! "${projectName}" is ready at ${targetDir}\n`);
  console.log('Next steps:');
  if (targetArg !== '.') {
    console.log(`  cd ${targetArg}`);
  }
  if (!installed) {
    console.log('  npm install');
  }
  console.log('  npx prisma generate');
  console.log('  npx prisma db push');
  console.log('  npm run prisma:seed');
  console.log('  npm run dev\n');
}

main();
