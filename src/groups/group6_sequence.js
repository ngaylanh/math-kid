// NHÓM 6 – DÃY SỐ CHO LỚP 1
// Dùng randomInt(min, max) từ utils.js (global)

// EASY: 1 dấu hỏi, đếm lên / đếm xuống từng 1
// HARD: 50% giống EASY, 50% dạng 2 dấu hỏi kiểu "nằm giữa"

function generateSequenceProblem(maxRange, difficulty) {
  if (difficulty !== "HARD") {
    return generateSingleMissingSequence(maxRange, false);
  }

  // HARD: 50% 1 dấu hỏi, 50% 2 dấu hỏi "nằm giữa"
  if (Math.random() < 0.5) {
    return generateSingleMissingSequence(maxRange, true);
  } else {
    return generateDoubleMissingBetween(maxRange);
  }
}

// ===== DẠNG 1: 1 DẤU HỎI (ĐẾM LÊN/XUỐNG TỪNG 1) =====
function generateSingleMissingSequence(maxRange, hardMode) {
  // độ dài dãy
  var length = hardMode ? randomInt(4, 5) : randomInt(3, 4);

  // tăng hoặc giảm
  var ascending = Math.random() < 0.5;

  var start;
  var seq = [];

  if (ascending) {
    // dãy tăng 1: start, start+1, ...
    var maxStart = maxRange - (length - 1);
    if (maxStart < 0) maxStart = 0;
    start = randomInt(0, maxStart);
    for (var i = 0; i < length; i++) {
      seq.push(start + i);
    }
  } else {
    // dãy giảm 1: start, start-1, ...
    var minStart = length - 1;
    if (minStart > maxRange) minStart = maxRange;
    start = randomInt(minStart, maxRange);
    for (var j = 0; j < length; j++) {
      seq.push(start - j);
    }
  }

  // chọn vị trí dấu ?
  var missingIndex;
  if (hardMode && length >= 3) {
    // để giữa cho khó hơn
    missingIndex = randomInt(1, length - 2);
  } else {
    // dễ: ? ở đầu hoặc cuối
    missingIndex = Math.random() < 0.5 ? 0 : length - 1;
  }

  var displayParts = seq.map(function (v, idx) {
    return idx === missingIndex ? "?" : String(v);
  });

  var questionText =
    "Điền số còn thiếu: " + displayParts.join("  ");

  return {
    group: 6,
    displayGroupName: "Dãy số",
    question: questionText,
    answerType: "number",
    answer: seq[missingIndex]
  };
}

// ===== DẠNG 2 (HARD): 2 DẤU HỎI, CHẾ ĐỘ B – "NẰM GIỮA" =====
// Ví dụ: 0 2 ? ? 8  → bé chọn 2 số bất kỳ từ 3 đến 7
function generateDoubleMissingBetween(maxRange) {
  if (maxRange < 6) {
    maxRange = 6; // an toàn, nhưng 0–10 là đủ rồi
  }

  // B là số liền trước vùng "??", C là số liền sau
  // đảm bảo C >= B + 3 để có ít nhất 2 số nằm giữa
  var maxB = maxRange - 3;
  if (maxB < 1) maxB = 1;
  var B = randomInt(1, maxB);            // ví dụ 2
  var C = randomInt(B + 3, maxRange);    // ví dụ 8

  // A là số đứng trước B cho dãy đẹp (có thể là B-2 hoặc 0)
  var A = B - 2;
  if (A < 0) A = 0;

  // Dãy hiển thị: A, B, ?, ?, C
  var parts = [A, B, "?", "?", C];

  var leftNeighbor = B;
  var rightNeighbor = C;
  var minAllowed = leftNeighbor + 1;   // ví dụ 3
  var maxAllowed = rightNeighbor - 1;  // ví dụ 7

  // tạo 4 lựa chọn cho bé: ít nhất 2 số nằm trong [minAllowed, maxAllowed]
  var allowed = [];
  for (var x = minAllowed; x <= maxAllowed; x++) {
    if (x >= 0 && x <= maxRange) allowed.push(x);
  }

  var choiceSet = new Set();
  // đảm bảo có ít nhất 2 đáp án "đúng" trong choices
  while (choiceSet.size < 2 && allowed.length > 0) {
    var idx = randomInt(0, allowed.length - 1);
    choiceSet.add(allowed[idx]);
    allowed.splice(idx, 1);
  }

  // bổ sung thêm số "nhiễu"
  while (choiceSet.size < 4) {
    choiceSet.add(randomInt(0, maxRange));
  }

  var choices = Array.from(choiceSet);
  // trộn ngẫu nhiên
  for (var i = choices.length - 1; i > 0; i--) {
    var k = randomInt(0, i);
    var tmp = choices[i];
    choices[i] = choices[k];
    choices[k] = tmp;
  }

  var questionText =
    "Điền các số còn thiếu: " +
    parts.map(function (p) { return String(p); }).join("  ");

  return {
    group: 6,
    displayGroupName: "Dãy số (2 chỗ trống)",
    question: questionText,

    // Dạng 2 đáp án, nhưng chấm kiểu "nằm giữa"
    answerType: "multi",
    slots: 2,                 // bé phải chọn đúng 2 số
    minAllowed: minAllowed,   // ví dụ 3
    maxAllowed: maxAllowed,   // ví dụ 7

    choices: choices,
    answer: "Bất kỳ 2 số từ " + minAllowed + " đến " + maxAllowed
  };
}
