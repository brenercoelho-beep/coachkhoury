import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createGymSearch, gymAddress, parseGymBase, type Gym } from "./gym-search.ts";

const gym = (id: string, nome: string, bairro: string, cidade = "Goiânia", distanciaKm: number | null = 4.2): Gym => ({
  id,
  nome,
  bairro,
  cidade,
  lat: -16.7,
  lng: -49.3,
  fonte: "teste",
  distanciaKm,
});

const base = [
  gym("1", "BlueFit", "Jardim Europa"),
  gym("2", "Bodytech", "Setor Marista"),
  gym("3", "Academia Thor Fitness", "Parque das Nações"),
  gym("4", "Uhull Academia", "Setor Cristina", "Trindade", null),
  gym("5", "Academia Skyfit Nova era", "Cidade Satélite São Luiz", "Aparecida de Goiânia"),
];
const search = createGymSearch(base);
const names = (query: string) => search(query).map((item) => item.nome);

describe("createGymSearch", () => {
  it("ignora maiúsculas e acentos", () => {
    assert.equal(names("BLUEFIT")[0], "BlueFit");
    assert.equal(names("academia skyfit nova era")[0], "Academia Skyfit Nova era");
    assert.ok(names("satelite sao luiz").includes("Academia Skyfit Nova era"));
  });

  it("tolera pequenos erros de digitação", () => {
    assert.equal(names("blufit")[0], "BlueFit");
    assert.equal(names("bodytec")[0], "Bodytech");
  });

  it("acha por parte do nome e pelo bairro", () => {
    assert.ok(names("thor").includes("Academia Thor Fitness"));
    assert.equal(names("marista")[0], "Bodytech");
  });

  it("academia inexistente ou termo curto: nenhum resultado", () => {
    assert.deepEqual(names("Academia Inexistente XYZ 123"), []);
    assert.deepEqual(names("q"), []);
    assert.deepEqual(names("   "), []);
  });

  it("no máximo 5 resultados", () => {
    const many = createGymSearch(Array.from({ length: 12 }, (_, index) => gym(String(index), `Academia ${index}`, "Centro")));
    assert.equal(many("academia").length, 5);
  });
});

describe("parseGymBase", () => {
  it("descarta itens incompletos ou com distância inválida e aceita distância nula", () => {
    const parsed = parseGymBase({
      academias: [base[0], base[3], { id: "x", nome: "Sem coordenadas", cidade: "Goiânia" }, { ...base[1], distanciaKm: -1 }],
    });
    assert.deepEqual(parsed.map((item) => item.id), ["1", "4"]);
    assert.deepEqual(parseGymBase(null), []);
  });

  it("endereço curto com as partes conhecidas", () => {
    assert.equal(gymAddress({ bairro: "Setor Marista", cidade: "Goiânia" }), "Setor Marista · Goiânia");
    assert.equal(gymAddress({ bairro: "", cidade: "Trindade" }), "Trindade");
  });
});
