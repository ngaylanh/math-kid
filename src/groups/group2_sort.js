// NHÓM 2 – SẮP XẾP DÃY SỐ
// Lưu ý: KHÔNG dùng import/export, dùng chung randomInt từ utils.js (global)

function generateSortProblem(maxRange, difficulty) {
  // Sinh độ dài dãy (4–6 số tuỳ độ khó)
  var length = difficulty === "HARD" ? randomInt(5, 6) : randomInt(4, 5);

  // Sinh dãy số ngẫu nhiên (không trùng cho dễ nhìn)
  var numbersSet = new Set();
  while (numbersSet.size < length) {
    numbersSet.add(randomInt(0, maxRange));
  }
  var numbers = Array.from(numbersSet);

  // Quyết định sắp xếp tăng hay giảm
  var ascending = Math.random() < 0.5;
  var sorted = numbers.slice().sort(function (a, b) {
    return ascending ? a - b : b - a;
  });

  // Thông điệp hiển thị cho bé
  var displayQuestion = ascending
    ? "Sắp xếp tăng dần"
    : "Sắp xếp giảm dần";

  return {
    group: 2,
    displayGroupName: "Sắp xếp dãy số",

    // Dùng để hiển thị bên trái (dòng xám nhỏ)
    displayQuestion: displayQuestion,

    // Dùng cho lịch sử / mô tả đầy đủ
    question:
      displayQuestion + ": " + numbers.join(", ") + " → ?",

    // Dùng cho render đặc biệt trong app.js
    numbers: numbers,              // dãy ban đầu
    correctOrder: sorted,          // dãy đúng

    // Loại đáp án: chọn nhiều số theo thứ tự
    answerType: "sequence",

    // Dùng hiển thị trong feedback sau khi chấm
    answer: sorted.join(", "),
  };
}
