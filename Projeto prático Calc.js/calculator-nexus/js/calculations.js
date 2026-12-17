const OPERATIONS = Object.freeze({
  add: (left, right) => left + right,
  subtract: (left, right) => left - right,
  multiply: (left, right) => left * right,
  divide: (left, right) => {
    if (right === 0) {
      throw new RangeError("Não é possível dividir por zero.");
    }
    return left / right;
  }
});

export const OPERATOR_SYMBOLS = Object.freeze({
  add: "+",
  subtract: "−",
  multiply: "×",
  divide: "÷"
});

export function calculateOperation(left, operator, right) {
  if (!Object.prototype.hasOwnProperty.call(OPERATIONS, operator) || !Number.isFinite(left) || !Number.isFinite(right)) {
    throw new TypeError("Operação ou valor inválido.");
  }
  const result = OPERATIONS[operator](left, right);
  if (!Number.isFinite(result)) {
    throw new RangeError("O resultado está fora do intervalo permitido.");
  }
  return Number(result.toPrecision(12));
}
