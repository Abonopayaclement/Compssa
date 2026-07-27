import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Users,
  Award,
  Calendar,
  ArrowRight,
  Activity,
  ShieldCheck,
  Compass,
  Target,
  Clock,
  MapPin,
  Building,
  GraduationCap,
  Server,
  Code
} from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import { publicContentService } from '../services/publicContentService';

const AVAILABLE_SHAPES = [
  'Desktop Computer', 'Laptop', 'Mouse', 'Keyboard', 'CPU Chip',
  'Motherboard', 'Monitor', 'Database', 'Server Rack', 'Network Topology',
  'Circuit Board', 'Wi-Fi Symbol', 'AI Brain', 'Cloud Computing', 'Binary 1010',
  'HTML </> Symbol', 'React Logo', 'JavaScript Logo', 'Python Logo', 'C++ Logo',
  'Git Branch', 'Robot Head', 'Shield (Cybersecurity)', 'Graduation Cap', 'COMPSSA Logo'
];

const generateShapePoints = (shapeName, count = 350) => {
  const points = [];
  const addPoint = (x, y) => points.push({ x, y });

  switch (shapeName) {
    case 'Desktop Computer':
    case 'Monitor': {
      const w = 260, h = 160, centerY = -45;
      const screenC = Math.floor(count * 0.55);
      for (let i = 0; i < screenC; i++) {
        const p = i / screenC;
        if (p < 0.25) addPoint(-w / 2 + (p / 0.25) * w, centerY - h / 2);
        else if (p < 0.5) addPoint(w / 2, centerY - h / 2 + ((p - 0.25) / 0.25) * h);
        else if (p < 0.75) addPoint(w / 2 - ((p - 0.5) / 0.25) * w, centerY + h / 2);
        else addPoint(-w / 2, centerY + h / 2 - ((p - 0.75) / 0.25) * h);
      }
      const neckC = Math.floor(count * 0.2);
      for (let i = 0; i < neckC; i++) {
        const p = i / neckC;
        if (p < 0.5) addPoint(-25, centerY + h / 2 + p * 2 * 45);
        else addPoint(25, centerY + h / 2 + (p - 0.5) * 2 * 45);
      }
      const baseC = count - points.length;
      for (let i = 0; i < baseC; i++) {
        addPoint(-75 + (i / baseC) * 150, centerY + h / 2 + 45);
      }
      break;
    }
    case 'Laptop': {
      const w = 230, h = 140, centerY = -40;
      const screenC = Math.floor(count * 0.5);
      for (let i = 0; i < screenC; i++) {
        const p = i / screenC;
        if (p < 0.25) addPoint(-w / 2 + (p / 0.25) * w, centerY - h / 2);
        else if (p < 0.5) addPoint(w / 2, centerY - h / 2 + ((p - 0.25) / 0.25) * h);
        else if (p < 0.75) addPoint(w / 2 - ((p - 0.5) / 0.25) * w, centerY + h / 2);
        else addPoint(-w / 2, centerY + h / 2 - ((p - 0.75) / 0.25) * h);
      }
      const baseW = 280;
      const baseC = Math.floor(count * 0.35);
      for (let i = 0; i < baseC; i++) {
        const p = i / baseC;
        if (p < 0.8) {
          addPoint(-baseW / 2 + (p / 0.8) * baseW, centerY + h / 2 + 20);
        } else {
          addPoint(-baseW / 2 + ((p - 0.8) / 0.2) * (baseW / 2 - 115), centerY + h / 2 + ((p - 0.8) / 0.2) * 20);
        }
      }
      const trackC = count - points.length;
      for (let i = 0; i < trackC; i++) {
        const p = i / trackC;
        const tw = 50, th = 25;
        if (p < 0.25) addPoint(-tw / 2 + (p / 0.25) * tw, centerY + h / 2 + 30);
        else if (p < 0.5) addPoint(tw / 2, centerY + h / 2 + 30 + ((p - 0.25) / 0.25) * th);
        else if (p < 0.75) addPoint(tw / 2 - ((p - 0.5) / 0.25) * tw, centerY + h / 2 + 30 + th);
        else addPoint(-tw / 2, centerY + h / 2 + 30 + th - ((p - 0.75) / 0.25) * th);
      }
      break;
    }
    case 'Motherboard':
    case 'CPU Chip': {
      const w = 90;
      const centerC = Math.floor(count * 0.3);
      for (let i = 0; i < centerC; i++) {
        const p = i / centerC;
        if (p < 0.25) addPoint(-w / 2 + (p / 0.25) * w, -w / 2);
        else if (p < 0.5) addPoint(w / 2, -w / 2 + ((p - 0.25) / 0.25) * w);
        else if (p < 0.75) addPoint(w / 2 - ((p - 0.5) / 0.25) * w, w / 2);
        else addPoint(-w / 2, w / 2 - ((p - 0.75) / 0.25) * w);
      }
      const w2 = 140;
      const outerC = Math.floor(count * 0.4);
      for (let i = 0; i < outerC; i++) {
        const p = i / outerC;
        if (p < 0.25) addPoint(-w2 / 2 + (p / 0.25) * w2, -w2 / 2);
        else if (p < 0.5) addPoint(w2 / 2, -w2 / 2 + ((p - 0.25) / 0.25) * w2);
        else if (p < 0.75) addPoint(w2 / 2 - ((p - 0.5) / 0.25) * w2, w2 / 2);
        else addPoint(-w2 / 2, w2 / 2 - ((p - 0.75) / 0.25) * w2);
      }
      const pinC = count - points.length;
      for (let i = 0; i < pinC; i++) {
        const p = i / pinC;
        const side = Math.floor(p * 4);
        const pinIdx = Math.floor((p * 4 - side) * 8);
        const offset = -w2 / 2 + 20 + pinIdx * 14;
        const length = 18;
        if (side === 0) addPoint(offset, -w2 / 2 - length);
        else if (side === 1) addPoint(offset, w2 / 2 + length);
        else if (side === 2) addPoint(-w2 / 2 - length, offset);
        else addPoint(w2 / 2 + length, offset);
      }
      break;
    }
    case 'Database Cylinder':
    case 'Database': {
      const rX = 75, rY = 25;
      const seg = Math.floor(count * 0.22);
      for (let i = 0; i < seg; i++) {
        const angle = (i / seg) * Math.PI * 2;
        addPoint(rX * Math.cos(angle), -70 + rY * Math.sin(angle));
      }
      for (let i = 0; i < seg; i++) {
        const angle = (i / seg) * Math.PI;
        addPoint(rX * Math.cos(angle), -20 + rY * Math.sin(angle));
      }
      for (let i = 0; i < seg; i++) {
        const angle = (i / seg) * Math.PI;
        addPoint(rX * Math.cos(angle), 30 + rY * Math.sin(angle));
      }
      for (let i = 0; i < seg; i++) {
        const angle = (i / seg) * Math.PI;
        addPoint(rX * Math.cos(angle), 80 + rY * Math.sin(angle));
      }
      const remaining = count - points.length;
      for (let i = 0; i < remaining; i++) {
        const p = i / remaining;
        if (p < 0.5) addPoint(-rX, -70 + (p / 0.5) * 150);
        else addPoint(rX, -70 + ((p - 0.5) / 0.5) * 150);
      }
      break;
    }
    case 'Server Rack': {
      const w = 150, h = 220;
      const shellC = Math.floor(count * 0.45);
      for (let i = 0; i < shellC; i++) {
        const p = i / shellC;
        if (p < 0.25) addPoint(-w / 2 + (p / 0.25) * w, -h / 2);
        else if (p < 0.5) addPoint(w / 2, -h / 2 + ((p - 0.25) / 0.25) * h);
        else if (p < 0.75) addPoint(w / 2 - ((p - 0.5) / 0.25) * w, h / 2);
        else addPoint(-w / 2, h / 2 - ((p - 0.75) / 0.25) * h);
      }
      const bays = 3;
      const ptsPerBay = Math.floor((count - points.length) / bays);
      for (let b = 0; b < bays; b++) {
        const bayY = -70 + b * 60;
        const bw = w - 30, bh = 30;
        for (let i = 0; i < ptsPerBay; i++) {
          const p = i / ptsPerBay;
          if (p < 0.25) addPoint(-bw / 2 + (p / 0.25) * bw, bayY - bh / 2);
          else if (p < 0.5) addPoint(bw / 2, bayY - bh / 2 + ((p - 0.25) / 0.25) * bh);
          else if (p < 0.75) addPoint(bw / 2 - ((p - 0.5) / 0.25) * bw, bayY + bh / 2);
          else addPoint(-bw / 2, bayY + bh / 2 - ((p - 0.75) / 0.25) * bh);

          if (i === 0) {
            addPoint(-bw / 2 + 10, bayY);
          }
        }
      }
      break;
    }
    case 'React Atom':
    case 'React Logo': {
      const numRotations = 3;
      const ptsPerEllipse = Math.floor((count - 60) / numRotations);
      for (let r = 0; r < numRotations; r++) {
        const rot = (r * 60 * Math.PI) / 180;
        const a = 150, b = 50;
        for (let i = 0; i < ptsPerEllipse; i++) {
          const angle = (i / ptsPerEllipse) * Math.PI * 2;
          const x = a * Math.cos(angle);
          const y = b * Math.sin(angle);
          const rx = x * Math.cos(rot) - y * Math.sin(rot);
          const ry = x * Math.sin(rot) + y * Math.cos(rot);
          addPoint(rx, ry);
        }
      }
      const nucleusC = count - points.length;
      for (let i = 0; i < nucleusC; i++) {
        const angle = (i / nucleusC) * Math.PI * 2;
        addPoint(20 * Math.cos(angle), 20 * Math.sin(angle));
      }
      break;
    }
    case 'HTML </> Symbol': {
      const segment = Math.floor(count / 3);
      for (let i = 0; i < segment; i++) {
        const p = i / segment;
        if (p < 0.5) addPoint(-45 - p * 2 * 50, -60 + p * 2 * 60);
        else addPoint(-95 + (p - 0.5) * 2 * 50, (p - 0.5) * 2 * 60);
      }
      for (let i = 0; i < segment; i++) {
        const p = i / segment;
        addPoint(20 - p * 40, -80 + p * 160);
      }
      const rem = count - points.length;
      for (let i = 0; i < rem; i++) {
        const p = i / rem;
        if (p < 0.5) addPoint(45 + p * 2 * 50, -60 + p * 2 * 60);
        else addPoint(95 - (p - 0.5) * 2 * 50, (p - 0.5) * 2 * 60);
      }
      break;
    }
    case 'Shield (Cybersecurity)':
    case 'Shield (Cyber Security style)': {
      const w = 150;
      const topSeg = Math.floor(count * 0.25);
      const sideSeg = Math.floor(count * 0.25);
      for (let i = 0; i < topSeg; i++) {
        const p = i / topSeg;
        addPoint(-w / 2 + p * w, -60);
      }
      for (let i = 0; i < sideSeg; i++) {
        const p = i / sideSeg;
        addPoint(-w / 2, -60 + p * 60);
      }
      for (let i = 0; i < sideSeg; i++) {
        const p = i / sideSeg;
        addPoint(w / 2, -60 + p * 60);
      }
      const remaining = count - points.length;
      for (let i = 0; i < remaining; i++) {
        const p = i / remaining;
        if (p < 0.5) {
          const t = p / 0.5;
          addPoint(-w / 2 + t * (w / 2), 0 + t * 100);
        } else {
          const t = (p - 0.5) / 0.5;
          addPoint(0 + t * (w / 2), 100 - t * 100);
        }
      }
      break;
    }
    case 'Graduation Cap': {
      const topC = Math.floor(count * 0.45);
      for (let i = 0; i < topC; i++) {
        const p = i / topC;
        if (p < 0.25) addPoint(-110 + p * 4 * 110, -40 - p * 4 * 30);
        else if (p < 0.5) addPoint(0 + (p - 0.25) * 4 * 110, -70 + (p - 0.25) * 4 * 30);
        else if (p < 0.75) addPoint(110 - (p - 0.5) * 4 * 110, -40 + (p - 0.5) * 4 * 30);
        else addPoint(0 - (p - 0.75) * 4 * 110, -10 - (p - 0.75) * 4 * 30);
      }
      const baseC = Math.floor(count * 0.35);
      for (let i = 0; i < baseC; i++) {
        const p = i / baseC;
        addPoint(-60 + p * 120, -10 + Math.sin(p * Math.PI) * 35);
      }
      const tasselC = count - points.length;
      for (let i = 0; i < tasselC; i++) {
        const p = i / tasselC;
        if (p < 0.5) addPoint(-110 + p * 2 * 50, -40 + p * 2 * 30);
        else addPoint(-60, -10 + (p - 0.5) * 2 * 35);
      }
      break;
    }
    case 'COMPSSA Logo':
    case 'COMPSSA text': {
      const numCircles = 2;
      const ptsPerCircle = Math.floor((count - 140) / numCircles);
      for (let r = 0; r < numCircles; r++) {
        const radius = 100 + r * 30;
        for (let i = 0; i < ptsPerCircle; i++) {
          const angle = (i / ptsPerCircle) * Math.PI * 2;
          addPoint(radius * Math.cos(angle), radius * Math.sin(angle));
        }
      }
      const letters = ['C', 'O', 'M', 'P', 'S', 'A'];
      const letterCount = letters.length;
      const ptsPerLetter = Math.floor(140 / letterCount);
      letters.forEach((char, idx) => {
        const startX = -80 + (idx / letterCount) * 160 + 10;
        for (let i = 0; i < ptsPerLetter; i++) {
          const p = i / ptsPerLetter;
          let rx = 0, ry = 0;
          if (char === 'C') {
            const angle = Math.PI * 0.5 + p * Math.PI * 1.0;
            rx = 12 * Math.cos(angle);
            ry = 12 * Math.sin(angle);
          } else if (char === 'O') {
            const angle = p * Math.PI * 2;
            rx = 12 * Math.cos(angle);
            ry = 18 * Math.sin(angle);
          } else if (char === 'M') {
            if (p < 0.3) { rx = -12; ry = 15 - (p / 0.3) * 30; }
            else if (p < 0.5) { rx = -12 + ((p - 0.3) / 0.2) * 12; ry = -15 + ((p - 0.3) / 0.2) * 15; }
            else if (p < 0.7) { rx = 0 + ((p - 0.5) / 0.2) * 12; ry = 0 - ((p - 0.5) / 0.2) * 15; }
            else { rx = 12; ry = -15 + ((p - 0.7) / 0.3) * 30; }
          } else if (char === 'P') {
            if (p < 0.5) { rx = -12; ry = 15 - (p / 0.5) * 30; }
            else {
              const angle = -Math.PI / 2 + ((p - 0.5) / 0.5) * Math.PI;
              rx = -12 + 12 * Math.cos(angle);
              ry = -7 + 7 * Math.sin(angle);
            }
          } else if (char === 'S') {
            const angle = Math.PI * 0.5 + p * Math.PI * 2.5;
            rx = 10 * Math.cos(angle);
            ry = -12 + p * 24;
          } else {
            if (p < 0.4) { rx = -12 + (p / 0.4) * 12; ry = 15 - (p / 0.4) * 30; }
            else if (p < 0.8) { rx = 0 + ((p - 0.8) / 0.4) * 12; ry = -15 + ((p - 0.8) / 0.4) * 30; }
            else { rx = -8 + ((p - 0.8) / 0.2) * 16; ry = 3; }
          }
          addPoint(startX + rx, ry);
        }
      });
      break;
    }
    case 'AI Brain': {
      const lobeC = Math.floor(count * 0.4);
      for (let i = 0; i < lobeC; i++) {
        const angle = Math.PI * 0.5 + (i / lobeC) * Math.PI;
        addPoint(60 * Math.cos(angle) - 10, 80 * Math.sin(angle));
      }
      for (let i = 0; i < lobeC; i++) {
        const angle = -Math.PI * 0.5 + (i / lobeC) * Math.PI;
        addPoint(60 * Math.cos(angle) + 10, 80 * Math.sin(angle));
      }
      const rem = count - points.length;
      for (let i = 0; i < rem; i++) {
        addPoint(-5 + (i / rem) * 10, -75 + (i / rem) * 150);
      }
      break;
    }
    case 'Cloud Computing':
    case 'Cloud Computing Icon': {
      for (let i = 0; i < count; i++) {
        const p = i / count;
        if (p < 0.3) {
          const angle = p / 0.3 * Math.PI * 2;
          addPoint(-50 + 35 * Math.cos(angle), 15 + 35 * Math.sin(angle));
        } else if (p < 0.7) {
          const angle = (p - 0.3) / 0.4 * Math.PI * 2;
          addPoint(0 + 55 * Math.cos(angle), -20 + 55 * Math.sin(angle));
        } else {
          const angle = (p - 0.7) / 0.3 * Math.PI * 2;
          addPoint(50 + 35 * Math.cos(angle), 15 + 35 * Math.sin(angle));
        }
      }
      break;
    }
    case 'Keyboard': {
      const w = 240, h = 80;
      const border = Math.floor(count * 0.5);
      for (let i = 0; i < border; i++) {
        const p = i / border;
        if (p < 0.25) addPoint(-w / 2 + (p / 0.25) * w, -35);
        else if (p < 0.5) addPoint(w / 2, -35 + ((p - 0.25) / 0.25) * h);
        else if (p < 0.75) addPoint(w / 2 - ((p - 0.5) / 0.25) * w, -35 + h);
        else addPoint(-w / 2, -35 + h - ((p - 0.75) / 0.25) * h);
      }
      const keys = count - points.length;
      for (let i = 0; i < keys; i++) {
        const row = i % 4;
        const col = Math.floor(i / 4);
        addPoint(-105 + col * 16, -20 + row * 16);
      }
      break;
    }
    case 'Computer Mouse':
    case 'Mouse': {
      const c = Math.floor(count * 0.7);
      for (let i = 0; i < c; i++) {
        const angle = (i / c) * Math.PI * 2;
        addPoint(60 * Math.cos(angle), 95 * Math.sin(angle));
      }
      const wire = count - points.length;
      for (let i = 0; i < wire; i++) {
        const p = i / wire;
        addPoint(Math.sin(p * Math.PI * 2) * 20, -95 - p * 40);
      }
      break;
    }
    case 'Circuit Board':
    case 'Circuit Board Pattern': {
      const branches = 6;
      const pts = Math.floor(count / branches);
      for (let b = 0; b < branches; b++) {
        const startY = -80 + b * 32;
        for (let i = 0; i < pts; i++) {
          const p = i / pts;
          if (p < 0.6) addPoint(-100 + p * 200, startY);
          else addPoint(20 + (p - 0.6) * 30, startY + (p - 0.6) * 30);
        }
      }
      break;
    }
    case 'Binary 1010':
    case 'Binary "0101"': {
      const glyphs = ['1', '0', '1', '0'];
      const segment = Math.floor(count / 4);
      glyphs.forEach((g, idx) => {
        const startX = -105 + idx * 70;
        for (let i = 0; i < segment; i++) {
          const p = i / segment;
          if (g === '0') {
            const angle = p * Math.PI * 2;
            addPoint(startX + 22 * Math.cos(angle), 40 * Math.sin(angle));
          } else {
            addPoint(startX, -40 + p * 80);
          }
        }
      });
      break;
    }
    case 'Git Branch':
    case 'Git Branch Diagram': {
      const seg = Math.floor(count / 4);
      for (let i = 0; i < seg * 2; i++) {
        addPoint(-40, -100 + (i / (seg * 2)) * 200);
      }
      for (let i = 0; i < seg; i++) {
        const p = i / seg;
        addPoint(-40 + p * 80, -30 + Math.sin(p * Math.PI / 2) * 90);
      }
      const rem = count - points.length;
      for (let i = 0; i < rem; i++) {
        const p = i / rem;
        if (p < 0.5) {
          const angle = (p / 0.5) * Math.PI * 2;
          addPoint(-40 + 16 * Math.cos(angle), -100 + 16 * Math.sin(angle));
        } else {
          const angle = ((p - 0.5) / 0.5) * Math.PI * 2;
          addPoint(40 + 16 * Math.cos(angle), 60 + 16 * Math.sin(angle));
        }
      }
      break;
    }
    case 'Robot Head': {
      const seg = Math.floor(count / 5);
      const w = 170, h = 130;
      for (let i = 0; i < seg * 2; i++) {
        const p = i / (seg * 2);
        if (p < 0.25) addPoint(-w / 2 + p * 4 * w, -75);
        else if (p < 0.5) addPoint(w / 2, -75 + (p - 0.25) * 4 * h);
        else if (p < 0.75) addPoint(w / 2 - (p - 0.5) * 4 * w, -75 + h);
        else addPoint(-w / 2, -75 + h - (p - 0.75) * 4 * h);
      }
      for (let i = 0; i < 20; i++) {
        addPoint(-w / 2 - 12, -30 + i * 3);
        addPoint(w / 2 + 12, -30 + i * 3);
      }
      for (let i = 0; i < 20; i++) {
        const angle = (i / 20) * Math.PI * 2;
        addPoint(-35 + 15 * Math.cos(angle), -20 + 15 * Math.sin(angle));
        addPoint(35 + 15 * Math.cos(angle), -20 + 15 * Math.sin(angle));
      }
      const remaining = count - points.length;
      for (let i = 0; i < remaining; i++) {
        const p = i / remaining;
        if (p < 0.6) addPoint(0, -75 - p * 40);
        else {
          const angle = ((p - 0.6) / 0.4) * Math.PI * 2;
          addPoint(16 * Math.cos(angle), -115 + 16 * Math.sin(angle));
        }
      }
      break;
    }
    default: {
      const numCircles = 2;
      const ptsPerCircle = Math.floor(count / numCircles);
      for (let r = 0; r < numCircles; r++) {
        const radius = 100 + r * 40;
        for (let i = 0; i < ptsPerCircle; i++) {
          const angle = (i / ptsPerCircle) * Math.PI * 2;
          addPoint(radius * Math.cos(angle), radius * Math.sin(angle));
        }
      }
      break;
    }
  }

  while (points.length < count) {
    points.push({ x: (Math.random() - 0.5) * 100, y: (Math.random() - 0.5) * 100 });
  }

  return points.slice(0, count);
};

