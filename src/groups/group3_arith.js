// src/groups/group3_arith.js


console.log("group3_arith.js ĐÃ LOAD");


// ----- EASY: 1 phép tính (a ± b = ?) -----
function generateArithEasy(maxRange) {
  const isPlus = Math.random() < 0.5;

  if (isPlus) {
    const a = randomInt(0, maxRange);
    const b = randomInt(0, maxRange - a);
    return {
      group: 3,
      question: `${a} + ${b} = ?`,
      answer: a + b,
      answerType: "number",
    };
  } else {
    const a = randomInt(0, maxRange);
    const b = randomInt(0, a);
    return {
      group: 3,
      question: `${a} - ${b} = ?`,
      answer: a - b,
      answerType: "number",
    };
  }
}

// ----- HARD: 2 phép tính (a ± b ± c = ?) -----
function generateArithHard(maxRange) {
  const ops = ["+", "-"];

  while (true) {
    const a = randomInt(0, maxRange);
    const op1 = ops[randomInt(0, 1)];

    let b;
    if (op1 === "+") {
      if (a === maxRange) continue;
      b = randomInt(0, maxRange - a);
    } else {
      b = randomInt(0, a);
    }

    const step1 = op1 === "+" ? a + b : a - b;

    const op2 = ops[randomInt(0, 1)];
    let c;
    if (op2 === "+") {
      if (step1 === maxRange) continue;
      c = randomInt(0, maxRange - step1);
    } else {
      c = randomInt(0, step1);
    }

    const result = op2 === "+" ? step1 + c : step1 - c;

    if (result < 0 || result > maxRange) continue;

    return {
      group: 3,
      question: `${a} ${op1} ${b} ${op2} ${c} = ?`,
      answer: result,
      answerType: "number",
    };
  }
}

function generateArithProblem(maxRange, difficulty) {
  if (difficulty === "HARD") {
    return generateArithHard(maxRange);
  }
  return generateArithEasy(maxRange);
}
