// src/history.js

const STORAGE_KEY = "mathKidHistory";

// Lưu 1 lần làm bài
 function saveAttempt(attempt) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    list.push(attempt);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    console.error("Lỗi khi lưu lịch sử:", e);
  }
}

// Đọc toàn bộ lịch sử
 function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Lỗi khi đọc lịch sử:", e);
    return [];
  }
}

// Xoá toàn bộ lịch sử
 function clearHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error("Lỗi khi xoá lịch sử:", e);
  }
}
