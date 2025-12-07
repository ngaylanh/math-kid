// src/groups/group8_match.js


console.log("group8_match.js ĐÃ LOAD");

// Tạo 1 phép tính đơn (a ± b) trong phạm vi
function genSimpleExpr(maxRange) {
  const isPlus = Math.random() < 0.5;
  let a, b, value, text;

  if (isPlus) {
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

// Tạo 1 phép tính 2 bước (a ± b ± c) trong phạm vi
function genTwoStepExpr(maxRange) {
  const ops = ["+", "-"];

  while (true) {
    const a = randomInt(0, maxRange);
    const op1 = ops[randomInt(0, ops.length - 1)];

    let b;
    if (op1 === "+") {
      if (a === maxRange) continue;
      b = randomInt(0, maxRange - a);
    } else {
      b = randomInt(0, a);
    }
    const step1 = op1 === "+" ? a + b : a - b;

    const op2 = ops[randomInt(0, ops.length - 1)];
    let c;
    if (op2 === "+") {
      if (step1 === maxRange) continue;
      c = randomInt(0, maxRange - step1);
    } else {
      c = randomInt(0, step1);
    }

    const result = op2 === "+" ? step1 + c : step1 - c;
    if (result < 0 || result > maxRange) continue;

    const text = `${a} ${op1} ${b} ${op2} ${c}`;
    return { value: result, text };
  }
}

// EASY: kết quả R, cho các phép tính đơn a ± b, 1 đúng + vài sai
function generateMatchEasy(maxRange) {
  // Tạo 1 phép tính đúng
  const correct = genSimpleExpr(maxRange);
  const target = correct.value;

  // Tạo vài phép tính sai
  const choices = new Set();
  choices.add(correct.text);

  while (choices.size < 4) {
    const expr = genSimpleExpr(maxRange);
    if (expr.value === target) continue; // tránh trùng kết quả
    choices.add(expr.text);
  }

  const options = Array.from(choices);
  // trộn
  for (let i = options.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [options[i], options[j]] = [options[j], options[i]];
  }

  return {
    group: 8,
    displayGroupName: "Chọn phép tính",
    answerType: "symbol", // dùng chung kiểu STRING

    // câu hỏi: cho sẵn kết quả
    question: `Chọn phép tính có kết quả ${target}`,
    answer: correct.text,
    options,
  };
}

// HARD: có thể dùng phép tính 2 bước cho câu đúng
function generateMatchHard(maxRange) {
  // Một phép tính 2 bước làm đáp án đúng
  const correct = genTwoStepExpr(maxRange);
  const target = correct.value;

  const choices = new Set();
  choices.add(correct.text);

  while (choices.size < 4) {
    // xen kẽ phép đơn & 2 bước cho đáp án sai
    const useTwoStep = Math.random() < 0.4;
    const expr = useTwoStep
      ? genTwoStepExpr(maxRange)
      : genSimpleExpr(maxRange);

    if (expr.value === target) continue;
    choices.add(expr.text);
  }

  const options = Array.from(choices);
  for (let i = options.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [options[i], options[j]] = [options[j], options[i]];
  }

  return {
    group: 8,
    displayGroupName: "Chọn phép tính",
    answerType: "symbol",

    question: `Chọn phép tính có kết quả ${target}`,
    answer: correct.text,
    options,
  };
}

// Hàm public
 function generateMatchProblem(maxRange, difficulty) {
  if (difficulty === "HARD") {
    return generateMatchHard(maxRange);
  }
  return generateMatchEasy(maxRange);
}
