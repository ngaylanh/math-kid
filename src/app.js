// app.js – bản không dùng import/export, dùng chung với các file group/*.js, utils.js, history.js

console.log("app.js ĐÃ LOAD");

var CURRENT_SESSION_ID = "S-" + Date.now();

// 1 bài = N câu (tùy chọn trong select, mặc định 10)
var worksheet = [];
var worksheetGraded = false;

// tổng tích luỹ cho cả phiên
var totalAttempts = 0;
var correctAttempts = 0;

// Thời gian luyện tập (tính theo ms)
var totalActiveMs = 0;           // tổng thời gian đã chấm xong
var activeTimerId = null;        // setInterval đang chạy
var currentWorksheetStart = null; // thời điểm bắt đầu bài hiện tại

function formatDuration(ms) {
  if (!ms || ms < 0) ms = 0;
  var totalSec = Math.floor(ms / 1000);
  var min = Math.floor(totalSec / 60);
  var sec = totalSec % 60;
  if (min === 0) return sec + " giây";
  return min + " phút " + String(sec).padStart(2, "0") + " giây";
}

function updateTimerUI() {
  var timerEl = document.getElementById("online-timer");
  var avgEl = document.getElementById("avg-time-per-question");

  // Nếu đang làm bài, cộng thêm phần đang chạy
  var runningExtra = 0;
  if (currentWorksheetStart) {
    runningExtra = Date.now() - currentWorksheetStart;
  }
  var totalMsDisplay = totalActiveMs + runningExtra;

  if (timerEl) {
    timerEl.textContent =
      "Thời gian luyện tập: " + formatDuration(totalMsDisplay);
  }

  if (avgEl) {
    if (totalAttempts > 0 && totalActiveMs > 0) {
      var avgMs = totalActiveMs / totalAttempts;
      avgEl.textContent =
        "• Trung bình: " + formatDuration(avgMs) + " / câu";
    } else {
      avgEl.textContent = "";
    }
  }
}

  // hàm star/stop//
function startActiveTimer() {
  // Đã chạy rồi thì thôi
  if (currentWorksheetStart) return;
  currentWorksheetStart = Date.now();
  if (activeTimerId) clearInterval(activeTimerId);
  activeTimerId = setInterval(updateTimerUI, 1000);
  updateTimerUI();
}

function stopActiveTimer() {
  if (!currentWorksheetStart) return;
  var now = Date.now();
  var delta = now - currentWorksheetStart;
  totalActiveMs += delta;
  currentWorksheetStart = null;
  if (activeTimerId) {
    clearInterval(activeTimerId);
    activeTimerId = null;
  }
  updateTimerUI();
}



// ====== HỖ TRỢ CHUNG ======

function getGroupName(groupId) {
  switch (groupId) {
    case 1: return "So sánh (>, <, =)";
    case 5: return "Điền dấu (>, <, =)";
    case 2: return "Sắp xếp dãy số";
    case 6: return "Dãy số (điền chỗ trống)";
    case 3: return "Cộng / Trừ";
    case 4: return "Tìm số còn thiếu";
    case 8: return "Chọn phép tính";
    default: return "Nhóm " + groupId;
  }
}


// Đọc lựa chọn "family" từ select nhóm (so sánh / dãy số / cộng – trừ / tất cả)
function getSelectedFamily() {
  var sel = document.getElementById("group-select");
  if (!sel) return "all";

  var val = sel.value;
  if (val === "compare" || val === "sequence" || val === "arith" || val === "all") {
    return val;
  }
  return "all";
}

function getMaxRange() {
  var sel = document.getElementById("range-select");
  return sel ? Number(sel.value) : 10;
}

function getDifficulty() {
  var sel = document.getElementById("difficulty-select");
  if (!sel) return "HARD";
  return sel.value || "HARD";
}

// số câu hỏi (nếu không có select thì mặc định 10)
function getQuestionCount() {
  var sel = document.getElementById("question-count-select");
  if (!sel) return 10;
  var n = Number(sel.value);
  if (!Number.isFinite(n) || n <= 0) return 10;
  return n;
}

