import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const width = 1600;
const height = 900;
const scenarios = [
  { label: "Normal month", before: 88.3, after: 46.9, drop: "47% lower" },
  { label: "End-of-term crunch", before: 130.5, after: 48.6, drop: "63% lower" },
  { label: "30% locked", before: 88.3, after: 50.8, drop: "42% lower" },
];
const max = 140;
const chartTop = 190;
const chartBottom = 700;
const chartHeight = chartBottom - chartTop;
const barWidth = 90;
const groupWidth = 390;
const xStart = 270;
const y = (value: number) => chartBottom - (value / max) * chartHeight;
const esc = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const grid = Array.from({ length: 8 }, (_, i) => {
  const value = i * 20;
  const yy = y(value);
  return `<line x1="150" y1="${yy}" x2="1460" y2="${yy}" stroke="#CBD5E1" stroke-width="2"/><text x="125" y="${yy + 7}" text-anchor="end" font-size="22" fill="#0F172A">${value}</text>`;
}).join("\n");

const groups = scenarios.map((scenario, index) => {
  const center = xStart + index * groupWidth;
  const beforeX = center - barWidth - 12;
  const afterX = center + 12;
  const beforeY = y(scenario.before);
  const afterY = y(scenario.after);
  return `
    <rect x="${beforeX}" y="${beforeY}" width="${barWidth}" height="${chartBottom - beforeY}" rx="10" fill="#991B1B"/>
    <rect x="${afterX}" y="${afterY}" width="${barWidth}" height="${chartBottom - afterY}" rx="10" fill="#065F46"/>
    <text x="${beforeX + barWidth / 2}" y="${beforeY - 14}" text-anchor="middle" font-size="24" font-weight="700" fill="#991B1B">${scenario.before}</text>
    <text x="${afterX + barWidth / 2}" y="${afterY - 14}" text-anchor="middle" font-size="24" font-weight="700" fill="#065F46">${scenario.after}</text>
    <text x="${center}" y="750" text-anchor="middle" font-size="25" font-weight="700" fill="#0F172A">${esc(scenario.label)}</text>
    <text x="${center}" y="785" text-anchor="middle" font-size="23" fill="#0F172A">${scenario.drop}</text>`;
}).join("\n");

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <style>text { font-family: Inter, system-ui, sans-serif; }</style>
  <rect width="1600" height="900" fill="#FFFFFF"/>
  <text x="80" y="75" font-family="Inter, system-ui, sans-serif" font-size="42" font-weight="800" fill="#0F172A">Simulated results (500 fictional classes per scenario)</text>
  <text x="80" y="120" font-family="Inter, system-ui, sans-serif" font-size="25" fill="#475569">Mean load score before and after Clearweek optimization</text>
  ${grid}
  <line x1="150" y1="${chartBottom}" x2="1460" y2="${chartBottom}" stroke="#0F172A" stroke-width="3"/>
  ${groups}
  <rect x="1130" y="95" width="24" height="24" rx="4" fill="#991B1B"/><text x="1170" y="117" font-family="Inter, system-ui, sans-serif" font-size="23" fill="#0F172A">Before</text>
  <rect x="1270" y="95" width="24" height="24" rx="4" fill="#065F46"/><text x="1310" y="117" font-family="Inter, system-ui, sans-serif" font-size="23" fill="#0F172A">After</text>
  <text x="80" y="855" font-family="Inter, system-ui, sans-serif" font-size="24" font-weight="700" fill="#0F172A">Lower is calmer. Simulated - seed 42</text>
</svg>`;

const root = resolve(process.cwd());
const imgDir = resolve(root, "docs/img");
const htmlPath = "/tmp/clearweek-results.html";
const pngPath = resolve(imgDir, "results.png");
mkdirSync(imgDir, { recursive: true });
writeFileSync(htmlPath, `<html><body style="margin:0">${svg}</body></html>`);
execFileSync("chromium", ["--headless", "--no-sandbox", "--disable-gpu", `--window-size=${width},${height}`, `--screenshot=${pngPath}`, `file://${htmlPath}`], { stdio: "inherit" });
console.log(`Wrote ${pngPath}`);