class Particle {
  constructor(width, height) {
    this.x = Math.random() * width;
    this.y = Math.random() * height;

    // Natural constant drift velocity
    this.baseVx = (Math.random() - 0.5) * 0.7;
    this.baseVy = (Math.random() - 0.5) * 0.7;

    // Smooth actual velocities
    this.vx = this.baseVx;
    this.vy = this.baseVy;

    this.radius = Math.random() * 2.0 + 1.6;

    // Indigo, Violet, Cyan, Sky, Blue, White theme
    const rand = Math.random();
    if (rand < 0.4) this.color = '#8b5cf6'; // Violet
    else if (rand < 0.75) this.color = '#06b6d4'; // Cyan
    else if (rand < 0.9) this.color = '#6366f1'; // Indigo
    else this.color = '#f8fafc'; // White

    // Morph state properties
    this.isOrbiter = Math.random() < 0.22;
    this.orbitAngle = Math.random() * Math.PI * 2;
    this.orbitSpeed = (Math.random() * 0.02) + 0.015;
  }

  update(mouse, width, height, clickPulse, ripple, spiralPulse, morphState, morphCenter, shapeSlot) {
    // --- DOUBLE CLICK SPIRAL INTERACTION ---
    if (spiralPulse.active) {
      const dx = spiralPulse.x - this.x;
      const dy = spiralPulse.y - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 240 && distance > 5) {
        const factor = (240 - distance) / 240;
        const targetVx = (dx / distance) * factor * -0.6 - (dy / distance) * factor * 3.5;
        const targetVy = (dy / distance) * factor * -0.6 + (dx / distance) * factor * 3.5;

        this.vx += (targetVx - this.vx) * 0.15;
        this.vy += (targetVy - this.vy) * 0.15;
        this.x += this.vx;
        this.y += this.vy;
        return; // Prioritize spiral animation
      }
    }