// Trả về danh sách groupId tương ứng với family
function getGroupsForFamily() {
  var family = getSelectedFamily();

  if (family === "compare") {
    // So sánh / Điền dấu
    return [1, 5];
  }
  if (family === "sequence") {
    // Dãy số / Sắp xếp
    return [2, 6];
  }
  if (family === "arith") {
    // Cộng – Trừ / Tìm số / Chọn phép tính
    return [3, 4, 8];
  }

  // "all" hoặc giá trị lạ → tất cả nhóm
  return [1, 2, 3, 4, 5, 6, 8];
}

function updateScoreUI() {
  var scoreDiv = document.getElementById("score");
  if (!scoreDiv) return;
  scoreDiv.textContent = "Đúng " + correctAttempts + "/" + totalAttempts;
}

// tạo các đáp án gợi ý cho câu trả lời dạng số (1 đáp án)
function createNumberChoices(correctAns, maxRange, count) {
  var values = new Set();
  values.add(correctAns);
  var deltas = [-3, -2, -1, 1, 2, 3];

  var i = 0;
  while (values.size < count && i < 50) {
    i++;
    var delta = deltas[randomInt(0, deltas.length - 1)];
    var candidate = correctAns + delta;
    if (candidate < 0 || candidate > maxRange) {
      candidate = randomInt(0, maxRange);
    }
    values.add(candidate);
  }

  while (values.size < count) {
    values.add(randomInt(0, maxRange));
  }

  var arr = Array.from(values);
  for (var j = arr.length - 1; j > 0; j--) {
    var k = randomInt(0, j);
    var tmp = arr[j];
    arr[j] = arr[k];
    arr[k] = tmp;
  }
  return arr;
}

// tạo đáp án gợi ý cho dạng 2 đáp án (multi)
function createMultiNumberChoices(correctAnswers, maxRange, count) {
  var values = new Set();
  if (Array.isArray(correctAnswers)) {
    correctAnswers.forEach(function (v) {
      var num = Number(v);
      if (Number.isFinite(num)) values.add(num);
    });
  }
  var deltas = [-3, -2, -1, 1, 2, 3];

  var i = 0;
  while (values.size < count && i < 80) {
    i++;
    var baseIndex = randomInt(0, correctAnswers.length - 1);
    var base = Number(correctAnswers[baseIndex]);
    if (!Number.isFinite(base)) base = randomInt(0, maxRange);
    var delta = deltas[randomInt(0, deltas.length - 1)];
    var candidate = base + delta;
    if (candidate < 0 || candidate > maxRange) {
      candidate = randomInt(0, maxRange);
    }
    values.add(candidate);
  }

  while (values.size < count) {
    values.add(randomInt(0, maxRange));
  }

  var arr = Array.from(values);
  for (var j = arr.length - 1; j > 0; j--) {
    var k = randomInt(0, j);
    var tmp = arr[j];
    arr[j] = arr[k];
    arr[k] = tmp;
  }
  return arr;
}

// sinh 1 bài toán theo group
function generateProblemByGroup(groupId, maxRange, difficulty) {
  if (groupId === 1) return generateCompareProblem(maxRange, difficulty);
  if (groupId === 2) return generateSortProblem(maxRange, difficulty);
  if (groupId === 3) return generateArithProblem(maxRange, difficulty);
  if (groupId === 4) return generateMissingProblem(maxRange, difficulty);
  if (groupId === 5) return generateSignProblem(maxRange, difficulty);
  if (groupId === 6) return generateSequenceProblem(maxRange, difficulty);
  if (groupId === 8) return generateMatchProblem(maxRange, difficulty);
  return null;
}

