// src/groups/group1_compare.js


console.log("group1_compare.js ĐÃ LOAD");

// ================== HÀM PHỤ ==================
function buildResultObject(leftStr, rightStr, relation, questionStr) {
  return {
    group: 1,
    displayGroupName: "So sánh",

    // để UI tách 2 vế và tô ô xanh – tím
    questionParts: {
      left: leftStr,
      right: rightStr,
    },

    // vẫn giữ chuỗi question đầy đủ cho phần lịch sử
    question: questionStr,
    answer: relation,
    answerType: "symbol",
    options: ["<", "=", ">"],
  };
}

// ================== EASY: so sánh 2 SỐ ==================
// Dạng: a ? b
function generateCompareEasy(maxRange) {
  const a = randomInt(0, maxRange);
  const b = randomInt(0, maxRange);

  let relation;
  if (a < b) relation = "<";
  else if (a > b) relation = ">";
  else relation = "=";

  const leftStr = String(a);
  const rightStr = String(b);
  const questionStr = `${leftStr} ? ${rightStr}`;

  return buildResultObject(leftStr, rightStr, relation, questionStr);
}

// ================== HARD: so sánh BIỂU THỨC với SỐ ==================
// Dạng 1: (a ± b) ? c
// Dạng 2: c ? (a ± b)
function generateCompareHard(maxRange) {
  const isPlus = Math.random() < 0.5;

  let a, b, expr, exprStr;

  if (isPlus) {
    // a + b, luôn trong phạm vi
    a = randomInt(0, maxRange);
    if (a === maxRange) {
      b = 0;
    } else {
      b = randomInt(0, maxRange - a);
    }
    expr = a + b;
    exprStr = `${a} + ${b}`;
  } else {
    // a - b, luôn không âm
    a = randomInt(0, maxRange);
    b = randomInt(0, a);
    expr = a - b;
    exprStr = `${a} - ${b}`;
  }

  const c = randomInt(0, maxRange);
  const useLeftExpr = Math.random() < 0.5;

  let leftStr, rightStr, relation;

  if (useLeftExpr) {
    // (a ± b) ? c
    if (expr < c) relation = "<";
    else if (expr > c) relation = ">";
    else relation = "=";

    leftStr = exprStr;
    rightStr = String(c);
  } else {
    // c ? (a ± b)
    if (c < expr) relation = "<";
    else if (c > expr) relation = ">";
    else relation = "=";

    leftStr = String(c);
    rightStr = exprStr;
  }

  const questionStr = `${leftStr} ? ${rightStr}`;
  return buildResultObject(leftStr, rightStr, relation, questionStr);
}

// ================== HÀM PUBLIC ==================
function generateCompareProblem(maxRange, difficulty) {
  if (difficulty === "HARD") {
    return generateCompareHard(maxRange);
  }
  return generateCompareEasy(maxRange);
}