    // --- CLICK PULSE INTERACTION (RING SHOCKWAVE) ---
    if (clickPulse.active) {
      const dx = this.x - clickPulse.x;
      const dy = this.y - clickPulse.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance > 0) {
        const waveWidth = 25;
        if (distance < clickPulse.radius + waveWidth && distance > clickPulse.radius - waveWidth) {
          const force = (1 - Math.abs(distance - clickPulse.radius) / waveWidth) * 4.5;
          this.vx += (dx / distance) * force;
          this.vy += (dy / distance) * force;
        }
      }
    }

    // --- MOUSE RIPPLE INTERACTION (FAST CURSOR WAVE) ---
    if (ripple.active) {
      const dx = this.x - ripple.x;
      const dy = this.y - ripple.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance > 0) {
        const waveWidth = 20;
        if (distance < ripple.radius + waveWidth && distance > ripple.radius - waveWidth) {
          const force = (1 - Math.abs(distance - ripple.radius) / waveWidth) * 2.5;
          this.vx += (dx / distance) * force;
          this.vy += (dy / distance) * force;
        }
      }
    }

    // --- STATE MACHINE PHYSICS CONTROLS ---
    if (morphState === 'gathering' && mouse.x !== null && mouse.y !== null) {
      // Gather around cursor naturally
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance > 5) {
        this.vx += (dx / distance) * 0.4 - this.vx * 0.1;
        this.vy += (dy / distance) * 0.4 - this.vy * 0.1;
      }
      this.x += this.vx;
      this.y += this.vy;
    } else if ((morphState === 'traveling' || morphState === 'morphing') && shapeSlot) {
      // Smoothly travel to shape slots
      const targetX = morphCenter.x + shapeSlot.x;
      const targetY = morphCenter.y + shapeSlot.y;

      this.x += (targetX - this.x) * 0.08;
      this.y += (targetY - this.y) * 0.08;

      this.vx = (targetX - this.x) * 0.08;
      this.vy = (targetY - this.y) * 0.08;
    } else if (morphState === 'holding' && shapeSlot) {
      if (this.isOrbiter) {
        // Orbit around the bounding circle of the shape
        this.orbitAngle += this.orbitSpeed;
        const targetX = morphCenter.x + 95 * Math.cos(this.orbitAngle);
        const targetY = morphCenter.y + 95 * Math.sin(this.orbitAngle);
        this.x += (targetX - this.x) * 0.08;
        this.y += (targetY - this.y) * 0.08;
      } else {
        // Stick to slot with a subtle pulse and shimmer
        const pulse = Math.sin(Date.now() / 350) * 1.5;
        const shimmerX = (Math.random() - 0.5) * 0.7;
        const shimmerY = (Math.random() - 0.5) * 0.7;

        const angleFromCenter = Math.atan2(shapeSlot.y, shapeSlot.x);
        const targetX = morphCenter.x + shapeSlot.x + Math.cos(angleFromCenter) * pulse + shimmerX;
        const targetY = morphCenter.y + shapeSlot.y + Math.sin(angleFromCenter) * pulse + shimmerY;

        this.x += (targetX - this.x) * 0.12;
        this.y += (targetY - this.y) * 0.12;
      }
      this.vx = 0;
      this.vy = 0;
    } else if (morphState === 'dissolving') {
      // Push outward slightly, then transition back to normal drift speed
      if (Math.abs(this.vx) < 0.2) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 1.5 + 0.5;
        this.vx = speed * Math.cos(angle);
        this.vy = speed * Math.sin(angle);
      }

      this.vx += (this.baseVx - this.vx) * 0.03;
      this.vy += (this.baseVy - this.vy) * 0.03;
      this.x += this.vx;
      this.y += this.vy;
    } else {
      // Normal baseline floating + magnetic follow
      this.x += this.vx;
      this.y += this.vy;

      // Bounce check
      if (this.x < 0) {
        this.x = 0;
        this.baseVx *= -1;
        this.vx *= -1;
      } else if (this.x > width) {
        this.x = width;
        this.baseVx *= -1;
        this.vx *= -1;
      }

      if (this.y < 0) {
        this.y = 0;
        this.baseVy *= -1;
        this.vy *= -1;
      } else if (this.y > height) {
        this.y = height;
        this.baseVy *= -1;
        this.vy *= -1;
      }

      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        const reactionRadius = 220;
        if (distance < reactionRadius && distance > 5) {
          const factor = (reactionRadius - distance) / reactionRadius;
          const targetPullVx = (dx / distance) * factor * 1.2;
          const targetPullVy = (dy / distance) * factor * 1.2;
          const targetOrbitVx = -(dy / distance) * factor * 2.5;
          const targetOrbitVy = (dx / distance) * factor * 2.5;

          const targetVx = this.baseVx * (1 - factor) + targetPullVx + targetOrbitVx;
          const targetVy = this.baseVy * (1 - factor) + targetPullVy + targetOrbitVy;

          this.vx += (targetVx - this.vx) * 0.08;
          this.vy += (targetVy - this.vy) * 0.08;
        } else {
          this.vx += (this.baseVx - this.vx) * 0.05;
          this.vy += (this.baseVy - this.vy) * 0.05;
        }
      } else {
        this.vx += (this.baseVx - this.vx) * 0.05;
        this.vy += (this.baseVy - this.vy) * 0.05;
      }
    }
  }

  draw(ctx, mouse, morphState, morphCenter) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);

    // Add glowing canvas shadow blur if cursor is near or shape is active
    if (morphState === 'morphing' || morphState === 'holding') {
      ctx.shadowBlur = 12;
      ctx.shadowColor = this.color;
    } else if (mouse.x !== null && mouse.y !== null) {
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 180) {
        const factor = (180 - dist) / 180;
        ctx.shadowBlur = 10 * factor;
        ctx.shadowColor = this.color;
        // Make the particle look slightly larger visually near cursor
        ctx.arc(this.x, this.y, this.radius + 1.2 * factor, 0, Math.PI * 2);
      } else {
        ctx.shadowBlur = 0;
      }
    } else {
      ctx.shadowBlur = 0;
    }

    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.shadowBlur = 0; // reset
  }
}

