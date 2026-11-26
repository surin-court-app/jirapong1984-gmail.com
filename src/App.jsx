import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, MapPin, Printer, Plus, FileText, User, Landmark, Lock, LogOut, CheckCircle2, AlertCircle, Users, Trash2, UserPlus, ListOrdered, Edit3, X, Save, FileSpreadsheet, Upload, ArrowRight, CheckSquare, Clock, CheckCircle, FilePlus, History, Search, RotateCcw, PrinterCheck, Calendar, ShieldCheck, FileSearch, Folder, FileDown, Image, Filter, Download, KeyRound, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';

const API_URL = import.meta.env.MODE === 'production' ? '/api' : 'http://localhost:5000/api';
const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 นาที

const THAI_MONTHS = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
const THAI_DAYS_SHORT = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

// คืนค่าวันที่ปัจจุบันตามเวลาประเทศไทย (YYYY-MM-DD)
const getLocalTodayStr = () => {
  const nowTH = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Bangkok' }));
  const y = nowTH.getFullYear();
  const m = String(nowTH.getMonth() + 1).padStart(2, '0');
  const d = String(nowTH.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// คอมโพเนนต์ปฏิทินป๊อปอัปรูปแบบเดิม แต่แสดงเดือนและปี พ.ศ. ไทยทั้งหมด
const ThaiBuddhistDateInput = ({ value, onChange, placeholder = "เลือกวันที่ (พ.ศ.)" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const parseDateValue = (val) => {
    const today = new Date();
    if (!val || !String(val).includes('-')) {
      return { yearCE: today.getFullYear(), month: today.getMonth(), day: today.getDate(), hasValue: false };
    }
    const parts = String(val).split('T')[0].split('-');
    if (parts.length !== 3) {
      return { yearCE: today.getFullYear(), month: today.getMonth(), day: today.getDate(), hasValue: false };
    }
    let y = parseInt(parts[0], 10);
    if (y > 2400) y -= 543;
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    if (isNaN(y) || isNaN(m) || isNaN(d)) {
      return { yearCE: today.getFullYear(), month: today.getMonth(), day: today.getDate(), hasValue: false };
    }
    return { yearCE: y, month: m, day: d, hasValue: true };
  };

  const parsed = parseDateValue(value);
  const [viewYearCE, setViewYearCE] = useState(parsed.yearCE);
  const [viewMonth, setViewMonth] = useState(parsed.month);

  useEffect(() => {
    const p = parseDateValue(value);
    setViewYearCE(p.yearCE);
    setViewMonth(p.month);
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleSelectDay = (dayNum) => {
    const formatted = `${viewYearCE}-${String(viewMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    onChange(formatted);
    setIsOpen(false);
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYearCE((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYearCE((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleToday = () => {
    const formatted = getLocalTodayStr();
    onChange(formatted);
    setIsOpen(false);
  };

  const firstDayOfMonth = new Date(viewYearCE, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYearCE, viewMonth + 1, 0).getDate();
  const todayObj = new Date();
  const viewYearBE = viewYearCE + 543;

  const displayText = parsed.hasValue
    ? `${parsed.day} ${THAI_MONTHS[parsed.month]} ${parsed.yearCE + 543}`
    : placeholder;

  const baseBE = new Date().getFullYear() + 543;
  const yearOptionsBE = [];
  for (let y = baseBE - 5; y <= baseBE + 5; y++) yearOptionsBE.push(y);
  if (!yearOptionsBE.includes(viewYearBE)) {
    yearOptionsBE.push(viewYearBE);
    yearOptionsBE.sort((a, b) => a - b);
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full p-2.5 bg-amber-50/50 border border-amber-300 rounded-lg text-gray-800 font-medium text-sm flex items-center justify-between hover:border-amber-500 focus:ring-2 focus:ring-amber-600 focus:outline-none cursor-pointer"
      >
        <span className={parsed.hasValue ? 'text-gray-800 font-semibold' : 'text-gray-400'}>{displayText}</span>
        <Calendar className="w-4 h-4 text-amber-800 flex-shrink-0" />
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-1.5 w-72 bg-white rounded-xl shadow-2xl border border-amber-300 p-3 z-50 select-none">
          <div className="flex items-center justify-between gap-1 pb-2 mb-2 border-b border-gray-200">
            <div className="flex items-center gap-1">
              <select
                value={viewMonth}
                onChange={(e) => setViewMonth(parseInt(e.target.value, 10))}
                className="text-xs font-bold text-gray-800 bg-amber-50 border border-amber-200 rounded-md px-1.5 py-1 cursor-pointer focus:outline-none"
              >
                {THAI_MONTHS.map((m, idx) => (
                  <option key={idx} value={idx}>{m}</option>
                ))}
              </select>
              <select
                value={viewYearBE}
                onChange={(e) => setViewYearCE(parseInt(e.target.value, 10) - 543)}
                className="text-xs font-bold text-amber-900 bg-amber-50 border border-amber-200 rounded-md px-1.5 py-1 cursor-pointer focus:outline-none"
              >
                {yearOptionsBE.map((yBE) => (
                  <option key={yBE} value={yBE}>{yBE}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-0.5">
              <button type="button" onClick={handlePrevMonth} className="p-1 hover:bg-gray-100 rounded text-gray-600 cursor-pointer" title="เดือนก่อนหน้า">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button type="button" onClick={handleNextMonth} className="p-1 hover:bg-gray-100 rounded text-gray-600 cursor-pointer" title="เดือนถัดไป">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 text-center text-[11px] font-bold text-gray-500 mb-1">
            {THAI_DAYS_SHORT.map((dName, i) => (
              <div key={i} className={i === 0 ? 'text-red-500' : ''}>{dName}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5 text-center text-xs">
            {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
              <div key={`empty-${idx}`} className="p-1.5" />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((dayNum) => {
              const isSelected = parsed.hasValue && parsed.yearCE === viewYearCE && parsed.month === viewMonth && parsed.day === dayNum;
              const isToday = todayObj.getFullYear() === viewYearCE && todayObj.getMonth() === viewMonth && todayObj.getDate() === dayNum;
              return (
                <button
                  key={dayNum}
                  type="button"
                  onClick={() => handleSelectDay(dayNum)}
                  className={`p-1.5 rounded-lg font-medium transition cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white font-bold shadow-xs'
                      : isToday
                        ? 'border border-amber-500 text-amber-900 font-bold bg-amber-50'
                        : 'hover:bg-amber-100 text-gray-700'
                  }`}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>

          <div className="flex justify-between items-center pt-2 mt-2 border-t border-gray-200 text-xs">
            <button
              type="button"
              onClick={() => { onChange(''); setIsOpen(false); }}
              className="text-gray-500 hover:text-red-600 font-semibold px-2 py-1 rounded cursor-pointer"
            >
              ล้างค่า
            </button>
            <button
              type="button"
              onClick={handleToday}
              className="text-blue-600 hover:text-blue-800 font-bold px-2 py-1 rounded cursor-pointer"
            >
              วันนี้
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const getAuthToken = () => localStorage.getItem('srnc_auth_token') || '';

// เพิ่ม Cache-Control: no-store และแนบ _t ป้องกันเบราว์เซอร์บนมือถือจำข้อมูลเก่า
const authFetch = async (url, options = {}) => {
  const method = (options.method || 'GET').toUpperCase();
  let finalUrl = url;
  if (method === 'GET') {
    const separator = url.includes('?') ? '&' : '?';
    finalUrl = `${url}${separator}_t=${Date.now()}`;
  }

  const headers = {
    ...options.headers,
    'Authorization': `Bearer ${getAuthToken()}`,
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache'
  };
  const res = await fetch(finalUrl, { ...options, headers, cache: 'no-store' });
  if (res.status === 401 || res.status === 403) {
    window.dispatchEvent(new Event('srnc-session-expired'));
  }
  return res;
};

const sendToGoogleScript = async (payload) => {
  try {
    const res = await authFetch(`${API_URL}/sync-google-sheet`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) return false;
    const data = await res.json().catch(() => ({ success: true }));
    return data.success !== false;
  } catch (err) {
    return false;
  }
};

export default function SurinCourtWarrantApp() {
  const getCurrentTimeStr = () => {
    const nowTH = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Bangkok' }));
    const hours = String(nowTH.getHours()).padStart(2, '0');
    const minutes = String(nowTH.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  // คำนวณสัปดาห์ปัจจุบันอ้างอิงเวลาประเทศไทยเสมอ (กันเวลาเครื่องมือถือคลาดเคลื่อน)
  const isDateInCurrentWeek = (dateString) => {
    if (!dateString) return false;
    try {
      const parts = String(dateString).split('T')[0].trim().split('-');
      if (parts.length !== 3) return false;

      let year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);

      if (year > 2400) year -= 543;

      const target = new Date(year, month, day, 12, 0, 0);
      const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Bangkok' }));
      now.setHours(12, 0, 0, 0);

      const dayOfWeek = now.getDay();
      const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

      const monday = new Date(now);
      monday.setDate(now.getDate() + diffToMonday);
      monday.setHours(0, 0, 0, 0);

      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      sunday.setHours(23, 59, 59, 999);

      return target >= monday && target <= sunday;
    } catch (e) {
      return false;
    }
  };

  const warrantResultOptions = [
    "ส่งได้โดยวิธีปิดหมาย",
    "ส่งได้รับได้ด้วยตัวเอง",
    "ส่งได้โดยวิธีปิดประกาศ",
    "ส่งได้โดยมีผู้แทน ซึ่งอายุกว่า 20 ปี และอยู่บ้าน/สำนักงานเดียวกัน",
    "ส่งไม่ได้เพราะไม่มีผู้รับตามจ่าหน้า",
    "ส่งไม่ได้เพราะบ้านรื้อถอน",
    "ส่งได้เพราะ...",
    "ส่งไม่ได้เพราะ...",
    "อื่น..."
  ];

  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [logSearchQuery, setLogSearchQuery] = useState('');
  const [selectedUserFilter, setSelectedUserFilter] = useState('ALL');
  const [isSyncing, setIsSyncing] = useState(false);

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('srnc_court_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (e) {
      return null;
    }
  });

  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('srnc_court_user') && !!localStorage.getItem('srnc_auth_token'));
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState('warrantForm');

  // กล่องบังคับเปลี่ยนรหัสผ่าน
  const [showPasswordChangeModal, setShowPasswordChangeModal] = useState(false);
  const [oldPasswordChange, setOldPasswordChange] = useState('');
  const [newPasswordChange, setNewPasswordChange] = useState('');
  const [confirmPasswordChange, setConfirmPasswordChange] = useState('');
  const [pwdChangeError, setPwdChangeError] = useState('');

  const [printMode, setPrintMode] = useState('single');
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [selectedPrintDate, setSelectedPrintDate] = useState('ALL');

  const [excelFilterStatus, setExcelFilterStatus] = useState('pending');
  const [searchQuery, setSearchQuery] = useState('');

  const idleTimerRef = useRef(null);

  const loadLocalBackup = (username) => {
    if (!username) return [];
    try {
      const clean = username.trim().toLowerCase();
      const saved = localStorage.getItem(`srnc_warrants_backup_${clean}`);
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  };

  const saveLocalBackup = (username, records) => {
    if (!username || !Array.isArray(records)) return;
    const clean = username.trim().toLowerCase();
    try {
      localStorage.setItem(`srnc_warrants_backup_${clean}`, JSON.stringify(records));
    } catch (e) {
      try {
        const recordsWithoutPhotos = records.map(r => ({
          ...r,
          photos: Array.isArray(r.photos) ? r.photos.filter(p => typeof p === 'string' && p.startsWith('http')) : []
        }));
        localStorage.setItem(`srnc_warrants_backup_${clean}`, JSON.stringify(recordsWithoutPhotos));
      } catch (err) {}
    }
  };

  const [currentRecords, setCurrentRecords] = useState(() => {
    const user = currentUser?.username;
    return user ? loadLocalBackup(user) : [];
  });

  const [currentBatchId, setCurrentBatchId] = useState(null);
  const [editingUserId, setEditingUserId] = useState(null);
  const [editUserData, setEditUserData] = useState({ username: '', password: '', fullName: '', position: '', role: 'user' });
  const [newUser, setNewUser] = useState({ username: '', password: '', fullName: '', position: '', role: 'user' });

  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  const todayStr = getLocalTodayStr();

  const initialFormState = {
    selectedRecordId: null,
    blackNo: '', redNo: '', payer: '',
    warrantType: '', targetName: '', 
    sendDate: '', 
    sendTime: '',
    address: '', subdistrict: '', district: '', province: 'สุรินทร์', zipcode: '32000', warrantResult: 'ส่งได้โดยวิธีปิดหมาย', price: '', gps: '', photos: [],
    isExistingSaved: false
  };

  const [formData, setFormData] = useState(initialFormState);

  const fetchUsers = async () => {
    try {
      const res = await authFetch(`${API_URL}/users`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.map(u => ({ ...u, password: '••••••••' })));
      }
    } catch (e) {}
  };

  const fetchAuditLogs = async () => {
    try {
      const res = await authFetch(`${API_URL}/audit-logs`);
      if (res.ok) setAuditLogs(await res.json());
    } catch (e) {}
  };

  // [หัวใจสำคัญ] ยึดฐานข้อมูล Server (Turso) เป็นหลัก 100% เพื่อให้คอมพิวเตอร์และมือถือตรงกันเป๊ะ
  const fetchUserWarrants = useCallback(async (username) => {
    if (!username) return;
    const cleanUser = username.trim().toLowerCase();
    setIsSyncing(true);

    try {
      const resBackend = await authFetch(`${API_URL}/warrants/${encodeURIComponent(cleanUser)}`);
      if (resBackend.ok) {
        const backendWarrants = await resBackend.json();
        const serverMap = new Map();

        // 1. อ่านข้อมูลจาก Server (Turso) เป็นฐานความจริงหนึ่งเดียว
        backendWarrants.forEach(item => {
          const itemPhotos = Array.isArray(item.photos) ? item.photos : [];
          // ยึดค่า isSaved จาก Server โดยตรง (ไม่เอา localStorage เก่ามาทับ)
          const savedFlag = item.isSaved === true || Number(item.isSaved) === 1 || item.isSaved === "1" || item.isSaved === "true";

          serverMap.set(item.id, {
            ...item,
            photos: itemPhotos,
            sendDate: savedFlag ? (item.sendDate || '') : '',
            sendTime: savedFlag ? (item.sendTime || '') : '',
            isSaved: savedFlag
          });
        });

        // 2. ดึง Google Sheets เสริมเฉพาะรายการที่มีอยู่แล้วใน Server หรือมี id ตรงกัน (ไม่เปลี่ยนสถานะ pending เป็น reported โดยพลการ)
        try {
          const resGS = await authFetch(`${API_URL}/sync-google-sheet?username=${encodeURIComponent(cleanUser)}`);
          if (resGS.ok) {
            const gsData = await resGS.json();
            const gsList = Array.isArray(gsData) ? gsData : (Array.isArray(gsData?.data) ? gsData.data : []);
            gsList.forEach(item => {
              if (!item.id) return;
              const existing = serverMap.get(item.id);
              if (existing) {
                const gsPhotos = Array.isArray(item.photos) ? item.photos : [];
                const mergedPhotos = existing.photos.length > 0 ? existing.photos : gsPhotos;
                serverMap.set(item.id, {
                  ...existing,
                  photos: mergedPhotos
                });
              }
            });
          }
        } catch (e) {}

        const finalRecords = Array.from(serverMap.values()).filter(item =>
          !item.ownerUsername ||
          String(item.ownerUsername).trim().toLowerCase() === cleanUser ||
          String(item.id || "").toLowerCase().includes(`_${cleanUser}_`)
        );

        // อัปเดตหน้าจอและเขียนทับ localStorage ของมือถือ/คอมฯ ให้ตรงกับ Server 100%
        setCurrentRecords(finalRecords);
        saveLocalBackup(cleanUser, finalRecords);
      }
    } catch (e) {
      // กรณีออฟไลน์จริงๆ ค่อยถอยกลับไปใช้ backup
      const backup = loadLocalBackup(cleanUser);
      if (backup.length > 0) setCurrentRecords(backup);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  const syncBatchToBackend = async (records) => {
    if (!currentUser || !Array.isArray(records) || records.length === 0) return;
    try {
      await authFetch(`${API_URL}/warrants/batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: currentUser.username,
          records: records
        })
      });
    } catch (e) {}
  };

  const addAuditLog = async (action, details, userObj = currentUser) => {
    const newLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toLocaleString('th-TH'),
      username: userObj ? userObj.username : 'Unknown',
      fullName: userObj ? userObj.fullName : 'ไม่ระบุตัวตน',
      action, details
    };
    try {
      await authFetch(`${API_URL}/audit-logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLog)
      });
      if (currentUser?.role === 'admin') fetchAuditLogs();
    } catch (e) {}
  };

  const performAutoLogout = useCallback((reasonMsg = 'หมดเวลาการใช้งาน (ไม่ได้ใช้งานเกิน 30 นาที) กรุณาเข้าสู่ระบบใหม่อีกครั้ง') => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    const savedUserRaw = localStorage.getItem('srnc_court_user');
    if (savedUserRaw && localStorage.getItem('srnc_auth_token')) {
      try {
        const parsedUser = JSON.parse(savedUserRaw);
        addAuditLog('AUTO_LOGOUT', 'ออกจากระบบอัตโนมัติเนื่องจากไม่ใช้งานครบ 30 นาที', parsedUser);
      } catch (e) {}
    }
    localStorage.removeItem('srnc_court_user');
    localStorage.removeItem('srnc_auth_token');
    setIsLoggedIn(false);
    setCurrentRecords([]);
    setCurrentUser(null);
    setShowPasswordChangeModal(false);
    setShowArchiveModal(false);
    setShowPrintModal(false);
    setLoginError(reasonMsg);
  }, []);

  // ระบบตรวจจับการใช้งานและตัดออกจากระบบอัตโนมัติเมื่อครบ 30 นาที
  useEffect(() => {
    if (!isLoggedIn) return;

    const resetIdleTimer = () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        performAutoLogout();
      }, IDLE_TIMEOUT_MS);
    };

    const handleSessionExpired = () => {
      performAutoLogout('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
    };

    const activityEvents = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    activityEvents.forEach((evt) => window.addEventListener(evt, resetIdleTimer, { passive: true }));
    window.addEventListener('srnc-session-expired', handleSessionExpired);

    resetIdleTimer();

    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      activityEvents.forEach((evt) => window.removeEventListener(evt, resetIdleTimer));
      window.removeEventListener('srnc-session-expired', handleSessionExpired);
    };
  }, [isLoggedIn, performAutoLogout]);

  // ซิงก์ข้อมูลจาก Server ทุกครั้งที่เปิดหน้าเว็บ หรือสลับกลับมาที่แท็บเบราว์เซอร์บนมือถือ/คอมพิวเตอร์
  useEffect(() => {
    if (isLoggedIn) {
      if (currentUser?.mustChangePassword) {
        setShowPasswordChangeModal(true);
      }
      if (currentUser?.role === 'admin') {
        fetchUsers();
        fetchAuditLogs();
      }
      if (currentUser?.username) {
        fetchUserWarrants(currentUser.username);
      }

      const handleAutoSync = () => {
        if (document.visibilityState === 'visible' && currentUser?.username) {
          fetchUserWarrants(currentUser.username);
        }
      };

      window.addEventListener('focus', handleAutoSync);
      document.addEventListener('visibilitychange', handleAutoSync);

      return () => {
        window.removeEventListener('focus', handleAutoSync);
        document.removeEventListener('visibilitychange', handleAutoSync);
      };
    }
  }, [isLoggedIn, currentUser?.username, fetchUserWarrants]);

  useEffect(() => {
    if (activeTab === 'auditLogs' && currentUser?.role === 'admin') {
      fetchAuditLogs();
    }
  }, [activeTab]);

  const handleClearFormForManualInput = () => {
    const newManualBatchId = `manual_${Date.now()}`;
    setCurrentBatchId(newManualBatchId);
    setFormData({
      ...initialFormState,
      selectedRecordId: `manual_${currentUser?.username || 'user'}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      sendDate: '',
      sendTime: '',
      isExistingSaved: false
    });
    addAuditLog('MANUAL_INPUT_START', 'เปิดฟอร์มสำหรับกรอกข้อมูลด้วยตัวเอง');
  };

  const formatThaiDate = (dateString) => {
    if (!dateString) return "....................";
    const parts = String(dateString).split('T')[0].split('-');
    if (parts.length === 3) {
      const day = parseInt(parts[2], 10);
      const month = THAI_MONTHS[parseInt(parts[1], 10) - 1];
      let year = parseInt(parts[0], 10);
      if (year < 2500) year += 543;
      return `${day} ${month} ${year}`;
    }
    return dateString;
  };

  // บีบอัดภาพความละเอียดสูงแบบล็อกอัตราส่วนภาพ 100%
  const compressImage = async (file, maxDimension = 850, quality = 0.72) => {
    if (!file) return '';
    const calcProportionalSize = (origW, origH) => {
      if (!origW || !origH) return { width: maxDimension, height: maxDimension };
      const ratio = Math.min(maxDimension / origW, maxDimension / origH, 1);
      return {
        width: Math.round(origW * ratio),
        height: Math.round(origH * ratio)
      };
    };

    try {
      if (typeof window.createImageBitmap === 'function') {
        const bitmap = await window.createImageBitmap(file);
        const { width, height } = calcProportionalSize(bitmap.width, bitmap.height);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(bitmap, 0, 0, width, height);
        if (bitmap.close) bitmap.close();
        return canvas.toDataURL('image/jpeg', quality);
      }
    } catch (e) {}

    return new Promise((resolve) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new window.Image();
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve('');
      };
      img.onload = () => {
        try {
          const { width, height } = calcProportionalSize(img.naturalWidth || img.width, img.naturalHeight || img.height);
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          URL.revokeObjectURL(objectUrl);
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch (err) {
          URL.revokeObjectURL(objectUrl);
          resolve('');
        }
      };
      img.src = objectUrl;
    });
  };

  const handleImageChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const uploadDateStr = getLocalTodayStr();
    const uploadTimeStr = getCurrentTimeStr();

    const newPhotos = [];
    for (const file of files) {
      const compressed = await compressImage(file);
      if (compressed) newPhotos.push(compressed);
    }

    if (newPhotos.length > 0) {
      setFormData((prev) => {
        const keepSavedDateTime = Boolean(prev.isExistingSaved && prev.originalSendDate);
        return {
          ...prev,
          photos: [...prev.photos, ...newPhotos],
          sendDate: keepSavedDateTime ? prev.originalSendDate : uploadDateStr,
          sendTime: keepSavedDateTime ? (prev.originalSendTime || uploadTimeStr) : uploadTimeStr
        };
      });
    }
    e.target.value = '';
  };

  const handleRemovePhoto = (indexToRemove) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const handleSelectWarrantResult = (e) => {
    const selectedVal = e.target.value;
    if (!selectedVal) return;
    if (selectedVal === "ส่งได้เพราะ..." || selectedVal === "ส่งไม่ได้เพราะ..." || selectedVal === "อื่น...") {
      setFormData(prev => ({ ...prev, warrantResult: selectedVal.replace('...', ' ') }));
    } else {
      setFormData(prev => ({ ...prev, warrantResult: selectedVal }));
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file || !currentUser || !currentUser.username) {
      alert("กรุณาเข้าสู่ระบบใหม่อีกครั้งก่อนนำเข้าไฟล์");
      return;
    }

    const activeUsername = currentUser.username.trim().toLowerCase();
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        if (window.XLSX) {
          const wb = window.XLSX.read(evt.target.result, { type: 'binary' });
          const ws = wb.Sheets[wb.SheetNames[0]];
          const rawRows = window.XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });

          if (!rawRows || rawRows.length === 0) {
            alert("ไม่พบข้อมูลในไฟล์ Excel กรุณาตรวจสอบไฟล์");
            return;
          }

          const parsedRecords = [];
          const nowStamp = Date.now();
          const newBatchId = `batch_${nowStamp}`;

          rawRows.forEach((row, idx) => {
            if (!Array.isArray(row) || row.length < 7) return;

            const seqNo = String(row[0] || '').trim();
            const blackNo = String(row[1] || '').trim();
            const redNo = String(row[2] || '').trim();
            const warrantType = String(row[5] || 'หมายนัด').trim();
            const targetName = String(row[6] || '').trim();
            const address = String(row[7] || '').trim();
            const subdistrict = String(row[8] || '').trim();
            const district = String(row[11] || '').trim();
            let rawPrice = String(row[13] || '0.00').replace(/,/g, '').trim();

            if (!/^\d+$/.test(seqNo) || !blackNo || blackNo === 'เลขดำที่' || targetName === 'หมายถึงใคร') return;
            if (isNaN(parseFloat(rawPrice))) rawPrice = '0.00';

            const uniqueId = `item_${activeUsername}_${nowStamp}_${idx}_${Math.random().toString(36).substring(2, 9)}`;

            parsedRecords.push({
              id: uniqueId,
              batchId: newBatchId,
              ownerUsername: activeUsername,
              blackNo, redNo, warrantType, targetName, address, subdistrict, district,
              province: 'สุรินทร์', zipcode: '32000', price: rawPrice,
              warrantResult: 'ส่งได้โดยวิธีปิดหมาย', gps: '', photos: [],
              sendDate: '', sendTime: '', isSaved: false
            });
          });

          if (parsedRecords.length === 0) return alert("ไม่พบข้อมูลจำเลยในไฟล์ Excel กรุณาตรวจสอบรูปแบบไฟล์");

          setCurrentBatchId(newBatchId);
          setExcelFilterStatus('pending');

          const updatedList = [...currentRecords, ...parsedRecords];
          setCurrentRecords(updatedList);
          saveLocalBackup(activeUsername, updatedList);

          await syncBatchToBackend(parsedRecords);
          await sendToGoogleScript({ action: 'saveBatch', records: parsedRecords });
          await addAuditLog('IMPORT_EXCEL', `นำเข้าไฟล์ Excel บัญชีหมายศาล (${parsedRecords.length} รายการ)`);
          alert(`อัปโหลดไฟล์เรียบร้อย! นำเข้าข้อมูลสำเร็จ ${parsedRecords.length} รายการ (อยู่ในสถานะรอดำเนินการ)`);
        }
      } catch (err) {
        alert("เกิดข้อผิดพลาดในการอ่านไฟล์ Excel");
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleSelectExcelData = (item) => {
    const alreadyReported = Boolean(item.isSaved);
    setFormData({
      selectedRecordId: item.id,
      blackNo: item.blackNo || '',
      redNo: item.redNo || '',
      warrantType: item.warrantType || '',
      targetName: item.targetName || '',
      sendDate: alreadyReported ? (item.sendDate || '') : '',
      sendTime: alreadyReported ? (item.sendTime || '') : '',
      address: item.address || '',
      subdistrict: item.subdistrict || '',
      district: item.district || '',
      province: item.province || 'สุรินทร์',
      zipcode: item.zipcode || '32000',
      warrantResult: item.warrantResult || 'ส่งได้โดยวิธีปิดหมาย',
      price: item.price || '0.00',
      gps: item.gps || '',
      photos: item.photos || [],
      isExistingSaved: alreadyReported,
      originalSendDate: alreadyReported ? (item.sendDate || '') : '',
      originalSendTime: alreadyReported ? (item.sendTime || '') : ''
    });
    addAuditLog('SELECT_CASE', `เลือกจำเลย: ${item.targetName}, (คดีดำ: ${item.blackNo || '-'})`);
  };

  const handleSaveFormData = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!formData.blackNo && !formData.targetName) return alert("กรุณากรอกเลขดำหรือชื่อผู้รับหมายก่อนกดบันทึก");
    if (!formData.selectedRecordId) return alert("กรุณากดปุ่ม 'เลือกนำเข้า' หรือ 'กรอกข้อมูลเอง' ก่อนครับ");

    const activeUsername = currentUser.username.trim().toLowerCase();
    const { isExistingSaved, originalSendDate, originalSendTime, ...cleanFormData } = formData;
    const finalSendDate = cleanFormData.sendDate || getLocalTodayStr();
    const finalSendTime = cleanFormData.sendTime || getCurrentTimeStr();

    const updatedRecord = {
      ...cleanFormData,
      sendDate: finalSendDate,
      sendTime: finalSendTime,
      id: formData.selectedRecordId,
      ownerUsername: activeUsername,
      isSaved: true
    };

    const existsInList = currentRecords.some(rec => rec.id === formData.selectedRecordId);
    const updatedList = existsInList
      ? currentRecords.map(rec => rec.id === formData.selectedRecordId ? { ...rec, ...updatedRecord, isSaved: true } : rec)
      : [...currentRecords, updatedRecord];
    
    setFormData(prev => ({
      ...prev,
      sendDate: finalSendDate,
      sendTime: finalSendTime,
      isExistingSaved: true,
      originalSendDate: finalSendDate,
      originalSendTime: finalSendTime
    }));
    setCurrentRecords(updatedList);
    saveLocalBackup(activeUsername, updatedList);

    try {
      await Promise.allSettled([
        syncBatchToBackend([updatedRecord]),
        sendToGoogleScript({ action: 'saveBatch', records: [updatedRecord] })
      ]);
      await addAuditLog('SAVE_WARRANT', `บันทึกรายงานผลส่งหมาย: ${formData.targetName} (คดีดำ: ${formData.blackNo || '-'})`);
      alert(`บันทึกรายงานผลของ "${formData.targetName}" สำเร็จ!`);
      fetchUserWarrants(activeUsername);
    } catch (err) { 
      alert(`บันทึกข้อมูลเรียบร้อยแล้ว`);
    }
  };

  const handleDeleteWarrantRecord = async (itemId, blackNo, targetName) => {
    if (window.confirm(`ลบรายการจำเลย ${targetName} (${blackNo || '-'}) ใช่หรือไม่?`)) {
      const activeUsername = currentUser?.username?.trim().toLowerCase();
      const filtered = currentRecords.filter(r => r.id !== itemId);
      setCurrentRecords(filtered);
      if (activeUsername) saveLocalBackup(activeUsername, filtered);

      try {
        await authFetch(`${API_URL}/warrants/${itemId}`, { method: 'DELETE' });
        await sendToGoogleScript({ action: 'deleteWarrant', id: itemId });
      } catch (err) {}
      addAuditLog('DELETE_WARRANT', `ลบรายการคดี: ${targetName} (${blackNo || '-'})`);
    }
  };

  const isCourtNotice = (wType) => String(wType || '').trim().includes('ประกาศศาล');

  const isSpecialUnsentResult = (wResult) => {
    const clean = String(wResult || '').trim();
    return (
      clean === 'ส่งไม่ได้บ้านรื้อถอน' ||
      clean === 'ส่งไม่ได้เพราะบ้านรื้อถอน' ||
      clean.startsWith('ส่งไม่ได้เพราะ')
    );
  };

  const handleDownloadWordDoc = () => {
    if (!formData.blackNo && !formData.targetName) return alert("กรุณาเลือกรายการหมายศาลก่อนดาวน์โหลดเอกสาร Word");

    const noticeMode = isCourtNotice(formData.warrantType);
    const specialResultMode = isSpecialUnsentResult(formData.warrantResult);

    let photosHtml = '<div>[ ยังไม่ได้เลือกรูปถ่ายสถานที่ ]</div>';
    if (formData.photos.length === 1) {
      photosHtml = `<div style="text-align: center; width: 100%;"><img src="${formData.photos[0]}" style="max-width: 95%; max-height: 550px; height: auto; margin: 0 auto; display: block; border: none;"/></div>`;
    } else if (formData.photos.length > 1) {
      const multiMaxH = formData.photos.length === 2 ? '520px' : '310px';
      let rowsHtml = '';
      for (let i = 0; i < formData.photos.length; i += 2) {
        const img1 = formData.photos[i];
        const img2 = formData.photos[i + 1];
        rowsHtml += `<tr><td style="width: 50%; padding: 2px; text-align: center;"><img src="${img1}" style="max-width: 100%; max-height: ${multiMaxH}; height: auto; border: none;"/></td><td style="width: 50%; padding: 2px; text-align: center;">${img2 ? `<img src="${img2}" style="max-width: 100%; max-height: ${multiMaxH}; height: auto; border: none;"/>` : ''}</td></tr>`;
      }
      photosHtml = `<table style="width: 100%; border-collapse: collapse;">${rowsHtml}</table>`;
    }

    const actionLineHtml = specialResultMode
      ? `<div>ข้าพเจ้า ${String(formData.warrantResult || '').trim()}</div>`
      : `<div>ข้าพเจ้าได้ทำการปิด ${noticeMode ? 'ประกาศศาล' : 'หมาย'} ไว้ ณ ภูมิลำเนาของ <span class="underline-dot">${formData.targetName || "...................................."}</span> ในที่เปิดเผยและมองเห็นได้ชัดเจนตามคำสั่งศาล</div>`;

    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>บันทึกการปิดหมาย</title>
        <style>
          body { font-family: 'TH SarabunPSK', 'TH Sarabun New', Sarabun, sans-serif; font-size: 16px; line-height: 1.25; margin-top: 1.5rem; }
          .center { text-align: center; } .right { text-align: right; } .bold { font-weight: bold; }
          .title { font-size: 16px; font-weight: bold; text-align: center; margin-bottom: 10px; }
          .underline-dot { border-bottom: 1px dotted #000; padding: 0 5px; font-weight: bold; }
          img { max-width: 100%; height: auto; border: none !important; }
        </style>
      </head>
      <body>
        <div class="title">บันทึกการปิดหมาย / คำบังคับ</div>
        <div class="right">
          <div>ศาลจังหวัดสุรินทร์</div>
          <div>คดีหมายเลขดำที่ <span class="underline-dot">${formData.blackNo || "........................"}</span></div>
          <div>คดีหมายเลขแดงที่ <span class="underline-dot">${formData.redNo || "........................"}</span></div>
        </div>
        <br/>
        <div>เขียนที่ บ้านเลขที่ <span class="underline-dot">${formData.address || "............"}</span> ตำบล <span class="underline-dot">${formData.subdistrict || "............"}</span> อำเภอ <span class="underline-dot">${formData.district || "............"}</span> จังหวัด <span class="underline-dot">${formData.province || "สุรินทร์"}</span></div>
        <div>วันที่ <span class="underline-dot">${formatThaiDate(formData.sendDate)}</span></div>
        <br/>
        <div>วันนี้เวลาประมาณ <span class="underline-dot">${formData.sendTime || getCurrentTimeStr()}</span> น. ข้าพเจ้าได้นำ <span class="underline-dot">${formData.warrantType || "หมายศาล"}</span> มาส่งให้แก่ <span class="underline-dot">${formData.targetName || "...................................."}</span> เมื่อถึงบ้านเลขที่ <span class="underline-dot">${formData.address || "............"}</span> ตำบล <span class="underline-dot">${formData.subdistrict || "............"}</span> อำเภอ <span class="underline-dot">${formData.district || "............"}</span> จังหวัด <span class="underline-dot">${formData.province || "สุรินทร์"}</span>${noticeMode ? '' : ' ซึ่งเป็นบ้านของจำเลย'}</div>
        <br/>
        ${actionLineHtml}
        <br/>
        <div class="center bold">จึงบันทึกไว้เป็นหลักฐาน</div>
        <br/>
        <div class="right">
          <div class="center" style="display: inline-block; width: 300px;">
            <div>......................................................................ผู้บันทึก/ปิดหมาย</div>
            <div class="bold">(${currentUser ? currentUser.fullName : "นายจิรพงษ์ มณีปรุ"})</div>
          </div>
        </div>
        <br/>
        <div class="center bold">ลักษณะบ้าน</div>
        <br/>
        <div class="center" style="margin-top: 10px;">${photosHtml}</div>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `รายงานปิดหมาย_${formData.blackNo || 'คดี'}_${formData.targetName || 'จำเลย'}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleConfirmBatchPrint = () => {
    setShowPrintModal(false);
    setPrintMode('batch');
    setTimeout(() => {
      const imgs = Array.from(document.querySelectorAll('.print-area img'));
      Promise.all(imgs.map(img => img.complete ? Promise.resolve() : new Promise(r => { img.onload = r; img.onerror = r; }))).then(() => window.print());
    }, 300);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usernameInput, password: passwordInput })
      });
      const data = await res.json();
      if (data.success) {
        // ล้าง backup เก่าตอนล็อกอินใหม่เพื่อดึงข้อมูลล่าสุดจาก Server 100%
        localStorage.removeItem(`srnc_warrants_backup_${data.user.username.trim().toLowerCase()}`);
        setIsLoggedIn(true);
        setCurrentRecords([]);
        setCurrentUser(data.user);
        localStorage.setItem('srnc_court_user', JSON.stringify(data.user));
        localStorage.setItem('srnc_auth_token', data.token);
        setLoginError('');
        setPasswordInput('');
        setActiveTab('warrantForm');
        setFormData({ ...initialFormState, sendDate: '', sendTime: '' });
        fetchUserWarrants(data.user.username);
        addAuditLog('LOGIN', 'เข้าสู่ระบบสำเร็จ', data.user);

        if (data.user.mustChangePassword) {
          setShowPasswordChangeModal(true);
        }
      } else {
        setLoginError(data.message || 'Username หรือ Password ไม่ถูกต้อง');
      }
    } catch (err) {
      setLoginError('ไม่สามารถเชื่อมต่อ Server ได้');
    }
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwdChangeError('');

    if (newPasswordChange.trim().length < 8) {
      return setPwdChangeError('รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 8 ตัวอักษร');
    }
    if (newPasswordChange !== confirmPasswordChange) {
      return setPwdChangeError('รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน');
    }

    try {
      const res = await authFetch(`${API_URL}/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oldPassword: oldPasswordChange,
          newPassword: newPasswordChange
        })
      });
      
      const data = await res.json();
      if (res.ok && data.success) {
        alert('เปลี่ยนรหัสผ่านสำเร็จเรียบร้อยแล้ว!');
        setShowPasswordChangeModal(false);
        setOldPasswordChange('');
        setNewPasswordChange('');
        setConfirmPasswordChange('');
        setPwdChangeError('');
        const updatedUser = { ...currentUser, mustChangePassword: false };
        setCurrentUser(updatedUser);
        localStorage.setItem('srnc_court_user', JSON.stringify(updatedUser));
      } else {
        setPwdChangeError(data.message || 'รหัสผ่านเดิมไม่ถูกต้อง หรือไม่สามารถเปลี่ยนได้');
      }
    } catch (err) {
      setPwdChangeError(err.message || 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    }
  };

  const handleLogout = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (currentUser) addAuditLog('LOGOUT', 'ออกจากระบบ');
    localStorage.removeItem('srnc_court_user');
    localStorage.removeItem('srnc_auth_token');
    setIsLoggedIn(false);
    setCurrentRecords([]); setCurrentUser(null);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newUser.username || !newUser.password || !newUser.fullName || !newUser.position) return alert("กรอกข้อมูลผู้ใช้งานให้ครบถ้วน");

    try {
      const res = await authFetch(`${API_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });
      const data = await res.json();
      if (data.success) {
        fetchUsers();
        setNewUser({ username: '', password: '', fullName: '', position: '', role: 'user' });
        alert("เพิ่มผู้ใช้งานเรียบร้อยแล้ว!");
      } else {
        alert(data.message);
      }
    } catch (e) { alert("เกิดข้อผิดพลาดในการสร้างผู้ใช้"); }
  };

  const handleSaveEditUser = async (id) => {
    const res = await authFetch(`${API_URL}/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editUserData)
    });
    const data = await res.json();
    if (data.success) {
      fetchUsers();
      setEditingUserId(null);
      alert("อัปเดตข้อมูลผู้ใช้งานเรียบร้อยแล้ว");
    } else {
      alert(data.message);
    }
  };

  const handleDeleteUser = async (id, targetName) => {
    if (window.confirm(`คุณต้องการลบบัญชีผู้ใช้ "${targetName}" ใช่หรือไม่?`)) {
      await authFetch(`${API_URL}/users/${id}`, { method: 'DELETE' });
      fetchUsers();
    }
  };

  const handleExportAuditLogsCSV = () => {
    if (filteredAuditLogs.length === 0) return alert("ไม่มีข้อมูล Log ที่จะส่งออก");
    let csvContent = "\uFEFFเวลา,ผู้ใช้งาน,Username,กิจกรรม (Action),รายละเอียด\n";
    filteredAuditLogs.forEach(log => {
      const safeDetails = `"${(log.details || '').replace(/"/g, '""')}"`;
      csvContent += `${log.timestamp},${log.fullName},${log.username},${log.action},${safeDetails}\n`;
    });
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Audit_Logs_Report_${todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClearOldLogs = async () => {
    if (window.confirm("คุณต้องการลบประวัติการใช้งาน (Audit Logs) ทั้งหมดใช่หรือไม่?")) {
      try {
        await authFetch(`${API_URL}/audit-logs/clear-old`, { method: 'DELETE' });
        fetchAuditLogs();
        alert("ลบประวัติการใช้งานเรียบร้อยแล้ว");
      } catch (e) { alert("ไม่สามารถลบข้อมูล Log ได้"); }
    }
  };

  const getGroupedArchive = () => {
    const archive = {};
    currentRecords.filter(r => r.isSaved).forEach(rec => {
      const rawDate = String((rec.sendDate && String(rec.sendDate).trim()) ? rec.sendDate : todayStr).split('T')[0].trim();
      const parts = rawDate.split('-');
      if (parts.length === 3) {
        let rawYear = parseInt(parts[0], 10);
        if (isNaN(rawYear)) return;
        const yearBE = (rawYear < 2500 ? rawYear + 543 : rawYear).toString();
        const monthIdx = parseInt(parts[1], 10) - 1;
        const monthName = THAI_MONTHS[monthIdx] || parts[1];
        const day = parseInt(parts[2], 10).toString();

        if (!archive[yearBE]) archive[yearBE] = {};
        if (!archive[yearBE][monthName]) archive[yearBE][monthName] = {};
        if (!archive[yearBE][monthName][day]) archive[yearBE][monthName][day] = [];
        archive[yearBE][monthName][day].push(rec);
      }
    });
    return archive;
  };

  const archivedData = getGroupedArchive();
  const pendingRecords = currentRecords.filter(r => !r.isSaved);
  const weeklyCompletedRecords = currentRecords.filter(r => r.isSaved && isDateInCurrentWeek(r.sendDate));
  const allCompletedRecords = currentRecords.filter(r => r.isSaved);
  const availablePrintDates = Array.from(new Set(allCompletedRecords.map(r => r.sendDate).filter(Boolean))).sort().reverse();

  let displayedRecords = excelFilterStatus === 'pending' ? pendingRecords : weeklyCompletedRecords;
  if (searchQuery.trim() !== '') {
    const q = searchQuery.toLowerCase().trim();
    displayedRecords = currentRecords.filter(r => 
      (r.blackNo && r.blackNo.toLowerCase().includes(q)) ||
      (r.redNo && r.redNo.toLowerCase().includes(q)) ||
      (r.targetName && r.targetName.toLowerCase().includes(q)) ||
      (r.warrantType && r.warrantType.toLowerCase().includes(q))
    );
  }

  const filteredAuditLogs = auditLogs.filter(log => {
    const matchesUser = selectedUserFilter === 'ALL' || log.username === selectedUserFilter;
    const q = logSearchQuery.toLowerCase().trim();
    return matchesUser && (q === '' || (log.fullName && log.fullName.toLowerCase().includes(q)) || (log.username && log.username.toLowerCase().includes(q)) || (log.action && log.action.toLowerCase().includes(q)) || (log.details && log.details.toLowerCase().includes(q)));
  });

  const recordsToBatchPrint = selectedPrintDate === 'ALL'
    ? weeklyCompletedRecords
    : allCompletedRecords.filter(r => r.sendDate === selectedPrintDate);

  const singleIsCourtNotice = isCourtNotice(formData.warrantType);
  const singleIsSpecialUnsent = isSpecialUnsentResult(formData.warrantResult);

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-amber-950 to-gray-900 flex items-center justify-center p-4 font-sans">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-yellow-500/30">
          <div className="bg-gray-900 text-center p-6 border-b-4 border-yellow-500 flex flex-col items-center">
            <img src="/srnc-picture.png" alt="ตราศาล" className="w-24 h-24 object-contain mb-3 drop-shadow-md" onError={(e) => e.target.src = "/srncpicture.png"} />
            <h1 className="text-xl font-extrabold text-yellow-400 tracking-wide">ศาลจังหวัดสุรินทร์</h1>
            <p className="text-xs text-gray-300 mt-1">ระบบงานบันทึกและติดตามการส่งหมายศาลอิเล็กทรอนิกส์</p>
          </div>
          <div className="p-6 md:p-8 space-y-6">
            <div className="text-center">
              <h2 className="text-lg font-bold text-gray-800 flex items-center justify-center gap-2"><Lock className="w-5 h-5 text-amber-800" /> เข้าสู่ระบบใช้งาน</h2>
              <p className="text-xs text-gray-500 mt-1">กรุณากรอก Username และ Password เพื่อยืนยันตัวตน</p>
            </div>
            {loginError && <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2.5 rounded-lg text-xs flex items-center gap-2"><AlertCircle className="w-4 h-4 flex-shrink-0" /><span>{loginError}</span></div>}
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Username</label>
                <div className="relative"><User className="w-4 h-4 text-gray-400 absolute left-3 top-3" /><input type="text" required value={usernameInput} onChange={(e) => setUsernameInput(e.target.value)} className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-800 focus:ring-2 focus:ring-amber-600 focus:outline-none" placeholder="ป้อนชื่อผู้ใช้งาน" /></div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Password</label>
                <div className="relative"><Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" /><input type="password" required value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-800 focus:ring-2 focus:ring-amber-600 focus:outline-none" placeholder="ป้อนรหัสผ่าน" /></div>
              </div>
              <button type="submit" className="w-full bg-gradient-to-r from-yellow-700 to-amber-900 hover:from-amber-800 hover:to-amber-950 text-white font-bold py-3 rounded-xl shadow-lg transition duration-200 text-sm flex items-center justify-center gap-2 cursor-pointer"><CheckCircle2 className="w-4 h-4" /> เข้าสู่ระบบ</button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 font-sans pb-12">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=TH+SarabunPSK:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        .sarabun-font { font-family: 'TH SarabunPSK', 'TH Sarabun New', 'Sarabun', sans-serif !important; font-size: 16px !important; line-height: 1.25 !important; }
        .sarabun-font * { font-size: 16px !important; }
        .dot-underline { border-bottom: 1px dotted #000; display: inline-block; padding: 0 4px; }
        select, input, textarea { max-width: 100%; box-sizing: border-box; }
        @media print {
          @page { size: A4 portrait; margin: 0.8cm 1.2cm 0.6cm 1.2cm !important; }
          html, body { height: auto !important; overflow: visible !important; background-color: white !important; margin: 0 !important; padding: 0 !important; }
          .no-print { display: none !important; }
          .print-area { display: block !important; width: 100% !important; max-width: 100% !important; margin: 0 !important; padding-top: 0.2rem !important; }
          .page-single { page-break-after: avoid !important; break-after: avoid !important; page-break-inside: avoid !important; break-inside: avoid !important; height: auto !important; max-height: 278mm !important; overflow: hidden !important; }
          .page-batch { page-break-after: always !important; break-after: page !important; height: auto !important; max-height: 278mm !important; overflow: hidden !important; }
          img { border: none !important; outline: none !important; border-radius: 0 !important; box-shadow: none !important; }
        }
      `}</style>

      {/* Header Bar */}
      <div className="bg-gray-900 text-yellow-400 px-4 md:px-6 py-3 flex justify-between items-center border-b-4 border-yellow-500 shadow-md no-print">
        <div className="flex items-center gap-2.5">
          <img src="/srnc-picture.png" alt="ตราศาล" className="w-8 h-8 object-contain" onError={(e) => e.target.src = "/srncpicture.png"} />
          <span className="font-bold text-sm md:text-lg tracking-wide text-white">ระบบงานศาลยุติธรรมอิเล็กทรอนิกส์</span>
        </div>
        <div className="flex items-center gap-2 md:gap-4">
          <div className="hidden md:flex items-center gap-3 bg-gray-800 px-4 py-1.5 rounded-full border border-gray-700 text-left">
            <User className="w-4 h-4 text-yellow-400" />
            <div>
              <span className="text-xs font-bold text-white block">{currentUser?.fullName} ({currentUser?.username})</span>
              <span className="text-[10px] text-yellow-300 block">{currentUser?.position} ({currentUser?.role === 'admin' ? 'ผู้ดูแลระบบ' : 'ผู้ใช้งาน'})</span>
            </div>
          </div>
          <button onClick={() => setShowPasswordChangeModal(true)} className="bg-amber-600/20 hover:bg-amber-600 text-amber-300 hover:text-white px-2.5 md:px-3 py-1.5 rounded-lg border border-amber-500/30 text-xs flex items-center gap-1.5 transition cursor-pointer"><KeyRound className="w-3.5 h-3.5" /> <span className="hidden sm:inline">เปลี่ยนรหัสผ่าน</span></button>
          <button onClick={handleLogout} className="bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white px-2.5 md:px-3 py-1.5 rounded-lg border border-red-500/30 text-xs flex items-center gap-1.5 transition cursor-pointer"><LogOut className="w-3.5 h-3.5" /> <span className="hidden sm:inline">ออกจากระบบ</span></button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto mt-4 md:mt-6 px-3 md:px-4 space-y-6">
        {/* Banner + Tabs */}
        <div className="bg-gradient-to-r from-gray-900 via-amber-950 to-gray-900 text-white p-5 md:p-6 rounded-t-2xl shadow-xl border-b border-yellow-500 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 no-print">
          <div className="flex items-center gap-3.5">
            <img src="/srnc-picture.png" alt="ตราศาล" className="w-11 h-11 md:w-12 md:h-12 object-contain drop-shadow" onError={(e) => e.target.src = "/srncpicture.png"} />
            <div>
              <h1 className="text-xl md:text-3xl font-extrabold text-yellow-400 flex items-center gap-2">ระบบบันทึกและติดตามการส่งหมายศาล</h1>
              <p className="text-gray-300 text-xs md:text-sm mt-1 flex flex-wrap items-center gap-2">ศาลจังหวัดสุรินทร์ <span className="bg-emerald-800/80 text-emerald-200 text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/40 flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> ระดับความปลอดภัยสูง (Hardened Security)</span></p>
            </div>
          </div>

          <div className="flex bg-gray-800 p-1 rounded-xl border border-gray-700 w-full md:w-auto overflow-x-auto">
            <button onClick={() => setActiveTab('warrantForm')} className={`flex-1 md:flex-initial px-3 md:px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition cursor-pointer ${activeTab === 'warrantForm' ? 'bg-amber-800 text-white shadow' : 'text-gray-400 hover:text-white'}`}><FileText className="w-4 h-4" /> ฟอร์มบันทึกหมาย</button>
            {currentUser?.role === 'admin' && (
              <>
                <button onClick={() => setActiveTab('auditLogs')} className={`flex-1 md:flex-initial px-3 md:px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition cursor-pointer ${activeTab === 'auditLogs' ? 'bg-amber-800 text-white shadow' : 'text-gray-400 hover:text-white'}`}><FileSearch className="w-4 h-4" /> Audit Log ({auditLogs.length})</button>
                <button onClick={() => setActiveTab('userManagement')} className={`flex-1 md:flex-initial px-3 md:px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition cursor-pointer ${activeTab === 'userManagement' ? 'bg-amber-800 text-white shadow' : 'text-gray-400 hover:text-white'}`}><Users className="w-4 h-4" /> จัดการผู้ใช้งาน ({users.length})</button>
              </>
            )}
          </div>
        </div>

        {/* Modal บังคับเปลี่ยนรหัสผ่าน */}
        {showPasswordChangeModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 no-print">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border-2 border-amber-500 space-y-4">
              <div className="flex items-center gap-3 border-b pb-3">
                <div className="p-2.5 bg-amber-100 rounded-xl text-amber-800"><KeyRound className="w-6 h-6" /></div>
                <div>
                  <h3 className="font-bold text-gray-900 text-base">เปลี่ยนรหัสผ่านเพื่อความปลอดภัย</h3>
                  <p className="text-xs text-gray-500">รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 8 ตัวอักษร</p>
                </div>
              </div>

              {pwdChangeError && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-3 py-2 rounded-lg text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{pwdChangeError}</span>
                </div>
              )}

              <form onSubmit={handleChangePasswordSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">รหัสผ่านเดิม</label>
                  <input type="password" required value={oldPasswordChange} onChange={e => setOldPasswordChange(e.target.value)} className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg" placeholder="รหัสผ่านเดิม" />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">รหัสผ่านใหม่ (อย่างน้อย 8 ตัวอักษร)</label>
                  <input type="password" required value={newPasswordChange} onChange={e => setNewPasswordChange(e.target.value)} className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg" placeholder="ป้อนรหัสผ่านใหม่" />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">ยืนยันรหัสผ่านใหม่</label>
                  <input type="password" required value={confirmPasswordChange} onChange={e => setConfirmPasswordChange(e.target.value)} className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg" placeholder="ยืนยันรหัสผ่านใหม่อีกครั้ง" />
                </div>

                <div className="pt-2 flex gap-2">
                  {!currentUser?.mustChangePassword && (
                    <button type="button" onClick={() => setShowPasswordChangeModal(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 font-bold py-2.5 rounded-xl cursor-pointer">ยกเลิก</button>
                  )}
                  <button type="submit" className="flex-1 bg-amber-800 hover:bg-amber-900 text-white font-bold py-2.5 rounded-xl cursor-pointer">ยืนยันเปลี่ยนรหัสผ่าน</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB 1: ฟอร์มบันทึกหมาย */}
        {activeTab === 'warrantForm' && (
          <div className="bg-white p-4 md:p-8 rounded-b-2xl shadow-xl space-y-8 no-print">
            <div className="bg-amber-50/60 border border-amber-300 rounded-xl p-4 md:p-5 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 pb-3 border-b border-amber-200">
                <div className="flex items-center gap-2 font-bold text-amber-900 text-sm md:text-base">
                  <FileSpreadsheet className="w-5 h-5 text-amber-800 flex-shrink-0" />
                  <span>จัดการข้อมูลหมายคดี - บัญชี {currentUser?.fullName} ({currentUser?.username})</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                  <button type="button" onClick={() => currentUser?.username && fetchUserWarrants(currentUser.username)} className="bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer" title="ซิงก์ข้อมูลล่าสุดจาก Server">
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} /> ซิงก์ข้อมูล
                  </button>
                  <button type="button" onClick={() => { if (currentUser?.username) fetchUserWarrants(currentUser.username); setShowArchiveModal(true); setSelectedYear(null); setSelectedMonth(null); setSelectedDate(null); }} className="bg-amber-600 hover:bg-amber-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"><Folder className="w-4 h-4" /> คลังโฟลเดอร์ย้อนหลัง</button>
                  <button type="button" onClick={handleClearFormForManualInput} className="bg-sky-700 hover:bg-sky-800 text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow transition cursor-pointer"><FilePlus className="w-4 h-4" /> กรอกข้อมูลเอง (ล้างฟอร์มใหม่)</button>
                  <label className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer transition"><Upload className="w-4 h-4" /> เลือกไฟล์ Excel บัญชีหมายศาล<input type="file" accept=".xls,.xlsx" onChange={handleFileUpload} className="hidden" /></label>
                </div>
              </div>

              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="พิมพ์ค้นหาเลขดำ, เลขแดง, ชื่อ..." className="w-full pl-9 pr-3 py-1.5 bg-white border border-amber-300 rounded-lg text-xs text-gray-800 focus:ring-2 focus:ring-amber-600 focus:outline-none" />
                  {searchQuery && <button onClick={() => setSearchQuery('')} className="absolute right-2 top-2 text-gray-400 hover:text-gray-600 text-xs"><X className="w-3.5 h-3.5" /></button>}
                </div>

                <div className="flex w-full md:w-auto bg-amber-200/60 p-1 rounded-lg gap-1 border border-amber-300 text-xs">
                  <button type="button" onClick={() => setExcelFilterStatus('pending')} className={`flex-1 md:flex-initial px-3 py-1.5 rounded-md font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${excelFilterStatus === 'pending' && !searchQuery ? 'bg-amber-800 text-white shadow' : 'text-amber-900 hover:bg-amber-300/60'}`}><Clock className="w-3.5 h-3.5 flex-shrink-0" /> <span>รอดำเนินการ ({pendingRecords.length})</span></button>
                  <button type="button" onClick={() => setExcelFilterStatus('completed')} className={`flex-1 md:flex-initial px-3 py-1.5 rounded-md font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${excelFilterStatus === 'completed' && !searchQuery ? 'bg-emerald-800 text-white shadow' : 'text-emerald-900 hover:bg-amber-300/60'}`}><CheckCircle className="w-3.5 h-3.5 flex-shrink-0" /> <span>รายงานแล้วสัปดาห์นี้ ({weeklyCompletedRecords.length})</span></button>
                </div>
              </div>

              {displayedRecords.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                  {displayedRecords.map((item) => (
                    <div key={item.id} className={`p-3.5 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 transition ${formData.selectedRecordId === item.id ? 'bg-amber-100 border-amber-500 shadow-sm' : 'bg-white border-amber-200 hover:border-amber-400'}`}>
                      <div className="text-xs space-y-1 flex-1 min-w-0">
                        <div className="font-bold text-gray-800 flex flex-wrap items-center gap-1.5">
                          <span>ดำ: <span className="text-amber-800 font-mono">{item.blackNo}</span> | แดง: <span className="text-amber-800 font-mono">{item.redNo || '-'}</span></span>
                          {item.isSaved && <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded font-bold whitespace-nowrap">รายงานแล้ว</span>}
                        </div>
                        <div className="text-gray-600">ถึง: <span className="font-bold text-gray-900">{item.targetName}</span></div>
                        <div className="text-gray-500">
                          {item.warrantType} | อ.{item.district || '-'}
                          {item.isSaved && item.sendDate ? ` | ${formatThaiDate(item.sendDate)}` : ' | รอส่งหมาย'}
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-1.5 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-amber-100 flex-shrink-0">
                        <button type="button" onClick={() => handleDeleteWarrantRecord(item.id, item.blackNo, item.targetName)} className="bg-red-100 hover:bg-red-600 text-red-700 hover:text-white p-2 rounded-lg text-xs font-bold transition cursor-pointer" title="ลบรายการคดีนี้"><Trash2 className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={() => handleSelectExcelData(item)} className="flex-1 sm:flex-initial bg-amber-800 hover:bg-amber-900 text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 whitespace-nowrap shadow-sm transition cursor-pointer">{item.isSaved ? 'เรียกดู/แก้ไข' : 'เลือกนำเข้า'} <ArrowRight className="w-3 h-3" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 bg-white rounded-lg border border-dashed border-amber-300 text-xs text-gray-500">{excelFilterStatus === 'completed' ? "ยังไม่มีรายการคดีที่บันทึกรายงานผลในสัปดาห์นี้" : `ยังไม่มีรายการคดีรอดำเนินการในบัญชีของ ${currentUser?.fullName || ''}`}</div>
              )}
            </div>

            <form onSubmit={handleSaveFormData} className="space-y-8">
              {/* ข้อมูลคดี */}
              <div>
                <div className="flex items-center gap-2 text-gray-800 font-bold text-lg pb-2 border-b-2 border-yellow-500 mb-4"><FileText className="w-5 h-5 text-amber-800" /><span>1. ข้อมูลคดีและรายละเอียดหมาย</span></div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div><label className="block text-xs font-bold text-gray-600 uppercase mb-1">เลขดำที่</label><input type="text" value={formData.blackNo} onChange={(e) => setFormData({...formData, blackNo: e.target.value})} className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg text-gray-800" placeholder="เช่น พ431/2566" /></div>
                  <div><label className="block text-xs font-bold text-gray-600 uppercase mb-1">เลขแดงที่</label><input type="text" value={formData.redNo} onChange={(e) => setFormData({...formData, redNo: e.target.value})} className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg text-gray-800" placeholder="เช่น พ1112/2566" /></div>
                  <div><label className="block text-xs font-bold text-gray-600 uppercase mb-1">หมายอะไร</label><input type="text" value={formData.warrantType} onChange={(e) => setFormData({...formData, warrantType: e.target.value})} className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg text-gray-800" placeholder="เช่น หมายนัด" /></div>
                  <div><label className="block text-xs font-bold text-gray-600 uppercase mb-1">ราคา/ค่านำส่ง (บาท)</label><input type="text" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg text-gray-800 font-semibold text-green-700" placeholder="เช่น 0.00" /></div>
                </div>
              </div>

              {/* รายละเอียดผู้รับหมาย */}
              <div>
                <div className="flex items-center gap-2 text-gray-800 font-bold text-lg pb-2 border-b-2 border-yellow-500 mb-4"><User className="w-5 h-5 text-amber-800" /><span>2. รายละเอียดผู้รับหมายและสถานที่นำส่ง</span></div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-1"><label className="block text-xs font-bold text-gray-600 uppercase mb-1">หมายถึงใคร</label><input type="text" value={formData.targetName} onChange={(e) => setFormData({...formData, targetName: e.target.value})} className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg text-gray-800" /></div>
                  <div>
                    <label className="block text-xs font-bold text-amber-800 uppercase mb-1">วันที่ส่งหมาย</label>
                    <ThaiBuddhistDateInput
                      value={formData.sendDate}
                      onChange={(newDate) => setFormData({ ...formData, sendDate: newDate })}
                      placeholder="จะบันทึกอัตโนมัติเมื่ออัปโหลดรูปภาพ"
                    />
                  </div>
                  <div><label className="block text-xs font-bold text-amber-800 uppercase mb-1 flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-amber-800" /> เวลาที่ส่งหมาย (น.)</label><input type="text" value={formData.sendTime} onChange={(e) => setFormData({...formData, sendTime: e.target.value})} placeholder="จะบันทึกอัตโนมัติเมื่ออัปโหลดรูป" className="w-full p-2.5 bg-amber-50/50 border border-amber-300 rounded-lg text-gray-800 font-bold font-mono" /></div>
                  <div className="md:col-span-3"><label className="block text-xs font-bold text-gray-600 uppercase mb-1">ที่อยู่ / บ้านเลขที่ / ถนน / หมู่บ้าน</label><textarea rows="2" value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg text-gray-800"></textarea></div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 md:col-span-3">
                    <div><label className="block text-xs font-bold text-gray-600 uppercase mb-1">อำเภอ</label><input type="text" value={formData.district || ''} onChange={(e) => setFormData({ ...formData, district: e.target.value })} className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg font-bold text-xs" /></div>
                    <div><label className="block text-xs font-bold text-gray-600 uppercase mb-1">ตำบล</label><input type="text" value={formData.subdistrict || ''} onChange={(e) => setFormData({ ...formData, subdistrict: e.target.value })} className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg font-bold text-xs" /></div>
                    <div><label className="block text-xs font-bold text-gray-600 uppercase mb-1">จังหวัด</label><input type="text" value={formData.province || 'สุรินทร์'} onChange={(e) => setFormData({ ...formData, province: e.target.value })} className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg font-bold text-xs" /></div>
                    <div><label className="block text-xs font-bold text-gray-600 uppercase mb-1">รหัสไปรษณีย์</label><input type="text" value={formData.zipcode || ''} onChange={(e) => setFormData({ ...formData, zipcode: e.target.value })} className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-lg font-mono font-bold text-xs" /></div>
                  </div>
                  <div className="md:col-span-3 bg-amber-50/40 p-4 rounded-xl border border-amber-200 space-y-2">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <label className="text-xs font-bold text-amber-900 uppercase flex items-center gap-1"><CheckSquare className="w-4 h-4 text-amber-800" /> ผลการส่งหมาย</label>
                      <select onChange={handleSelectWarrantResult} value={formData.warrantResult} className="bg-white border border-amber-300 rounded-lg px-3 py-1.5 text-xs text-amber-900 font-bold cursor-pointer">
                        <option value="" disabled>-- คลิกเลือกข้อความผลการส่งหมายมาตรฐาน --</option>
                        {warrantResultOptions.map((opt, idx) => (<option key={idx} value={opt}>{opt}</option>))}
                      </select>
                    </div>
                    <textarea rows="2" value={formData.warrantResult} onChange={(e) => setFormData({ ...formData, warrantResult: e.target.value })} className="w-full p-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 font-medium"></textarea>
                  </div>
                </div>
              </div>

              {/* หลักฐานรูปถ่าย */}
              <div>
                <div className="flex items-center gap-2 text-gray-800 font-bold text-lg pb-2 border-b-2 border-yellow-500 mb-4"><Image className="w-5 h-5 text-amber-800" /><span>3. หลักฐานรูปถ่ายสถานที่ส่งหมาย</span></div>
                <div className="p-5 bg-gray-50 border border-gray-200 rounded-xl flex flex-col justify-between shadow-sm space-y-4">
                  <div className="text-center"><span className="font-bold text-base text-gray-800 block">ภาพถ่ายสถานที่ส่ง</span><span className="text-xs text-gray-500">รองรับการเลือกอัปโหลดพร้อมกันหลายภาพ (ระบบจะบันทึกวันและเวลาส่งหมายอัตโนมัติเมื่ออัปโหลดภาพ)</span></div>
                  <label className="w-full max-w-md mx-auto bg-green-700 hover:bg-green-800 text-white py-3 rounded-lg font-medium text-sm flex items-center justify-center gap-2 shadow cursor-pointer transition"><Image className="w-4 h-4" /> เลือกรูปถ่ายสถานที่<input type="file" accept="image/*" onChange={handleImageChange} className="hidden" multiple /></label>
                  {formData.photos.length > 0 ? (
                    <div className="mt-4 space-y-2">
                      <div className="flex justify-between items-center text-xs text-gray-600 font-bold"><span>รูปถ่ายที่เลือกแล้ว ({formData.photos.length} รูป):</span><button type="button" onClick={() => setFormData(prev => ({ ...prev, photos: [] }))} className="text-red-500 hover:underline text-[10px] cursor-pointer">ล้างทั้งหมด</button></div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-56 overflow-y-auto p-2 bg-white border border-gray-200 rounded-lg">
                        {formData.photos.map((imgUrl, idx) => (
                          <div key={idx} className="relative group rounded-lg overflow-hidden border border-gray-300 aspect-square shadow-sm bg-gray-100 flex items-center justify-center">
                            <img src={imgUrl} alt={`สถานที่ส่ง ${idx + 1}`} className="w-full h-full object-contain" />
                            <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded font-mono">รูปที่ {idx + 1}</span>
                            <button type="button" onClick={() => handleRemovePhoto(idx)} className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full shadow hover:bg-red-700 transition cursor-pointer" title="ลบรูปนี้"><X className="w-3 h-3" /></button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (<span className="mt-3 text-xs text-gray-400 text-center block">ยังไม่ได้เลือกรูปถ่าย</span>)}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200 flex flex-col md:flex-row gap-3">
                <button type="submit" className="flex-1 bg-gradient-to-r from-yellow-700 to-amber-900 hover:from-amber-800 hover:to-amber-950 text-white py-3.5 rounded-xl font-bold text-base flex items-center justify-center gap-2 shadow-lg transition cursor-pointer"><Plus className="w-5 h-5" /> บันทึกข้อมูลซิงก์ Server (srnccourtrider)</button>
                <button type="button" onClick={handleDownloadWordDoc} className="bg-blue-700 hover:bg-blue-800 text-white px-6 py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition border border-blue-500 cursor-pointer"><FileDown className="w-4 h-4" /> ดาวน์โหลดเอกสาร (Word)</button>
                <button type="button" onClick={() => {
                  setPrintMode('single');
                  setTimeout(() => {
                    const imgs = Array.from(document.querySelectorAll('.print-area img'));
                    Promise.all(imgs.map(img => img.complete ? Promise.resolve() : new Promise(r => { img.onload = r; img.onerror = r; }))).then(() => window.print());
                  }, 300);
                }} className="bg-gray-800 hover:bg-gray-900 text-yellow-400 px-6 py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition border border-yellow-500 cursor-pointer"><Printer className="w-4 h-4" /> พิมพ์รายงาน (PDF)</button>
                <button type="button" onClick={() => { if (allCompletedRecords.length === 0) return alert("ยังไม่มีรายการคดีในระบบ"); setShowPrintModal(true); }} className="bg-emerald-800 hover:bg-emerald-900 text-white px-6 py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition border border-emerald-600 cursor-pointer"><PrinterCheck className="w-4 h-4" /> พิมพ์รายงานทั้งหมด {weeklyCompletedRecords.length > 0 ? `(${weeklyCompletedRecords.length})` : ''}</button>
              </div>
            </form>
          </div>
        )}

        {/* Modal คลังย้อนหลัง */}
        {showArchiveModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 no-print">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[85vh] border border-amber-300">
              <div className="bg-slate-900 text-white p-4 flex justify-between items-center border-b-2 border-amber-500">
                <h3 className="text-lg font-bold flex items-center gap-2 text-yellow-400"><Folder className="w-5 h-5 text-yellow-400" /> คลังจัดเก็บข้อมูลย้อนหลัง</h3>
                <button onClick={() => setShowArchiveModal(false)} className="text-gray-400 hover:text-white text-xl font-bold px-2 cursor-pointer"><X className="w-6 h-6" /></button>
              </div>
              <div className="p-6 overflow-y-auto flex-1">
                {!selectedYear && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {Object.keys(archivedData).map((year) => (
                      <button key={year} onClick={() => setSelectedYear(year)} className="p-6 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-xl transition shadow-sm group cursor-pointer text-center">
                        <Folder className="w-12 h-12 text-amber-600 mx-auto mb-2" />
                        <span className="font-bold text-amber-950 text-base">ปี พ.ศ. {year}</span>
                      </button>
                    ))}
                  </div>
                )}
                {selectedYear && !selectedMonth && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {Object.keys(archivedData[selectedYear] || {}).map((month) => (
                      <button key={month} onClick={() => setSelectedMonth(month)} className="flex items-center gap-4 p-4 bg-blue-50 hover:bg-blue-100 border border-blue-300 rounded-xl transition shadow-sm cursor-pointer">
                        <Folder className="w-10 h-10 text-blue-600" />
                        <div className="text-left"><p className="font-bold text-blue-950 text-sm">{month}</p></div>
                      </button>
                    ))}
                  </div>
                )}
                {selectedYear && selectedMonth && !selectedDate && (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                    {Object.keys(archivedData[selectedYear][selectedMonth] || {}).map((day) => (
                      <button key={day} onClick={() => setSelectedDate(day)} className="p-3.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-xl transition shadow-sm cursor-pointer text-center">
                        <Folder className="w-8 h-8 text-emerald-600 mx-auto mb-1" />
                        <span className="font-bold text-emerald-950 text-sm">วันที่ {day}</span>
                      </button>
                    ))}
                  </div>
                )}
                {selectedYear && selectedMonth && selectedDate && (
                  <div className="space-y-3">
                    {archivedData[selectedYear][selectedMonth][selectedDate].map((rec, index) => (
                      <div key={rec.id || index} className="p-4 border border-gray-200 rounded-xl bg-slate-50 flex justify-between items-center shadow-sm">
                        <div className="space-y-1 text-xs">
                          <div className="font-bold text-slate-800">คดีดำ: {rec.blackNo || '-'} | คดีแดง: {rec.redNo || '-'}</div>
                          <div>หมายถึง: <strong>{rec.targetName || '-'}</strong> | {rec.warrantType || '-'}</div>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => { handleSelectExcelData(rec); setShowArchiveModal(false); }} className="bg-amber-800 text-white px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer">เรียกดู/แก้ไข</button>
                          <button onClick={() => handleDeleteWarrantRecord(rec.id, rec.blackNo, rec.targetName)} className="bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer">ลบ</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="bg-gray-50 p-4 border-t border-gray-200 flex justify-end">
                <button onClick={() => setShowArchiveModal(false)} className="px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white rounded-lg transition font-bold cursor-pointer">ปิดหน้าต่าง</button>
              </div>
            </div>
          </div>
        )}

        {/* Modal พิมพ์หลายคดี */}
        {showPrintModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 no-print">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-amber-300 space-y-4">
              <div className="flex justify-between items-center border-b border-gray-200 pb-3">
                <h3 className="text-base font-bold text-gray-800 flex items-center gap-2"><Calendar className="w-5 h-5 text-emerald-700" /> เลือกวันที่ต้องการพิมพ์รายงาน</h3>
                <button onClick={() => setShowPrintModal(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer"><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-4 text-xs">
                {availablePrintDates.length > 0 && (
                  <div>
                    <label className="block font-bold text-gray-700 uppercase mb-1">คลิกเลือกวันที่ที่เคยบันทึกไว้:</label>
                    <select value={selectedPrintDate} onChange={(e) => setSelectedPrintDate(e.target.value)} className="w-full p-2.5 bg-amber-50/50 border border-amber-300 rounded-lg text-xs font-bold cursor-pointer">
                      <option value="ALL">-- พิมพ์รายงานสัปดาห์นี้ทั้งหมด ({weeklyCompletedRecords.length} คดี) --</option>
                      {availablePrintDates.map((dateStr) => (<option key={dateStr} value={dateStr}>วันที่ {formatThaiDate(dateStr)}</option>))}
                    </select>
                  </div>
                )}
                <div>
                  <label className="block font-bold text-gray-700 uppercase mb-1">หรือระบุวันที่ในปฏิทิน (พ.ศ.):</label>
                  <div className="flex gap-2 items-center">
                    <div className="flex-1">
                      <ThaiBuddhistDateInput
                        value={selectedPrintDate === 'ALL' ? '' : selectedPrintDate}
                        onChange={(newDate) => setSelectedPrintDate(newDate || 'ALL')}
                        placeholder="เลือกวันที่ในปฏิทิน"
                      />
                    </div>
                    <button type="button" onClick={() => setSelectedPrintDate('ALL')} className="px-3 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-bold border cursor-pointer whitespace-nowrap">สัปดาห์นี้</button>
                  </div>
                </div>
                <div className="bg-amber-50/60 p-3 rounded-lg border border-amber-200 flex justify-between items-center text-xs text-gray-600">
                  <span>จำนวนคดีที่จะพิมพ์:</span>
                  <span className="font-bold text-emerald-800 text-sm">{recordsToBatchPrint.length} รายการ</span>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowPrintModal(false)} className="flex-1 bg-gray-200 hover:bg-gray-300 font-bold py-2.5 rounded-xl text-xs cursor-pointer">ยกเลิก</button>
                <button type="button" onClick={handleConfirmBatchPrint} disabled={recordsToBatchPrint.length === 0} className="flex-1 bg-emerald-700 hover:bg-emerald-800 disabled:bg-gray-300 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer">พิมพ์เอกสาร ({recordsToBatchPrint.length} คดี)</button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Audit Logs */}
        {activeTab === 'auditLogs' && currentUser?.role === 'admin' && (
          <div className="bg-white p-6 md:p-8 rounded-b-2xl shadow-xl space-y-6 no-print">
            <div className="flex justify-between items-center border-b border-gray-200 pb-3">
              <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2"><FileSearch className="w-5 h-5 text-amber-800" /> ประวัติการใช้งาน (Audit Logs)</h2>
              <div className="flex gap-2">
                <button onClick={handleExportAuditLogsCSV} className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"><Download className="w-4 h-4" /> Excel</button>
                <button onClick={handleClearOldLogs} className="bg-red-700 hover:bg-red-800 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"><Trash2 className="w-4 h-4" /> ล้างประวัติ</button>
              </div>
            </div>
            <div className="overflow-x-auto border border-gray-200 rounded-xl shadow-sm max-h-96 overflow-y-auto">
              <table className="w-full text-left text-xs text-gray-700">
                <thead className="bg-gray-900 text-yellow-400 uppercase sticky top-0"><tr><th className="p-3">เวลา</th><th className="p-3">ผู้ใช้งาน</th><th className="p-3">กิจกรรม</th><th className="p-3">รายละเอียด</th></tr></thead>
                <tbody className="divide-y divide-gray-200 font-mono">
                  {filteredAuditLogs.map(log => (
                    <tr key={log.id} className="hover:bg-gray-50"><td className="p-3 whitespace-nowrap">{log.timestamp}</td><td className="p-3 font-bold text-amber-900 whitespace-nowrap">{log.fullName}</td><td className="p-3 text-blue-800 font-bold whitespace-nowrap">{log.action}</td><td className="p-3">{log.details}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: User Management */}
        {activeTab === 'userManagement' && currentUser?.role === 'admin' && (
          <div className="bg-white p-6 md:p-8 rounded-b-2xl shadow-xl space-y-8 no-print">
            <div className="border border-amber-200 bg-amber-50/40 p-6 rounded-xl">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2 border-b border-amber-200 pb-2"><UserPlus className="w-5 h-5 text-amber-800" /> เพิ่มผู้ใช้งานใหม่</h2>
              <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div><label className="block font-bold mb-1">Username</label><input type="text" required value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} className="w-full p-2 bg-white border border-gray-300 rounded-lg text-xs" /></div>
                <div><label className="block font-bold mb-1">Password (อย่างน้อย 8 ตัวอักษร)</label><input type="password" required minLength={8} value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} className="w-full p-2 bg-white border border-gray-300 rounded-lg text-xs" /></div>
                <div><label className="block font-bold mb-1">ชื่อ - นามสกุล</label><input type="text" required value={newUser.fullName} onChange={e => setNewUser({...newUser, fullName: e.target.value})} className="w-full p-2 bg-white border border-gray-300 rounded-lg text-xs" /></div>
                <div><label className="block font-bold mb-1">ตำแหน่ง</label><input type="text" required value={newUser.position} onChange={e => setNewUser({...newUser, position: e.target.value})} className="w-full p-2 bg-white border border-gray-300 rounded-lg text-xs" /></div>
                <div><label className="block font-bold mb-1">สิทธิ์ (Role)</label><select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})} className="w-full p-2 bg-white border border-gray-300 rounded-lg text-xs cursor-pointer"><option value="user">ผู้ใช้งานทั่วไป</option><option value="admin">ผู้ดูแลระบบ</option></select></div>
                <div className="flex items-end"><button type="submit" className="w-full bg-amber-800 hover:bg-amber-900 text-white font-bold py-2 rounded-lg text-xs cursor-pointer"><Plus className="w-4 h-4 inline mr-1" /> บันทึก</button></div>
              </form>
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2 border-b border-gray-200 pb-2"><ListOrdered className="w-5 h-5 text-amber-800" /> รายชื่อผู้ใช้งาน ({users.length} คน)</h2>
              <div className="overflow-x-auto border border-gray-200 rounded-xl shadow-sm">
                <table className="w-full text-left text-sm text-gray-700">
                  <thead className="bg-gray-900 text-yellow-400 uppercase text-xs">
                    <tr><th className="p-3">#</th><th className="p-3">Username</th><th className="p-3">รหัสผ่าน</th><th className="p-3">ชื่อ - นามสกุล</th><th className="p-3">ตำแหน่ง</th><th className="p-3">สิทธิ์</th><th className="p-3 text-center">จัดการ</th></tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {users.map((u, index) => {
                      const isEditing = editingUserId === u.id;
                      return (
                        <tr key={u.id} className={isEditing ? "bg-amber-50" : "hover:bg-gray-50"}>
                          <td className="p-3 font-semibold">{index + 1}</td>
                          <td className="p-3 font-mono font-bold text-amber-900">{isEditing ? <input type="text" value={editUserData.username} onChange={e => setEditUserData({...editUserData, username: e.target.value})} className="w-full p-1 border rounded text-xs" /> : u.username}</td>
                          <td className="p-3 font-mono text-xs">{isEditing ? <input type="password" placeholder="ป้อนรหัสใหม่ (อย่างน้อย 8 ตัว)" onChange={e => setEditUserData({...editUserData, password: e.target.value})} className="w-full p-1 border rounded text-xs" /> : <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-semibold">เข้ารหัสปลอดภัย</span>}</td>
                          <td className="p-3 font-medium">{isEditing ? <input type="text" value={editUserData.fullName} onChange={e => setEditUserData({...editUserData, fullName: e.target.value})} className="w-full p-1 border rounded text-xs" /> : u.fullName}</td>
                          <td className="p-3">{isEditing ? <input type="text" value={editUserData.position} onChange={e => setEditUserData({...editUserData, position: e.target.value})} className="w-full p-1 border rounded text-xs" /> : u.position}</td>
                          <td className="p-3">{isEditing ? <select value={editUserData.role} onChange={e => setEditUserData({...editUserData, role: e.target.value})} className="p-1 border rounded text-xs"><option value="user">User</option><option value="admin">Admin</option></select> : <span className="px-2 py-0.5 rounded-full text-xs font-bold border bg-blue-100 text-blue-800">{u.role}</span>}</td>
                          <td className="p-3 text-center">
                            {isEditing ? (
                              <div className="flex justify-center gap-1"><button onClick={() => handleSaveEditUser(u.id)} className="bg-emerald-100 text-emerald-800 p-1.5 rounded"><Save className="w-4 h-4" /></button><button onClick={() => setEditingUserId(null)} className="bg-gray-200 p-1.5 rounded"><X className="w-4 h-4" /></button></div>
                            ) : (
                              <div className="flex justify-center gap-1"><button onClick={() => { setEditingUserId(u.id); setEditUserData({ ...u, password: '' }); }} className="text-blue-600 p-1.5"><Edit3 className="w-4 h-4" /></button><button onClick={() => handleDeleteUser(u.id, u.fullName)} className="text-red-600 p-1.5"><Trash2 className="w-4 h-4" /></button></div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Print Area */}
        <div className="print-area hidden sarabun-font bg-white text-black max-w-[19cm] mx-auto">
          {printMode === 'single' && (
            <div className="page-single flex flex-col justify-between">
              <div>
                <div className="text-center font-bold mb-3 text-base">บันทึกการปิดหมาย / คำบังคับ</div>
                <div className="flex justify-end mb-3">
                  <div className="w-80 space-y-1 text-right text-sm">
                    <div className="pr-2 font-bold">ศาลจังหวัดสุรินทร์</div>
                    <div>คดีหมายเลขดำที่ <span className="dot-underline min-w-[160px] text-center font-bold">{formData.blackNo || "........................................"}</span></div>
                    <div>คดีหมายเลขแดงที่ <span className="dot-underline min-w-[160px] text-center font-bold">{formData.redNo || "........................................"}</span></div>
                  </div>
                </div>
                <div className="space-y-2 text-justify leading-relaxed text-sm">
                  <div>เขียนที่ บ้านเลขที่ <span className="dot-underline font-bold min-w-[100px] text-center">{formData.address || "............"}</span> ตำบล <span className="dot-underline font-bold min-w-[100px] text-center">{formData.subdistrict || "............"}</span> อำเภอ <span className="dot-underline font-bold min-w-[100px] text-center">{formData.district || "............"}</span> จังหวัด <span className="dot-underline font-bold min-w-[80px] text-center">{formData.province || "สุรินทร์"}</span></div>
                  <div>วันที่ <span className="dot-underline font-bold min-w-[140px] text-center">{formatThaiDate(formData.sendDate)}</span></div>
                  <div>วันนี้เวลาประมาณ <span className="dot-underline font-bold min-w-[60px] text-center">{formData.sendTime || getCurrentTimeStr()}</span> น. ข้าพเจ้าได้นำ <span className="dot-underline font-bold min-w-[180px] text-center">{formData.warrantType || "หมายศาล"}</span> มาส่งให้แก่ <span className="dot-underline font-bold min-w-[200px] text-center">{formData.targetName || "...................................."}</span> เมื่อถึงบ้านเลขที่ <span className="dot-underline font-bold min-w-[90px] text-center">{formData.address || "............"}</span> ตำบล <span className="dot-underline font-bold min-w-[90px] text-center">{formData.subdistrict || "............"}</span> อำเภอ <span className="dot-underline font-bold min-w-[90px] text-center">{formData.district || "............"}</span> จังหวัด <span className="dot-underline font-bold min-w-[80px] text-center">{formData.province || "สุรินทร์"}</span>{singleIsCourtNotice ? '' : ' ซึ่งเป็นบ้านของจำเลย'}</div>
                  {singleIsSpecialUnsent ? (
                    <div>ข้าพเจ้า {String(formData.warrantResult || '').trim()}</div>
                  ) : (
                    <div>ข้าพเจ้าได้ทำการปิด {singleIsCourtNotice ? 'ประกาศศาล' : 'หมาย'} ไว้ ณ ภูมิลำเนาของ <span className="dot-underline font-bold min-w-[240px] text-center">{formData.targetName || "...................................."}</span> ในที่เปิดเผยและมองเห็นได้ชัดเจนตามคำสั่งศาล</div>
                  )}
                  <div className="text-center font-bold pt-4 pb-2">จึงบันทึกไว้เป็นหลักฐาน</div>
                  <div className="flex flex-col items-end pt-2 space-y-2">
                    <div className="text-center space-y-1 pr-6">
                      <div>......................................................................ผู้บันทึก/ปิดหมาย</div>
                      <div className="font-bold">({currentUser ? currentUser.fullName : "นายจิรพงษ์ มณีปรุ"})</div>
                    </div>
                  </div>
                  <div className="text-center font-bold pt-3">ลักษณะบ้าน</div>
                </div>
              </div>
              <div className="mt-2 w-full flex justify-center items-center">
                {formData.photos && formData.photos.length === 1 ? (
                  <div className="w-full text-center flex justify-center items-center"><img src={formData.photos[0]} alt="รูปสถานที่ส่งหมาย" className="w-auto max-w-[95%] max-h-[11cm] object-contain mx-auto" /></div>
                ) : formData.photos && formData.photos.length > 1 ? (
                  <div className="grid grid-cols-2 gap-1.5 w-full">{formData.photos.slice(0, 4).map((photo, pIdx) => (<div key={pIdx} className="w-full text-center flex items-center justify-center p-0"><img src={photo} alt="" className={`w-full ${formData.photos.length === 2 ? 'max-h-[11.2cm]' : 'max-h-[6.8cm]'} object-contain mx-auto`} /></div>))}</div>
                ) : (<div className="w-full h-32 text-xs text-gray-400 font-bold flex items-center justify-center">[ ยังไม่ได้เลือกรูปถ่ายสถานที่ ]</div>)}
              </div>
            </div>
          )}

          {printMode === 'batch' && (
            <div>
              {recordsToBatchPrint.map((item, idx) => {
                const itemIsCourtNotice = isCourtNotice(item.warrantType);
                const itemIsSpecialUnsent = isSpecialUnsentResult(item.warrantResult);
                return (
                  <div key={item.id || idx} className="page-batch flex flex-col justify-between pt-1">
                    <div>
                      <div className="text-center font-bold mb-3 text-base">บันทึกการปิดหมาย / คำบังคับ</div>
                      <div className="flex justify-end mb-3">
                        <div className="w-80 space-y-1 text-right text-sm">
                          <div className="pr-2 font-bold">ศาลจังหวัดสุรินทร์</div>
                          <div>คดีหมายเลขดำที่ <span className="dot-underline min-w-[160px] text-center font-bold">{item.blackNo || "........................................"}</span></div>
                          <div>คดีหมายเลขแดงที่ <span className="dot-underline min-w-[160px] text-center font-bold">{item.redNo || "........................................"}</span></div>
                        </div>
                      </div>
                      <div className="space-y-2 text-justify leading-relaxed text-sm">
                        <div>เขียนที่ บ้านเลขที่ <span className="dot-underline font-bold min-w-[100px] text-center">{item.address || "............"}</span> ตำบล <span className="dot-underline font-bold min-w-[100px] text-center">{item.subdistrict || "............"}</span> อำเภอ <span className="dot-underline font-bold min-w-[100px] text-center">{item.district || "............"}</span> จังหวัด <span className="dot-underline font-bold min-w-[80px] text-center">{item.province || "สุรินทร์"}</span></div>
                        <div>วันที่ <span className="dot-underline font-bold min-w-[140px] text-center">{formatThaiDate(item.sendDate)}</span></div>
                        <div>วันนี้เวลาประมาณ <span className="dot-underline font-bold min-w-[60px] text-center">{item.sendTime || getCurrentTimeStr()}</span> น. ข้าพเจ้าได้นำ <span className="dot-underline font-bold min-w-[180px] text-center">{item.warrantType || "หมายศาล"}</span> มาส่งให้แก่ <span className="dot-underline font-bold min-w-[200px] text-center">{item.targetName || "...................................."}</span> เมื่อถึงบ้านเลขที่ <span className="dot-underline font-bold min-w-[90px] text-center">{item.address || "............"}</span> ตำบล <span className="dot-underline font-bold min-w-[90px] text-center">{item.subdistrict || "............"}</span> อำเภอ <span className="dot-underline font-bold min-w-[90px] text-center">{item.district || "............"}</span> จังหวัด <span className="dot-underline font-bold min-w-[80px] text-center">{item.province || "สุรินทร์"}</span>{itemIsCourtNotice ? '' : ' ซึ่งเป็นบ้านของจำเลย'}</div>
                        {itemIsSpecialUnsent ? (
                          <div>ข้าพเจ้า {String(item.warrantResult || '').trim()}</div>
                        ) : (
                          <div>ข้าพเจ้าได้ทำการปิด {itemIsCourtNotice ? 'ประกาศศาล' : 'หมาย'} ไว้ ณ ภูมิลำเนาของ <span className="dot-underline font-bold min-w-[240px] text-center">{item.targetName || "...................................."}</span> ในที่เปิดเผยและมองเห็นได้ชัดเจนตามคำสั่งศาล</div>
                        )}
                        <div className="text-center font-bold pt-4 pb-2">จึงบันทึกไว้เป็นหลักฐาน</div>
                        <div className="flex flex-col items-end pt-2 space-y-2">
                          <div className="text-center space-y-1 pr-6">
                            <div>......................................................................ผู้บันทึก/ปิดหมาย</div>
                            <div className="font-bold">({currentUser ? currentUser.fullName : "นายจิรพงษ์ มณีปรุ"})</div>
                          </div>
                        </div>
                        <div className="text-center font-bold pt-3">ลักษณะบ้าน</div>
                      </div>
                    </div>
                    <div className="mt-2 w-full flex justify-center items-center">
                      {item.photos && item.photos.length === 1 ? (
                        <div className="w-full text-center flex justify-center items-center"><img src={item.photos[0]} alt="" className="w-auto max-w-[95%] max-h-[11cm] object-contain mx-auto" /></div>
                      ) : item.photos && item.photos.length > 1 ? (
                        <div className="grid grid-cols-2 gap-1.5 w-full">{item.photos.slice(0, 4).map((photo, pIdx) => (<div key={pIdx} className="w-full text-center flex items-center justify-center p-0"><img src={photo} alt="" className={`w-full ${item.photos.length === 2 ? 'max-h-[11.2cm]' : 'max-h-[6.8cm]'} object-contain mx-auto`} /></div>))}</div>
                      ) : (<div className="w-full h-32 text-xs text-gray-400 font-bold flex items-center justify-center">[ ยังไม่ได้เลือกรูปถ่ายสถานที่ ]</div>)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}