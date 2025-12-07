// src/groups/group5_sign.js


console.log("group5_sign.js ĐÃ LOAD");

// Dùng chung để tạo object kết quả
function buildResultObject(leftStr, rightStr, relation, questionStr) {
  return {
    group: 5,
    displayGroupName: "Điền dấu",

    // để UI so sánh dùng ô xanh – tím
    questionParts: {
      left: leftStr,
      right: rightStr,
    },

    // question đầy đủ (lưu lịch sử)
    question: questionStr,
    answer: relation,
    answerType: "symbol",
    options: ["<", "=", ">"],
  };
}

// EASY: so sánh 2 số a ? b
function generateSignEasy(maxRange) {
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

// HARD: so sánh 2 BIỂU THỨC (a ± b) ? (c ± d)
function generateSignHard(maxRange) {
  const ops = ["+", "-"];

  // hàm sinh 1 biểu thức a ± b trong phạm vi
  function genExpr() {
    const op = ops[randomInt(0, ops.length - 1)];
    let a, b, value, text;

    if (op === "+") {
      a = randomInt(0, maxRange);
      b = (a === maxRange) ? 0 : randomInt(0, maxRange - a);
      value = a + b;
      text = `${a} + ${b}`;
    } else {
      a = randomInt(0, maxRange);
      b = randomInt(0, a);
      value = a - b;
      text = `${a} - ${b}`;
    }
    return { value, text };
  }

  const leftExpr = genExpr();
  const rightExpr = genExpr();

  let relation;
  if (leftExpr.value < rightExpr.value) relation = "<";
  else if (leftExpr.value > rightExpr.value) relation = ">";
  else relation = "=";

  const leftStr = leftExpr.text;
  const rightStr = rightExpr.text;
  const questionStr = `${leftStr} ? ${rightStr}`;

  return buildResultObject(leftStr, rightStr, relation, questionStr);
}

// Hàm public
function generateSignProblem(maxRange, difficulty) {
  if (difficulty === "HARD") {
    return generateSignHard(maxRange);
  }
  return generateSignEasy(maxRange);
}
