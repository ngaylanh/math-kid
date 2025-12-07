// src/groups/group9_sequence.js


 function generateSequenceFillProblem(maxRange) {
  const ascending = Math.random() < 0.5;
  const step = randomInt(1, 2); // bước 1 hoặc 2
  const length = 5;

  let start;
  if (ascending) {
    // start + step*(length-1) <= maxRange
    const maxStart = maxRange - step * (length - 1);
    start = randomInt(0, Math.max(0, maxStart));
  } else {
    // start - step*(length-1) >= 0
    const minStart = step * (length - 1);
    start = randomInt(minStart, maxRange);
  }

  const seq = [];
  for (let i = 0; i < length; i++) {
    const val = ascending ? start + step * i : start - step * i;
    seq.push(val);
  }

  // chọn vị trí thiếu (không ở 2 đầu cho dễ hiểu)
  const missingIndex = randomInt(1, length - 2);
  const answer = seq[missingIndex];

  const display = seq
    .map((v, idx) => (idx === missingIndex ? "□" : String(v)))
    .join("  ");

  return {
    group: 9,
    question:
      (ascending ? "Điền số còn thiếu (dãy tăng): " : "Điền số còn thiếu (dãy giảm): ") +
      display,
    answer,
    answerType: "number", // sẽ dùng bộ đáp án gợi ý số
  };
}
