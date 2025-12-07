// src/groups/group4_missing.js


console.log("group4_missing.js ĐÃ LOAD");


// a + ? = c
function generateMissingAddend(maxRange) {
  const a = randomInt(0, maxRange);
  const b = randomInt(0, maxRange - a);
  const c = a + b;

  return {
    group: 4,
    subtype: "a_plus_missing_eq_c",
    question: `${a} + ? = ${c}`,
    answer: b,
    answerType: "number",
  };
}

// ? + b = c
function generateMissingAddendLeft(maxRange) {
  const b = randomInt(0, maxRange);
  const a = randomInt(0, maxRange - b);
  const c = a + b;

  return {
    group: 4,
    subtype: "missing_plus_b_eq_c",
    question: `? + ${b} = ${c}`,
    answer: a,
    answerType: "number",
  };
}

// a - ? = c
function generateMissingSubtrahend(maxRange) {
  const a = randomInt(0, maxRange);
  const c = randomInt(0, a);
  const b = a - c;

  return {
    group: 4,
    subtype: "a_minus_missing_eq_c",
    question: `${a} - ? = ${c}`,
    answer: b,
    answerType: "number",
  };
}

// ? - b = c
function generateMissingMinuend(maxRange) {
  const b = randomInt(0, maxRange);
  const c = randomInt(0, maxRange);
  const a = b + c;

  if (a > maxRange) {
    return generateMissingMinuend(maxRange); // thử lại nếu vượt
  }

  return {
    group: 4,
    subtype: "missing_minus_b_eq_c",
    question: `? - ${b} = ${c}`,
    answer: a,
    answerType: "number",
  };
}

function generateMissingProblem(maxRange, difficulty) {
  const types = [
    generateMissingAddend,
    generateMissingAddendLeft,
    generateMissingSubtrahend,
    generateMissingMinuend,
  ];

  // Ví dụ: HARD cho phép đầy đủ, EASY chỉ 2 dạng đầu:
  const effectiveTypes =
    difficulty === "HARD" ? types : types.slice(0, 2);

  const idx = randomInt(0, effectiveTypes.length - 1);
  return effectiveTypes[idx](maxRange);
}