// ====== SINH BÀI (N CÂU), TRỘN THEO NHÓM ======
function generateWorksheet() {
  // kết thúc thời gian bài trước (nếu có)
  stopActiveTimer();

  var maxRange = getMaxRange();
  var difficulty = getDifficulty();
  var groups = getGroupsForFamily();
  var count = getQuestionCount();

  worksheetGraded = false;
  worksheet = [];

  for (var i = 0; i < count; i++) {
    var groupId = groups[randomInt(0, groups.length - 1)];
    var p = generateProblemByGroup(groupId, maxRange, difficulty);
    if (!p) continue;

    // gợi ý đáp án
    if (p.answerType === "number") {
      p.choices = createNumberChoices(p.answer, maxRange, 4);
      }

    p.id = i + 1;
    p.userAnswer = null; // cho number/symbol
    p.userSequence = []; // cho sequence / multi
    p.isCorrect = null;

    p._buttons = [];
    p._feedbackEl = null;
    p._cardEl = null;

    worksheet.push(p);
  }

  // bắt đầu tính thời gian cho bài mới
  startActiveTimer();

}

// ====== RENDER BÀI THÀNH NHIỀU HÀNG ======
function renderWorksheet() {
  var container = document.getElementById("question-area");
  if (!container) return;

  container.innerHTML = "";

  if (!worksheet.length) {
    container.textContent = "Chưa có bài luyện. Bấm 'Bài mới' để bắt đầu.";
    return;
  }

  worksheet.forEach(function (problem) {
    var card = document.createElement("div");
    card.className = "question-card";

    var left = document.createElement("div");
    left.className = "q-left";

    var title = document.createElement("div");
    title.className = "question-title";
    title.textContent =
      "Câu " + problem.id + " – " + (problem.displayGroupName || "Bài toán");

    // === CÁCH HIỂN THỊ ĐẶC BIỆT CHO NHÓM 2 (SẮP XẾP) ===
    if (problem.answerType === "sequence" && Array.isArray(problem.numbers)) {
      left.appendChild(title);

      var descRow = document.createElement("div");
      descRow.className = "sequence-desc";
      descRow.textContent = problem.displayQuestion || problem.question;
      left.appendChild(descRow);

      var sourceRow = document.createElement("div");
      sourceRow.className = "sequence-source-strong";
      sourceRow.textContent = problem.numbers.join(", ");
      left.appendChild(sourceRow);
    } else {
      // === CÁC NHÓM KHÁC: dùng question-text như cũ ===
      left.appendChild(title);

      var qText = document.createElement("div");
      qText.className = "question-text";

      if (problem.questionParts) {
        // nhóm 1 & 5: so sánh / điền dấu (ô xanh – tím)
        qText.innerHTML =
          '<span class="compare-left">' +
          problem.questionParts.left +
          "</span>" +
          '<span class="compare-symbol">?</span>' +
          '<span class="compare-right">' +
          problem.questionParts.right +
          "</span>";
      } else {
        qText.textContent = problem.question;
      }

      left.appendChild(qText);
    }

    var right = document.createElement("div");
    right.className = "q-right";

    var choicesDiv = document.createElement("div");
    choicesDiv.className = "choice-buttons";

    var feedbackDiv = document.createElement("div");
    feedbackDiv.className = "feedback";

    // tạo nút đáp án theo loại bài
    if (problem.answerType === "sequence") {
      // Nhóm 2: sắp xếp – chọn nhiều số theo thứ tự + nút back
      renderSequenceChoices(problem, choicesDiv, feedbackDiv);
    } else if (problem.answerType === "number" || problem.answerType === "multi") {
      (problem.choices || []).forEach(function (val) {
        var btn = document.createElement("button");
        btn.textContent = String(val);
        btn.dataset.value = String(val);
        btn.addEventListener("click", function () {
          handleSelect(problem, String(val));
        });
        choicesDiv.appendChild(btn);
        problem._buttons.push(btn);
      });
    } else if (problem.answerType === "symbol") {
      (problem.options || ["<", "=", ">"]).forEach(function (opt) {
        var btn = document.createElement("button");
        btn.textContent = opt;
        btn.dataset.value = String(opt);
        btn.addEventListener("click", function () {
          handleSelect(problem, String(opt));
        });
        choicesDiv.appendChild(btn);
        problem._buttons.push(btn);
      });
    }

    right.appendChild(choicesDiv);
    right.appendChild(feedbackDiv);

    card.appendChild(left);
    card.appendChild(right);

    problem._feedbackEl = feedbackDiv;
    problem._cardEl = card;

    container.appendChild(card);
  });
}

