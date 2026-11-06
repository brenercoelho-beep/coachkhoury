import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calculateBmi } from "./bmi.ts";
import { estimateBodyFatNavy } from "./body-fat.ts";
import { ACTIVITY_FACTORS, estimateEnergy, mifflinStJeor } from "./energy.ts";
import { RANGES, checkAge, checkNumber } from "./input.ts";

describe("checkNumber", () => {
  it("aceita vírgula ou ponto decimal", () => {
    assert.deepEqual(checkNumber("72,5", RANGES.weightKg), { ok: true, value: 72.5 });
    assert.deepEqual(checkNumber(" 72.5 ", RANGES.weightKg), { ok: true, value: 72.5 });
  });

  it("recusa vazio, texto, negativos, milhar e notação científica", () => {
    assert.deepEqual(checkNumber("  ", RANGES.weightKg), { ok: false, error: "empty" });
    for (const text of ["abc", "-70", "1.000,5", "7e1", "70kg", "70,", ",5"]) {
      assert.deepEqual(checkNumber(text, RANGES.weightKg), { ok: false, error: "invalid" }, text);
    }
  });

  it("aplica os limites plausíveis, inclusive nas bordas", () => {
    assert.equal(checkNumber("30", RANGES.weightKg).ok, true);
    assert.equal(checkNumber("300", RANGES.weightKg).ok, true);
    assert.deepEqual(checkNumber("29,9", RANGES.weightKg), { ok: false, error: "range" });
    assert.deepEqual(checkNumber("251", RANGES.heightCm), { ok: false, error: "range" });
  });
});

describe("checkAge", () => {
  it("aceita adultos de 18 a 100 anos, só números inteiros", () => {
    assert.deepEqual(checkAge("18"), { ok: true, value: 18 });
    assert.deepEqual(checkAge("100"), { ok: true, value: 100 });
    assert.deepEqual(checkAge("30,5"), { ok: false, error: "invalid" });
  });

  it("distingue menor de idade de valor fora da faixa", () => {
    assert.deepEqual(checkAge("17"), { ok: false, error: "minor" });
    assert.deepEqual(checkAge("0"), { ok: false, error: "range" });
    assert.deepEqual(checkAge("101"), { ok: false, error: "range" });
    assert.deepEqual(checkAge(""), { ok: false, error: "empty" });
  });
});

describe("calculateBmi", () => {
  it("calcula com uma casa decimal (70 kg, 175 cm → 22,9)", () => {
    assert.deepEqual(calculateBmi(70, 175), { ok: true, value: 22.9, category: "normal" });
  });

  it("classifica pelas faixas da OMS, decidindo pelo valor exibido", () => {
    const cases: [weightKg: number, heightCm: number, value: number, category: string][] = [
      [53, 170, 18.3, "underweight"],
      [72, 170, 24.9, "normal"],
      [72.2, 170, 25, "overweight"], // 24,98 é exibido como 25,0: a faixa acompanha o número exibido
      [92, 175, 30, "obesity1"],
      [110, 175, 35.9, "obesity2"],
      [125, 175, 40.8, "obesity3"],
    ];
    for (const [weightKg, heightCm, value, category] of cases) {
      assert.deepEqual(calculateBmi(weightKg, heightCm), { ok: true, value, category }, `${weightKg} kg`);
    }
  });

  it("recusa combinações impossíveis", () => {
    assert.deepEqual(calculateBmi(300, 100), { ok: false, reason: "implausible" });
    assert.deepEqual(calculateBmi(30, 250), { ok: false, reason: "implausible" });
  });
});

describe("estimateBodyFatNavy", () => {
  it("homens: abdômen 86, pescoço 38, altura 178 → 17,2%", () => {
    assert.deepEqual(estimateBodyFatNavy({ sex: "male", heightCm: 178, neckCm: 38, waistCm: 86 }), {
      ok: true,
      percent: 17.2,
    });
  });

  it("mulheres: cintura 72, quadril 98, pescoço 33, altura 165 → 26,9%", () => {
    assert.deepEqual(
      estimateBodyFatNavy({ sex: "female", heightCm: 165, neckCm: 33, waistCm: 72, hipCm: 98 }),
      { ok: true, percent: 26.9 },
    );
  });

  it("a equação feminina exige o quadril", () => {
    assert.deepEqual(estimateBodyFatNavy({ sex: "female", heightCm: 165, neckCm: 33, waistCm: 72 }), {
      ok: false,
      reason: "hip-required",
    });
  });

  it("não inventa percentual com medidas inconsistentes", () => {
    assert.deepEqual(estimateBodyFatNavy({ sex: "male", heightCm: 178, neckCm: 45, waistCm: 45 }), {
      ok: false,
      reason: "inconsistent",
    });
    // Abdômen pouco maior que o pescoço: o resultado sai do plausível e é recusado.
    assert.deepEqual(estimateBodyFatNavy({ sex: "male", heightCm: 200, neckCm: 40, waistCm: 45 }), {
      ok: false,
      reason: "out-of-range",
    });
  });
});

describe("estimateEnergy (Mifflin–St Jeor)", () => {
  it("homem, 30 anos, 80 kg, 180 cm → basal 1780 kcal", () => {
    assert.equal(mifflinStJeor({ sex: "male", age: 30, weightKg: 80, heightCm: 180 }), 1780);
  });

  it("mulher, 25 anos, 60 kg, 165 cm → basal 1345 kcal (1345,25)", () => {
    assert.equal(mifflinStJeor({ sex: "female", age: 25, weightKg: 60, heightCm: 165 }), 1345.25);
  });

  it("aplica o fator de atividade e arredonda", () => {
    assert.deepEqual(estimateEnergy({ sex: "male", age: 30, weightKg: 80, heightCm: 180, activity: "moderate" }), {
      bmr: 1780,
      tdee: 2759,
      factor: 1.55,
    });
    assert.deepEqual(estimateEnergy({ sex: "female", age: 25, weightKg: 60, heightCm: 165, activity: "sedentary" }), {
      bmr: 1345,
      tdee: 1614,
      factor: 1.2,
    });
  });

  it("os fatores crescem do sedentário ao extremamente ativo", () => {
    const factors = Object.values(ACTIVITY_FACTORS);
    assert.deepEqual(factors, [...factors].sort((a, b) => a - b));
    assert.equal(factors[0], 1.2);
    assert.equal(factors.at(-1), 1.9);
  });
});
