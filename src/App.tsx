// @ts-nocheck
import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  getDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  doc,
  deleteDoc,
  updateDoc,
  setDoc,
  increment,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';
import {
  Send,
  LogOut,
  Paperclip,
  Search,
  CheckCheck,
  FileText,
  ArrowLeft,
  ArrowDown,
  Download,
  ChevronDown,
  Trash2,
  Edit2,
  Share2,
  X,
  Users,
  User,
  CheckSquare,
  Square,
  MessageSquare,
  Edit3,
  Camera,
  Plus,
  MoreVertical,
  Eye,
  EyeOff,
  Lock,
  Smartphone,
  Star,
  Copy,
  Bell,
  BellOff,
  Volume2,
  VolumeX,
  Pin,
  UserPlus,
  UserMinus,
  Mail,
  Link2,
  ShieldAlert,
  Loader2,
  Clock,
  CheckCircle2,
  XCircle,
  Upload,
  Database
} from 'lucide-react';

// ==========================================
// 1. TEMPEL FIREBASE CONFIG ANDA DI SINI
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyDL0S4x9EXO5GCXORMHAzwdSRnFAKqcSpc",
  authDomain: "wac-test-mode.firebaseapp.com",
  projectId: "wac-test-mode",
  storageBucket: "wac-test-mode.firebasestorage.app",
  messagingSenderId: "1032322585458",
  appId: "1:1032322585458:web:2433c2d9552bbf83c243eb",
  measurementId: "G-9V5ZEQHC98"
};


// ==========================================
// 2. PENGATURAN CLOUDINARY & ADMIN
// ==========================================
const CLOUDINARY_CLOUD_NAME = 'm8cnadmw';
const CLOUDINARY_UPLOAD_PRESET = 'Newwaweb';
const ADMIN_EMAIL = 'buyerfood24@gmail.com';

const CUSTOM_LOGO_IMAGE_URL = 'https://res.cloudinary.com/m8cnadmw/image/upload/v1794388145/khqdyezi9qhiiedndlg7.jpg';

const MD_CHAT_LOGO_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <defs>
    <linearGradient id="neonCyanPurple" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#00f2fe"/>
      <stop offset="50%" stop-color="#4facfe"/>
      <stop offset="100%" stop-color="#c471ed"/>
    </linearGradient>
    <linearGradient id="neonPinkBlue" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#d946ef"/>
      <stop offset="100%" stop-color="#38bdf8"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="5" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>
  </defs>
  <rect width="240" height="240" rx="52" fill="#070b14"/>
  <circle cx="120" cy="112" r="78" fill="#0f172a" stroke="url(#neonCyanPurple)" stroke-width="3.5" opacity="0.9"/>
  <circle cx="120" cy="112" r="66" fill="none" stroke="url(#neonPinkBlue)" stroke-width="1.5" stroke-dasharray="18 8 6 8" opacity="0.65"/>
  <path d="M52 146 V76 L84 116 L116 76 V146" fill="none" stroke="url(#neonCyanPurple)" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)"/>
  <path d="M122 76 H150 C174 76 190 92 190 111 C190 126 180 138 166 143 L178 164 L152 146 H122 Z" fill="#0f172a" stroke="url(#neonPinkBlue)" stroke-width="12" stroke-linejoin="round" filter="url(#glow)"/>
  <circle cx="142" cy="111" r="4.5" fill="#38bdf8"/>
  <circle cx="155" cy="111" r="4.5" fill="#818cf8"/>
  <circle cx="168" cy="111" r="4.5" fill="#e879f9"/>
  <text x="82" y="216" font-family="Arial, sans-serif" font-weight="900" font-size="27" fill="url(#neonCyanPurple)" letter-spacing="1.5">MD</text>
  <text x="132" y="216" font-family="Arial, sans-serif" font-weight="900" font-size="27" fill="#ffffff" letter-spacing="1.5">CHAT</text>
</svg>
`)}`;

const APP_LOGO = CUSTOM_LOGO_IMAGE_URL || MD_CHAT_LOGO_SVG;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const getSafeName = (u) => u?.displayName || u?.email?.split('@')[0] || 'Pengguna';
const getSafePhoto = (u) =>
  u?.photoURL ||
  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(getSafeName(u))}&backgroundColor=1e293b`;

// Helper: Muat library JSZip dari CDN untuk fitur Backup ALL (.zip)
const loadJSZip = () =>
  new Promise((resolve, reject) => {
    if (window.JSZip) return resolve(window.JSZip);
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    script.async = true;
    script.onload = () => (window.JSZip ? resolve(window.JSZip) : reject(new Error('JSZip gagal dimuat')));
    script.onerror = () => reject(new Error('Gagal mengunduh library JSZip dari CDN'));
    document.head.appendChild(script);
  });

const pad2 = (n) => String(n).padStart(2, '0');

const formatDatePrefix = (ts) => {
  try {
    const d = ts?.toDate ? ts.toDate() : ts instanceof Date ? ts : null;
    if (!d || isNaN(d.getTime())) return '0000-00-00_0000';
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}_${pad2(d.getHours())}${pad2(d.getMinutes())}`;
  } catch (e) {
    return '0000-00-00_0000';
  }
};

const formatReadableDate = (ts) => {
  try {
    const d = ts?.toDate ? ts.toDate() : ts instanceof Date ? ts : null;
    if (!d || isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
  } catch (e) {
    return '';
  }
};

const sanitizeFilename = (name) =>
  (name || 'file')
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/\s+/g, ' ')
    .trim();

const getExtensionFromUrlOrMime = (url = '', mime = '') => {
  try {
    const cleanUrl = url.split('?')[0];
    const lastSeg = cleanUrl.split('/').pop() || '';
    if (lastSeg.includes('.')) {
      const ext = lastSeg.split('.').pop().toLowerCase();
      if (ext && ext.length <= 6) return ext;
    }
  } catch (e) {}
  if (mime) {
    const map = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/gif': 'gif',
      'application/pdf': 'pdf',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
      'application/vnd.ms-excel': 'xls',
      'text/csv': 'csv',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
      'application/msword': 'doc'
    };
    if (map[mime]) return map[mime];
  }
  return '';
};