// ====== RENDER CHO NHÓM 2 (SEQUENCE + NÚT BACK) ======
function renderSequenceChoices(problem, choicesDiv, feedbackDiv) {
  // các số để chọn
  (problem.numbers || []).forEach(function (val) {
    var btn = document.createElement("button");
    btn.textContent = String(val);
    btn.dataset.value = String(val);
    btn.addEventListener("click", function () {
      handleSelect(problem, String(val));
    });
    choicesDiv.appendChild(btn);
    problem._buttons.push(btn);
  });

  // nút Back (xoá số cuối cùng)
  var backBtn = document.createElement("button");
  backBtn.textContent = "⌫";
  backBtn.classList.add("choice-back");
  backBtn.addEventListener("click", function () {
    handleBackSequence(problem);
  });
  choicesDiv.appendChild(backBtn);

  // feedback lúc chưa chấm = hiển thị "Con chọn: ..."
  if (problem.userSequence && problem.userSequence.length) {
    feedbackDiv.textContent = "Con chọn: " + problem.userSequence.join(", ");
  } else {
    feedbackDiv.textContent = "";
  }
}

// ====== CHỌN ĐÁP ÁN (KHÔNG CHẤM NGAY) ======
function handleSelect(problem, value) {
  if (worksheetGraded) return; // đã chấm rồi thì không cho đổi

  if (problem.answerType === "sequence") {
    handleSelectSequence(problem, value);
    return;
  }

  if (problem.answerType === "multi") {
    handleSelectMulti(problem, value);
    return;
  }

  // Các nhóm 1,3,4,5,8: chọn 1 đáp án
  problem.userAnswer = value;

  // highlight nút đang chọn
  if (problem._buttons && problem._buttons.length) {
    problem._buttons.forEach(function (btn) {
      if (btn.dataset.value === value) {
        btn.classList.add("choice-selected");
      } else {
        btn.classList.remove("choice-selected");
      }
    });
  }

  // xoá feedback cũ (nếu có)
  if (problem._feedbackEl) {
    problem._feedbackEl.textContent = "";
    problem._feedbackEl.classList.remove("correct", "wrong");
  }
  if (problem._cardEl) {
    problem._cardEl.classList.remove(
      "correct-card",
      "wrong-card",
      "unanswered-card"
    );
  }
}

// ====== XỬ LÝ CHỌN CHO SEQUENCE (NHÓM 2) ======
function handleSelectSequence(problem, value) {
  if (!Array.isArray(problem.userSequence)) {
    problem.userSequence = [];
  }

  // nếu chọn lại số đã có thì bỏ qua
  if (problem.userSequence.indexOf(value) !== -1) {
    return;
  }

  // giới hạn số lượng bằng chiều dài dãy ban đầu
  var maxLen = (problem.numbers || []).length;
  if (problem.userSequence.length >= maxLen) return;

  problem.userSequence.push(value);

  // cập nhật highlight nút
  if (problem._buttons && problem._buttons.length) {
    problem._buttons.forEach(function (btn) {
      var v = btn.dataset.value;
      if (problem.userSequence.indexOf(v) !== -1) {
        btn.classList.add("choice-selected");
      } else {
        btn.classList.remove("choice-selected");
      }
    });
  }

  // hiển thị "Con chọn: ..."
  if (problem._feedbackEl && !worksheetGraded) {
    problem._feedbackEl.textContent =
      "Con chọn: " + problem.userSequence.join(", ");
    problem._feedbackEl.classList.remove("correct", "wrong");
  }
  if (problem._cardEl) {
    problem._cardEl.classList.remove(
      "correct-card",
      "wrong-card",
      "unanswered-card"
    );
  }
}