const Home = () => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  const heroRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const heroEl = heroRef.current;
    if (!canvas || !heroEl) return;
    const ctx = canvas.getContext('2d');

    let animationFrameId;
    let particles = [];
    const mouse = { x: null, y: null };
    const prevMouse = { x: null, y: null };
    let mouseSpeed = 0;

    // Morph state variables
    let morphState = 'floating'; // 'floating', 'gathering', 'swirling', 'traveling', 'morphing', 'holding', 'dissolving'
    let stateTimer = 0;
    let lastShapeName = '';
    let activeShapePoints = [];
    const morphCenter = { x: 0, y: 0 };
    let currentRegion = '';
    const isMobile = window.innerWidth < 768;

    const getRegion = (x, y, w, h) => {
      const col = Math.floor(x / (w / 3));
      const row = Math.floor(y / (h / 2));
      return `${col}-${row}`;
    };

    // Interactive states
    const clickPulse = { x: null, y: null, radius: 0, maxRadius: 240, active: false, speed: 6 };
    const ripple = { x: null, y: null, radius: 0, maxRadius: 180, active: false, speed: 5 };
    const spiralPulse = { x: null, y: null, active: false, timer: 0, maxDuration: 75 };

    const resizeCanvas = () => {
      if (!heroRef.current || !canvas) return;
      const rect = heroRef.current.getBoundingClientRect();
      const w = rect.width || window.innerWidth || 1200;
      const h = rect.height || 600;
      canvas.width = w;
      canvas.height = h;

      // Initialize morph center to canvas center
      morphCenter.x = w / 2;
      morphCenter.y = h / 2;

      initParticles();
    };

    const initParticles = () => {
      particles = [];
      const count = 350; // Lock at 350 for detailed, recognizable vector icons
      for (let i = 0; i < count; i++) {
        particles.push(new Particle(canvas.width, canvas.height));
      }
    };

    const handleMouseMove = (e) => {
      if (!heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      const currX = e.clientX - rect.left;
      const currY = e.clientY - rect.top;

      if (mouse.x !== null && mouse.y !== null) {
        const dx = currX - mouse.x;
        const dy = currY - mouse.y;
        const speed = Math.sqrt(dx * dx + dy * dy);
        mouseSpeed = speed;

        // Fast mouse moves spawn a gentle ripple wave
        if (speed > 16 && !ripple.active && !clickPulse.active && !spiralPulse.active) {
          ripple.x = currX;
          ripple.y = currY;
          ripple.radius = 0;
          ripple.active = true;
        }

        // Region-controlled transitions on desktop
        if (!isMobile) {
          const region = getRegion(currX, currY, rect.width, rect.height);
          if (region !== currentRegion) {
            currentRegion = region;
            if (morphState === 'holding' || morphState === 'morphing') {
              morphState = 'gathering';
              stateTimer = 0;
            }
          }
        }
      } else {
        if (!isMobile) {
          currentRegion = getRegion(currX, currY, rect.width, rect.height);
          morphState = 'gathering';
          stateTimer = 0;

          // Position morphCenter initially near mouse
          morphCenter.x = currX;
          morphCenter.y = currY;
        }
      }

      prevMouse.x = mouse.x;
      prevMouse.y = mouse.y;
      mouse.x = currX;
      mouse.y = currY;
    };

    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
      prevMouse.x = null;
      prevMouse.y = null;
      mouseSpeed = 0;
    };

    const handleTouchMove = (e) => {
      if (!heroRef.current || e.touches.length === 0) return;
      const touch = e.touches[0];
      const rect = heroRef.current.getBoundingClientRect();
      mouse.x = touch.clientX - rect.left;
      mouse.y = touch.clientY - rect.top;
    };

    const handleTouchEnd = () => {
      mouse.x = null;
      mouse.y = null;
    };

    const handleClick = (e) => {
      if (!heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      clickPulse.x = e.clientX - rect.left;
      clickPulse.y = e.clientY - rect.top;
      clickPulse.radius = 0;
      clickPulse.active = true;
    };

    const handleDblClick = (e) => {
      if (!heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      spiralPulse.x = e.clientX - rect.left;
      spiralPulse.y = e.clientY - rect.top;
      spiralPulse.timer = 0;
      spiralPulse.active = true;
      clickPulse.active = false;
    };

    if (heroEl) {
      heroEl.addEventListener('mousemove', handleMouseMove);
      heroEl.addEventListener('mouseleave', handleMouseLeave);
      heroEl.addEventListener('touchmove', handleTouchMove, { passive: true });
      heroEl.addEventListener('touchend', handleTouchEnd);
      heroEl.addEventListener('click', handleClick);
      heroEl.addEventListener('dblclick', handleDblClick);
      window.addEventListener('resize', resizeCanvas);

      const rect = heroEl.getBoundingClientRect();
      const w = rect.width || window.innerWidth || 1200;
      const h = rect.height || 600;
      canvas.width = w;
      canvas.height = h;
      morphCenter.x = w / 2;
      morphCenter.y = h / 2;
      initParticles();
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update wave anim timers
      if (clickPulse.active) {
        clickPulse.radius += clickPulse.speed;
        if (clickPulse.radius > clickPulse.maxRadius) {
          clickPulse.active = false;
        }
      }
      if (ripple.active) {
        ripple.radius += ripple.speed;
        if (ripple.radius > ripple.maxRadius) {
          ripple.active = false;
        }
      }
      if (spiralPulse.active) {
        spiralPulse.timer++;
        if (spiralPulse.timer > spiralPulse.maxDuration) {
          spiralPulse.active = false;
        }
      }

      // Morphing State Machine Transitions
      if (!isMobile) {
        // Trailing Lag: smoothly slide shape center towards mouse coordinates
        if (mouse.x !== null && mouse.y !== null) {
          morphCenter.x += (mouse.x - morphCenter.x) * 0.055;
          morphCenter.y += (mouse.y - morphCenter.y) * 0.055;

          const dist = Math.sqrt((mouse.x - morphCenter.x) ** 2 + (mouse.y - morphCenter.y) ** 2);
          // If cursor pulls away too far from the lagging shape, dissolve and swirl!
          if (morphState === 'holding' && dist > 130) {
            morphState = 'gathering';
            stateTimer = 0;
          }
        }

        if (morphState === 'gathering') {
          stateTimer++;
          if (stateTimer > 35) { // Gather for 0.5s
            morphState = 'swirling';
            stateTimer = 0;

            // Pick random shape avoiding duplicates
            let newShape = lastShapeName;
            while (newShape === lastShapeName) {
              newShape = AVAILABLE_SHAPES[Math.floor(Math.random() * AVAILABLE_SHAPES.length)];
            }
            lastShapeName = newShape;
            activeShapePoints = generateShapePoints(newShape, particles.length);
          }
        } else if (morphState === 'swirling') {
          stateTimer++;
          if (stateTimer > 45) { // Swirl for 0.7s around cursor
            morphState = 'morphing';
            stateTimer = 0;
          }
        } else if (morphState === 'morphing') {
          stateTimer++;
          if (stateTimer > 50) { // Assemble in 0.8s
            morphState = 'holding';
            stateTimer = 0;
          }
        } else if (morphState === 'holding') {
          stateTimer++;

          if (mouse.x === null || mouse.y === null) {
            // Dissolve if mouse leaves for 3 seconds
            if (stateTimer > 180) {
              morphState = 'dissolving';
              stateTimer = 0;
            }
          } else {
            // Cycle to next shape if user stays hover idle for 6 seconds
            if (stateTimer > 360) {
              morphState = 'swirling';
              stateTimer = 0;

              let newShape = lastShapeName;
              while (newShape === lastShapeName) {
                newShape = AVAILABLE_SHAPES[Math.floor(Math.random() * AVAILABLE_SHAPES.length)];
              }
              lastShapeName = newShape;
              activeShapePoints = generateShapePoints(newShape, particles.length);
            }
          }
        } else if (morphState === 'dissolving') {
          stateTimer++;
          if (stateTimer > 60) {
            if (mouse.x !== null && mouse.y !== null) {
              morphState = 'gathering';
            } else {
              morphState = 'floating';
            }
            stateTimer = 0;
          }
        }
      }

      // Update particles
      particles.forEach((p, idx) => {
        const slot = activeShapePoints[idx] || null;
        p.update(mouse, canvas.width, canvas.height, clickPulse, ripple, spiralPulse, morphState, morphCenter, slot);
        p.draw(ctx, mouse, morphState, morphCenter);
      });

      // Subtle, fiber-optic thin lines capped at 55px for clear shapes outline
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 55) {
            let opacityScale = 0.12;
            if (morphState === 'holding' || morphState === 'traveling') {
              opacityScale = 0.25;
            }
            if (mouse.x !== null && mouse.y !== null) {
              const midX = (particles[i].x + particles[j].x) / 2;
              const midY = (particles[i].y + particles[j].y) / 2;
              const distToMouse = Math.sqrt((mouse.x - midX) ** 2 + (mouse.y - midY) ** 2);
              if (distToMouse < 180) {
                opacityScale = 0.4;
              }
            }
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(16, 185, 129, ${opacityScale * (1 - dist / 55)})`;
            ctx.lineWidth = 0.4;
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (heroEl) {
        heroEl.removeEventListener('mousemove', handleMouseMove);
        heroEl.removeEventListener('mouseleave', handleMouseLeave);
        heroEl.removeEventListener('touchmove', handleTouchMove);
        heroEl.removeEventListener('touchend', handleTouchEnd);
        heroEl.removeEventListener('click', handleClick);
        heroEl.removeEventListener('dblclick', handleDblClick);
      }
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const data = await publicContentService.getPublicContent();
        setContent(data);
      } catch (err) {
        console.error('Error fetching public content:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, []);

  // Seed default fallback data matching database values
  const deptInfo = content?.departmentInfo || {
    history: "Established in 2004, the Computer Science Department at Kumasi Technical University (KsTU) has been at the forefront of technological education in Ghana. What started as a small department with a handful of computers has grown into a leading hub of computing excellence, equipping students with practical skills to solve real-world problems.",
    vision: "To be a world-class center of excellence in computer science education, research, and innovation, producing graduates who are technically competent and ethically responsible.",
    mission: "To provide high-quality, hands-on tertiary education and training in computer science, software engineering, networks, and artificial intelligence, fostering research and industry collaboration to address national and global challenges.",
    whyChoose: [
      "State-of-the-Art Computing Labs with high-speed internet and modern hardware.",
      "Industry-Aligned Curricula developed in partnership with leading tech companies.",
      "Experienced & Supportive Faculty who are active researchers and industry practitioners.",
      "Active Student Association (COMPSSA) offering hackathons, mentorship, and career fairs.",
      "Excellent Career Outcomes with over 90% of graduates finding employment within 6 months."
    ],
    stats: {
      students: 1200,
      lecturers: 24,
      programmes: 4,
      graduates: 3500
    }
  };

  const upcomingEvents = content?.events || [
    {
      id: 'event-1',
      title: 'Introduction to Full-Stack Node.js',
      date: '2026-07-12',
      time: '10:00 AM - 1:00 PM',
      location: 'KsTU ICT Lab A',
      category: 'Workshop',
      organizer: 'COMPSSA Academic Committee',
      desc: 'A hands-on coding session covering Express and MySQL server setups in KsTU ICT Lab A. Recommended for level 200 and 300 students.'
    },
    {
      id: 'event-2',
      title: 'AI & Cybersecurity in Africa',
      date: '2026-07-28',
      time: '2:00 PM - 5:00 PM',
      location: 'KsTU Great Hall',
      category: 'Seminar',
      organizer: 'Computer Science Department Office',
      desc: 'Distinguished guest lecture discussing career paths, ethical AI, and threat defenses. Open to the public.'
    }
  ];

  return (
    <div className="space-y-24 pb-24 bg-slate-50/50">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 scroll-mt-24">
        <section ref={heroRef} className="relative overflow-hidden text-white py-20 md:py-24 px-4 sm:px-6 lg:px-8 rounded-3xl md:rounded-[2.5rem] bg-[#050508] border border-slate-900 shadow-2xl">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_50%,rgba(99,102,241,0.15),transparent_40%),radial-gradient(circle_at_25%_25%,rgba(6,182,212,0.06),transparent_35%)] pointer-events-none"></div>
          <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-10" />
          
          <div className="max-w-7xl mx-auto relative z-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[480px]">
              {/* Left Column Content */}
              <div className="lg:col-span-7 text-left space-y-6 animate-fade-in pr-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-[#8b5cf6] uppercase">
                  Welcome to COMPSSA
                </span>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-white font-sans">
                  Empowering The<br />Future, Together
                </h1>
                <p className="text-slate-400 text-sm md:text-base max-w-lg leading-relaxed font-semibold">
                  Building a vibrant community of computer science students, fostering innovation, collaboration and excellence in technology.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link to="/programs">
                    <button className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-all duration-300 shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 hover:scale-[1.02] active:scale-95">
                      Explore Programs <ArrowRight size={16} />
                    </button>
                  </Link>
                  <Link to="/about">
                    <button className="px-6 py-3 rounded-full text-sm font-semibold text-white border border-slate-800 hover:border-slate-700 bg-[#07070a] hover:bg-slate-900 transition-all duration-300 active:scale-95">
                      Learn More
                    </button>
                  </Link>
                </div>
                <div className="flex items-center gap-3 pt-6 text-slate-500">
                  <div className="w-5 h-8 rounded-full border border-slate-700 flex justify-center p-1">
                    <div className="w-1 h-2 bg-slate-500 rounded-full animate-bounce"></div>
                  </div>
                  <span className="text-xs font-semibold tracking-wide leading-tight">
                    Move your mouse around<br />to interact with the particles
                  </span>
                </div>
              </div>
              
              {/* Right Column Spacer (balancing canvas shapes) */}
              <div className="lg:col-span-5 relative h-[450px] w-full hidden lg:flex items-center justify-center pointer-events-none"></div>
            </div>
          </div>

          {/* Bottom surprises prompt */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20 hidden md:flex items-center gap-2 px-4 py-1.5 rounded-full border border-slate-900 bg-slate-950/80 backdrop-blur-md text-xs font-semibold text-slate-400">
            <span className="text-indigo-400 text-sm">✦</span> Move your mouse to different areas to discover surprises
          </div>

          {/* Right dots indicator */}
          <div className="absolute right-8 top-1/2 transform -translate-y-1/2 z-20 hidden lg:flex flex-col items-center gap-3 text-slate-700">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-lg shadow-indigo-500/50 animate-pulse"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-slate-800"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-slate-800"></div>
            <span className="text-[10px] font-bold tracking-widest uppercase rotate-90 origin-center translate-y-12 whitespace-nowrap text-slate-500">
              Interactive Experience
            </span>
          </div>
        </section>
      </div>

      {/* DEPARTMENT INTRODUCTION SECTION */}
      <section id="department-introduction" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="bg-white border border-slate-100 rounded-3xl p-8 md:p-16 shadow-xl shadow-slate-100/50 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-accent">Introducing Our Department</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">
                Department of Computer Science
              </h2>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed md:text-base">
              {deptInfo.history}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <div className="flex items-start gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="p-3 bg-accent/15 rounded-xl text-accent-dark">
                  <Target size={22} />
                </div>
                <div>
                  <h4 className="font-bold text-primary text-sm">Our Mission</h4>
                  <p className="text-slate-500 text-xs mt-1 leading-relaxed">{deptInfo.mission}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="p-3 bg-primary/10 rounded-xl text-primary-light">
                  <Compass size={22} />
                </div>
                <div>
                  <h4 className="font-bold text-primary text-sm">Our Vision</h4>
                  <p className="text-slate-500 text-xs mt-1 leading-relaxed">{deptInfo.vision}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-8">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl h-64 md:h-80 lg:h-96">
              <img
                src="https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&q=80&w=600"
                alt="KsTU Computer Science Students"
                className="object-cover w-full h-full transform hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent"></div>
              <div className="absolute bottom-6 left-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-wider text-accent">Practical Training</p>
                <h4 className="text-lg font-bold">Bridging Theory & Practice</h4>
              </div>
            </div>

            {/* Department statistics */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                <span className="block text-2xl md:text-3xl font-extrabold text-primary">{deptInfo.stats?.students}+</span>
                <span className="text-slate-500 text-[11px] font-semibold uppercase tracking-wider">Active Students</span>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                <span className="block text-2xl md:text-3xl font-extrabold text-primary">{deptInfo.stats?.lecturers}+</span>
                <span className="text-slate-500 text-[11px] font-semibold uppercase tracking-wider">Expert Lecturers</span>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                <span className="block text-2xl md:text-3xl font-extrabold text-primary">{deptInfo.stats?.programmes}</span>
                <span className="text-slate-500 text-[11px] font-semibold uppercase tracking-wider">Key Programmes</span>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-center">
                <span className="block text-2xl md:text-3xl font-extrabold text-primary">{deptInfo.stats?.graduates}+</span>
                <span className="text-slate-500 text-[11px] font-semibold uppercase tracking-wider">Alumni Network</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 lg:order-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-accent">Why Choose Us</span>
            <h2 className="text-3xl font-extrabold text-primary tracking-tight">
              Excel in Computing and Technology
            </h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              Our department provides student-centered learning settings equipped with modern infrastructure, giving you hands-on programming experience.
            </p>
            <ul className="space-y-4">
              {deptInfo.whyChoose?.map((item, index) => (
                <li key={index} className="flex gap-3">
                  <div className="mt-1 bg-accent/20 text-accent rounded-full p-1 h-6 w-6 flex items-center justify-center flex-shrink-0">
                    <ShieldCheck size={14} className="text-accent-dark font-extrabold" />
                  </div>
                  <span className="text-slate-600 text-sm leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:order-1 relative">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-accent to-primary-light opacity-30 blur-lg"></div>
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=600"
              alt="Hands on labs"
              className="relative rounded-2xl object-cover shadow-xl w-full h-80 md:h-96"
            />
          </div>
        </div>
      </section>

      {/* Pillars Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-primary">Departmental Excellence</h2>
          <p className="text-slate-500 text-sm">
            Bridging the gap between core computer science research, community projects, and industrial demands in Ghana.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card
            title="Rigorous Academics"
            subtitle="Diverse curricula matching international standards"
            hoverable={false}
          >
            <div className="flex items-center gap-4 mb-4 text-primary">
              <div className="p-3 bg-slate-50 rounded-xl">
                <BookOpen size={24} className="text-accent" />
              </div>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              From foundational software engineering principles to machine learning and cloud networking, KsTU Computer Science offers state-of-the-art education.
            </p>
          </Card>

          <Card
            title="Vibrant Community"
            subtitle="Networking, peer learning, and tech seminars"
            hoverable={false}
          >
            <div className="flex items-center gap-4 mb-4 text-primary">
              <div className="p-3 bg-slate-50 rounded-xl">
                <Users size={24} className="text-accent" />
              </div>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              COMPSSA offers direct access to interactive hackathons, social programs, technical bootcamps, and career mentoring networks.
            </p>
          </Card>

          <Card
            title="Global Recognition"
            subtitle="Fostering innovations and competition success"
            hoverable={false}
          >
            <div className="flex items-center gap-4 mb-4 text-primary">
              <div className="p-3 bg-slate-50 rounded-xl">
                <Award size={24} className="text-accent" />
              </div>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              Our students consistently win national programming contests, startup pitches, and research grants, boosting department prestige.
            </p>
          </Card>
        </div>
      </section>

      {/* Featured Banner / Quote */}
      <section className="bg-slate-900 text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.3),transparent)]"></div>
        <div className="max-w-5xl mx-auto px-4 text-center space-y-6 relative z-10">
          <ShieldCheck size={48} className="mx-auto text-accent" />
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight">Bridging Theory and Practice</h3>
          <p className="text-slate-400 text-sm md:text-base max-w-3xl mx-auto leading-relaxed italic">
            "Computer Science is no more about computers than astronomy is about telescopes." We build practical software builders, secure network professionals, and data analysts ready for industry 4.0.
          </p>
        </div>
      </section>

      {/* Upcoming Events preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-12">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-primary">Upcoming Events</h2>
            <p className="text-slate-500 text-sm mt-1">Keep track of upcoming conferences, workshops, and association programs.</p>
          </div>
          <Link to="/events" className="text-accent hover:text-accent-dark font-semibold text-sm flex items-center gap-1">
            See All Events <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {upcomingEvents.slice(0, 2).map((event, idx) => {
            const eventDate = new Date(event.date);
            const day = eventDate.getDate() || '12';
            const monthStr = eventDate.toLocaleString('default', { month: 'short' }) || 'Jul';

            return (
              <div key={event.id || idx} className="bg-white border border-slate-100 p-6 rounded-2xl flex gap-6 shadow-sm hover:shadow-md transition-all duration-300">
                <div className="flex-shrink-0 bg-primary/5 text-primary rounded-xl p-4 flex flex-col justify-center items-center h-20 w-20">
                  <span className="text-2xl font-bold leading-none">{day}</span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-accent mt-1">{monthStr}</span>
                </div>
                <div className="space-y-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-accent/15 text-accent">
                    {event.category || 'General'}
                  </span>
                  <h3 className="font-bold text-primary text-lg">{event.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{event.desc || event.description}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-400 text-xs pt-1">
                    <span className="flex items-center gap-1"><Clock size={12} /> {event.time}</span>
                    <span className="flex items-center gap-1"><MapPin size={12} /> {event.location}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Home;