const detectBackupFolder = (fileName = '', isImage = false, url = '', mime = '') => {
  let ext = '';
  if (fileName && fileName.includes('.')) {
    ext = fileName.split('.').pop().toLowerCase();
  }
  if (!ext) ext = getExtensionFromUrlOrMime(url, mime);

  if (isImage || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg', 'jfif', 'heic', 'ico'].includes(ext)) {
    return 'Image';
  }
  if (['xls', 'xlsx', 'xlsm', 'xlsb', 'csv', 'ods'].includes(ext)) {
    return 'Excel';
  }
  if (ext === 'pdf') {
    return 'PDF';
  }
  return 'Other';
};
const buildOfflineBackupViewerHtml = (backupData) => {
  const safeJson = JSON.stringify(backupData)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>MD Chat — Arsip Backup Offline</title>
<style>
  :root {
    --bg-main: #020617; --bg-panel: #0f172a; --bg-card: #1e293b; --bg-hover: #273549;
    --border: #334155; --text: #f1f5f9; --muted: #94a3b8; --dim: #64748b;
    --accent: #3b82f6; --green: #10b981; --me-bg: rgba(16,185,129,0.14); --me-border: rgba(16,185,129,0.3);
    --other-bg: #1e293b; --other-border: #334155; --highlight: rgba(59,130,246,0.35);
  }
  body.light {
    --bg-main: #f1f5f9; --bg-panel: #ffffff; --bg-card: #f8fafc; --bg-hover: #e2e8f0;
    --border: #cbd5e1; --text: #0f172a; --muted: #475569; --dim: #64748b;
    --accent: #2563eb; --green: #059669; --me-bg: #dcfce7; --me-border: #86efac;
    --other-bg: #ffffff; --other-border: #cbd5e1; --highlight: rgba(37,99,235,0.22);
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: var(--bg-main); color: var(--text); height: 100vh; overflow: hidden; display: flex; }
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 6px; }

  /* Sidebar */
  .sidebar { width: 320px; min-width: 260px; background: var(--bg-panel); border-right: 1px solid var(--border); display: flex; flex-direction: column; height: 100%; }
  .sb-header { padding: 14px 16px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .brand { font-weight: 900; font-size: 16px; letter-spacing: 0.5px; }
  .brand span { color: #38bdf8; }
  .meta-sub { font-size: 10px; color: var(--muted); margin-top: 2px; }
  .btn { border: 1px solid var(--border); background: var(--bg-card); color: var(--text); padding: 6px 10px; border-radius: 8px; font-size: 11px; font-weight: 600; cursor: pointer; transition: 0.15s; }
  .btn:hover { background: var(--bg-hover); }
  .btn-accent { background: var(--accent); border-color: var(--accent); color: #fff; }
  .btn-accent:hover { opacity: 0.9; background: var(--accent); }

  .stats-bar { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 10px 12px; border-bottom: 1px solid var(--border); background: var(--bg-main); }
  .stat-pill { background: var(--bg-panel); border: 1px solid var(--border); border-radius: 8px; padding: 5px 6px; text-align: center; }
  .stat-pill b { display: block; font-size: 12px; color: var(--accent); }
  .stat-pill span { font-size: 9px; color: var(--muted); text-transform: uppercase; }

  .sb-search { padding: 10px 12px; border-bottom: 1px solid var(--border); display: flex; gap: 6px; }
  .input { width: 100%; background: var(--bg-card); border: 1px solid var(--border); color: var(--text); padding: 7px 10px; border-radius: 8px; font-size: 12px; outline: none; }
  .input:focus { border-color: var(--accent); }

  .room-list { flex: 1; overflow-y: auto; padding: 8px; }
  .room-item { padding: 10px 12px; border-radius: 10px; cursor: pointer; border: 1px solid transparent; margin-bottom: 4px; transition: 0.15s; }
  .room-item:hover { background: var(--bg-hover); }
  .room-item.active { background: var(--bg-card); border-color: var(--accent); }
  .room-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
  .room-name { font-size: 13px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .badge { font-size: 9px; font-weight: 700; padding: 2px 6px; border-radius: 6px; text-transform: uppercase; flex-shrink: 0; }
  .badge-group { background: rgba(59,130,246,0.18); color: #60a5fa; }
  .badge-private { background: rgba(16,185,129,0.18); color: #34d399; }
  .room-sub { display: flex; justify-content: space-between; font-size: 11px; color: var(--muted); margin-top: 4px; }

  /* Main Chat Area */
  .main { flex: 1; display: flex; flex-direction: column; height: 100%; min-width: 0; position: relative; }
  .chat-header { padding: 12px 18px; background: var(--bg-panel); border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
  .chat-title { font-size: 15px; font-weight: 700; }
  .chat-meta { font-size: 11px; color: var(--muted); margin-top: 2px; }
  .filter-bar { padding: 8px 18px; background: var(--bg-panel); border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .filter-bar label { font-size: 11px; color: var(--muted); font-weight: 600; }
  .filter-bar .input { width: auto; padding: 5px 8px; font-size: 11px; }

  .messages { flex: 1; overflow-y: auto; padding: 16px 24px; display: flex; flex-direction: column; gap: 6px; }
  .empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--muted); text-align: center; padding: 24px; gap: 8px; }
  .date-sep { align-self: center; background: var(--bg-card); border: 1px solid var(--border); color: var(--muted); font-size: 10px; font-weight: 700; padding: 4px 12px; border-radius: 999px; margin: 12px 0 6px; }

  .msg-row { display: flex; width: 100%; border-radius: 10px; transition: background 0.6s; }
  .msg-row.me { justify-content: flex-end; }
  .msg-row.other { justify-content: flex-start; }
  .msg-row.flash { background: var(--highlight); }

  .bubble { max-width: 72%; padding: 9px 12px; border-radius: 14px; border: 1px solid var(--other-border); background: var(--other-bg); font-size: 13px; line-height: 1.5; word-break: break-word; }
  .msg-row.me .bubble { background: var(--me-bg); border-color: var(--me-border); }
  .sender { font-size: 11px; font-weight: 700; color: var(--accent); margin-bottom: 3px; }
  .tag-line { font-size: 10px; color: var(--muted); font-style: italic; margin-bottom: 4px; display: flex; gap: 8px; }
  .pin-tag { color: #eab308; font-style: normal; font-weight: 700; }
  .msg-img { max-width: 280px; max-height: 300px; border-radius: 8px; display: block; margin-bottom: 6px; cursor: pointer; border: 1px solid var(--border); object-fit: cover; }
  .file-card { display: flex; align-items: center; gap: 10px; background: var(--bg-main); border: 1px solid var(--border); border-radius: 10px; padding: 8px 10px; margin-bottom: 6px; text-decoration: none; color: var(--text); transition: 0.15s; }
  .file-card:hover { border-color: var(--accent); }
  .file-badge { font-size: 10px; font-weight: 800; padding: 4px 7px; border-radius: 6px; color: #fff; flex-shrink: 0; }
  .fb-Image { background: #10b981; } .fb-Excel { background: #16a34a; } .fb-PDF { background: #dc2626; } .fb-Other { background: #7c3aed; }
  .file-info { min-width: 0; flex: 1; }
  .file-name { font-size: 12px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .file-path { font-size: 10px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .msg-time { font-size: 10px; color: var(--dim); text-align: right; margin-top: 4px; }

  /* Right Drawer (Gallery & Info) */
  .drawer { width: 320px; background: var(--bg-panel); border-left: 1px solid var(--border); display: none; flex-direction: column; height: 100%; }
  .drawer.open { display: flex; }
  .drawer-head { padding: 14px 16px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; font-size: 13px; font-weight: 700; }
  .tabs { display: flex; gap: 4px; padding: 8px 10px; border-bottom: 1px solid var(--border); flex-wrap: wrap; }
  .tab { padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; cursor: pointer; background: var(--bg-card); color: var(--muted); border: 1px solid var(--border); }
  .tab.active { background: var(--accent); color: #fff; border-color: var(--accent); }
  .drawer-body { flex: 1; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
  .gal-item { background: var(--bg-card); border: 1px solid var(--border); border-radius: 10px; padding: 8px; display: flex; gap: 8px; align-items: center; }
  .gal-thumb { width: 42px; height: 42px; border-radius: 6px; object-fit: cover; flex-shrink: 0; cursor: pointer; }
  .gal-actions { display: flex; gap: 4px; margin-top: 4px; }

  /* Lightbox */
  .lightbox { position: fixed; inset: 0; background: rgba(2,6,23,0.94); z-index: 999; display: none; flex-direction: column; align-items: center; justify-content: center; padding: 20px; }
  .lightbox.open { display: flex; }
  .lb-top { position: absolute; top: 0; left: 0; right: 0; padding: 14px 20px; display: flex; justify-content: space-between; align-items: center; background: rgba(0,0,0,0.5); color: #fff; }
  .lb-img { max-width: 92vw; max-height: 78vh; border-radius: 8px; object-fit: contain; }
  .lb-cap { margin-top: 12px; color: #e2e8f0; font-size: 13px; max-width: 720px; text-align: center; }

  /* Global Search Result */
  .gs-item { padding: 9px 10px; border-radius: 8px; background: var(--bg-card); border: 1px solid var(--border); margin-bottom: 6px; cursor: pointer; }
  .gs-item:hover { border-color: var(--accent); }
  .gs-meta { font-size: 10px; color: var(--green); font-weight: 700; margin-bottom: 2px; }
  .gs-txt { font-size: 12px; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
</head>
<body>
  <aside class="sidebar">
    <div class="sb-header">
      <div>
        <div class="brand"><span>MD</span> CHAT ARCHIVE</div>
        <div class="meta-sub" id="backupMeta"></div>
      </div>
      <button class="btn" id="themeBtn" title="Ganti Mode Terang / Gelap">Light</button>
    </div>
    <div class="stats-bar" id="statsBar"></div>
    <div class="sb-search">
      <input class="input" id="globalSearchInput" placeholder="Cari room / Enter utk Global..." />
      <button class="btn btn-accent" id="globalSearchBtn">Cari</button>
    </div>
    <div class="room-list" id="roomList"></div>
  </aside>

  <main class="main">
    <div class="chat-header" id="chatHeader" style="display:none;">
      <div>
        <div class="chat-title" id="activeRoomTitle"></div>
        <div class="chat-meta" id="activeRoomMeta"></div>
      </div>
      <div style="display:flex;gap:6px;">
        <button class="btn" id="toggleGalleryBtn">Galeri &amp; Info</button>
      </div>
    </div>

    <div class="filter-bar" id="filterBar" style="display:none;">
      <input class="input" id="roomSearchInput" placeholder="Cari pesan / nama file..." style="min-width:190px;flex:1;" />
      <label>Dari:</label><input class="input" type="date" id="dateFrom" />
      <label>Sampai:</label><input class="input" type="date" id="dateTo" />
      <button class="btn" id="resetFilterBtn">Reset</button>
    </div>

    <div class="messages" id="messagesContainer">
      <div class="empty">
        <div style="font-size:32px;font-weight:900;color:var(--accent);">MD CHAT</div>
        <div>Pilih percakapan di sebelah kiri untuk membaca arsip chat offline.</div>
        <div style="font-size:11px;color:var(--dim);">Pastikan seluruh isi file .ZIP sudah diekstrak ke folder yang sama agar gambar &amp; dokumen dapat dibuka.</div>
      </div>
    </div>
  </main>

  <aside class="drawer" id="rightDrawer">
    <div class="drawer-head">
      <span>File &amp; Anggota Room</span>
      <button class="btn" id="closeDrawerBtn">Tutup</button>
    </div>
    <div class="tabs" id="galleryTabs">
      <button class="tab active" data-cat="ALL">Semua</button>
      <button class="tab" data-cat="Image">Image</button>
      <button class="tab" data-cat="Excel">Excel</button>
      <button class="tab" data-cat="PDF">PDF</button>
      <button class="tab" data-cat="Other">Other</button>
      <button class="tab" data-cat="MEMBERS">Anggota</button>
    </div>
    <div class="drawer-body" id="drawerBody"></div>
  </aside>

  <div class="lightbox" id="lightbox">
    <div class="lb-top">
      <div>
        <div id="lbTitle" style="font-weight:700;font-size:13px;"></div>
        <div id="lbSub" style="font-size:11px;color:#94a3b8;"></div>
      </div>
      <div style="display:flex;gap:8px;">
        <a id="lbOpenLink" class="btn btn-accent" target="_blank" style="text-decoration:none;">Buka File Asli</a>
        <button class="btn" id="lbCloseBtn">Tutup</button>
      </div>
    </div>
    <img class="lb-img" id="lbImg" src="" alt="Preview" />
    <div class="lb-cap" id="lbCap"></div>
  </div>

<script>
(function() {
  var DATA = ${safeJson};
  var activeRoomId = null;
  var activeGalleryCat = 'ALL';
  var globalMode = false;

  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmtText(s) {
    return escHtml(s).replace(/\\*(.*?)\\*/g, '<strong>$1</strong>').replace(/_(.*?)_/g, '<em>$1</em>').replace(/\\n/g, '<br/>');
  }
  function encodeRelPath(p) {
    if (!p) return '';
    return p.split('/').map(encodeURIComponent).join('/');
  }
  function getFolderFromPath(p) {
    if (!p) return 'Other';
    var first = p.split('/')[0];
    return ['Image','Excel','PDF','Other'].indexOf(first) >= 0 ? first : 'Other';
  }

  document.getElementById('backupMeta').textContent = 'Backup: ' + (DATA.waktuBackup || '-');
  var st = DATA.stats || {};
  document.getElementById('statsBar').innerHTML =
    '<div class="stat-pill"><b>' + (st.rooms || 0) + '</b><span>Chat</span></div>' +
    '<div class="stat-pill"><b>' + (st.messages || 0) + '</b><span>Pesan</span></div>' +
    '<div class="stat-pill"><b>' + ((st.Image||0)+(st.Excel||0)+(st.PDF||0)+(st.Other||0)) + '</b><span>Total File</span></div>';

  var themeBtn = document.getElementById('themeBtn');
  themeBtn.onclick = function() {
    document.body.classList.toggle('light');
    themeBtn.textContent = document.body.classList.contains('light') ? 'Dark' : 'Light';
  };

  function renderRooms() {
    var q = (document.getElementById('globalSearchInput').value || '').toLowerCase().trim();
    var listEl = document.getElementById('roomList');
    if (globalMode && q) {
      var hits = [];
      (DATA.rooms || []).forEach(function(r) {
        (r.daftarPesan || []).forEach(function(m) {
          var hay = ((m.pesan || '') + ' ' + (m.namaFileAsli || '') + ' ' + (m.pengirim || '')).toLowerCase();
          if (hay.indexOf(q) !== -1) hits.push({ room: r, msg: m });
        });
      });
      var html = '<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 6px 8px;font-size:11px;font-weight:700;color:var(--accent);">' +
        '<span>Hasil Global (' + hits.length + ')</span>' +
        '<button class="btn" id="exitGlobalBtn" style="padding:2px 8px;">Tutup</button></div>';
      if (hits.length === 0) {
        html += '<div style="padding:16px;text-align:center;font-size:12px;color:var(--muted);">Tidak ditemukan pesan cocok.</div>';
      } else {
        hits.slice(0, 300).forEach(function(h) {
          html += '<div class="gs-item" data-rid="' + escHtml(h.room.roomId) + '" data-mid="' + escHtml(h.msg.id) + '">' +
            '<div class="gs-meta">' + escHtml(h.room.namaRuangan) + ' • ' + escHtml(h.msg.pengirim) + ' (' + escHtml((h.msg.tanggal || '').slice(0,16)) + ')</div>' +
            '<div class="gs-txt">' + escHtml(h.msg.pesan || h.msg.namaFileAsli || 'Lampiran') + '</div></div>';
        });
      }
      listEl.innerHTML = html;
      var exitBtn = document.getElementById('exitGlobalBtn');
      if (exitBtn) exitBtn.onclick = function() { globalMode = false; renderRooms(); };
      listEl.querySelectorAll('.gs-item').forEach(function(el) {
        el.onclick = function() {
          var rid = el.getAttribute('data-rid');
          var mid = el.getAttribute('data-mid');
          globalMode = false;
          selectRoom(rid, mid);
        };
      });
      return;
    }

    var rooms = (DATA.rooms || []).filter(function(r) {
      return !q || (r.namaRuangan || '').toLowerCase().indexOf(q) !== -1;
    });
    if (rooms.length === 0) {
      listEl.innerHTML = '<div style="padding:16px;text-align:center;font-size:12px;color:var(--muted);">Tidak ada percakapan.</div>';
      return;
    }
    listEl.innerHTML = rooms.map(function(r) {
      var isAct = r.roomId === activeRoomId ? ' active' : '';
      var badgeCls = r.tipe === 'group' ? 'badge-group' : 'badge-private';
      var lastDate = (r.pesanTerakhirPada || '').slice(0, 10);
      return '<div class="room-item' + isAct + '" data-rid="' + escHtml(r.roomId) + '">' +
        '<div class="room-top"><div class="room-name">' + escHtml(r.namaRuangan || r.roomId) + '</div>' +
        '<span class="badge ' + badgeCls + '">' + escHtml(r.tipe || 'chat') + '</span></div>' +
        '<div class="room-sub"><span>' + (r.totalPesan || 0) + ' pesan</span><span>' + escHtml(lastDate) + '</span></div></div>';
    }).join('');
    listEl.querySelectorAll('.room-item').forEach(function(el) {
      el.onclick = function() { selectRoom(el.getAttribute('data-rid')); };
    });
  }

  function getActiveRoom() {
    return (DATA.rooms || []).find(function(r) { return r.roomId === activeRoomId; }) || null;
  }

  function selectRoom(roomId, jumpMsgId) {
    activeRoomId = roomId;
    document.getElementById('roomSearchInput').value = '';
    document.getElementById('dateFrom').value = '';
    document.getElementById('dateTo').value = '';
    document.getElementById('chatHeader').style.display = 'flex';
    document.getElementById('filterBar').style.display = 'flex';
    renderRooms();
    renderMessages();
    renderDrawer();
    if (jumpMsgId) {
      setTimeout(function() { jumpToMsg(jumpMsgId); }, 100);
    } else {
      var mc = document.getElementById('messagesContainer');
      mc.scrollTop = mc.scrollHeight;
    }
  }

  function jumpToMsg(mid) {
    var el = document.getElementById('msg-' + mid);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('flash');
    setTimeout(function() { el.classList.remove('flash'); }, 2200);
  }

  function renderMessages() {
    var room = getActiveRoom();
    if (!room) return;
    document.getElementById('activeRoomTitle').textContent = room.namaRuangan || room.roomId;
    var fileCount = (room.daftarPesan || []).filter(function(m) { return !!m.lokasiFileDiBackup; }).length;
    document.getElementById('activeRoomMeta').textContent =
      (room.tipe === 'group' ? 'Grup' : 'Private') + ' • ' + (room.totalPesan || 0) + ' pesan • ' + fileCount + ' file tersimpan';

    var q = (document.getElementById('roomSearchInput').value || '').toLowerCase().trim();
    var dFrom = document.getElementById('dateFrom').value;
    var dTo = document.getElementById('dateTo').value;

    var list = (room.daftarPesan || []).filter(function(m) {
      var day = (m.tanggal || '').slice(0, 10);
      if (dFrom && day && day < dFrom) return false;
      if (dTo && day && day > dTo) return false;
      if (q) {
        var hay = ((m.pesan || '') + ' ' + (m.namaFileAsli || '') + ' ' + (m.pengirim || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var mc = document.getElementById('messagesContainer');
    if (list.length === 0) {
      mc.innerHTML = '<div class="empty">Tidak ada pesan yang sesuai dengan filter.</div>';
      return;
    }

    var html = '';
    var lastDay = '';
    list.forEach(function(m) {
      var day = (m.tanggal || '').slice(0, 10) || 'Tanpa Tanggal';
      if (day !== lastDay) {
        html += '<div class="date-sep">' + escHtml(day) + '</div>';
        lastDay = day;
      }
      var isMe = m.uid && m.uid === DATA.adminUid;
      var tags = '';
      if (m.isPinned) tags += '<span class="pin-tag">★ Disematkan</span>';
      if (m.isForwarded) tags += '<span>↪ Diteruskan</span>';
      if (m.isEdited) tags += '<span>(diedit)</span>';

      var mediaHtml = '';
      if (m.lokasiFileDiBackup) {
        var rel = encodeRelPath(m.lokasiFileDiBackup);
        var folder = getFolderFromPath(m.lokasiFileDiBackup);
        if (m.isImage || folder === 'Image') {
          mediaHtml += '<img class="msg-img" src="' + rel + '" data-src="' + rel + '" data-title="' + escHtml(m.namaFileAsli || m.lokasiFileDiBackup) + '" data-sub="' + escHtml((m.pengirim || '') + ' • ' + (m.tanggal || '')) + '" data-cap="' + escHtml(m.pesan || '') + '" alt="' + escHtml(m.namaFileAsli || 'Image') + '" />';
        }
        mediaHtml += '<a class="file-card" href="' + rel + '" target="_blank">' +
          '<span class="file-badge fb-' + folder + '">' + folder.toUpperCase() + '</span>' +
          '<div class="file-info"><div class="file-name">' + escHtml(m.namaFileAsli || m.lokasiFileDiBackup) + '</div>' +
          '<div class="file-path">' + escHtml(m.lokasiFileDiBackup) + '</div></div></a>';
      }

      html += '<div class="msg-row ' + (isMe ? 'me' : 'other') + '" id="msg-' + escHtml(m.id) + '">' +
        '<div class="bubble">' +
        (!isMe ? '<div class="sender">' + escHtml(m.pengirim || 'Pengguna') + '</div>' : '') +
        (tags ? '<div class="tag-line">' + tags + '</div>' : '') +
        mediaHtml +
        (m.pesan ? '<div>' + fmtText(m.pesan) + '</div>' : '') +
        '<div class="msg-time">' + escHtml((m.tanggal || '').slice(11, 16) || m.tanggal || '') + '</div>' +
        '</div></div>';
    });

    mc.innerHTML = html;
    mc.querySelectorAll('.msg-img').forEach(function(img) {
      img.onclick = function() {
        openLightbox(img.getAttribute('data-src'), img.getAttribute('data-title'), img.getAttribute('data-sub'), img.getAttribute('data-cap'));
      };
    });
  }

  function renderDrawer() {
    var room = getActiveRoom();
    var body = document.getElementById('drawerBody');
    if (!room) { body.innerHTML = ''; return; }

    if (activeGalleryCat === 'MEMBERS') {
      var mems = room.peserta || [];
      if (mems.length === 0) {
        body.innerHTML = '<div style="font-size:12px;color:var(--muted);padding:12px;">Data anggota tidak tercatat.</div>';
        return;
      }
      body.innerHTML = mems.map(function(u) {
        return '<div class="gal-item"><div class="file-info"><div class="file-name">' + escHtml(u.nama || u.uid) + '</div>' +
          '<div class="file-path">' + escHtml(u.email || '-') + '</div></div></div>';
      }).join('');
      return;
    }

    var files = (room.daftarPesan || []).filter(function(m) {
      if (!m.lokasiFileDiBackup) return false;
      if (activeGalleryCat === 'ALL') return true;
      return getFolderFromPath(m.lokasiFileDiBackup) === activeGalleryCat;
    }).reverse();

    if (files.length === 0) {
      body.innerHTML = '<div style="font-size:12px;color:var(--muted);padding:12px;">Tidak ada file di kategori ini.</div>';
      return;
    }

    body.innerHTML = files.map(function(m) {
      var rel = encodeRelPath(m.lokasiFileDiBackup);
      var folder = getFolderFromPath(m.lokasiFileDiBackup);
      var thumb = folder === 'Image'
        ? '<img class="gal-thumb" src="' + rel + '" data-src="' + rel + '" data-title="' + escHtml(m.namaFileAsli) + '" data-sub="' + escHtml(m.pengirim + ' • ' + m.tanggal) + '" data-cap="' + escHtml(m.pesan || '') + '" />'
        : '<span class="file-badge fb-' + folder + '">' + folder.toUpperCase() + '</span>';
      return '<div class="gal-item">' + thumb +
        '<div class="file-info"><div class="file-name" title="' + escHtml(m.namaFileAsli) + '">' + escHtml(m.namaFileAsli || m.lokasiFileDiBackup) + '</div>' +
        '<div class="file-path">' + escHtml((m.tanggal || '').slice(0,16)) + ' • ' + escHtml(m.pengirim || '') + '</div>' +
        '<div class="gal-actions">' +
        '<button class="btn gal-jump" data-mid="' + escHtml(m.id) + '" style="padding:3px 7px;font-size:10px;">Lihat di Chat</button>' +
        '<a class="btn btn-accent" href="' + rel + '" target="_blank" style="padding:3px 7px;font-size:10px;text-decoration:none;">Buka</a>' +
        '</div></div></div>';
    }).join('');

    body.querySelectorAll('.gal-jump').forEach(function(btn) {
      btn.onclick = function() { jumpToMsg(btn.getAttribute('data-mid')); };
    });
    body.querySelectorAll('.gal-thumb').forEach(function(img) {
      img.onclick = function() {
        openLightbox(img.getAttribute('data-src'), img.getAttribute('data-title'), img.getAttribute('data-sub'), img.getAttribute('data-cap'));
      };
    });
  }

  function openLightbox(src, title, sub, cap) {
    document.getElementById('lbImg').src = src;
    document.getElementById('lbTitle').textContent = title || 'Preview';
    document.getElementById('lbSub').textContent = sub || '';
    document.getElementById('lbCap').textContent = cap || '';
    document.getElementById('lbOpenLink').href = src;
    document.getElementById('lightbox').classList.add('open');
  }
  document.getElementById('lbCloseBtn').onclick = function() { document.getElementById('lightbox').classList.remove('open'); };
  document.getElementById('lightbox').onclick = function(e) { if (e.target.id === 'lightbox') e.target.classList.remove('open'); };

  document.getElementById('globalSearchInput').oninput = function() {
    if (!this.value.trim()) globalMode = false;
    renderRooms();
  };
  document.getElementById('globalSearchInput').onkeydown = function(e) {
    if (e.key === 'Enter' && this.value.trim()) { globalMode = true; renderRooms(); }
  };
  document.getElementById('globalSearchBtn').onclick = function() {
    if (document.getElementById('globalSearchInput').value.trim()) { globalMode = true; renderRooms(); }
  };

  document.getElementById('roomSearchInput').oninput = renderMessages;
  document.getElementById('dateFrom').onchange = renderMessages;
  document.getElementById('dateTo').onchange = renderMessages;
  document.getElementById('resetFilterBtn').onclick = function() {
    document.getElementById('roomSearchInput').value = '';
    document.getElementById('dateFrom').value = '';
    document.getElementById('dateTo').value = '';
    renderMessages();
  };

  document.getElementById('toggleGalleryBtn').onclick = function() {
    document.getElementById('rightDrawer').classList.toggle('open');
  };
  document.getElementById('closeDrawerBtn').onclick = function() {
    document.getElementById('rightDrawer').classList.remove('open');
  };
  document.getElementById('galleryTabs').querySelectorAll('.tab').forEach(function(tab) {
    tab.onclick = function() {
      document.getElementById('galleryTabs').querySelectorAll('.tab').forEach(function(t) { t.classList.remove('active'); });
      tab.classList.add('active');
      activeGalleryCat = tab.getAttribute('data-cat');
      renderDrawer();
    };
  });

  renderRooms();
})();
</script>
</body>
</html>`;
};

export default function App() {
  const [user, setUser] = useState(null);
  const [accessStatus, setAccessStatus] = useState('checking'); // 'checking' | 'approved' | 'pending' | 'blocked'
  const [contacts, setContacts] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);

  // State Login Email/Password (support iframe Merch Hub)
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  const [chatRooms, setChatRooms] = useState([]);
  const [activeGroup, setActiveGroup] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  const [sidebarSearch, setSidebarSearch] = useState('');
  const [globalSearchResults, setGlobalSearchResults] = useState(null);
  const [chatSearch, setChatSearch] = useState('');
  const [showChatSearch, setShowChatSearch] = useState(false);
  const [contactSearch, setContactSearch] = useState('');

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);
  const [showFabMenu, setShowFabMenu] = useState(false);
  const [showRoomOptions, setShowRoomOptions] = useState(null);

  const [modalConfig, setModalConfig] = useState({ type: null });
  const [newGroupName, setNewGroupName] = useState('');
  const [forwardTargets, setForwardTargets] = useState([]);
  const [inviteEmail, setInviteEmail] = useState('');

  const [previewMedia, setPreviewMedia] = useState(null);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedMessages, setSelectedMessages] = useState([]);

  // FITUR 1 & 2: MULTI-FILE UPLOAD QUEUE + DRAG & DROP
  const [pendingUploads, setPendingUploads] = useState([]); // [{ id, file, previewUrl, isImage, caption }]
  const [activeUploadIndex, setActiveUploadIndex] = useState(0);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // FITUR 3: JUMP TO NEWEST MESSAGE
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [newMessagesWhileUp, setNewMessagesWhileUp] = useState(0);

  // FITUR 4: ADMIN BACKUP ALL (.ZIP)
  const [backupModal, setBackupModal] = useState({
    open: false,
    running: false,
    phase: '',
    percent: 0,
    stats: { rooms: 0, messages: 0, Image: 0, Excel: 0, PDF: 0, Other: 0, failed: 0 },
    done: false,
    error: ''
  });

  const [currentPinIndex, setCurrentPinIndex] = useState(0);

  const [deleteModalTargets, setDeleteModalTargets] = useState(null);
  const [sysToast, setSysToast] = useState(null);
  const [notifPermission, setNotifPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );

  const [notifSettings, setNotifSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('nexus_notif_settings');
      return saved ? JSON.parse(saved) : {
        enabled: true,
        targetDevice: 'both',
        soundEnabled: true,
        volume: 80,
        vibrateEnabled: true
      };
    } catch (e) {
      return { enabled: true, targetDevice: 'both', soundEnabled: true, volume: 80, vibrateEnabled: true };
    }
  });

  const messagesEndRef = useRef(null);
  const chatScrollRef = useRef(null);
  const fileInputRef = useRef(null);
  const groupPhotoInputRef = useRef(null);
  const textareaRef = useRef(null);

  const longPressTimerRef = useRef(null);
  const lastBackPressRef = useRef(0);
  const lastNotifiedRef = useRef({});
  const isInitialLoadRef = useRef(true);
  const navStateRef = useRef({});
  const swRegistrationRef = useRef(null);
  const audioCtxRef = useRef(null);
  const notifSettingsRef = useRef(notifSettings);
  const uploadingLockRef = useRef(false);
  const dragCounterRef = useRef(0);
  const isUserNearBottomRef = useRef(true);
  const prevMsgCountRef = useRef(0);
  const prevActiveRoomIdRef = useRef(null);
  const backupCancelRef = useRef(false);

  const isAdmin = user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  // OTOMATIS PASANG FAVICON, TITLE & LOGO "MD CHAT"
  useEffect(() => {
    try {
      document.title = 'MD Chat';
      const existingIcons = document.querySelectorAll("link[rel*='icon'], link[rel='apple-touch-icon']");
      existingIcons.forEach(el => el.parentNode?.removeChild(el));

      const link = document.createElement('link');
      link.type = CUSTOM_LOGO_IMAGE_URL ? 'image/jpeg' : 'image/svg+xml';
      link.rel = 'icon';
      link.href = APP_LOGO;
      document.head.appendChild(link);

      const appleLink = document.createElement('link');
      appleLink.rel = 'apple-touch-icon';
      appleLink.href = APP_LOGO;
      document.head.appendChild(appleLink);
    } catch (e) {}
  }, []);

  useEffect(() => {
    notifSettingsRef.current = notifSettings;
    try {
      localStorage.setItem('nexus_notif_settings', JSON.stringify(notifSettings));
    } catch (e) {}
  }, [notifSettings]);

  const showToast = (msg) => {
    setSysToast(msg);
    setTimeout(() => setSysToast(null), 2600);
  };

  useEffect(() => {
    const unlockAudio = () => {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext && !audioCtxRef.current) {
          audioCtxRef.current = new AudioContext();
        }
        if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume();
        }
      } catch (e) {}
    };
    window.addEventListener('touchstart', unlockAudio, { passive: true });
    window.addEventListener('click', unlockAudio, { passive: true });
    return () => {
      window.removeEventListener('touchstart', unlockAudio);
      window.removeEventListener('click', unlockAudio);
    };
  }, []);

  const playNotificationSound = (customVol = null) => {
    const cfg = notifSettingsRef.current;
    if (!cfg.soundEnabled && customVol === null) return;
    const vol = (customVol !== null ? customVol : cfg.volume) / 100;
    if (vol <= 0) return;

    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!audioCtxRef.current && AudioContext) {
        audioCtxRef.current = new AudioContext();
      }
      const ctx = audioCtxRef.current;
      if (ctx) {
        if (ctx.state === 'suspended') ctx.resume();
        const now = ctx.currentTime;
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(587.33, now);
        osc1.frequency.setValueAtTime(880, now + 0.12);
        gain1.gain.setValueAtTime(vol * 0.6, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.45);
        return;
      }
    } catch (e) {}

    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3');
      audio.volume = Math.min(1, Math.max(0, vol));
      audio.play().catch(() => {});
    } catch (e) {}
  };

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then((reg) => {
        swRegistrationRef.current = reg;
      }).catch(() => {
        try {
          const swCode = `
            self.addEventListener('install', (e) => self.skipWaiting());
            self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
            self.addEventListener('notificationclick', (e) => { e.notification.close(); });
          `;
          const blob = new Blob([swCode], { type: 'application/javascript' });
          navigator.serviceWorker.register(URL.createObjectURL(blob)).then((reg) => {
            swRegistrationRef.current = reg;
          }).catch(() => {});
        } catch (e) {}
      });
    }
  }, []);

  // MULTI-FILE HELPERS
  const addFilesToPending = (fileList) => {
    if (!fileList || fileList.length === 0) return;
    const arr = Array.from(fileList).filter(Boolean);
    if (arr.length === 0) return;

    const newItems = arr.map((file, idx) => {
      const isImage = file.type?.startsWith('image/') || false;
      return {
        id: `${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: isImage ? URL.createObjectURL(file) : null,
        isImage,
        caption: ''
      };
    });

    setPendingUploads(prev => {
      const merged = [...prev, ...newItems];
      setActiveUploadIndex(prev.length); // Fokus ke file baru yang baru ditambahkan
      return merged;
    });
  };

  const removePendingUpload = (indexToRemove) => {
    setPendingUploads(prev => {
      const target = prev[indexToRemove];
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      const next = prev.filter((_, idx) => idx !== indexToRemove);
      if (next.length === 0) {
        setActiveUploadIndex(0);
      } else if (activeUploadIndex >= next.length) {
        setActiveUploadIndex(next.length - 1);
      }
      return next;
    });
  };

  const clearAllPendingUploads = () => {
    setPendingUploads(prev => {
      prev.forEach(item => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
      return [];
    });
    setActiveUploadIndex(0);
  };

  const updatePendingCaption = (index, value) => {
    setPendingUploads(prev =>
      prev.map((item, idx) => (idx === index ? { ...item, caption: value } : item))
    );
  };

  // SINKRONISASI STATE KE REF UNTUK HANDLER TOMBOL BACK HP
  useEffect(() => {
    navStateRef.current = {
      previewMedia,
      hasPendingUploads: pendingUploads.length > 0,
      backupOpen: backupModal.open,
      deleteModalTargets,
      modalType: modalConfig.type,
      isSelectionMode,
      showGroupInfo,
      showChatSearch,
      isMobileChatOpen
    };
  }, [previewMedia, pendingUploads.length, backupModal.open, deleteModalTargets, modalConfig.type, isSelectionMode, showGroupInfo, showChatSearch, isMobileChatOpen]);

  useEffect(() => {
    window.history.pushState({ page: 'md_chat_root' }, '');

    const handlePopState = () => {
      const s = navStateRef.current;

      if (s.previewMedia) {
        setPreviewMedia(null);
        window.history.pushState({ page: 'md_chat_root' }, '');
      } else if (s.hasPendingUploads) {
        if (!uploadingLockRef.current) {
          clearAllPendingUploads();
        }
        window.history.pushState({ page: 'md_chat_root' }, '');
      } else if (s.backupOpen) {
        if (!backupModal.running) {
          setBackupModal(prev => ({ ...prev, open: false }));
        }
        window.history.pushState({ page: 'md_chat_root' }, '');
      } else if (s.deleteModalTargets) {
        setDeleteModalTargets(null);
        window.history.pushState({ page: 'md_chat_root' }, '');
      } else if (s.modalType) {
        setModalConfig({ type: null });
        setForwardTargets([]);
        window.history.pushState({ page: 'md_chat_root' }, '');
      } else if (s.isSelectionMode) {
        setIsSelectionMode(false);
        setSelectedMessages([]);
        window.history.pushState({ page: 'md_chat_root' }, '');
      } else if (s.showGroupInfo) {
        setShowGroupInfo(false);
        window.history.pushState({ page: 'md_chat_root' }, '');
      } else if (s.showChatSearch) {
        setShowChatSearch(false);
        setChatSearch('');
        window.history.pushState({ page: 'md_chat_root' }, '');
      } else if (s.isMobileChatOpen) {
        setIsMobileChatOpen(false);
        window.history.pushState({ page: 'md_chat_root' }, '');
      } else {
        const now = Date.now();
        if (now - lastBackPressRef.current < 2000) {
          window.history.back();
        } else {
          lastBackPressRef.current = now;
          showToast("Tekan kembali sekali lagi untuk keluar aplikasi");
          window.history.pushState({ page: 'md_chat_root' }, '');
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      alert("Browser di perangkat ini tidak mendukung notifikasi sistem.");
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === 'granted') {
      showToast("Izin Notifikasi Sistem Aktif!");
      triggerExternalNotification("MD Chat", "Notifikasi Pop-up & Suara berhasil diaktifkan!", APP_LOGO, true);
    } else {
      showToast("Izin notifikasi ditolak di pengaturan browser.");
    }
  };

  const triggerExternalNotification = async (roomName, messageText, avatarUrl, isTest = false) => {
    const cfg = notifSettingsRef.current;
    if (!cfg.enabled && !isTest) return;

    const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth <= 768;
    if (!isTest) {
      if (cfg.targetDevice === 'mobile' && !isMobileDevice) return;
      if (cfg.targetDevice === 'desktop' && isMobileDevice) return;
    }

    if (cfg.soundEnabled || isTest) {
      playNotificationSound();
    }
    if ((cfg.vibrateEnabled || isTest) && navigator.vibrate) {
      try { navigator.vibrate([300, 100, 300, 100, 400]); } catch (e) {}
    }

    if (!('Notification' in window) || Notification.permission !== 'granted') return;

    const options = {
      body: messageText || 'Mengirim lampiran file...',
      icon: avatarUrl || APP_LOGO,
      badge: APP_LOGO,
      tag: `mdchat-msg-${Date.now()}`,
      renotify: true,
      requireInteraction: true,
      silent: false,
      timestamp: Date.now(),
      vibrate: cfg.vibrateEnabled ? [300, 100, 300, 100, 400] : [200]
    };

    try {
      if ('serviceWorker' in navigator) {
        const reg = swRegistrationRef.current || await navigator.serviceWorker.getRegistration();
        if (reg && reg.showNotification) {
          await reg.showNotification(roomName, options);
          return;
        }
      }
      const notif = new Notification(roomName, options);
      notif.onclick = () => { window.focus(); notif.close(); };
    } catch (err) {
      try {
        const notif = new Notification(roomName, options);
        notif.onclick = () => { window.focus(); notif.close(); };
      } catch (e) {}
    }
  };

  const togglePinRoom = async (room) => {
    const isPinned = room.pinnedBy?.includes(user.uid);
    try {
      await updateDoc(doc(db, 'chatRooms', room.id), {
        pinnedBy: isPinned ? arrayRemove(user.uid) : arrayUnion(user.uid)
      });
      showToast(isPinned ? "Sematan obrolan dilepas" : "Obrolan disematkan ke atas");
    } catch (e) {}
    setShowRoomOptions(null);
  };

  const toggleMuteRoom = async (room) => {
    const isMuted = room.mutedBy?.includes(user.uid);
    try {
      await updateDoc(doc(db, 'chatRooms', room.id), {
        mutedBy: isMuted ? arrayRemove(user.uid) : arrayUnion(user.uid)
      });
      showToast(isMuted ? `Notifikasi ${room.displayName} diaktifkan` : `Notifikasi ${room.displayName} dibisukan`);
    } catch (e) {}
    setShowRoomOptions(null);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const joinRoomId = params.get('join');
    if (joinRoomId) {
      localStorage.setItem('mdchat_pending_join', joinRoomId);
    }
  }, []);

  // PENDAFTARAN AKUN & DETEKSI PERLU IZIN ADMIN
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setAccessStatus('checking');
        return;
      }

      setAccessStatus('checking');
      const userRef = doc(db, 'users', currentUser.uid);
      const isUserAdmin = currentUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
      const safeName = getSafeName(currentUser);
      const safePhoto = getSafePhoto(currentUser);

      try {
        const snap = await getDoc(userRef);
        const pendingJoinId = localStorage.getItem('mdchat_pending_join') || null;

        if (!snap.exists()) {
          await setDoc(userRef, {
            uid: currentUser.uid,
            email: currentUser.email || '',
            name: safeName,
            photo: safePhoto,
            status: isUserAdmin ? 'approved' : 'pending',
            isApproved: isUserAdmin ? true : false,
            isBlocked: false,
            requestedJoinRoomId: pendingJoinId,
            createdAt: serverTimestamp(),
            lastSeen: serverTimestamp()
          });
          setAccessStatus(isUserAdmin ? 'approved' : 'pending');
        } else {
          const data = snap.data();
          const isLegacyApproved = data.status === undefined && data.isApproved === undefined && !data.isBlocked;
          const approved = isUserAdmin || data.status === 'approved' || data.isApproved === true || isLegacyApproved;

          const updatePayload = {
            email: currentUser.email || '',
            name: data.name || safeName,
            photo: data.photo || safePhoto,
            lastSeen: serverTimestamp()
          };
          if (isLegacyApproved) {
            updatePayload.status = 'approved';
            updatePayload.isApproved = true;
          }
          if (pendingJoinId && !approved) {
            updatePayload.requestedJoinRoomId = pendingJoinId;
          }
          await setDoc(userRef, updatePayload, { merge: true });

          if ((data.isBlocked || data.status === 'blocked') && !isUserAdmin) {
            setAccessStatus('blocked');
          } else if (approved) {
            setAccessStatus('approved');
          } else {
            setAccessStatus('pending');
          }
        }
      } catch (err) {
        console.error("Gagal memeriksa izin akun:", err);
        setAccessStatus(isUserAdmin ? 'approved' : 'pending');
      }
    });
    return () => unsubscribe();
  }, []);

  // LISTEN REAL-TIME STATUS AKUN SENDIRI
  useEffect(() => {
    if (!user) return;
    const unsubSelf = onSnapshot(doc(db, 'users', user.uid), async (docSnap) => {
      if (!docSnap.exists()) return;
      const data = docSnap.data();
      const isUserAdmin = user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

      if ((data.isBlocked || data.status === 'blocked') && !isUserAdmin) {
        setAccessStatus('blocked');
        return;
      }

      const isLegacyApproved = data.status === undefined && data.isApproved === undefined && !data.isBlocked;
      const approved = isUserAdmin || data.status === 'approved' || data.isApproved === true || isLegacyApproved;

      if (approved) {
        setAccessStatus('approved');
        const joinId = localStorage.getItem('mdchat_pending_join') || data.requestedJoinRoomId;
        if (joinId) {
          try {
            await updateDoc(doc(db, 'chatRooms', joinId), {
              participants: arrayUnion(user.uid),
              removedParticipants: arrayRemove(user.uid)
            });
            await updateDoc(doc(db, 'users', user.uid), { requestedJoinRoomId: null });
            localStorage.removeItem('mdchat_pending_join');
            window.history.replaceState({}, document.title, window.location.pathname);
            showToast("Izin disetujui! Anda berhasil bergabung ke grup.");
          } catch (e) {
            localStorage.removeItem('mdchat_pending_join');
          }
        }
      } else {
        setAccessStatus('pending');
      }
    });
    return () => unsubSelf();
  }, [user]);

  // LISTEN DAFTAR KONTAK & ANTRIAN PERSETUJUAN ADMIN
  useEffect(() => {
    if (!user || accessStatus !== 'approved') return;
    const qUsers = query(collection(db, 'users'));
    const unsub = onSnapshot(qUsers, (snapshot) => {
      const allDocs = snapshot.docs.map(d => d.data());
      const approvedList = [];
      const pendingList = [];

      allDocs.forEach(u => {
        if (u.uid === user.uid || u.isBlocked || u.status === 'blocked') return;
        const isLegacy = u.status === undefined && u.isApproved === undefined;
        if (u.status === 'approved' || u.isApproved === true || isLegacy || u.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
          approvedList.push(u);
        } else {
          pendingList.push(u);
        }
      });

      setContacts(approvedList);
      setPendingUsers(pendingList);
    });
    return () => unsub();
  }, [user, accessStatus]);

  // LISTEN DAFTAR CHAT
  useEffect(() => {
    if (!user || accessStatus !== 'approved') return;
    const qRooms = query(collection(db, 'chatRooms'), orderBy('lastMessageTime', 'desc'));
    const unsub = onSnapshot(qRooms, (snapshot) => {
      const rooms = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const processedRooms = [];
      let totalUnreadGlobal = 0;

      rooms.forEach(room => {
        const isKicked = room.removedParticipants?.includes(user.uid);
        if (isKicked && !isAdmin) return;

        const isParticipant = room.type === 'group' || (room.type === 'private' && room.participants?.includes(user.uid));
        const hasMessages = !!room.lastMessage;
        const isCreator = room.createdBy === user.uid;

        if (isParticipant && (hasMessages || isCreator)) {
          if (room.type === 'private') {
            const otherUid = room.participants.find(uid => uid !== user.uid);
            const otherName = room.participantNames?.[room.participants.indexOf(otherUid)];
            const otherPhoto = contacts.find(c => c.uid === otherUid)?.photo || 'https://api.dicebear.com/7.x/initials/svg?seed=user';
            room.displayAvatar = otherPhoto;
            room.displayName = otherName || 'Pengguna';
          } else {
            room.displayAvatar = room.avatar;
            room.displayName = room.name;
          }

          room.isPinnedRoom = room.pinnedBy?.includes(user.uid) || false;
          room.isMutedRoom = room.mutedBy?.includes(user.uid) || false;

          const isMobile = window.innerWidth <= 768;
          const isRoomActivelyViewed = activeGroup?.id === room.id && (!isMobile || isMobileChatOpen) && document.visibilityState === 'visible';
          room.badgeCount = isRoomActivelyViewed ? 0 : (room.unreadCount?.[user.uid] || 0);
          totalUnreadGlobal += room.badgeCount;

          const senderPrefix = (room.type === 'group' && room.lastSenderName)
            ? `${room.lastSenderId === user.uid ? 'Anda' : room.lastSenderName.split(' ')[0]}: `
            : '';
          room.formattedPreview = room.lastMessage ? `${senderPrefix}${room.lastMessage}` : 'Belum ada pesan';

          const msgTimeStr = room.lastMessageTime?.toMillis()?.toString();
          if (!isInitialLoadRef.current && msgTimeStr && lastNotifiedRef.current[room.id] !== msgTimeStr) {
            if (room.lastSenderId && room.lastSenderId !== user.uid && room.lastMessage && !room.isMutedRoom) {
              if (document.visibilityState !== 'visible' || !document.hasFocus() || !isRoomActivelyViewed) {
                const notifBody = room.type === 'group' && room.lastSenderName
                  ? `${room.lastSenderName}: ${room.lastMessage}`
                  : room.lastMessage;
                triggerExternalNotification(room.displayName, notifBody, room.displayAvatar);
              }
            }
          }
          if (msgTimeStr) {
            lastNotifiedRef.current[room.id] = msgTimeStr;
          }

          processedRooms.push(room);
        }
      });

      processedRooms.sort((a, b) => {
        if (a.isPinnedRoom && !b.isPinnedRoom) return -1;
        if (!a.isPinnedRoom && b.isPinnedRoom) return 1;
        const timeA = a.lastMessageTime?.toMillis?.() || 0;
        const timeB = b.lastMessageTime?.toMillis?.() || 0;
        return timeB - timeA;
      });

      isInitialLoadRef.current = false;
      setChatRooms(processedRooms);

      if (activeGroup) {
        const updatedActive = processedRooms.find(r => r.id === activeGroup.id);
        if (updatedActive) setActiveGroup(updatedActive);
      }

      if ('setAppBadge' in navigator) {
        if (totalUnreadGlobal > 0) navigator.setAppBadge(totalUnreadGlobal).catch(() => {});
        else navigator.clearAppBadge().catch(() => {});
      }
      document.title = totalUnreadGlobal > 0 ? `(${totalUnreadGlobal}) MD Chat` : 'MD Chat';
    });
    return () => unsub();
  }, [user, accessStatus, contacts, activeGroup?.id, isMobileChatOpen]);

  // LISTEN PESAN ROOM AKTIF + SMART AUTO-SCROLL / JUMP TO NEWEST
  useEffect(() => {
    if (!user || accessStatus !== 'approved' || !activeGroup) return;
    setCurrentPinIndex(0);
    setNewMessagesWhileUp(0);
    setShowScrollToBottom(false);
    isUserNearBottomRef.current = true;
    prevActiveRoomIdRef.current = activeGroup.id;
    prevMsgCountRef.current = 0;

    if (activeGroup.id) {
      updateDoc(doc(db, 'chatRooms', activeGroup.id), { [`unreadCount.${user.uid}`]: 0 }).catch(() => {});
    }

    const q = query(collection(db, `messages_${activeGroup.id}`), orderBy('timestamp', 'asc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const visibleCount = docs.filter(m => !m.deletedFor?.includes(user.uid)).length;
      const isFirstLoadForRoom = prevMsgCountRef.current === 0;
      const addedCount = visibleCount - prevMsgCountRef.current;
      const latestMsg = docs[docs.length - 1];

      setMessages(docs);

      if (isFirstLoadForRoom || isUserNearBottomRef.current || latestMsg?.uid === user.uid) {
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: isFirstLoadForRoom ? 'auto' : 'smooth' });
        }, 80);
        setNewMessagesWhileUp(0);
      } else if (addedCount > 0) {
        setNewMessagesWhileUp(prev => prev + addedCount);
      }

      prevMsgCountRef.current = visibleCount;

      if (document.visibilityState === 'visible') {
        updateDoc(doc(db, 'chatRooms', activeGroup.id), { [`unreadCount.${user.uid}`]: 0 }).catch(() => {});
      }
    });

    setIsSelectionMode(false); setSelectedMessages([]); setShowGroupInfo(false); setChatSearch(''); setShowChatSearch(false);
    return () => unsub();
  }, [activeGroup?.id, user, accessStatus]);

  // FITUR 1: MULTI-IMAGE COPY/PASTE (BISA PASTE BERKALI-KALI & BANYAK FOTO SEKALIGUS)
  useEffect(() => {
    const handlePaste = (e) => {
      if (!user || accessStatus !== 'approved' || !activeGroup || modalConfig.type || isUploading) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      const pastedFiles = [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].kind === 'file') {
          const file = items[i].getAsFile();
          if (file) {
            // Beri nama yang jelas jika gambar dari screenshot clipboard tidak punya nama spesifik
            let finalFile = file;
            if (!file.name || file.name === 'image.png') {
              const stamp = formatDatePrefix(new Date());
              const ext = (file.type?.split('/')[1] || 'png').replace('jpeg', 'jpg');
              finalFile = new File([file], `Paste_${stamp}_${i + 1}.${ext}`, { type: file.type });
            }
            pastedFiles.push(finalFile);
          }
        }
      }
      if (pastedFiles.length > 0) {
        e.preventDefault();
        addFilesToPending(pastedFiles);
        showToast(`${pastedFiles.length} file ditambahkan ke antrean kirim`);
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [user, accessStatus, activeGroup, modalConfig.type, isUploading]);

  // FITUR 2: DRAG & DROP HANDLERS
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!activeGroup || isUploading) return;
    if (e.dataTransfer?.types && Array.from(e.dataTransfer.types).includes('Files')) {
      dragCounterRef.current += 1;
      setIsDraggingFile(true);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current -= 1;
    if (dragCounterRef.current <= 0) {
      dragCounterRef.current = 0;
      setIsDraggingFile(false);
    }
  };

  const handleDropFiles = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current = 0;
    setIsDraggingFile(false);
    if (!activeGroup || isUploading) return;
    const dropped = e.dataTransfer?.files;
    if (dropped && dropped.length > 0) {
      addFilesToPending(dropped);
      showToast(`${dropped.length} file siap dikirim`);
    }
  };

  // FITUR 3: MONITOR SCROLL UNTUK TOMBOL JUMP TO NEWEST MESSAGE
  const handleChatScroll = () => {
    const el = chatScrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < 220;
    isUserNearBottomRef.current = nearBottom;
    setShowScrollToBottom(!nearBottom);
    if (nearBottom) {
      setNewMessagesWhileUp(0);
    }
  };

  const scrollToBottomNewest = () => {
    isUserNearBottomRef.current = true;
    setShowScrollToBottom(false);
    setNewMessagesWhileUp(0);
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // FITUR 4: ADMIN BACKUP ALL (.ZIP) — TERPISAH FOLDER IMAGE, EXCEL, PDF, OTHER, CHATS (JSON) + TANGGAL & NAMA ASLI
  const handleStartBackupAll = async () => {
    if (!isAdmin) return;
    backupCancelRef.current = false;

    setBackupModal({
      open: true,
      running: true,
      phase: 'Memuat modul kompresi ZIP...',
      percent: 2,
      stats: { rooms: 0, messages: 0, Image: 0, Excel: 0, PDF: 0, Other: 0, failed: 0 },
      done: false,
      error: ''
    });

    try {
      const JSZip = await loadJSZip();
      const zip = new JSZip();

      const chatsFolder = zip.folder('Chats');
      const folders = {
        Image: zip.folder('Image'),
        Excel: zip.folder('Excel'),
        PDF: zip.folder('PDF'),
        Other: zip.folder('Other')
      };

      setBackupModal(prev => ({ ...prev, phase: 'Mengambil daftar pengguna & seluruh obrolan...', percent: 5 }));

      // Ambil semua user untuk resolusi nama
      const usersSnap = await getDocs(collection(db, 'users'));
      const usersMap = {};
      usersSnap.forEach(d => {
        const uData = d.data();
        usersMap[uData.uid || d.id] = uData;
      });

      const roomsSnap = await getDocs(query(collection(db, 'chatRooms'), orderBy('lastMessageTime', 'desc')));
      const allRooms = roomsSnap.docs.map(d => ({ id: d.id, ...d.data() }));

      const stats = { rooms: allRooms.length, messages: 0, Image: 0, Excel: 0, PDF: 0, Other: 0, failed: 0 };
      const failedLog = [];
      const usedPaths = new Set();
      const allFileTasks = [];
      const roomExports = [];

      // Langkah 1: Baca seluruh pesan dari tiap room
      for (let i = 0; i < allRooms.length; i++) {
        if (backupCancelRef.current) throw new Error('Backup dibatalkan oleh Admin.');
        const room = allRooms[i];
        const roomLabel =
          room.type === 'private'
            ? `Private_${(room.participantNames || []).join('_dan_') || room.id}`
            : `Group_${room.name || room.id}`;

        setBackupModal(prev => ({
          ...prev,
          phase: `Membaca obrolan (${i + 1}/${allRooms.length}): ${roomLabel}`,
          percent: 5 + Math.round(((i + 1) / Math.max(1, allRooms.length)) * 15)
        }));

        const msgSnap = await getDocs(query(collection(db, `messages_${room.id}`), orderBy('timestamp', 'asc')));
        const roomMsgs = [];

        msgSnap.forEach(docSnap => {
          const m = docSnap.data();
          stats.messages += 1;

          const datePrefix = formatDatePrefix(m.timestamp);
          const dateReadable = formatReadableDate(m.timestamp);
          let backupFilePath = null;

          if (m.fileData) {
            const folderName = detectBackupFolder(m.fileName, m.isImage, m.fileData);
            let originalName = sanitizeFilename(m.fileName || (m.isImage ? 'image' : 'lampiran'));

            // Pastikan memiliki ekstensi jika nama asli tidak menyertakannya
            if (!originalName.includes('.')) {
              const detectedExt = getExtensionFromUrlOrMime(m.fileData);
              if (detectedExt) {
                originalName = `${originalName}.${detectedExt}`;
              } else if (m.isImage) {
                originalName = `${originalName}.jpg`;
              }
            }

            // Sisipkan tanggal di awal, sambil mempertahankan nama file aslinya
            const baseFilename = `${datePrefix}_${originalName}`;
            let finalFilename = baseFilename;
            let counter = 2;
            while (usedPaths.has(`${folderName}/${finalFilename}`)) {
              const dotIdx = baseFilename.lastIndexOf('.');
              if (dotIdx > 0) {
                finalFilename = `${baseFilename.slice(0, dotIdx)}_${counter}${baseFilename.slice(dotIdx)}`;
              } else {
                finalFilename = `${baseFilename}_${counter}`;
              }
              counter += 1;
            }
            usedPaths.add(`${folderName}/${finalFilename}`);
            backupFilePath = `${folderName}/${finalFilename}`;

            allFileTasks.push({
              url: m.fileData,
              folderName,
              finalFilename,
              roomLabel,
              originalName: m.fileName || ''
            });
          }

          roomMsgs.push({
            id: docSnap.id,
            tanggal: dateReadable,
            uid: m.uid || '',
            pengirim: m.senderName || usersMap[m.uid]?.name || 'Pengguna',
            pesan: m.text || '',
            namaFileAsli: m.fileName || null,
            lokasiFileDiBackup: backupFilePath,
            urlCloudinary: m.fileData || null,
            isImage: !!m.isImage,
            isPinned: !!m.isPinned,
            isEdited: !!m.isEdited,
            isForwarded: !!m.isForwarded
          });
        });

        const roomDate = formatDatePrefix(room.lastMessageTime || room.createdAt).slice(0, 10);
        const safeRoomFileName = sanitizeFilename(`${roomDate}_${roomLabel}`).slice(0, 80);
        let jsonFileName = `${safeRoomFileName}.json`;
        let jCount = 2;
        while (usedPaths.has(`Chats/${jsonFileName}`)) {
          jsonFileName = `${safeRoomFileName}_${jCount}.json`;
          jCount += 1;
        }
        usedPaths.add(`Chats/${jsonFileName}`);

        roomExports.push({
          jsonFileName,
          payload: {
            roomId: room.id,
            namaRuangan: room.type === 'private' ? (room.participantNames || []).join(' & ') : room.name,
            tipe: room.type,
            peserta: (room.participants || []).map(uid => ({
              uid,
              nama: usersMap[uid]?.name || '',
              email: usersMap[uid]?.email || ''
            })),
            dibuatPada: formatReadableDate(room.createdAt),
            pesanTerakhirPada: formatReadableDate(room.lastMessageTime),
            totalPesan: roomMsgs.length,
            daftarPesan: roomMsgs
          }
        });
      }

      // Simpan semua JSON percakapan ke folder Chats/
      roomExports.forEach(item => {
        chatsFolder.file(item.jsonFileName, JSON.stringify(item.payload, null, 2));
      });

      // Langkah 2: Unduh semua file media & dokumen dari Cloudinary ke masing-masing folder
      const totalFiles = allFileTasks.length;
      for (let i = 0; i < totalFiles; i++) {
        if (backupCancelRef.current) throw new Error('Backup dibatalkan oleh Admin.');
        const task = allFileTasks[i];
        setBackupModal(prev => ({
          ...prev,
          phase: `Mengunduh file (${i + 1}/${totalFiles}): ${task.finalFilename}`,
          percent: 20 + Math.round(((i + 1) / Math.max(1, totalFiles)) * 65),
          stats: { ...stats }
        }));

        try {
          const resp = await fetch(task.url);
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          const blob = await resp.blob();
          folders[task.folderName].file(task.finalFilename, blob);
          stats[task.folderName] += 1;
        } catch (err) {
          stats.failed += 1;
          failedLog.push({
            file: task.finalFilename,
            folder: task.folderName,
            room: task.roomLabel,
            url: task.url,
            error: err?.message || 'Gagal diunduh'
          });
        }
      }

      // Simpan ringkasan backup di root zip
      const now = new Date();
      zip.file(
        '00_RINGKASAN_BACKUP.json',
        JSON.stringify(
          {
            aplikasi: 'MD Chat',
            waktuBackup: formatReadableDate(now),
            dibuatOleh: `${getSafeName(user)} (${user.email})`,
            statistik: stats,
            fileGagalUnduh: failedLog
          },
          null,
          2
        )
      );
      // Sertakan Viewer HTML Offline agar hasil backup bisa dibuka langsung seperti chat sungguhan
      const viewerHtml = buildOfflineBackupViewerHtml({
        waktuBackup: formatReadableDate(now),
        dibuatOleh: `${getSafeName(user)} (${user.email})`,
        adminUid: user.uid,
        stats,
        rooms: roomExports.map(item => item.payload)
      });
      zip.file('00_BUKA_BACKUP_CHAT.html', viewerHtml);

      // Langkah 3: Kompres menjadi 1 file .ZIP
      setBackupModal(prev => ({
        ...prev,
        phase: 'Mengemas seluruh folder ke dalam file .ZIP...',
        percent: 86,
        stats: { ...stats }
      }));

      const zipBlob = await zip.generateAsync(
        { type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 5 } },
        (meta) => {
          setBackupModal(prev => ({
            ...prev,
            phase: `Mengemas file .ZIP (${Math.round(meta.percent)}%)...`,
            percent: 85 + Math.round((meta.percent / 100) * 14)
          }));
        }
      );

      if (backupCancelRef.current) throw new Error('Backup dibatalkan oleh Admin.');

      const zipName = `MD_Chat_Backup_${formatDatePrefix(now)}.zip`;
      const downloadUrl = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = zipName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 5000);

      setBackupModal({
        open: true,
        running: false,
        phase: `Backup selesai! File "${zipName}" berhasil diunduh.`,
        percent: 100,
        stats: { ...stats },
        done: true,
        error: ''
      });
    } catch (err) {
      setBackupModal(prev => ({
        ...prev,
        running: false,
        done: false,
        error: err?.message || 'Terjadi kesalahan saat proses backup.'
      }));
    }
  };

  const handleTouchStartMsg = (msgId) => {
    if (isSelectionMode) return;
    longPressTimerRef.current = setTimeout(() => {
      setIsSelectionMode(true);
      setSelectedMessages([msgId]);
      setOpenMenuId(null);
      if (navigator.vibrate) navigator.vibrate(45);
    }, 500);
  };

  const handleTouchEndOrMoveMsg = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleCopyMessages = (msgArray) => {
    const textToCopy = msgArray.map(m => m.text || m.fileData || '').filter(Boolean).join('\n\n');
    if (textToCopy) {
      navigator.clipboard.writeText(textToCopy);
      showToast(`${msgArray.length} pesan disalin ke clipboard`);
    }
    setIsSelectionMode(false);
    setSelectedMessages([]);
    setOpenMenuId(null);
  };

  const syncSidebarLastMessage = async (roomId, remainingMessages) => {
    if (!roomId) return;
    if (!remainingMessages || remainingMessages.length === 0) {
      await updateDoc(doc(db, 'chatRooms', roomId), {
        lastMessage: '',
        lastSenderName: ''
      }).catch(() => {});
    } else {
      const lastMsg = remainingMessages[remainingMessages.length - 1];
      const previewText = lastMsg.text
        ? (lastMsg.text.substring(0, 35) + (lastMsg.text.length > 35 ? '...' : ''))
        : (lastMsg.fileName ? `📎 ${lastMsg.fileName}` : 'Pesan');
      await updateDoc(doc(db, 'chatRooms', roomId), {
        lastMessage: previewText,
        lastSenderId: lastMsg.uid,
        lastSenderName: lastMsg.senderName || ''
      }).catch(() => {});
    }
  };

  const openDeleteConfirmation = (msgId = null) => {
    const targetIds = msgId ? [msgId] : selectedMessages;
    if (targetIds.length === 0) return;
    const targetObjs = messages.filter(m => targetIds.includes(m.id));
    setDeleteModalTargets(targetObjs);
    setOpenMenuId(null);
  };

  const executeDeleteForMe = async () => {
    if (!deleteModalTargets || !activeGroup) return;
    const deletedIds = deleteModalTargets.map(m => m.id);
    try {
      for (const msg of deleteModalTargets) {
        await updateDoc(doc(db, `messages_${activeGroup.id}`, msg.id), {
          deletedFor: arrayUnion(user.uid)
        });
      }
      const remaining = messages.filter(m => !m.deletedFor?.includes(user.uid) && !deletedIds.includes(m.id));
      await syncSidebarLastMessage(activeGroup.id, remaining);
      showToast("Pesan dihapus untuk Anda");
    } catch (err) {
      alert("Gagal menghapus pesan.");
    }
    setDeleteModalTargets(null);
    setIsSelectionMode(false);
    setSelectedMessages([]);
  };

  const executeDeleteForEveryone = async () => {
    if (!deleteModalTargets || !activeGroup) return;
    const deletedIds = deleteModalTargets.map(m => m.id);
    try {
      for (const msg of deleteModalTargets) {
        await deleteDoc(doc(db, `messages_${activeGroup.id}`, msg.id));
      }
      const remaining = messages.filter(m => !deletedIds.includes(m.id) && !m.deletedFor?.includes(user.uid));
      await syncSidebarLastMessage(activeGroup.id, remaining);
      showToast("Pesan dihapus untuk semua orang");
    } catch (err) {
      alert("Gagal menghapus pesan.");
    }
    setDeleteModalTargets(null);
    setIsSelectionMode(false);
    setSelectedMessages([]);
  };

  const handleAddMemberToGroup = async (targetUser) => {
    if (!activeGroup) return;
    try {
      await updateDoc(doc(db, 'chatRooms', activeGroup.id), {
        participants: arrayUnion(targetUser.uid),
        removedParticipants: arrayRemove(targetUser.uid)
      });
      showToast(`${targetUser.name} ditambahkan ke grup`);
    } catch (e) {
      alert("Gagal menambahkan anggota.");
    }
  };

  const handleRemoveMemberFromGroup = async (targetUser) => {
    if (!activeGroup) return;
    if (!window.confirm(`Keluarkan ${targetUser.name} dari grup ${activeGroup.displayName}?`)) return;
    try {
      await updateDoc(doc(db, 'chatRooms', activeGroup.id), {
        participants: arrayRemove(targetUser.uid),
        removedParticipants: arrayUnion(targetUser.uid)
      });
      showToast(`${targetUser.name} dikeluarkan dari grup`);
    } catch (e) {
      alert("Gagal mengeluarkan anggota.");
    }
  };

  const handleSendEmailInvite = (e) => {
    e?.preventDefault();
    if (!inviteEmail.trim() || !activeGroup) return;
    const targetEmail = inviteEmail.trim().toLowerCase();
    const joinLink = `${window.location.origin}/?join=${activeGroup.id}`;

    const existingContact = contacts.find(c => c.email?.toLowerCase() === targetEmail);
    if (existingContact) {
      handleAddMemberToGroup(existingContact);
    }

    const subject = encodeURIComponent(`Undangan Bergabung ke Grup "${activeGroup.displayName}" - MD Chat`);
    const body = encodeURIComponent(
      `Halo,\n\n${getSafeName(user)} mengundang Anda untuk bergabung ke ruang percakapan grup "${activeGroup.displayName}" di aplikasi MD Chat.\n\nKlik tautan di bawah ini untuk login dan meminta izin masuk:\n${joinLink}\n\nSalam,\nTim MD Chat`
    );
    window.open(`mailto:${targetEmail}?subject=${subject}&body=${body}`, '_blank');
    setInviteEmail('');
    showToast("Membuka pengirim email undangan...");
  };

  const handleCopyGroupInviteLink = () => {
    if (!activeGroup) return;
    const joinLink = `${window.location.origin}/?join=${activeGroup.id}`;
    navigator.clipboard.writeText(joinLink);
    showToast("Tautan undangan grup disalin!");
  };

  const handleAdminApproveUser = async (targetUser) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'users', targetUser.uid), {
        status: 'approved',
        isApproved: true,
        isBlocked: false
      });
      if (targetUser.requestedJoinRoomId) {
        await updateDoc(doc(db, 'chatRooms', targetUser.requestedJoinRoomId), {
          participants: arrayUnion(targetUser.uid),
          removedParticipants: arrayRemove(targetUser.uid)
        }).catch(() => {});
      }
      showToast(`Akun ${targetUser.name} berhasil disetujui!`);
    } catch (e) {
      alert("Gagal menyetujui akun.");
    }
  };

  const handleAdminDeleteUserAccount = async (targetUser) => {
    if (!isAdmin) return;
    if (!window.confirm(`PERINGATAN ADMIN:\nTolak dan blokir akun "${targetUser.name}" (${targetUser.email}) dari sistem MD Chat?`)) return;
    try {
      await updateDoc(doc(db, 'users', targetUser.uid), {
        status: 'blocked',
        isApproved: false,
        isBlocked: true
      });
      for (const room of chatRooms) {
        if (room.participants?.includes(targetUser.uid)) {
          await updateDoc(doc(db, 'chatRooms', room.id), {
            participants: arrayRemove(targetUser.uid),
            removedParticipants: arrayUnion(targetUser.uid)
          }).catch(() => {});
        }
      }
      showToast(`Akun ${targetUser.name} ditolak & diblokir.`);
    } catch (e) {
      alert("Gagal memblokir akun.");
    }
  };

  const mapAuthError = (err) => {
    const code = err?.code || '';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Email atau password salah. Jika akun Anda biasa login dengan Gmail, klik "Atur / Lupa Password?" di bawah.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'Email ini sudah terdaftar. Silakan masuk atau gunakan "Atur / Lupa Password?".';
    }
    if (code === 'auth/weak-password') {
      return 'Password minimal 6 karakter.';
    }
    if (code === 'auth/invalid-email') {
      return 'Format alamat email tidak valid.';
    }
    if (code === 'auth/operation-not-allowed') {
      return 'Login Email/Password belum diaktifkan di Firebase Console (Authentication -> Sign-in method).';
    }
    if (code === 'auth/too-many-requests') {
      return 'Terlalu banyak percobaan gagal. Coba lagi beberapa saat.';
    }
    return err?.message || 'Gagal masuk. Periksa koneksi Anda.';
  };

  const handleEmailAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    const email = authEmail.trim();
    if (!email || !authPassword) {
      setAuthError('Masukkan email dan password Anda.');
      return;
    }
    setAuthLoading(true);
    try {
      if (authMode === 'register') {
        const cleanName = authName.trim() || email.split('@')[0];
        const isNewAdmin = email.toLowerCase() === ADMIN_EMAIL.toLowerCase();
        const pendingJoinId = localStorage.getItem('mdchat_pending_join') || null;
        const cred = await createUserWithEmailAndPassword(auth, email, authPassword);
        const photoUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(cleanName)}&backgroundColor=1e293b`;
        await updateProfile(cred.user, { displayName: cleanName, photoURL: photoUrl });
        await setDoc(doc(db, 'users', cred.user.uid), {
          uid: cred.user.uid,
          email: cred.user.email,
          name: cleanName,
          photo: photoUrl,
          status: isNewAdmin ? 'approved' : 'pending',
          isApproved: isNewAdmin ? true : false,
          isBlocked: false,
          requestedJoinRoomId: pendingJoinId,
          createdAt: serverTimestamp(),
          lastSeen: serverTimestamp()
        }, { merge: true });
      } else {
        await signInWithEmailAndPassword(auth, email, authPassword);
      }
    } catch (error) {
      setAuthError(mapAuthError(error));
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setAuthError('');
    setAuthNotice('');
    const email = authEmail.trim();
    if (!email) {
      setAuthError('Ketik alamat email Anda terlebih dahulu di kolom Email, lalu klik Atur / Lupa Password.');
      return;
    }
    setAuthLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setAuthNotice(`Link pengaturan password telah dikirim ke ${email}. Cek Inbox atau folder Spam.`);
    } catch (error) {
      setAuthError(mapAuthError(error));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async () => {
    setAuthError('');
    setAuthNotice('');
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (error) {
      console.error("Error login:", error);
      if (window.self !== window.top) {
        setAuthError('Login Google diblokir oleh browser di dalam iframe. Silakan masuk menggunakan Email & Password di atas.');
      }
    }
  };

  const submitNewGroup = async () => {
    if (!newGroupName.trim()) return;
    const allMemberUids = [user.uid, ...contacts.map(c => c.uid)];
    const avatarUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(newGroupName)}&backgroundColor=0f172a`;
    const newRoom = await addDoc(collection(db, 'chatRooms'), {
      name: newGroupName, type: 'group', avatar: avatarUrl,
      createdAt: serverTimestamp(), lastMessageTime: serverTimestamp(), createdBy: user.uid, participants: allMemberUids, removedParticipants: [], unreadCount: {}, pinnedBy: [], mutedBy: []
    });
    setActiveGroup({ id: newRoom.id, name: newGroupName, displayName: newGroupName, avatar: avatarUrl, displayAvatar: avatarUrl, type: 'group', participants: allMemberUids });
    setModalConfig({ type: null }); setNewGroupName(''); setIsMobileChatOpen(true);
  };

  const submitNewJapri = async (targetUser) => {
    const existingRoom = chatRooms.find(r => r.type === 'private' && r.participants.includes(user.uid) && r.participants.includes(targetUser.uid));
    if (existingRoom) {
      setActiveGroup(existingRoom);
    } else {
      const myName = getSafeName(user);
      const newRoom = await addDoc(collection(db, 'chatRooms'), {
        name: `Private`, type: 'private',
        createdAt: serverTimestamp(), lastMessageTime: serverTimestamp(), createdBy: user.uid,
        participants: [user.uid, targetUser.uid],
        participantNames: [myName, targetUser.name],
        unreadCount: {}, pinnedBy: [], mutedBy: []
      });
      setActiveGroup({ id: newRoom.id, name: 'Private', displayName: targetUser.name, avatar: targetUser.photo, displayAvatar: targetUser.photo, type: 'private', participants: [user.uid, targetUser.uid] });
    }
    setModalConfig({ type: null }); setIsMobileChatOpen(true);
  };

  const handleDeleteRoom = async (roomId) => {
    if (window.confirm("Hapus seluruh ruangan obrolan ini permanen?")) {
      await deleteDoc(doc(db, 'chatRooms', roomId));
      if (activeGroup?.id === roomId) { setActiveGroup(null); setIsMobileChatOpen(false); }
      setShowRoomOptions(null);
    }
  };

  const handleClearAllMessages = async () => {
    if (window.confirm("Bersihkan isi percakapan? (Pesan akan terhapus secara permanen)")) {
      for (const m of messages) {
        await deleteDoc(doc(db, `messages_${activeGroup.id}`, m.id));
      }
      await updateDoc(doc(db, 'chatRooms', activeGroup.id), {
        lastMessage: '',
        lastSenderName: ''
      }).catch(() => {});
      setShowRoomOptions(null);
      showToast("Isi percakapan dibersihkan");
    }
  };

  const togglePinMessage = async (msg) => {
    await updateDoc(doc(db, `messages_${activeGroup.id}`, msg.id), { isPinned: !msg.isPinned, pinnedAt: serverTimestamp() });
    setOpenMenuId(null);
  };

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    if (!newMessage.trim() || !activeGroup) return;

    let msgText = newMessage;
    setNewMessage('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    const myName = getSafeName(user);
    const myPhoto = getSafePhoto(user);

    if (editingMessage) {
      const editId = editingMessage.id;
      setEditingMessage(null);
      await updateDoc(doc(db, `messages_${activeGroup.id}`, editId), { text: msgText, isEdited: true });
      const visible = messages.filter(m => !m.deletedFor?.includes(user.uid));
      if (visible.length > 0 && visible[visible.length - 1].id === editId) {
        await updateDoc(doc(db, 'chatRooms', activeGroup.id), {
          lastMessage: msgText.substring(0, 35) + (msgText.length > 35 ? '...' : '')
        }).catch(() => {});
      }
    } else {
      await addDoc(collection(db, `messages_${activeGroup.id}`), {
        text: msgText, uid: user.uid, senderName: myName, senderAvatar: myPhoto, timestamp: serverTimestamp(), isEdited: false, isPinned: false, deletedFor: []
      });

      const updateData = {
        lastMessage: msgText.substring(0, 35) + (msgText.length > 35 ? '...' : ''),
        lastSenderId: user.uid,
        lastSenderName: myName,
        lastMessageTime: serverTimestamp()
      };
      const targetUids = activeGroup.type === 'group'
        ? (activeGroup.participants?.length ? activeGroup.participants : contacts.map(c => c.uid))
        : (activeGroup.participants || []);
      targetUids.forEach(pUid => {
        if (pUid !== user.uid && !activeGroup.removedParticipants?.includes(pUid)) {
          updateData[`unreadCount.${pUid}`] = increment(1);
        }
      });
      await updateDoc(doc(db, 'chatRooms', activeGroup.id), updateData);
    }
  };

  const handleFileSelection = (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    addFilesToPending(files);
    e.target.value = '';
  };

  // UPLOAD MULTI-FILE SEKUENSIAL DENGAN CATATAN MASING-MASING
  const confirmUploadAll = async () => {
    if (pendingUploads.length === 0 || !activeGroup || uploadingLockRef.current || isUploading) return;
    uploadingLockRef.current = true;
    setIsUploading(true);
    setUploadProgress({ current: 0, total: pendingUploads.length });

    const queue = [...pendingUploads];
    const myName = getSafeName(user);
    const myPhoto = getSafePhoto(user);
    let successCount = 0;
    let lastPreviewLabel = '';

    try {
      for (let i = 0; i < queue.length; i++) {
        setUploadProgress({ current: i + 1, total: queue.length });
        const item = queue[i];
        const formData = new FormData();
        formData.append('file', item.file);
        formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${item.isImage ? 'image' : 'raw'}/upload`,
          { method: 'POST', body: formData }
        );
        const data = await response.json();
        if (data.secure_url) {
          await addDoc(collection(db, `messages_${activeGroup.id}`), {
            text: item.caption || '',
            fileData: data.secure_url,
            fileName: item.file.name || 'Lampiran',
            isImage: item.isImage,
            uid: user.uid,
            senderName: myName,
            senderAvatar: myPhoto,
            timestamp: serverTimestamp(),
            isPinned: false,
            deletedFor: []
          });
          successCount += 1;
          lastPreviewLabel = item.caption ? item.caption.substring(0, 35) : `📎 ${item.file.name}`;
        } else {
          throw new Error(data.error?.message || `Gagal upload ${item.file.name}`);
        }
      }

      if (successCount > 0) {
        const updateData = {
          lastMessage: successCount > 1 ? `📎 Mengirim ${successCount} file...` : lastPreviewLabel,
          lastSenderId: user.uid,
          lastSenderName: myName,
          lastMessageTime: serverTimestamp()
        };
        const targetUids = activeGroup.type === 'group'
          ? (activeGroup.participants?.length ? activeGroup.participants : contacts.map(c => c.uid))
          : (activeGroup.participants || []);
        targetUids.forEach(pUid => {
          if (pUid !== user.uid && !activeGroup.removedParticipants?.includes(pUid)) {
            updateData[`unreadCount.${pUid}`] = increment(successCount);
          }
        });
        await updateDoc(doc(db, 'chatRooms', activeGroup.id), updateData);

        clearAllPendingUploads();
        showToast(`${successCount} file berhasil dikirim!`);
      }
    } catch (error) {
      alert(`GAGAL UPLOAD!\n${error?.message || 'Pastikan koneksi stabil serta nama Cloudinary dan Preset sudah benar.'}`);
    } finally {
      uploadingLockRef.current = false;
      setIsUploading(false);
      setUploadProgress({ current: 0, total: 0 });
    }
  };

  const handleForwardToWA = async (msgArray) => {
    if (msgArray.length === 1 && msgArray[0].fileData && navigator.canShare) {
      try {
        const msg = msgArray[0];
        const response = await fetch(msg.fileData);
        const blob = await response.blob();
        const file = new File([blob], msg.fileName || 'Lampiran', { type: blob.type });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ title: msg.fileName, text: msg.text || '', files: [file] });
          setIsSelectionMode(false); setSelectedMessages([]); setOpenMenuId(null); setModalConfig({ type: null });
          return;
        }
      } catch (error) { console.log("Fallback Share Link"); }
    }
    let finalWaText = msgArray.map((m) => {
      let textSegment = m.text || '';
      let header = `Pesan dari *${m.senderName}*:`;
      if (m.fileName) return `${header}\n📁 [File]: ${m.fileData}\n${textSegment}`;
      return `${header}\n${textSegment}`;
    }).join('\n\n━━━━━━━━━━━━━━━\n\n');
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(finalWaText)}`, '_blank');
    setIsSelectionMode(false); setSelectedMessages([]); setOpenMenuId(null); setModalConfig({ type: null });
  };

  const toggleForwardTarget = (target) => {
    if (forwardTargets.some(t => t.id === target.id)) { setForwardTargets(forwardTargets.filter(t => t.id !== target.id)); }
    else { setForwardTargets([...forwardTargets, target]); }
  };

  const executeInternalForward = async () => {
    if (!selectedMessages.length || !forwardTargets.length) return;
    const msgsToForward = messages.filter(m => selectedMessages.includes(m.id));
    const myName = getSafeName(user);
    const myPhoto = getSafePhoto(user);

    for (let target of forwardTargets) {
      let roomId = target.id;
      let targetParticipants = [];
      if (target.isContact) {
        const existingRoom = chatRooms.find(r => r.type === 'private' && r.participants.includes(user.uid) && r.participants.includes(target.uid));
        if (existingRoom) {
          roomId = existingRoom.id;
          targetParticipants = existingRoom.participants;
        } else {
          const newRoom = await addDoc(collection(db, 'chatRooms'), {
            name: `Private`, type: 'private',
            createdAt: serverTimestamp(), lastMessageTime: serverTimestamp(), createdBy: user.uid,
            participants: [user.uid, target.uid], participantNames: [myName, target.name], unreadCount: {}, pinnedBy: [], mutedBy: []
          });
          roomId = newRoom.id;
          targetParticipants = [user.uid, target.uid];
        }
      } else {
        const grp = chatRooms.find(r => r.id === roomId);
        targetParticipants = grp?.type === 'group' ? (grp?.participants?.length ? grp.participants : contacts.map(c => c.uid)) : (grp?.participants || []);
      }

      for (let msg of msgsToForward) {
        await addDoc(collection(db, `messages_${roomId}`), {
          text: msg.text || '', fileData: msg.fileData || null, fileName: msg.fileName || null, isImage: msg.isImage || false,
          uid: user.uid, senderName: myName, senderAvatar: myPhoto, timestamp: serverTimestamp(), isEdited: false, isForwarded: true, isPinned: false, deletedFor: []
        });
      }

      const lastForwarded = msgsToForward[msgsToForward.length - 1];
      const previewLabel = lastForwarded.text ? lastForwarded.text.substring(0, 35) : `📎 ${lastForwarded.fileName || 'Lampiran'}`;
      const updateData = {
        lastMessage: previewLabel,
        lastSenderId: user.uid,
        lastSenderName: myName,
        lastMessageTime: serverTimestamp()
      };
      targetParticipants.forEach(pUid => { if (pUid !== user.uid) updateData[`unreadCount.${pUid}`] = increment(1); });
      await updateDoc(doc(db, 'chatRooms', roomId), updateData);
    }

    if (forwardTargets.length === 1) {
      let target = forwardTargets[0];
      let roomToOpen = chatRooms.find(r => r.id === target.id) || chatRooms.find(r => r.type === 'private' && r.participants.includes(target.uid));
      if (roomToOpen) { setActiveGroup(roomToOpen); setIsMobileChatOpen(true); }
    }
    setModalConfig({ type: null }); setIsSelectionMode(false); setSelectedMessages([]); setForwardTargets([]);
    showToast("Pesan berhasil diteruskan");
  };

  const jumpToMessage = (msgId, room = null) => {
    if (room && (!activeGroup || activeGroup.id !== room.id)) {
      setActiveGroup(room); setIsMobileChatOpen(true);
    }
    setShowGroupInfo(false); setGlobalSearchResults(null); setSidebarSearch('');
    setTimeout(() => {
      const el = document.getElementById(`msg-${msgId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('bg-[#3b82f6]/40', 'transition-colors', 'duration-[2000ms]');
        setTimeout(() => el.classList.remove('bg-[#3b82f6]/40'), 3000);
      }
    }, 500);
  };

  const handleGlobalSearch = async (e) => {
    if (e.key === 'Enter') {
      if (!sidebarSearch.trim()) { setGlobalSearchResults(null); return; }
      let results = [];
      for (let room of chatRooms) {
        const q = query(collection(db, `messages_${room.id}`), orderBy('timestamp', 'desc'));
        const snap = await getDocs(q);
        snap.forEach(docSnap => {
          const data = docSnap.data();
          if (data.deletedFor?.includes(user.uid)) return;
          const term = sidebarSearch.toLowerCase();
          if (data.text?.toLowerCase().includes(term) || data.fileName?.toLowerCase().includes(term)) { results.push({ ...data, id: docSnap.id, room: room }); }
        });
      }
      setGlobalSearchResults(results);
    }
  };

  const formatText = (text) => {
    if (!text) return { __html: '' };
    let formatted = text.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\*(.*?)\*/g, "<strong>$1</strong>").replace(/_(.*?)_/g, "<em>$1</em>").replace(/\n/g, "<br />");
    return { __html: formatted };
  };

  const handleInputResize = (e) => { setNewMessage(e.target.value); e.target.style.height = 'auto'; e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`; };
  const handleKeyDown = (e) => { const isMobile = window.innerWidth <= 768; if (e.key === 'Enter' && !e.shiftKey && !isMobile) { e.preventDefault(); handleSendMessage(e); } };
  const startEditing = (msg) => { setEditingMessage(msg); setNewMessage(msg.text); setOpenMenuId(null); setTimeout(() => textareaRef.current?.focus(), 100); };
  const toggleSelection = (msgId) => {
    if (selectedMessages.includes(msgId)) {
      const newSelection = selectedMessages.filter(id => id !== msgId);
      setSelectedMessages(newSelection);
      if (newSelection.length === 0) setIsSelectionMode(false);
    } else { setSelectedMessages([...selectedMessages, msgId]); }
  };
  const handleForceDownload = (url) => {
    let downloadUrl = url;
    if (url.includes('cloudinary.com') && !url.includes('fl_attachment')) { downloadUrl = url.replace('/upload/', '/upload/fl_attachment/'); }
    window.open(downloadUrl, '_blank');
  };
  const handleEditGroupName = async () => {
    if (!isAdmin && activeGroup.createdBy !== user.uid) return alert("Hanya pembuat atau Admin yang bisa mengubah nama.");
    const newName = window.prompt("Ubah nama grup:", activeGroup.displayName);
    if (newName && newName.trim()) { await updateDoc(doc(db, 'chatRooms', activeGroup.id), { name: newName }); setActiveGroup({ ...activeGroup, name: newName, displayName: newName }); }
  };
  const handleUpdateGroupPhoto = async (e) => {
    const file = e.target.files[0];
    if (!file || !activeGroup) return;
    showToast("Mengunggah foto profil grup baru...");
    const formData = new FormData(); formData.append('file', file); formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    try {
      const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: 'POST', body: formData });
      const data = await response.json();
      if (data.secure_url) {
        await updateDoc(doc(db, 'chatRooms', activeGroup.id), { avatar: data.secure_url });
        setActiveGroup(prev => ({ ...prev, avatar: data.secure_url, displayAvatar: data.secure_url }));
        showToast("Foto grup berhasil diperbarui!");
      }
    } catch (error) { alert("Gagal mengubah foto profil."); }
    e.target.value = '';
  };

  // 1. HALAMAN LOGIN
  if (!user) {
    const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070b14] p-4 overflow-y-auto">
        <div className="bg-[#111827] p-7 sm:p-8 rounded-3xl shadow-[0_0_50px_rgba(56,189,248,0.15)] max-w-sm w-full border border-[#1e293b]">
          <div className="text-center">
            <img src={APP_LOGO} alt="MD Chat Logo" className="w-20 h-20 mx-auto mb-3.5 rounded-2xl shadow-[0_0_30px_rgba(196,113,237,0.3)] object-contain" />
            <h1 className="text-2xl font-black tracking-wider mb-1">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00f2fe] via-[#4facfe] to-[#c471ed]">MD</span>{' '}
              <span className="text-white">CHAT</span>
            </h1>
            <p className="mb-5 text-[#94a3b8] text-xs tracking-wide">Enterprise Real-Time Communication</p>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 bg-[#070b14] rounded-xl border border-[#1e293b] mb-4">
            <button
              type="button"
              onClick={() => { setAuthMode('login'); setAuthError(''); setAuthNotice(''); }}
              className={`py-1.5 rounded-lg text-xs font-bold transition ${authMode === 'login' ? 'bg-[#1e293b] text-white shadow' : 'text-[#64748b] hover:text-[#cbd5e1]'}`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('register'); setAuthError(''); setAuthNotice(''); }}
              className={`py-1.5 rounded-lg text-xs font-bold transition ${authMode === 'register' ? 'bg-[#1e293b] text-white shadow' : 'text-[#64748b] hover:text-[#cbd5e1]'}`}
            >
              Daftar Baru
            </button>
          </div>

          <form onSubmit={handleEmailAuthSubmit} className="space-y-3 text-left">
            {authMode === 'register' && (
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748b]" />
                <input
                  type="text"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Nama Lengkap"
                  className="w-full bg-[#070b14] border border-[#1e293b] focus:border-[#38bdf8] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-[#64748b] outline-none transition"
                />
              </div>
            )}

            <div className="relative">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748b]" />
              <input
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="Email (misal: nama@gmail.com)"
                autoComplete="email"
                className="w-full bg-[#070b14] border border-[#1e293b] focus:border-[#38bdf8] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-[#64748b] outline-none transition"
              />
            </div>

            <div className="relative">
              <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748b]" />
              <input
                type={showAuthPassword ? 'text' : 'password'}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder={authMode === 'register' ? 'Buat Password (min. 6 karakter)' : 'Password'}
                autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                className="w-full bg-[#070b14] border border-[#1e293b] focus:border-[#38bdf8] rounded-xl pl-10 pr-9 py-2.5 text-xs text-white placeholder-[#64748b] outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowAuthPassword(!showAuthPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748b] hover:text-white"
              >
                {showAuthPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            {authMode === 'login' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={authLoading}
                  className="text-[11px] text-[#38bdf8] hover:underline font-medium"
                >
                  Atur / Lupa Password?
                </button>
              </div>
            )}

            {authError && (
              <div className="p-2.5 rounded-xl bg-[#ef4444]/10 border border-[#ef4444]/30 text-[#fca5a5] text-[11px] leading-relaxed">
                {authError}
              </div>
            )}

            {authNotice && (
              <div className="p-2.5 rounded-xl bg-[#10b981]/10 border border-[#10b981]/30 text-[#6ee7b7] text-[11px] leading-relaxed">
                {authNotice}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full bg-gradient-to-r from-[#00f2fe] via-[#3b82f6] to-[#c471ed] text-white py-3 rounded-xl transition-all font-bold text-xs shadow-lg hover:opacity-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {authLoading && <Loader2 size={15} className="animate-spin" />}
              <span>{authMode === 'register' ? 'Buat Akun & Masuk' : 'Masuk'}</span>
            </button>
          </form>

          <div className="flex items-center gap-3 my-4">
            <div className="h-px flex-1 bg-[#1e293b]" />
            <span className="text-[10px] uppercase tracking-wider text-[#64748b] font-semibold">atau</span>
            <div className="h-px flex-1 bg-[#1e293b]" />
          </div>

          <button
            type="button"
            onClick={handleLogin}
            className="w-full bg-[#1e293b] hover:bg-[#273549] border border-[#334155] text-[#f1f5f9] py-2.5 rounded-xl transition-all font-semibold text-xs flex items-center justify-center gap-2"
          >
            <span>Masuk dengan Google</span>
          </button>
          {isInIframe && (
            <p className="text-[10px] text-[#64748b] text-center mt-2">
              Gunakan Email & Password di atas untuk masuk langsung dari Merch Hub.
            </p>
          )}
        </div>
      </div>
    );
  }

  // 2. LAYAR PEMERIKSAAN IZIN AKSES
  if (accessStatus === 'checking') {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-[#070b14] text-white">
        <Loader2 size={36} className="text-[#00f2fe] animate-spin mb-4" />
        <p className="text-sm font-semibold text-[#94a3b8]">Memverifikasi izin akses akun...</p>
      </div>
    );
  }

  // 3. LAYAR RUANG TUNGGU PERSETUJUAN ADMIN
  if (accessStatus === 'pending') {
    return (
      <div className="flex h-screen items-center justify-center bg-[#070b14] p-4">
        <div className="bg-[#111827] p-8 rounded-3xl shadow-[0_0_50px_rgba(234,179,8,0.15)] text-center max-w-md w-full border border-[#334155]">
          <div className="w-20 h-20 rounded-full bg-[#eab308]/15 border border-[#eab308]/40 flex items-center justify-center mx-auto mb-5">
            <Clock size={38} className="text-[#eab308] animate-pulse" />
          </div>
          <h2 className="text-xl font-black text-white mb-2">Menunggu Persetujuan Admin</h2>
          <p className="text-xs text-[#94a3b8] leading-relaxed mb-6">
            Akun Anda belum terdaftar sebelumnya di <strong className="text-white">MD Chat</strong>. Demi keamanan, Admin harus menyetujui permintaan bergabung Anda terlebih dahulu.
          </p>

          <div className="bg-[#0f172a] p-4 rounded-2xl border border-[#1e293b] flex items-center gap-3 text-left mb-6">
            <img src={getSafePhoto(user)} alt={getSafeName(user)} className="w-11 h-11 rounded-full border border-[#334155] shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white truncate">{getSafeName(user)}</p>
              <p className="text-xs text-[#64748b] truncate">{user.email}</p>
              <span className="inline-block mt-1 px-2 py-0.5 bg-[#eab308]/20 text-[#eab308] text-[10px] font-bold rounded-md">Status: Menunggu ACC Admin</span>
            </div>
          </div>

          <p className="text-[11px] text-[#64748b] mb-5">
            Layar ini akan otomatis masuk ke ruang obrolan begitu Admin menyetujui akun Anda.
          </p>

          <button
            onClick={() => signOut(auth)}
            className="w-full py-3 rounded-xl bg-[#1e293b] hover:bg-[#334155] text-[#f1f5f9] text-xs font-bold transition flex items-center justify-center gap-2"
          >
            <LogOut size={15} className="text-[#ef4444]" /> Keluar / Ganti Akun
          </button>
        </div>
      </div>
    );
  }

  // 4. LAYAR JIKA AKUN DITOLAK / DIBLOKIR ADMIN
  if (accessStatus === 'blocked') {
    return (
      <div className="flex h-screen items-center justify-center bg-[#070b14] p-4">
        <div className="bg-[#111827] p-8 rounded-3xl shadow-2xl text-center max-w-md w-full border border-[#ef4444]/40">
          <div className="w-20 h-20 rounded-full bg-[#ef4444]/15 border border-[#ef4444]/40 flex items-center justify-center mx-auto mb-5">
            <ShieldAlert size={38} className="text-[#ef4444]" />
          </div>
          <h2 className="text-xl font-black text-white mb-2">Akses Ditolak</h2>
          <p className="text-xs text-[#94a3b8] leading-relaxed mb-6">
            Permintaan bergabung untuk akun <strong className="text-white">{user.email}</strong> tidak diizinkan atau telah dinonaktifkan oleh Administrator MD Chat.
          </p>
          <button
            onClick={() => signOut(auth)}
            className="w-full py-3 rounded-xl bg-[#ef4444] hover:bg-[#dc2626] text-white text-xs font-bold transition flex items-center justify-center gap-2"
          >
            <LogOut size={15} /> Keluar
          </button>
        </div>
      </div>
    );
  }

  const visibleMessages = messages.filter(m => !m.deletedFor?.includes(user.uid));

  const filteredRooms = chatRooms.filter(r => r.displayName.toLowerCase().includes(sidebarSearch.toLowerCase()));
  const filteredContacts = contacts.filter(c => c.name.toLowerCase().includes(contactSearch.toLowerCase()) || c.email.toLowerCase().includes(contactSearch.toLowerCase()));
  const filteredMessages = chatSearch.trim() ? visibleMessages.filter(m => m.text?.toLowerCase().includes(chatSearch.toLowerCase()) || m.fileName?.toLowerCase().includes(chatSearch.toLowerCase())) : visibleMessages;

  const pinnedMessages = visibleMessages.filter(m => m.isPinned).sort((a, b) => {
    const timeA = a.pinnedAt?.toMillis() || a.timestamp?.toMillis() || 0;
    const timeB = b.pinnedAt?.toMillis() || b.timestamp?.toMillis() || 0;
    return timeB - timeA;
  });

  const handlePinClick = () => {
    if (pinnedMessages.length === 0) return;
    const msgToJump = pinnedMessages[currentPinIndex] || pinnedMessages[0];
    jumpToMessage(msgToJump.id);
    setCurrentPinIndex(prev => (prev + 1) % pinnedMessages.length);
  };

  const forwardContactList = contacts.map(c => ({ id: c.uid, uid: c.uid, name: c.name, photo: c.photo, isContact: true }));
  const forwardRoomList = chatRooms.filter(r => r.type === 'group').map(r => ({ id: r.id, name: r.displayName, photo: r.displayAvatar, isContact: false }));
  const allForwardOptions = [...forwardRoomList, ...forwardContactList].filter(opt => opt.name.toLowerCase().includes(contactSearch.toLowerCase()));

  const canDeleteForEveryone = deleteModalTargets && deleteModalTargets.length > 0 && deleteModalTargets.every(m => m.uid === user.uid || isAdmin);

  const activeGroupMemberUids = activeGroup?.type === 'group'
    ? (activeGroup.participants?.length ? activeGroup.participants : [user.uid, ...contacts.map(c => c.uid)]).filter(uid => !activeGroup.removedParticipants?.includes(uid))
    : [];
  const allKnownUsers = [{ uid: user.uid, name: `${getSafeName(user)} (Anda)`, email: user.email, photo: getSafePhoto(user) }, ...contacts];
  const groupMemberObjects = allKnownUsers.filter(u => activeGroupMemberUids.includes(u.uid));
  const nonMemberContacts = contacts.filter(c => !activeGroupMemberUids.includes(c.uid));

  const currentPendingItem = pendingUploads[activeUploadIndex] || pendingUploads[0] || null;

  return (
    <div className="flex w-full h-[100dvh] bg-[#0f172a] font-sans overflow-hidden text-[#f1f5f9] select-none md:select-auto" onClick={() => { setOpenMenuId(null); setShowFabMenu(false); setShowRoomOptions(null); }}>
      <style>{`.hide-scroll::-webkit-scrollbar { display: none; } .hide-scroll { -ms-overflow-style: none; scrollbar-width: none; }`}</style>

      {/* TOAST MINI */}
      {sysToast && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-[1000] bg-[#1e293b] border border-[#3b82f6]/50 text-[#f1f5f9] px-4 py-2 rounded-full shadow-2xl text-xs font-medium pointer-events-none animate-bounce">
          {sysToast}
        </div>
      )}

      {/* MODAL BACKUP ALL (KHUSUS ADMIN) */}
      {backupModal.open && isAdmin && (
        <div className="fixed inset-0 z-[800] bg-[#020617]/85 backdrop-blur-md flex items-center justify-center p-4" onClick={() => !backupModal.running && setBackupModal(prev => ({ ...prev, open: false }))}>
          <div className="bg-[#1e293b] w-full max-w-md rounded-3xl border border-[#334155] shadow-2xl overflow-hidden flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-[#334155] flex justify-between items-center bg-[#0f172a]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#3b82f6]/20 border border-[#3b82f6]/40 flex items-center justify-center">
                  <Database size={18} className="text-[#3b82f6]" />
                </div>
                <div>
                  <h2 className="font-bold text-[#f8fafc] text-sm">Backup ALL Data & Media (.ZIP)</h2>
                  <p className="text-[10px] text-[#94a3b8]">Folder terpisah: Chats (JSON), Image, Excel, PDF, Other</p>
                </div>
              </div>
              {!backupModal.running && (
                <button onClick={() => setBackupModal(prev => ({ ...prev, open: false }))} className="text-[#94a3b8] hover:text-white p-1.5 rounded-lg">
                  <X size={18} />
                </button>
              )}
            </div>

            <div className="p-6 flex flex-col gap-4">
              {!backupModal.running && !backupModal.done && !backupModal.error ? (
                <>
                  <div className="bg-[#0f172a] p-4 rounded-2xl border border-[#334155] text-xs text-[#cbd5e1] space-y-2 leading-relaxed">
                    <p className="font-bold text-white">Struktur File Hasil Unduhan (.ZIP):</p>
                    <ul className="space-y-1 text-[11px] text-[#94a3b8] list-disc pl-4">
                      <li><strong className="text-[#38bdf8]">Chats/</strong> — Riwayat obrolan berformat <code className="text-white">.json</code> per percakapan</li>
                      <li><strong className="text-[#10b981]">Image/</strong> — Semua foto (<code className="text-white">YYYY-MM-DD_HHmm_NamaAsli.ext</code>)</li>
                      <li><strong className="text-[#eab308]">Excel/</strong> — Semua spreadsheet (.xls, .xlsx, .csv)</li>
                      <li><strong className="text-[#ef4444]">PDF/</strong> — Semua dokumen PDF</li>
                      <li><strong className="text-[#a855f7]">Other/</strong> — File jenis lainnya</li>
                    </ul>
                    <p className="text-[10px] text-[#eab308] pt-1">
                      Disarankan menjalankan backup ini di <strong>Laptop/PC</strong> agar proses unduh & kompresi ratusan file berjalan stabil.
                    </p>
                  </div>
                  <button
                    onClick={handleStartBackupAll}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#10b981] text-white font-bold text-xs shadow-lg hover:opacity-95 transition flex items-center justify-center gap-2"
                  >
                    <Download size={16} /> Mulai Unduh & Backup Semua Sekarang
                  </button>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    {backupModal.running ? (
                      <Loader2 size={22} className="text-[#3b82f6] animate-spin shrink-0" />
                    ) : backupModal.done ? (
                      <CheckCircle2 size={22} className="text-[#10b981] shrink-0" />
                    ) : (
                      <XCircle size={22} className="text-[#ef4444] shrink-0" />
                    )}
                    <p className="text-xs font-semibold text-[#f1f5f9] break-words flex-1">
                      {backupModal.error || backupModal.phase}
                    </p>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-[#0f172a] rounded-full h-2.5 overflow-hidden border border-[#334155]">
                    <div
                      className={`h-full transition-all duration-300 ${backupModal.error ? 'bg-[#ef4444]' : backupModal.done ? 'bg-[#10b981]' : 'bg-gradient-to-r from-[#3b82f6] to-[#10b981]'}`}
                      style={{ width: `${backupModal.percent}%` }}
                    />
                  </div>

                  {/* Ringkasan Statistik */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-[#0f172a] p-2.5 rounded-xl border border-[#334155]">
                      <p className="text-sm font-black text-[#38bdf8]">{backupModal.stats.rooms}</p>
                      <p className="text-[10px] text-[#94a3b8]">Chat JSON</p>
                    </div>
                    <div className="bg-[#0f172a] p-2.5 rounded-xl border border-[#334155]">
                      <p className="text-sm font-black text-[#10b981]">{backupModal.stats.Image}</p>
                      <p className="text-[10px] text-[#94a3b8]">Image</p>
                    </div>
                    <div className="bg-[#0f172a] p-2.5 rounded-xl border border-[#334155]">
                      <p className="text-sm font-black text-[#eab308]">{backupModal.stats.Excel}</p>
                      <p className="text-[10px] text-[#94a3b8]">Excel</p>
                    </div>
                    <div className="bg-[#0f172a] p-2.5 rounded-xl border border-[#334155]">
                      <p className="text-sm font-black text-[#ef4444]">{backupModal.stats.PDF}</p>
                      <p className="text-[10px] text-[#94a3b8]">PDF</p>
                    </div>
                    <div className="bg-[#0f172a] p-2.5 rounded-xl border border-[#334155]">
                      <p className="text-sm font-black text-[#a855f7]">{backupModal.stats.Other}</p>
                      <p className="text-[10px] text-[#94a3b8]">Other</p>
                    </div>
                    <div className="bg-[#0f172a] p-2.5 rounded-xl border border-[#334155]">
                      <p className="text-sm font-black text-[#94a3b8]">{backupModal.stats.failed}</p>
                      <p className="text-[10px] text-[#94a3b8]">Gagal</p>
                    </div>
                  </div>

                  {backupModal.running ? (
                    <button
                      onClick={() => { backupCancelRef.current = true; }}
                      className="w-full py-2.5 rounded-xl bg-[#ef4444]/15 hover:bg-[#ef4444] text-[#ef4444] hover:text-white text-xs font-bold transition"
                    >
                      Batalkan Proses
                    </button>
                  ) : (
                    <button
                      onClick={() => setBackupModal(prev => ({ ...prev, open: false, done: false, error: '' }))}
                      className="w-full py-2.5 rounded-xl bg-[#334155] hover:bg-[#475569] text-white text-xs font-bold transition"
                    >
                      Tutup
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL PENGATURAN NOTIFIKASI */}
      {modalConfig.type === 'notifSettings' && (
        <div className="fixed inset-0 z-[750] bg-[#020617]/80 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setModalConfig({ type: null })}>
          <div className="bg-gradient-to-b from-[#1e293b] to-[#0f172a] w-full max-w-md rounded-3xl border border-[#334155]/80 shadow-[0_25px_70px_rgba(0,0,0,0.75)] overflow-hidden flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-5 border-b border-[#334155]/60 flex justify-between items-center bg-[#0f172a]/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#10b981]/20 to-[#3b82f6]/20 border border-[#10b981]/30 flex items-center justify-center shadow-inner">
                  <Bell className="text-[#10b981]" size={20} />
                </div>
                <div>
                  <h2 className="font-bold text-[#f8fafc] text-base tracking-tight">Preferensi Notifikasi</h2>
                  <p className="text-[11px] text-[#64748b]">Pengaturan suara, getar & layar MD Chat</p>
                </div>
              </div>
              <button onClick={() => setModalConfig({ type: null })} className="text-[#64748b] hover:text-white p-2 rounded-xl hover:bg-[#1e293b] transition"><X size={18} /></button>
            </div>

            <div className="p-6 flex flex-col gap-5 overflow-y-auto max-h-[80vh] hide-scroll">
              <div className="bg-[#0f172a]/90 p-4 rounded-2xl border border-[#334155]/70 flex items-center justify-between shadow-inner">
                <div className="flex items-center gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full ${notifPermission === 'granted' ? 'bg-[#10b981] shadow-[0_0_10px_#10b981]' : 'bg-[#eab308] animate-ping'}`}></span>
                  <div>
                    <p className="text-xs font-bold text-[#f1f5f9]">Izin Sistem Operasi & Browser</p>
                    <p className="text-[11px] text-[#94a3b8] mt-0.5">
                      {notifPermission === 'granted' ? 'Notifikasi Latar Belakang Aktif' : 'Izin Pop-up Belum Diaktifkan'}
                    </p>
                  </div>
                </div>
                {notifPermission !== 'granted' ? (
                  <button onClick={requestNotificationPermission} className="bg-gradient-to-r from-[#10b981] to-[#059669] text-white text-xs font-bold px-4 py-2 rounded-xl shadow-lg hover:opacity-95 transition">
                    Aktifkan
                  </button>
                ) : (
                  <button onClick={() => triggerExternalNotification("MD Chat", "Tes Pop-up Banner & Nada Dering Berhasil!", APP_LOGO, true)} className="bg-[#1e293b] hover:bg-[#334155] border border-[#3b82f6]/40 text-[#3b82f6] text-xs font-bold px-3.5 py-2 rounded-xl transition">
                    Uji Notif
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between px-1">
                <div>
                  <p className="text-sm font-bold text-[#f8fafc]">Notifikasi Pesan Masuk</p>
                  <p className="text-[11px] text-[#64748b]">Tampilkan pemberitahuan saat aplikasi di latar belakang</p>
                </div>
                <button
                  onClick={() => setNotifSettings(prev => ({ ...prev, enabled: !prev.enabled }))}
                  className={`w-12 h-6 rounded-full transition-all duration-300 p-0.5 flex items-center ${notifSettings.enabled ? 'bg-gradient-to-r from-[#10b981] to-[#059669] justify-end shadow-[0_0_12px_rgba(16,185,129,0.4)]' : 'bg-[#334155] justify-start'}`}
                >
                  <div className="w-5 h-5 rounded-full bg-white shadow-md"></div>
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-[#64748b] uppercase tracking-widest px-1">Target Perangkat Aktif</label>
                <div className="bg-[#0f172a] p-1 rounded-2xl border border-[#334155]/70 grid grid-cols-3 gap-1">
                  {[
                    { id: 'both', label: 'Semua' },
                    { id: 'mobile', label: 'Hanya HP' },
                    { id: 'desktop', label: 'Desktop' }
                  ].map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setNotifSettings(prev => ({ ...prev, targetDevice: opt.id }))}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition-all ${
                        notifSettings.targetDevice === opt.id
                          ? 'bg-gradient-to-r from-[#3b82f6] to-[#2563eb] text-white shadow-md'
                          : 'text-[#94a3b8] hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#0f172a]/80 p-4 rounded-2xl border border-[#334155]/70 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${notifSettings.soundEnabled ? 'bg-[#3b82f6]/15 text-[#3b82f6]' : 'bg-[#1e293b] text-[#64748b]'}`}>
                      {notifSettings.soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#f1f5f9]">Nada Dering Pesan</p>
                      <p className="text-[10px] text-[#64748b]">Suara notifikasi saat pesan tiba</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setNotifSettings(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
                    className={`w-11 h-6 rounded-full transition-all p-0.5 flex items-center ${notifSettings.soundEnabled ? 'bg-[#3b82f6] justify-end' : 'bg-[#334155] justify-start'}`}
                  >
                    <div className="w-5 h-5 rounded-full bg-white shadow"></div>
                  </button>
                </div>

                {notifSettings.soundEnabled && (
                  <div className="flex flex-col gap-2 pt-1 border-t border-[#1e293b]">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-[#94a3b8] font-medium">Tingkat Volume</span>
                      <span className="font-bold text-[#3b82f6] bg-[#3b82f6]/10 px-2 py-0.5 rounded-md">{notifSettings.volume}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={notifSettings.volume}
                      onChange={(e) => setNotifSettings(prev => ({ ...prev, volume: Number(e.target.value) }))}
                      onMouseUp={() => playNotificationSound(notifSettings.volume)}
                      onTouchEnd={() => playNotificationSound(notifSettings.volume)}
                      className="w-full h-1.5 bg-[#1e293b] rounded-lg accent-[#3b82f6] cursor-pointer"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-[#1e293b]">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${notifSettings.vibrateEnabled ? 'bg-[#10b981]/15 text-[#10b981]' : 'bg-[#1e293b] text-[#64748b]'}`}>
                      <Smartphone size={16} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#f1f5f9]">Getaran Haptic (HP)</p>
                      <p className="text-[10px] text-[#64748b]">Pola getar aktif saat notifikasi masuk</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const nextVal = !notifSettings.vibrateEnabled;
                      setNotifSettings(prev => ({ ...prev, vibrateEnabled: nextVal }));
                      if (nextVal && navigator.vibrate) navigator.vibrate([200, 100, 200]);
                    }}
                    className={`w-11 h-6 rounded-full transition-all p-0.5 flex items-center ${notifSettings.vibrateEnabled ? 'bg-[#10b981] justify-end' : 'bg-[#334155] justify-start'}`}
                  >
                    <div className="w-5 h-5 rounded-full bg-white shadow"></div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ADMIN: PERSETUJUAN AKUN BARU & KELOLA AKUN */}
      {modalConfig.type === 'manageUsers' && isAdmin && (
        <div className="fixed inset-0 z-[750] bg-[#020617]/80 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setModalConfig({ type: null })}>
          <div className="bg-[#1e293b] w-full max-w-md rounded-3xl border border-[#334155] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-[#334155] flex justify-between items-center bg-[#0f172a]">
              <h2 className="font-bold text-[#f1f5f9] text-base flex items-center gap-2">
                <ShieldAlert className="text-[#00f2fe]" size={18} /> Kontrol Akses Akun MD Chat
              </h2>
              <button onClick={() => setModalConfig({ type: null })} className="text-[#94a3b8] hover:text-white"><X size={20} /></button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto hide-scroll flex flex-col gap-4">
              <div>
                <div className="flex items-center justify-between mb-2 px-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#eab308] flex items-center gap-1.5">
                    <Clock size={13} /> Menunggu Izin Masuk ({pendingUsers.length})
                  </span>
                </div>
                {pendingUsers.length === 0 ? (
                  <div className="bg-[#0f172a]/60 border border-[#334155]/60 rounded-2xl p-4 text-center text-xs text-[#64748b]">
                    Tidak ada akun baru yang menunggu persetujuan.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {pendingUsers.map(p => (
                      <div key={p.uid} className="flex items-center justify-between p-3 bg-[#eab308]/10 rounded-2xl border border-[#eab308]/40">
                        <div className="flex items-center gap-3 min-w-0">
                          <img src={p.photo} alt={p.name} className="w-10 h-10 rounded-full shrink-0 border border-[#eab308]/50" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">{p.name}</p>
                            <p className="text-[11px] text-[#cbd5e1] truncate">{p.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 ml-2">
                          <button
                            onClick={() => handleAdminApproveUser(p)}
                            className="bg-[#10b981] hover:bg-[#059669] text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 shadow transition"
                            title="Setujui Masuk"
                          >
                            <CheckCircle2 size={14} /> Setujui
                          </button>
                          <button
                            onClick={() => handleAdminDeleteUserAccount(p)}
                            className="bg-[#ef4444]/20 hover:bg-[#ef4444] text-[#ef4444] hover:text-white p-1.5 rounded-xl transition"
                            title="Tolak & Blokir"
                          >
                            <XCircle size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-[#334155]">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#10b981] mb-2 px-1">
                  Akun Aktif Terdaftar ({contacts.length})
                </span>
                {contacts.length === 0 ? (
                  <p className="text-xs text-[#64748b] text-center py-4">Belum ada anggota lain yang aktif.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {contacts.map(c => (
                      <div key={c.uid} className="flex items-center justify-between p-3 bg-[#0f172a] rounded-2xl border border-[#334155]">
                        <div className="flex items-center gap-3 min-w-0">
                          <img src={c.photo} alt={c.name} className="w-9 h-9 rounded-full shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#f1f5f9] truncate">{c.name}</p>
                            <p className="text-[11px] text-[#64748b] truncate">{c.email}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleAdminDeleteUserAccount(c)}
                          className="bg-[#ef4444]/15 hover:bg-[#ef4444] text-[#ef4444] hover:text-white px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ml-2"
                        >
                          Blokir
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS PESAN */}
      {deleteModalTargets && (
        <div className="fixed inset-0 z-[700] bg-[#020617]/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setDeleteModalTargets(null)}>
          <div className="bg-[#1e293b] w-full max-w-xs rounded-2xl border border-[#334155] shadow-2xl p-5 flex flex-col gap-3" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-[#f1f5f9] text-sm">Hapus {deleteModalTargets.length} pesan?</h3>
            <p className="text-xs text-[#94a3b8]">
              {canDeleteForEveryone
                ? "Pilih apakah pesan ingin dihapus untuk semua orang atau hanya untuk Anda sendiri:"
                : "Pesan dari orang lain hanya dapat dihapus untuk tampilan Anda sendiri:"}
            </p>
            <div className="flex flex-col gap-2 mt-2">
              {canDeleteForEveryone && (
                <button onClick={executeDeleteForEveryone} className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-[#ef4444] text-white hover:bg-[#dc2626] transition text-center">
                  Hapus untuk Semua Orang
                </button>
              )}
              <button onClick={executeDeleteForMe} className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-[#0f172a] text-[#f1f5f9] border border-[#334155] hover:bg-[#334155] transition text-center">
                Hapus untuk Saya
              </button>
              <button onClick={() => setDeleteModalTargets(null)} className="w-full py-2 px-4 rounded-xl text-xs font-semibold text-[#94a3b8] hover:text-white transition text-center mt-1">
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL FORWARD INTERNAL & WA */}
      {modalConfig.type === 'forward' && (
        <div className="fixed inset-0 z-[600] bg-[#020617]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1e293b] w-full max-w-md rounded-2xl border border-[#334155] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b border-[#334155] flex justify-between items-center bg-[#0f172a]">
              <h2 className="font-bold text-[#f1f5f9] text-base flex items-center gap-2"><Share2 className="text-[#3b82f6]" size={18} /> Teruskan Ke...</h2>
              <button onClick={() => { setModalConfig({ type: null }); setForwardTargets([]); }} className="text-[#94a3b8] hover:text-white"><X size={20} /></button>
            </div>

            <div className="p-4 border-b border-[#334155] bg-[#0f172a]">
              <button onClick={() => handleForwardToWA(visibleMessages.filter(m => selectedMessages.includes(m.id)))} className="w-full bg-[#10b981] hover:bg-[#059669] text-white py-2.5 rounded-xl font-medium transition flex items-center justify-center gap-2 text-sm">
                <Smartphone size={16} /> Teruskan ke Luar (WhatsApp)
              </button>
            </div>

            <div className="p-3 bg-[#1e293b] flex-1 flex flex-col min-h-0">
              <p className="text-xs text-[#64748b] font-semibold uppercase px-2 mb-2">Atau teruskan ke Kontak MD Chat:</p>
              <div className="flex items-center bg-[#0f172a] rounded-xl px-3 py-1.5 border border-[#334155] mb-2">
                <Search size={14} className="text-[#64748b]" />
                <input type="text" value={contactSearch} onChange={e => setContactSearch(e.target.value)} placeholder="Cari nama kontak / grup..." className="bg-transparent border-none outline-none text-xs text-white w-full ml-2" />
              </div>

              <div className="overflow-y-auto flex-1 hide-scroll">
                {allForwardOptions.map(opt => {
                  const isSelected = forwardTargets.some(t => t.id === opt.id);
                  return (
                    <div key={opt.id} onClick={() => toggleForwardTarget(opt)} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition ${isSelected ? 'bg-[#3b82f6]/20 border border-[#3b82f6]/50' : 'hover:bg-[#334155] border border-transparent'}`}>
                      <div className="shrink-0">{isSelected ? <CheckSquare size={18} className="text-[#3b82f6]" /> : <Square size={18} className="text-[#64748b]" />}</div>
                      <img src={opt.photo} alt={opt.name} className="w-10 h-10 rounded-full" />
                      <p className="font-medium text-[#f1f5f9] text-sm truncate flex-1">{opt.name}</p>
                    </div>
                  );
                })}
              </div>

              {forwardTargets.length > 0 && (
                <button onClick={executeInternalForward} className="w-full mt-3 bg-[#3b82f6] hover:bg-[#2563eb] text-white py-2.5 rounded-xl font-medium transition flex items-center justify-center gap-2 text-sm">
                  <Send size={16} /> Kirim ke {forwardTargets.length} tujuan
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PREVIEW GAMBAR MODAL */}
      {previewMedia && (
        <div className="fixed inset-0 z-[500] bg-[#020617]/95 flex flex-col items-center justify-center p-4 backdrop-blur-md">
          <div className="absolute top-0 w-full p-4 flex justify-between items-center bg-gradient-to-b from-black/60 to-transparent z-10">
            <span className="text-[#e9edef] font-medium truncate max-w-[70%]">{previewMedia.fileName || 'Preview'}</span>
            <div className="flex items-center gap-4">
              <button onClick={() => handleForceDownload(previewMedia.fileData)} className="text-[#e9edef] hover:text-[#10b981] transition p-2 bg-black/40 rounded-full"><Download size={24} /></button>
              <button onClick={() => setPreviewMedia(null)} className="text-[#e9edef] hover:text-red-500 transition p-2 bg-black/40 rounded-full"><X size={24} /></button>
            </div>
          </div>
          <div className="w-full h-full flex items-center justify-center pt-16 pb-4">
            {previewMedia.isImage ? (
              <img src={previewMedia.fileData} alt="Preview" className="max-w-full max-h-full object-contain drop-shadow-2xl rounded-lg" />
            ) : (
              <iframe src={previewMedia.fileData.includes('cloudinary') ? previewMedia.fileData.replace('/upload/', '/upload/fl_attachment/') : previewMedia.fileData} title="File Preview" className="w-full h-full max-w-4xl bg-white rounded-lg border-4 border-[#334155]" />
            )}
          </div>
        </div>
      )}

      {/* POP-UP BUAT GRUP / JAPRI */}
      {(modalConfig.type === 'group' || modalConfig.type === 'japri') && (
        <div className="fixed inset-0 z-[400] bg-[#020617]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1e293b] w-full max-w-md rounded-2xl border border-[#334155] shadow-2xl overflow-hidden flex flex-col max-h-[80vh]" onClick={e => e.stopPropagation()}>
            <div className="p-4 border-b border-[#334155] flex justify-between items-center bg-[#0f172a]">
              <h2 className="font-bold text-[#f1f5f9] text-base flex items-center gap-2">
                {modalConfig.type === 'group' ? <Users className="text-[#3b82f6]" size={18} /> : <User className="text-[#10b981]" size={18} />}
                {modalConfig.type === 'group' ? 'New Group' : 'New Chat'}
              </h2>
              <button onClick={() => { setModalConfig({ type: null }); setNewGroupName(''); }} className="text-[#94a3b8] hover:text-white"><X size={20} /></button>
            </div>
            <div className="p-5 flex-1 overflow-y-auto hide-scroll">
              {modalConfig.type === 'group' ? (
                <div>
                  <label className="block text-xs text-[#94a3b8] mb-2 uppercase font-semibold">Nama Grup</label>
                  <input type="text" autoFocus value={newGroupName} onChange={e => setNewGroupName(e.target.value)} placeholder="Ketik nama grup..." className="w-full bg-[#0f172a] border border-[#334155] text-white px-4 py-3 rounded-xl outline-none focus:border-[#3b82f6]" />
                  <button onClick={submitNewGroup} className="w-full mt-6 bg-[#3b82f6] text-white py-3 rounded-xl font-medium hover:bg-[#2563eb] transition text-sm">Buat Grup</button>
                </div>
              ) : (
                <div>
                  <div className="flex items-center bg-[#0f172a] rounded-xl px-4 py-2 border border-[#334155] mb-4"><Search size={16} className="text-[#64748b]" /><input type="text" value={contactSearch} onChange={e => setContactSearch(e.target.value)} placeholder="Cari kontak..." className="bg-transparent border-none outline-none text-sm text-white w-full ml-3" /></div>
                  <label className="block text-xs text-[#94a3b8] mb-2 uppercase font-semibold">Daftar Kontak Aktif ({filteredContacts.length})</label>
                  <div className="flex flex-col gap-2">
                    {filteredContacts.map(c => (
                      <div key={c.uid} onClick={() => submitNewJapri(c)} className="flex items-center gap-3 p-3 bg-[#0f172a] hover:bg-[#334155] border border-[#334155] rounded-xl cursor-pointer transition">
                        <img src={c.photo} alt={c.name} className="w-10 h-10 rounded-full" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-[#f1f5f9] truncate text-sm">{c.name}</p>
                          <p className="text-[11px] text-[#64748b] truncate">{c.email}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FITUR 1 & 2: LAYAR PRA-KIRIM MULTI-FILE (COPY-PASTE BERKALI-KALI, DRAG & DROP, CATATAN PER FILE) */}
      {pendingUploads.length > 0 && currentPendingItem && (
        <div
          className="fixed inset-0 z-[300] bg-[#020617]/95 flex flex-col backdrop-blur-sm"
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDropFiles}
        >
          <div className="h-16 flex items-center justify-between px-4 shrink-0 border-b border-[#334155]">
            <div className="flex items-center min-w-0">
              <button
                disabled={isUploading}
                onClick={() => { if (!isUploading) clearAllPendingUploads(); }}
                className="text-[#94a3b8] p-2 hover:bg-[#1e293b] rounded-full transition disabled:opacity-40"
              >
                <X size={24} />
              </button>
              <div className="ml-3 min-w-0">
                <p className="text-[#f1f5f9] font-semibold text-sm truncate">
                  Kirim {pendingUploads.length} file ke {activeGroup?.displayName}
                </p>
                <p className="text-[11px] text-[#94a3b8] truncate">
                  File {activeUploadIndex + 1}/{pendingUploads.length}: {currentPendingItem.file.name} ({(currentPendingItem.file.size / 1024).toFixed(1)} KB)
                </p>
              </div>
            </div>
            <div className="hidden md:block text-[11px] text-[#64748b] bg-[#1e293b] px-3 py-1.5 rounded-lg border border-[#334155]">
              Tips: Tekan <strong className="text-[#38bdf8]">Ctrl+V</strong> atau seret file lagi untuk menambah ke antrean
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center p-6 overflow-hidden relative">
            {currentPendingItem.previewUrl ? (
              <img
                src={currentPendingItem.previewUrl}
                alt="Preview"
                className={`max-w-full max-h-full rounded-xl drop-shadow-2xl object-contain transition ${isUploading ? 'opacity-40 scale-95' : ''}`}
              />
            ) : (
              <div className="flex flex-col items-center gap-3 bg-[#1e293b] p-8 rounded-3xl border border-[#334155]">
                <FileText size={80} className="text-[#3b82f6]" />
                <p className="text-sm font-bold text-[#f1f5f9] text-center break-all max-w-md">{currentPendingItem.file.name}</p>
                <p className="text-xs text-[#94a3b8]">{(currentPendingItem.file.size / 1024).toFixed(1)} KB</p>
              </div>
            )}

            {isUploading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#020617]/70 backdrop-blur-xs z-20">
                <div className="bg-[#1e293b] border border-[#334155] px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3">
                  <Loader2 size={24} className="text-[#10b981] animate-spin" />
                  <div>
                    <p className="text-sm font-bold text-white">
                      Mengunggah File ({uploadProgress.current}/{uploadProgress.total})...
                    </p>
                    <p className="text-[11px] text-[#94a3b8]">Mohon tunggu, jangan tutup layar ini</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Catatan Khusus untuk File yang Sedang Dipilih */}
          <div className="bg-[#0f172a] px-4 pt-3 pb-2 flex items-end gap-3 border-t border-[#334155]">
            <textarea
              disabled={isUploading}
              value={currentPendingItem.caption}
              onChange={(e) => updatePendingCaption(activeUploadIndex, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && window.innerWidth > 768) {
                  e.preventDefault();
                  confirmUploadAll();
                }
              }}
              rows={1}
              placeholder={`Tambahkan catatan untuk "${currentPendingItem.file.name}"...`}
              className="flex-1 py-3 px-4 bg-[#1e293b] rounded-xl border border-[#334155] focus:border-[#3b82f6] outline-none text-sm text-[#f1f5f9] hide-scroll disabled:opacity-50"
            />
            <button
              onClick={confirmUploadAll}
              disabled={isUploading}
              className={`px-5 py-3 rounded-xl font-bold text-sm transition flex items-center gap-2 shrink-0 ${
                isUploading
                  ? 'bg-[#334155] text-[#94a3b8] cursor-not-allowed'
                  : 'bg-gradient-to-r from-[#10b981] to-[#059669] hover:opacity-95 text-white shadow-lg cursor-pointer'
              }`}
            >
              {isUploading ? (
                <>
                  <Loader2 size={18} className="animate-spin text-[#10b981]" />
                  <span>{uploadProgress.current}/{uploadProgress.total}</span>
                </>
              ) : (
                <>
                  <Send size={18} className="text-white" />
                  <span>Kirim ({pendingUploads.length})</span>
                </>
              )}
            </button>
          </div>

          {/* Thumbnail Strip Antrean File */}
          <div className="bg-[#070b14] px-4 py-3 flex items-center gap-2.5 overflow-x-auto hide-scroll border-t border-[#1e293b]">
            {pendingUploads.map((item, idx) => {
              const isActive = idx === activeUploadIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => !isUploading && setActiveUploadIndex(idx)}
                  className={`relative w-16 h-16 rounded-xl shrink-0 cursor-pointer border-2 transition overflow-hidden flex items-center justify-center bg-[#1e293b] ${
                    isActive ? 'border-[#10b981] ring-2 ring-[#10b981]/30 scale-105' : 'border-[#334155] opacity-75 hover:opacity-100'
                  }`}
                  title={item.file.name}
                >
                  {item.previewUrl ? (
                    <img src={item.previewUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center px-1">
                      <FileText size={20} className="text-[#3b82f6]" />
                      <span className="text-[8px] text-[#cbd5e1] truncate max-w-[54px] mt-0.5">{item.file.name}</span>
                    </div>
                  )}

                  {/* Penanda jika file punya catatan */}
                  {item.caption.trim() && (
                    <span className="absolute bottom-1 left-1 w-2 h-2 rounded-full bg-[#38bdf8] shadow" title="Ada catatan" />
                  )}

                  {!isUploading && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removePendingUpload(idx);
                      }}
                      className="absolute top-0.5 right-0.5 bg-black/75 hover:bg-[#ef4444] text-white rounded-full p-0.5 transition"
                      title="Hapus dari antrean"
                    >
                      <X size={11} />
                    </button>
                  )}
                </div>
              );
            })}

            {!isUploading && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-16 h-16 rounded-xl shrink-0 border-2 border-dashed border-[#334155] hover:border-[#3b82f6] text-[#94a3b8] hover:text-[#3b82f6] flex flex-col items-center justify-center gap-0.5 transition bg-[#0f172a]"
                title="Tambah file lagi"
              >
                <Plus size={20} />
                <span className="text-[9px] font-bold">Tambah</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* SIDEBAR KIRI */}
      <div className={`${isMobileChatOpen ? 'hidden md:flex' : 'flex'} w-full md:w-[30%] lg:w-[25%] border-r border-[#1e293b] bg-[#0f172a] flex-col h-full z-10 shrink-0 shadow-2xl relative`}>
        <div className="absolute bottom-5 right-5 z-50">
          {showFabMenu && (
            <div className="absolute bottom-14 right-0 bg-[#1e293b] rounded-xl shadow-2xl border border-[#334155] p-2 flex flex-col gap-1 w-52 mb-2 origin-bottom-right" onClick={e => e.stopPropagation()}>
              <button onClick={(e) => { e.stopPropagation(); setModalConfig({ type: 'japri' }); setShowFabMenu(false); }} className="flex items-center gap-3 px-3 py-2 hover:bg-[#334155] rounded-lg text-xs text-[#f1f5f9] font-semibold"><User size={15} className="text-[#10b981]" /> New Chat</button>
              <button onClick={(e) => { e.stopPropagation(); setModalConfig({ type: 'group' }); setShowFabMenu(false); }} className="flex items-center gap-3 px-3 py-2 hover:bg-[#334155] rounded-lg text-xs text-[#f1f5f9] font-semibold"><Users size={15} className="text-[#3b82f6]" /> New Group</button>
              {isAdmin && (
                <>
                  <button onClick={(e) => { e.stopPropagation(); setModalConfig({ type: 'manageUsers' }); setShowFabMenu(false); }} className="flex items-center justify-between px-3 py-2 hover:bg-[#334155] rounded-lg text-xs text-[#eab308] font-semibold border-t border-[#334155]">
                    <span className="flex items-center gap-2.5"><ShieldAlert size={15} /> Izin & Akun</span>
                    {pendingUsers.length > 0 && <span className="bg-[#ef4444] text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">{pendingUsers.length}</span>}
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); setBackupModal(prev => ({ ...prev, open: true, done: false, error: '' })); setShowFabMenu(false); }} className="flex items-center gap-2.5 px-3 py-2 hover:bg-[#334155] rounded-lg text-xs text-[#38bdf8] font-semibold">
                    <Database size={15} /> Backup ALL (.ZIP)
                  </button>
                </>
              )}
            </div>
          )}
          <button onClick={(e) => { e.stopPropagation(); setShowFabMenu(!showFabMenu); }} className="bg-[#10b981] p-3.5 rounded-full shadow-[0_4px_15px_rgba(16,185,129,0.4)] hover:bg-[#059669] transition-transform hover:scale-105 active:scale-95">
            <Plus size={22} className={`text-white transition-transform duration-300 ${showFabMenu ? 'rotate-45' : 'rotate-0'}`} />
          </button>
        </div>

        <div className="bg-[#0f172a] h-16 flex items-center justify-between px-4 shrink-0 border-b border-[#1e293b]">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <img src={APP_LOGO} alt="MD Chat" className="w-8 h-8 rounded-lg shadow-md border border-[#334155] shrink-0 object-cover" />
            <img src={getSafePhoto(user)} alt="Profil" className="w-8 h-8 rounded-xl shadow-md border border-[#334155] shrink-0" />
            <div className="min-w-0">
              <div className="font-bold text-[#f1f5f9] truncate text-[13px]">{getSafeName(user)}</div>
              {isAdmin ? (
                <div className="text-[9px] text-[#00f2fe] font-bold uppercase tracking-wider">MD Chat Admin</div>
              ) : (
                <div className="text-[9px] text-[#94a3b8] font-medium truncate">MD Chat Online</div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-0.5">
            {isAdmin && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); setBackupModal(prev => ({ ...prev, open: true, done: false, error: '' })); }}
                  className="p-2 rounded-xl text-[#38bdf8] hover:bg-[#1e293b] transition"
                  title="Backup ALL File & Chat (.ZIP)"
                >
                  <Database size={16} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setModalConfig({ type: 'manageUsers' }); }}
                  className="relative p-2 rounded-xl text-[#94a3b8] hover:text-white hover:bg-[#1e293b] transition"
                  title="Permintaan Izin Masuk & Kelola Akun"
                >
                  <Users size={16} />
                  {pendingUsers.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-[#ef4444] text-white text-[9px] font-black rounded-full flex items-center justify-center animate-pulse shadow">
                      {pendingUsers.length}
                    </span>
                  )}
                </button>
              </>
            )}
            <button onClick={(e) => { e.stopPropagation(); setModalConfig({ type: 'notifSettings' }); }} className={`p-2 rounded-xl transition-colors ${notifSettings.enabled && notifPermission === 'granted' ? 'text-[#10b981] hover:bg-[#1e293b]' : 'text-[#eab308] bg-[#eab308]/10 hover:bg-[#eab308]/20'}`} title="Pengaturan Notifikasi">
              {notifSettings.enabled && notifPermission === 'granted' ? <Bell size={16} /> : <BellOff size={16} />}
            </button>
            <button onClick={() => signOut(auth)} className="hover:bg-[#1e293b] p-2 rounded-xl transition-colors text-[#ef4444]" title="Keluar"><LogOut size={16} /></button>
          </div>
        </div>

        {/* BANNER NOTIFIKASI PERMINTAAN AKUN BARU UNTUK ADMIN */}
        {isAdmin && pendingUsers.length > 0 && (
          <div
            onClick={() => setModalConfig({ type: 'manageUsers' })}
            className="mx-3 mt-2.5 p-2.5 rounded-xl bg-[#eab308]/15 border border-[#eab308]/40 flex items-center justify-between cursor-pointer hover:bg-[#eab308]/25 transition"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Clock size={15} className="text-[#eab308] shrink-0" />
              <p className="text-[11px] font-bold text-[#f8fafc] truncate">
                {pendingUsers.length} akun baru minta izin masuk
              </p>
            </div>
            <span className="text-[10px] font-bold text-[#eab308] underline shrink-0 ml-2">Tinjau</span>
          </div>
        )}

        <div className="p-3 bg-[#0f172a] shrink-0 border-b border-[#1e293b]">
          <div className="bg-[#1e293b] flex items-center rounded-xl px-3 py-2 border border-[#334155] focus-within:border-[#3b82f6] transition-colors">
            <Search size={16} className="text-[#64748b] shrink-0" />
            <input type="text" value={sidebarSearch} onChange={(e) => setSidebarSearch(e.target.value)} onKeyDown={handleGlobalSearch} placeholder="Cari di MD Chat (Enter utk Global)..." className="bg-transparent border-none outline-none ml-2 w-full text-xs text-[#f1f5f9] placeholder-[#64748b]" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-[#0f172a] p-2 hide-scroll">
          {globalSearchResults ? (
            <div className="p-2">
              <div className="flex justify-between items-center mb-3"><span className="text-xs text-[#3b82f6] font-bold uppercase">Hasil Global ({globalSearchResults.length})</span> <button onClick={() => setGlobalSearchResults(null)} className="text-[#ef4444] text-xs font-bold">Tutup</button></div>
              {globalSearchResults.map(res => (
                <div key={res.id} onClick={() => jumpToMessage(res.id, res.room)} className="bg-[#1e293b] p-3 rounded-lg mb-2 border border-[#334155] cursor-pointer hover:border-[#3b82f6]/50">
                  <p className="text-[10px] text-[#10b981] mb-1 font-bold">{res.room?.displayName} • {res.senderName}</p>
                  <p className="text-xs text-[#f1f5f9] truncate">{res.text || res.fileName}</p>
                </div>
              ))}
            </div>
          ) : (
            filteredRooms.map(room => {
              const unreadCount = room.badgeCount || 0;
              return (
                <div key={room.id} className={`flex items-center p-3 mb-1 rounded-xl transition-all relative ${activeGroup?.id === room.id ? 'bg-[#1e293b] border border-[#334155]' : 'hover:bg-[#1e293b]/50 border border-transparent'}`}>
                  <div className="flex-1 flex items-center min-w-0 cursor-pointer" onClick={() => { setActiveGroup(room); setIsMobileChatOpen(true); }}>
                    <div className="relative">
                      <img src={room.displayAvatar} alt={room.displayName} className={`w-10 h-10 object-cover mr-3 ${room.type === 'private' ? 'rounded-full' : 'rounded-xl'}`} />
                      {room.type === 'private' && <div className="absolute -bottom-0.5 -right-0.5 bg-[#10b981] w-3 h-3 rounded-full border-2 border-[#0f172a]"></div>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className={`truncate text-[13px] ${unreadCount > 0 ? 'font-bold text-white' : 'font-semibold text-[#f8fafc]'}`}>{room.displayName}</h3>
                        {room.isPinnedRoom && <Pin size={12} className="text-[#3b82f6] shrink-0 rotate-45" />}
                        {room.isMutedRoom && <BellOff size={12} className="text-[#64748b] shrink-0" />}
                      </div>
                      <p className={`text-[11px] truncate pr-2 ${unreadCount > 0 ? 'text-[#3b82f6] font-medium' : 'text-[#64748b]'}`}>{room.formattedPreview}</p>
                    </div>
                    {unreadCount > 0 && <div className={`min-w-[20px] h-5 px-1.5 rounded-full text-white text-[10px] font-bold flex items-center justify-center ml-2 shrink-0 ${room.isMutedRoom ? 'bg-[#64748b]' : 'bg-[#3b82f6]'}`}>{unreadCount > 99 ? '99+' : unreadCount}</div>}
                  </div>

                  <div className="relative shrink-0 ml-1">
                    <button onClick={(e) => { e.stopPropagation(); setShowRoomOptions(showRoomOptions === room.id ? null : room.id); }} className="p-1.5 rounded-lg text-[#64748b] hover:bg-[#334155] hover:text-[#f1f5f9] transition">
                      <MoreVertical size={14} />
                    </button>
                    {showRoomOptions === room.id && (
                      <div className="absolute top-8 right-0 bg-[#0f172a] border border-[#334155] shadow-2xl rounded-xl py-1.5 w-48 z-[200]" onClick={e => e.stopPropagation()}>
                        <button onClick={() => togglePinRoom(room)} className="w-full text-left px-4 py-2 text-xs font-medium text-[#cbd5e1] hover:bg-[#1e293b] flex items-center gap-2.5">
                          <Pin size={13} className="text-[#3b82f6]" /> {room.isPinnedRoom ? 'Lepas Sematan Chat' : 'Sematkan Percakapan'}
                        </button>
                        <button onClick={() => toggleMuteRoom(room)} className="w-full text-left px-4 py-2 text-xs font-medium text-[#cbd5e1] hover:bg-[#1e293b] flex items-center gap-2.5 border-b border-[#334155]">
                          {room.isMutedRoom ? <Bell size={13} className="text-[#10b981]" /> : <BellOff size={13} className="text-[#eab308]" />}
                          {room.isMutedRoom ? 'Nyalakan Notifikasi' : 'Matikan Notifikasi'}
                        </button>
                        <button onClick={() => handleDeleteRoom(room.id)} className="w-full text-left px-4 py-2 text-xs font-bold text-[#ef4444] hover:bg-[#1e293b] flex items-center gap-2.5">
                          <Trash2 size={13} /> Hapus Obrolan
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* AREA CHAT TENGAH (DENGAN DRAG & DROP ZONE + TOMBOL JUMP TO NEWEST) */}
      <div
        className={`${isMobileChatOpen && !showGroupInfo ? 'flex' : 'hidden md:flex'} flex-1 flex-col w-full h-full bg-[#020617] relative`}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDropFiles}
      >
        {/* OVERLAY DRAG & DROP */}
        {isDraggingFile && activeGroup && (
          <div className="absolute inset-0 z-[250] bg-[#020617]/85 backdrop-blur-sm flex items-center justify-center p-6 pointer-events-none">
            <div className="w-full h-full max-w-xl max-h-80 border-2 border-dashed border-[#10b981] bg-[#10b981]/10 rounded-3xl flex flex-col items-center justify-center gap-3 shadow-[0_0_50px_rgba(16,185,129,0.2)]">
              <div className="w-16 h-16 rounded-2xl bg-[#10b981]/20 flex items-center justify-center">
                <Upload size={34} className="text-[#10b981] animate-bounce" />
              </div>
              <p className="text-lg font-bold text-white">Lepaskan File di Sini</p>
              <p className="text-xs text-[#94a3b8]">Kirim foto, Excel, PDF, atau file lainnya ke <strong className="text-[#10b981]">{activeGroup.displayName}</strong></p>
            </div>
          </div>
        )}

        {!activeGroup ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-[#070b14]">
            <img src={APP_LOGO} alt="MD Chat Logo" className="w-28 h-28 rounded-3xl mb-4 shadow-[0_0_40px_rgba(56,189,248,0.2)] border border-[#1e293b] object-contain" />
            <h1 className="text-2xl font-black tracking-wider mb-1">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00f2fe] via-[#4facfe] to-[#c471ed]">MD</span>{' '}
              <span className="text-white">CHAT</span>
            </h1>
            <p className="text-[#64748b] text-xs">Pilih percakapan di sebelah kiri untuk memulai.</p>
          </div>
        ) : (
          <>
            <div className="bg-[#0f172a]/90 backdrop-blur-md h-16 flex items-center justify-between px-5 shrink-0 z-20 border-b border-[#1e293b]">
              <div className="flex items-center min-w-0 flex-1 cursor-pointer" onClick={() => setShowGroupInfo(!showGroupInfo)}>
                <button onClick={(e) => { e.stopPropagation(); setIsMobileChatOpen(false); }} className="md:hidden mr-3 text-[#94a3b8]"><ArrowLeft size={20} /></button>
                <img src={activeGroup.displayAvatar} alt="Avatar" className={`w-9 h-9 object-cover mr-3 shadow-sm ${activeGroup.type === 'private' ? 'rounded-full' : 'rounded-xl'}`} />
                <div className="truncate">
                  <h2 className="font-bold text-[#f8fafc] truncate text-[14px] flex items-center gap-2">
                    {activeGroup.displayName}
                    {activeGroup.type === 'private' && <span className="px-1.5 py-0.5 bg-[#10b981]/20 text-[#10b981] text-[8px] rounded uppercase">Private</span>}
                  </h2>
                  <p className="text-[10px] text-[#64748b] truncate">Ketuk untuk info anggota, undangan & file</p>
                </div>
              </div>
              <div className="flex items-center gap-1 relative">
                <button onClick={() => setShowChatSearch(!showChatSearch)} className={`p-2 rounded-xl transition-colors ${showChatSearch ? 'bg-[#3b82f6]/20 text-[#3b82f6]' : 'text-[#94a3b8] hover:bg-[#1e293b]'}`} title="Cari pesan"><Search size={18} /></button>
                <button onClick={(e) => { e.stopPropagation(); setShowRoomOptions(showRoomOptions === 'chat' ? null : 'chat'); }} className="p-2 rounded-xl transition-colors text-[#94a3b8] hover:bg-[#1e293b]" title="Opsi"><MoreVertical size={18} /></button>

                {showRoomOptions === 'chat' && (
                  <div className="absolute top-10 right-0 bg-[#0f172a] border border-[#334155] shadow-2xl rounded-xl py-2 w-52 z-[200]" onClick={e => e.stopPropagation()}>
                    <button onClick={() => { setShowGroupInfo(true); setShowRoomOptions(null); }} className="w-full text-left px-4 py-2.5 text-xs font-medium text-[#cbd5e1] hover:bg-[#1e293b] flex items-center gap-3"><Users size={14} className="text-[#3b82f6]" /> Anggota & File Grup</button>
                    <button onClick={handleCopyGroupInviteLink} className="w-full text-left px-4 py-2.5 text-xs font-medium text-[#cbd5e1] hover:bg-[#1e293b] flex items-center gap-3 border-b border-[#334155]"><Link2 size={14} className="text-[#10b981]" /> Salin Link Undangan</button>
                    <button onClick={handleClearAllMessages} className="w-full text-left px-4 py-2.5 text-xs font-bold text-[#ef4444] hover:bg-[#1e293b] flex items-center gap-3"><Trash2 size={14} /> Bersihkan Isi Chat</button>
                  </div>
                )}
              </div>
            </div>

            {pinnedMessages.length > 0 && (
              <div className="bg-[#1e293b] px-4 py-2 flex items-center gap-3 z-10 border-b border-[#334155] shadow-sm cursor-pointer hover:bg-[#334155] transition" onClick={handlePinClick}>
                <Star size={16} className="text-[#eab308] shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#f1f5f9] truncate">Pesan Disematkan {pinnedMessages.length > 1 ? `(${(currentPinIndex % pinnedMessages.length) + 1}/${pinnedMessages.length})` : ''}</p>
                  <p className="text-[10px] text-[#94a3b8] truncate">{(pinnedMessages[currentPinIndex] || pinnedMessages[0]).text || (pinnedMessages[currentPinIndex] || pinnedMessages[0]).fileName}</p>
                </div>
                {pinnedMessages.length > 1 && (
                  <div className="text-[10px] text-[#64748b] whitespace-nowrap bg-[#0f172a] px-2 py-1 rounded-lg">Ketuk untuk gilir</div>
                )}
              </div>
            )}

            {showChatSearch && (
              <div className="bg-[#0f172a] px-5 py-2.5 border-b border-[#1e293b] flex items-center shrink-0 z-10 shadow-md">
                <div className="flex-1 bg-[#1e293b] rounded-lg flex items-center px-3 py-1.5 border border-[#334155] focus-within:border-[#3b82f6] transition-colors">
                  <Search size={14} className="text-[#64748b] shrink-0" />
                  <input type="text" autoFocus value={chatSearch} onChange={e => setChatSearch(e.target.value)} placeholder="Cari di obrolan ini..." className="w-full bg-transparent border-none outline-none ml-2 text-xs text-[#f1f5f9] placeholder-[#64748b]" />
                </div>
                <button onClick={() => { setShowChatSearch(false); setChatSearch(''); }} className="ml-3 text-[#94a3b8] hover:text-white"><X size={18} /></button>
              </div>
            )}

            {isSelectionMode && (
              <div className="bg-[#1e293b] px-4 py-2 absolute top-16 left-0 right-0 z-30 flex items-center justify-between border-b border-[#334155] shadow-lg">
                <span className="text-[#3b82f6] font-semibold text-xs">{selectedMessages.length} dipilih</span>
                <button onClick={() => { setIsSelectionMode(false); setSelectedMessages([]); }} className="text-[#94a3b8] hover:text-white text-xs font-bold">Batal</button>
              </div>
            )}

            <div
              ref={chatScrollRef}
              onScroll={handleChatScroll}
              className="flex-1 overflow-y-auto p-4 md:px-12 flex flex-col relative z-0 pb-4 hide-scroll"
            >
              {filteredMessages.map((msg, index) => {
                const isMe = msg.uid === user.uid;
                const isMenuOpen = openMenuId === msg.id;
                const isSelected = selectedMessages.includes(msg.id);

                const prevMsg = index > 0 ? filteredMessages[index - 1] : null;
                const isSameSenderAsPrev = prevMsg && prevMsg.uid === msg.uid;

                let bubbleShape = 'rounded-2xl';
                if (!isSameSenderAsPrev) {
                  bubbleShape = isMe ? 'rounded-2xl rounded-tr-sm' : 'rounded-2xl rounded-tl-sm';
                }
                const marginTop = isSameSenderAsPrev ? 'mt-1' : 'mt-4';

                return (
                  <div
                    key={msg.id}
                    id={`msg-${msg.id}`}
                    onTouchStart={() => handleTouchStartMsg(msg.id)}
                    onTouchEnd={handleTouchEndOrMoveMsg}
                    onTouchMove={handleTouchEndOrMoveMsg}
                    onContextMenu={(e) => {
                      if (window.innerWidth <= 768) {
                        e.preventDefault();
                        setIsSelectionMode(true);
                        if (!selectedMessages.includes(msg.id)) setSelectedMessages([...selectedMessages, msg.id]);
                      }
                    }}
                    className={`flex items-center relative ${isMe ? 'justify-end' : 'justify-start'} ${marginTop} group`}
                  >
                    {isSelectionMode && (
                      <div onClick={() => toggleSelection(msg.id)} className="mr-3 cursor-pointer text-[#3b82f6] shrink-0">
                        {isSelected ? <CheckSquare size={18} /> : <Square size={18} className="text-[#475569]" />}
                      </div>
                    )}
                    <div onClick={() => isSelectionMode && toggleSelection(msg.id)} className={`flex flex-col relative max-w-[85%] md:max-w-[70%] ${isSelectionMode ? 'cursor-pointer' : ''}`}>
                      <div className={`p-2.5 shadow-sm text-[13.5px] relative leading-relaxed border ${bubbleShape}
                        ${isMe ? 'bg-[#10b981]/10 border-[#10b981]/20 text-[#f1f5f9]' : 'bg-[#1e293b] border-[#334155] text-[#f1f5f9]'}
                        ${isSelected ? 'ring-2 ring-[#3b82f6]' : ''}
                        ${msg.isPinned ? 'border-[#eab308]/50 shadow-[0_0_10px_rgba(234,179,8,0.15)]' : ''}
                      `}>
                        {msg.isPinned && <div className="absolute -top-2.5 -right-2.5 bg-[#eab308] p-1 rounded-full text-white shadow-md z-10"><Star size={10} fill="currentColor" /></div>}
                        {msg.isForwarded && <div className="text-[10px] text-[#94a3b8] italic mb-1 flex items-center gap-1"><Share2 size={10} /> Diteruskan</div>}

                        {(!isMe && activeGroup.type !== 'private' && !isSameSenderAsPrev) && (
                          <div className="text-[10px] font-bold text-[#3b82f6] mb-1">{msg.senderName}</div>
                        )}

                        {msg.isImage && (
                          <div className="mb-2 relative cursor-pointer group/media" onClick={() => !isSelectionMode && setPreviewMedia(msg)}>
                            <img src={msg.fileData} className="max-w-full md:max-w-[250px] rounded-lg object-cover border border-[#334155]" alt="Lampiran" />
                          </div>
                        )}
                        {!msg.isImage && msg.fileData && (
                          <div onClick={() => !isSelectionMode && setPreviewMedia(msg)} className="flex items-center gap-2 bg-[#0f172a] p-2.5 rounded-xl mb-1.5 border border-[#334155] hover:border-[#3b82f6]/50 transition cursor-pointer">
                            <div className="w-8 h-8 bg-[#334155] rounded-md flex items-center justify-center shrink-0">
                              <FileText size={16} className="text-[#10b981]" />
                            </div>
                            <div className="flex-1 min-w-0 pr-2"><p className="font-medium text-[#f1f5f9] text-xs truncate">{msg.fileName}</p></div>
                          </div>
                        )}

                        {!isSelectionMode && (
                          <div onClick={(e) => { e.stopPropagation(); setOpenMenuId(isMenuOpen ? null : msg.id); }} className={`absolute top-1.5 right-1.5 cursor-pointer p-1 rounded-md z-20 md:opacity-0 md:group-hover:opacity-100 ${isMenuOpen ? 'opacity-100 bg-[#334155]' : 'hover:bg-[#334155]'}`}>
                            <ChevronDown size={14} className="text-[#94a3b8]" />
                          </div>
                        )}

                        {isMenuOpen && (
                          <div onClick={(e) => e.stopPropagation()} className={`absolute top-6 ${isMe ? 'right-0' : 'left-5'} bg-[#0f172a] border border-[#334155] shadow-2xl rounded-xl py-1.5 w-44 z-[100]`}>
                            <button onClick={() => handleCopyMessages([msg])} className="w-full text-left px-4 py-2 text-xs font-medium text-[#cbd5e1] hover:bg-[#1e293b] flex items-center gap-3"><Copy size={12} className="text-[#10b981]" /> Salin Pesan</button>
                            <button onClick={() => togglePinMessage(msg)} className="w-full text-left px-4 py-2 text-xs font-medium text-[#cbd5e1] hover:bg-[#1e293b] flex items-center gap-3"><Star size={12} className="text-[#eab308]" /> {msg.isPinned ? 'Lepas Sematan' : 'Sematkan Pesan'}</button>
                            <button onClick={() => { setModalConfig({ type: 'forward' }); setIsSelectionMode(true); setSelectedMessages([msg.id]); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-xs font-medium text-[#cbd5e1] hover:bg-[#1e293b] flex items-center gap-3"><Share2 size={12} className="text-[#3b82f6]" /> Teruskan Chat</button>
                            <button onClick={() => { setIsSelectionMode(true); setSelectedMessages([msg.id]); setOpenMenuId(null); }} className="w-full text-left px-4 py-2 text-xs font-medium text-[#cbd5e1] hover:bg-[#1e293b] flex items-center gap-3 border-b border-[#334155]"><CheckSquare size={12} className="text-[#10b981]" /> Pilih Pesan</button>
                            {isMe && <button onClick={() => startEditing(msg)} className="w-full text-left px-4 py-2 text-xs font-medium text-[#cbd5e1] hover:bg-[#1e293b] flex items-center gap-3"><Edit2 size={12} className="text-[#eab308]" /> Edit Pesan</button>}
                            <button onClick={() => openDeleteConfirmation(msg.id)} className="w-full text-left px-4 py-2 text-xs font-medium text-[#ef4444] hover:bg-[#1e293b] flex items-center gap-3"><Trash2 size={12} /> Hapus Pesan</button>
                          </div>
                        )}

                        {msg.text && <div dangerouslySetInnerHTML={formatText(msg.text)} className="pr-5 select-text" />}

                        <div className="flex items-center justify-end gap-1 mt-1">
                          {msg.isEdited && <span className="text-[8px] text-[#64748b] italic">diedit</span>}
                          <span className="text-[9px] text-[#64748b]">{msg.timestamp ? new Date(msg.timestamp.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                          {isMe && <CheckCheck size={12} className="text-[#3b82f6]" />}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* FITUR 3: TOMBOL JUMP TO NEWEST MESSAGE */}
            {showScrollToBottom && (
              <button
                onClick={scrollToBottomNewest}
                className="absolute bottom-20 right-5 md:right-8 z-30 w-10 h-10 rounded-full bg-[#1e293b] hover:bg-[#334155] border border-[#3b82f6]/50 text-[#f1f5f9] shadow-[0_6px_20px_rgba(0,0,0,0.5)] flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
                title="Lompat ke pesan terbaru"
              >
                <ArrowDown size={18} className="text-[#38bdf8]" />
                {newMessagesWhileUp > 0 && (
                  <span className="absolute -top-2 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#10b981] text-white text-[10px] font-black flex items-center justify-center shadow">
                    {newMessagesWhileUp > 99 ? '99+' : newMessagesWhileUp}
                  </span>
                )}
              </button>
            )}

            {isSelectionMode ? (
              <div className="bg-[#0f172a]/90 backdrop-blur-md px-4 py-2.5 flex justify-between items-center z-10 border-t border-[#1e293b]">
                <button onClick={() => { setIsSelectionMode(false); setSelectedMessages([]); }} className="text-[#94a3b8] text-xs font-bold p-2 hover:bg-[#1e293b] rounded-lg">Batal</button>
                <div className="flex gap-2">
                  <button onClick={() => handleCopyMessages(visibleMessages.filter(m => selectedMessages.includes(m.id)))} disabled={selectedMessages.length === 0} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#10b981]/10 text-[#10b981] border border-[#10b981]/20 hover:bg-[#10b981]/20 disabled:opacity-50">
                    <Copy size={14} /> Salin
                  </button>
                  <button onClick={() => setModalConfig({ type: 'forward' })} disabled={selectedMessages.length === 0} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#3b82f6]/10 text-[#3b82f6] border border-[#3b82f6]/20 hover:bg-[#3b82f6]/20 disabled:opacity-50">
                    <Share2 size={14} /> Teruskan
                  </button>
                  <button onClick={() => openDeleteConfirmation()} disabled={selectedMessages.length === 0} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#ef4444]/10 text-[#ef4444] border border-[#ef4444]/20 hover:bg-[#ef4444]/20 disabled:opacity-50">
                    <Trash2 size={14} /> Hapus
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="bg-[#0f172a]/90 backdrop-blur-md px-4 py-2.5 flex items-end gap-2 shrink-0 z-10 border-t border-[#1e293b]">
                <input type="file" multiple ref={fileInputRef} onChange={handleFileSelection} className="hidden" />
                <button type="button" onClick={() => fileInputRef.current?.click()} className="text-[#94a3b8] hover:text-[#3b82f6] p-2.5 transition-colors bg-[#1e293b] rounded-xl border border-[#334155] mb-0.5" title="Lampirkan file (bisa pilih banyak)">
                  <Paperclip size={16} />
                </button>

                <div className="flex-1 bg-[#1e293b] rounded-xl border border-[#334155] flex items-center pl-3 focus-within:border-[#3b82f6] transition-colors shadow-inner">
                  <textarea ref={textareaRef} value={newMessage} onChange={handleInputResize} onKeyDown={handleKeyDown} rows={1} placeholder={editingMessage ? "Edit pesan..." : "Ketik pesan, Ctrl+V foto, atau seret file ke sini..."} className="flex-1 py-2.5 bg-transparent border-none outline-none resize-none text-[#f1f5f9] placeholder-[#64748b] text-[13px] hide-scroll" />
                </div>
                <button type="submit" disabled={!newMessage.trim()} className={`p-2.5 shrink-0 rounded-xl transition-all shadow-lg ${newMessage.trim() ? "bg-gradient-to-r from-[#10b981] to-[#059669] text-white" : "bg-[#1e293b] text-[#64748b] border border-[#334155]"}`}>
                  <Send size={16} className={newMessage.trim() ? "ml-0.5" : ""} />
                </button>
              </form>
            )}
          </>
        )}
      </div>

      {/* SIDEBAR INFO GRUP KANAN */}
      {showGroupInfo && activeGroup && (
        <div className={`w-full md:w-[310px] lg:w-[350px] border-l border-[#1e293b] bg-[#0f172a] flex-col h-full z-20 absolute right-0 md:relative ${showGroupInfo ? 'flex' : 'hidden'} shadow-2xl`}>
          <div className="bg-[#0f172a] h-16 flex items-center px-4 shrink-0 border-b border-[#1e293b] gap-2">
            <button onClick={() => setShowGroupInfo(false)} className="text-[#94a3b8] hover:bg-[#1e293b] p-1.5 rounded-lg"><X size={16} /></button>
            <span className="text-[#f1f5f9] font-bold text-[13px]">Detail & Pengaturan Obrolan</span>
          </div>

          <div className="flex-1 overflow-y-auto bg-[#020617] hide-scroll">
            <div className="flex flex-col items-center py-6 bg-[#0f172a] mb-2 border-b border-[#1e293b]">
              <div className="relative cursor-pointer mb-3" onClick={() => activeGroup.type === 'group' && groupPhotoInputRef.current?.click()}>
                <img src={activeGroup.displayAvatar} alt="Avatar" className={`w-24 h-24 object-cover border-4 border-[#1e293b] shadow-xl ${activeGroup.type === 'private' ? 'rounded-full' : 'rounded-2xl'}`} />
                {activeGroup.type === 'group' && (
                  <div className="absolute -bottom-1 -right-1 bg-[#3b82f6] hover:bg-[#2563eb] p-2 rounded-full text-white shadow-lg border-2 border-[#0f172a] transition" title="Ganti Foto Grup">
                    <Camera size={15} />
                  </div>
                )}
                <input type="file" ref={groupPhotoInputRef} onChange={handleUpdateGroupPhoto} accept="image/*" className="hidden" />
              </div>
              <div className="flex items-center gap-2 px-4 text-center">
                <h2 className="text-[#f8fafc] text-base font-bold truncate">{activeGroup.displayName}</h2>
                {(isAdmin || activeGroup.createdBy === user.uid) && (
                  <button onClick={handleEditGroupName} className="text-[#3b82f6] hover:bg-[#1e293b] p-1 rounded-md shrink-0"><Edit3 size={14} /></button>
                )}
              </div>
            </div>

            {activeGroup.type === 'group' && (
              <div className="bg-[#0f172a] p-4 mb-2 border-y border-[#1e293b]">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[#f1f5f9] font-bold text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                    <Users size={13} className="text-[#10b981]" /> Anggota Grup ({groupMemberObjects.length})
                  </h3>
                  <button onClick={handleCopyGroupInviteLink} className="text-[11px] font-bold text-[#3b82f6] hover:underline flex items-center gap-1">
                    <Link2 size={12} /> Salin Link Join
                  </button>
                </div>

                <form onSubmit={handleSendEmailInvite} className="mb-4 bg-[#1e293b]/70 p-2.5 rounded-xl border border-[#334155]">
                  <label className="block text-[10px] font-bold text-[#94a3b8] uppercase mb-1.5">Undang Anggota via Email</label>
                  <div className="flex gap-1.5">
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="ketik.email@gmail.com"
                      className="flex-1 bg-[#0f172a] border border-[#334155] rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#10b981]"
                    />
                    <button type="submit" className="bg-[#10b981] hover:bg-[#059669] text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shrink-0 transition">
                      <Mail size={13} /> Undang
                    </button>
                  </div>
                </form>

                <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto hide-scroll">
                  {groupMemberObjects.map(mem => (
                    <div key={mem.uid} className="flex items-center justify-between p-2 rounded-xl bg-[#1e293b]/50 border border-[#334155]/60">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img src={mem.photo} alt={mem.name} className="w-7 h-7 rounded-full shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#f1f5f9] truncate">{mem.name}</p>
                          <p className="text-[10px] text-[#64748b] truncate">{mem.email}</p>
                        </div>
                      </div>
                      {(isAdmin || activeGroup.createdBy === user.uid) && mem.uid !== user.uid && (
                        <button
                          onClick={() => handleRemoveMemberFromGroup(mem)}
                          className="p-1.5 rounded-lg text-[#ef4444] hover:bg-[#ef4444]/15 transition shrink-0"
                          title="Keluarkan dari Grup"
                        >
                          <UserMinus size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {(isAdmin || activeGroup.createdBy === user.uid) && nonMemberContacts.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[#1e293b]">
                    <p className="text-[10px] font-bold text-[#94a3b8] uppercase mb-2">Tambahkan Kontak ke Grup:</p>
                    <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto hide-scroll">
                      {nonMemberContacts.map(c => (
                        <div key={c.uid} className="flex items-center justify-between p-2 rounded-xl bg-[#020617]/60 border border-[#334155]/40">
                          <div className="flex items-center gap-2 min-w-0">
                            <img src={c.photo} alt={c.name} className="w-6 h-6 rounded-full shrink-0" />
                            <p className="text-xs text-[#cbd5e1] truncate">{c.name}</p>
                          </div>
                          <button
                            onClick={() => handleAddMemberToGroup(c)}
                            className="px-2.5 py-1 rounded-lg bg-[#3b82f6]/20 hover:bg-[#3b82f6] text-[#3b82f6] hover:text-white text-[10px] font-bold flex items-center gap-1 transition shrink-0"
                          >
                            <UserPlus size={12} /> Tambah
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="bg-[#0f172a] p-4 min-h-[300px] border-t border-[#1e293b]">
              <h3 className="text-[#f1f5f9] font-bold text-[11px] mb-3 uppercase tracking-wider flex items-center gap-1.5"><FileText size={12} className="text-[#3b82f6]" /> File Terkirim</h3>
              <div className="flex flex-col gap-2">
                {visibleMessages.filter(m => m.fileData).length === 0 && <p className="text-[#64748b] text-[11px]">Belum ada file.</p>}
                {visibleMessages.filter(m => m.fileData).map(m => (
                  <div key={m.id} className="flex items-center gap-2 p-2 bg-[#1e293b] rounded-xl border border-[#334155] hover:border-[#3b82f6]/50 transition">
                    <div className="w-8 h-8 bg-[#334155] rounded-lg flex items-center justify-center shrink-0">
                      {m.isImage ? <img src={m.fileData} className="w-full h-full object-cover rounded-lg" /> : <FileText size={14} className="text-[#10b981]" />}
                    </div>
                    <div className="flex-1 min-w-0 pr-1">
                      <p className="font-medium text-[#f1f5f9] text-[11px] truncate">{m.fileName}</p>
                    </div>
                    <button onClick={() => jumpToMessage(m.id)} className="p-1.5 bg-[#0f172a] rounded-lg hover:bg-[#3b82f6]/20 hover:text-[#3b82f6] transition text-[#94a3b8] shrink-0" title="Lihat di Chat"><Eye size={14} /></button>
                    <button onClick={() => handleForceDownload(m.fileData)} className="p-1.5 bg-[#0f172a] rounded-lg hover:bg-[#10b981]/20 hover:text-[#10b981] transition text-[#94a3b8] shrink-0" title="Unduh File"><Download size={14} /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}