// nút Back cho sequence
function handleBackSequence(problem) {
  if (worksheetGraded) return;
  if (!Array.isArray(problem.userSequence) || !problem.userSequence.length)
    return;

  problem.userSequence.pop();

  if (problem._buttons && problem._buttons.length) {
    problem._buttons.forEach(function (btn) {
      var v = btn.dataset.value;
      if (problem.userSequence.indexOf(v) !== -1) {
        btn.classList.add("choice-selected");
      } else {
        btn.classList.remove("choice-selected");
      }
    });
  }

  if (problem._feedbackEl && !worksheetGraded) {
    if (problem.userSequence.length) {
      problem._feedbackEl.textContent =
        "Con chọn: " + problem.userSequence.join(", ");
    } else {
      problem._feedbackEl.textContent = "";
    }
    problem._feedbackEl.classList.remove("correct", "wrong");
  }
  if (problem._cardEl) {
    problem._cardEl.classList.remove(
      "correct-card",
      "wrong-card",
      "unanswered-card"
    );
  }
}

// ====== XỬ LÝ CHỌN CHO DẠNG 2 ĐÁP ÁN (multi) ======
function handleSelectMulti(problem, value) {
  if (!Array.isArray(problem.userSequence)) {
    problem.userSequence = [];
  }

   var idx = problem.userSequence.indexOf(value);
  var maxSel = problem.slots || 2;

  if (idx !== -1) {
    // nếu đã chọn rồi → bỏ chọn
    problem.userSequence.splice(idx, 1);
  } else {
    if (problem.userSequence.length >= maxSel) {
      return;
    }
    problem.userSequence.push(value);
  }

  // cập nhật highlight nút
  if (problem._buttons && problem._buttons.length) {
    problem._buttons.forEach(function (btn) {
      var v = btn.dataset.value;
      if (problem.userSequence.indexOf(v) !== -1) {
        btn.classList.add("choice-selected");
      } else {
        btn.classList.remove("choice-selected");
      }
    });
  }

  if (problem._feedbackEl && !worksheetGraded) {
    if (problem.userSequence.length) {
      problem._feedbackEl.textContent =
        "Con chọn: " + problem.userSequence.join(", ");
    } else {
      problem._feedbackEl.textContent = "";
    }
    problem._feedbackEl.classList.remove("correct", "wrong");
  }
  if (problem._cardEl) {
    problem._cardEl.classList.remove(
      "correct-card",
      "wrong-card",
      "unanswered-card"
    );
  }
}

// ====== CHẤM ĐIỂM TOÀN BỘ BÀI ======
function gradeWorksheet() {

  // dừng đếm thời gian cho bài hiện tại
  stopActiveTimer();

  if (worksheetGraded) {
    alert(
      "Bài này đã được chấm rồi. Bấm 'Bài mới' để làm bài khác nhé."
    );
    return;
  }

  worksheetGraded = true;

  var maxRange = getMaxRange();
  var difficulty = getDifficulty();

  worksheet.forEach(function (p) {
    var answered = false;
    var ok = false;

    if (p.answerType === "sequence") {
      // Nhóm 2: sắp xếp
      var seq = p.userSequence || [];
      answered =
        Array.isArray(seq) &&
        seq.length === (p.correctOrder ? p.correctOrder.length : 0);

      if (answered && p.correctOrder) {
        ok = seq.every(function (v, idx) {
          return String(v) === String(p.correctOrder[idx]);
        });
      }
    } else if (p.answerType === "multi") {
  var seq2 = p.userSequence || [];
  var required = p.slots || 2;

  answered = Array.isArray(seq2) && seq2.length === required;

  if (answered && p.minAllowed !== undefined && p.maxAllowed !== undefined) {
    ok = seq2.every(function (v) {
      var num = Number(v);
      return (
        Number.isFinite(num) &&
        num >= p.minAllowed &&
        num <= p.maxAllowed
      );
    });
  } else if (answered && Array.isArray(p.correctAnswers)) {
    // dự phòng: nếu có correctAnswers cụ thể thì so sánh chính xác
    var corr2 = p.correctAnswers;
    ok =
      seq2.length === corr2.length &&
      seq2.every(function (v, idx) {
        return String(v) === String(corr2[idx]);
      });
  }
}

    
    else {
      // Các dạng 1 đáp án
      answered =
        p.userAnswer !== null &&
        p.userAnswer !== undefined &&
        p.userAnswer !== "";
      if (answered) {
        if (p.answerType === "number") {
          var userNum = Number(p.userAnswer);
          ok = userNum === p.answer;
        } else if (p.answerType === "symbol") {
          ok = p.userAnswer === p.answer;
        }
      }
    }

    p.isCorrect = ok;

    // feedback UI
    if (p._feedbackEl) {
      var msg = "";
      if (!answered) {
        msg = "Chưa trả lời. Đáp án đúng: " + p.answer;
      } else {
        msg = ok ? "Đúng rồi! 👍" : "Sai rồi. Đáp án đúng: " + p.answer;
      }
      p._feedbackEl.textContent = msg;
      p._feedbackEl.classList.remove("correct", "wrong");
      p._feedbackEl.classList.add(ok ? "correct" : "wrong");
    }

    if (p._cardEl) {
      p._cardEl.classList.remove(
        "correct-card",
        "wrong-card",
        "unanswered-card"
      );
      if (!answered) {
        p._cardEl.classList.add("unanswered-card");
      } else if (ok) {
        p._cardEl.classList.add("correct-card");
      } else {
        p._cardEl.classList.add("wrong-card");
      }
    }

    // cập nhật tổng kết phiên
    totalAttempts += 1;
    if (ok) correctAttempts += 1;

    // lưu lịch sử
    var ua;
    if (p.answerType === "sequence" || p.answerType === "multi") {
      ua =
        answered && p.userSequence
          ? p.userSequence.join(", ")
          : null;
    } else {
      ua = answered ? p.userAnswer : null;
    }

    var attempt = {
      sessionId: CURRENT_SESSION_ID,
      timestamp: Date.now(),
      groupId: p.group,
      difficulty: difficulty,
      rangeMax: maxRange,

      questionText: p.question,
      choices:
        p.answerType === "sequence"
          ? p.numbers || []
          : p.choices || p.options || [],

      correctAnswer: p.answer,
      userAnswer: ua,
      isCorrect: ok,
    };
    saveAttempt(attempt);
  });

  updateScoreUI();
  refreshHistoryUI();
  refreshStatsUI();
  updateTimerUI();
}

// ====== LỊCH SỬ ======
function formatTime(ts) {
  var d = new Date(ts);
  var hh = String(d.getHours()).padStart(2, "0");
  var mm = String(d.getMinutes()).padStart(2, "0");
  var ss = String(d.getSeconds()).padStart(2, "0");
  return hh + ":" + mm + ":" + ss;
}

function refreshHistoryUI() {
  var listEl = document.getElementById("history-list");
  if (!listEl) return;

  var history = loadHistory();
  var recent = history.slice(-20).reverse();

  listEl.innerHTML = "";

  if (!recent.length) {
    listEl.textContent = "Chưa có dữ liệu lịch sử.";
    return;
  }

  recent.forEach(function (item, idx) {
    var row = document.createElement("div");
    row.className = "history-item";

    var main = document.createElement("div");
    main.className = "history-main";

    var tag = document.createElement("span");
    tag.className =
      "history-tag " +
      (item.isCorrect ? "history-tag-ok" : "history-tag-bad");
    tag.textContent = item.isCorrect ? "✓" : "✗";

    var ua =
      item.userAnswer === null ||
      item.userAnswer === undefined ||
      item.userAnswer === ""
        ? "(chưa trả lời)"
        : item.userAnswer;

    var text = document.createElement("span");
    text.textContent =
      "[#" +
      (recent.length - idx) +
      "] [Nhóm " +
      item.groupId +
      " - " +
      item.difficulty +
      "] " +
      item.questionText +
      " → bé chọn " +
      ua;

    main.appendChild(tag);
    main.appendChild(text);

    var meta = document.createElement("div");
    meta.className = "history-meta";
    meta.textContent = formatTime(item.timestamp);

    row.appendChild(main);
    row.appendChild(meta);

    listEl.appendChild(row);
  });
}


function refreshStatsUI() {
  var statsEl = document.getElementById("history-stats");
  if (!statsEl) return;

  var history = loadHistory();
  if (!history.length) {
    statsEl.innerHTML = "<div class=\"history-stats-title\">Thống kê: chưa có dữ liệu.</div>";
    return;
  }

  // Gom theo groupId: tổng & số câu đúng
  var statsMap = {}; // { groupId: { total, correct } }

  history.forEach(function (item) {
    var gid = item.groupId;
    if (!statsMap[gid]) {
      statsMap[gid] = { total: 0, correct: 0 };
    }
    statsMap[gid].total += 1;
    if (item.isCorrect) statsMap[gid].correct += 1;
  });

  // Tạo HTML
  var html = '<div class="history-stats-title">Thống kê theo dạng bài:</div>';

  Object.keys(statsMap)
    .sort(function (a, b) { return Number(a) - Number(b); })
    .forEach(function (gid) {
      var data = statsMap[gid];
      var name = getGroupName(Number(gid));
      var total = data.total;
      var correct = data.correct;
      var percent = total > 0 ? Math.round((correct / total) * 100) : 0;

      html +=
        '<div class="history-stats-row">' +
          '<span>' + name + '</span>' +
          '<span>' + correct + '/' + total + ' (' + percent + '%)</span>' +
        '</div>';
    });

  statsEl.innerHTML = html;
}


// ====== KHỞI TẠO ======
window.addEventListener("DOMContentLoaded", function () {
  console.log("DOMContentLoaded");

  var nextBtn = document.getElementById("next-btn");
  var gradeBtn = document.getElementById("grade-btn");
  var groupSelect = document.getElementById("group-select");
  var rangeSelect = document.getElementById("range-select");
  var difficultySelect = document.getElementById("difficulty-select");
  var clearHistoryBtn = document.getElementById("clear-history-btn");
  var refreshHistoryBtn = document.getElementById("refresh-history-btn");
  var questionCountSelect = document.getElementById("question-count-select");

  if (nextBtn) {
    nextBtn.textContent = "Bài mới";
    nextBtn.addEventListener("click", function () {
      generateWorksheet();
      renderWorksheet();
    });
  }

  if (gradeBtn) {
    gradeBtn.addEventListener("click", gradeWorksheet);
  }

  if (groupSelect) {
    groupSelect.addEventListener("change", function () {
      generateWorksheet();
      renderWorksheet();
    });
  }

  if (rangeSelect) {
    rangeSelect.addEventListener("change", function () {
      generateWorksheet();
      renderWorksheet();
    });
  }

  if (difficultySelect) {
    if (!difficultySelect.value) {
      difficultySelect.value = "HARD";
    }
    difficultySelect.addEventListener("change", function () {
      generateWorksheet();
      renderWorksheet();
    });
  }

  if (questionCountSelect) {
    questionCountSelect.addEventListener("change", function () {
      generateWorksheet();
      renderWorksheet();
    });
  }

  if (clearHistoryBtn) {
  clearHistoryBtn.addEventListener("click", function () {
    if (confirm("Bạn có chắc muốn xoá toàn bộ lịch sử không? (Không thể hoàn tác)")) {
      clearHistory();

      // reset thống kê & thời gian
      totalAttempts = 0;
      correctAttempts = 0;
      totalActiveMs = 0;
      currentWorksheetStart = null;
      if (activeTimerId) {
        clearInterval(activeTimerId);
        activeTimerId = null;
      }

      refreshHistoryUI();
      refreshStatsUI();
      updateScoreUI();
      updateTimerUI();

      alert("Đã xoá toàn bộ lịch sử.");
    }
  });
}


  if (refreshHistoryBtn) {
    refreshHistoryBtn.addEventListener("click", refreshHistoryUI);
  }

  // khởi tạo lần đầu
  generateWorksheet();
  renderWorksheet();
  refreshHistoryUI();
  refreshStatsUI();
  updateScoreUI();
  updateTimerUI();
});
