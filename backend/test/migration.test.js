import "./setup.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import CryptoJS from "crypto-js";
import { convertLegacyResponse, planForms } from "../scripts/migrate-v2.js";

const legacyKey = process.env.LEGACY_ENCRYPT_KEY;
const legacy = (v) => CryptoJS.AES.encrypt(JSON.stringify(v), legacyKey).toString();

test("planForms copia gid/enable de allaccesses y asigna ids a preguntas", () => {
  const forms = [
    { _id: 1, email: "Xavier@UNAM.mx", IdPregunta: "f1", questions: [{ questionText: "A" }] },
    { _id: 2, email: "x@unam.mx", IdPregunta: "f1", questions: [] },
  ];
  const accesses = [{ IdPregunta: "f1", gid: "g1", enable: true, isEncrypted: true }];
  const { updates, duplicates } = planForms(forms, accesses);

  assert.deepEqual(duplicates, ["f1"]);
  assert.equal(updates.length, 1);
  const { set } = updates[0];
  assert.equal(set.email, "xavier@unam.mx");
  assert.equal(set.publicId, "g1");
  assert.equal(set.enabled, true);
  assert.equal(set.isEncrypted, true);
  assert.ok(set.questions[0].id);
});

test("planForms no sobrescribe publicId/enabled si ya se migró", () => {
  const forms = [{ _id: 1, email: "x@unam.mx", IdPregunta: "f1", publicId: "p", enabled: false, questions: [] }];
  const { updates } = planForms(forms, [{ IdPregunta: "f1", gid: "g1", enable: true }]);
  assert.equal(updates[0].set.publicId, undefined);
  assert.equal(updates[0].set.enabled, undefined);
});

test("convertLegacyResponse descifra, separa casillas y conserva preguntas borradas", () => {
  const questions = [
    { id: "q1", questionText: "Comida", questionType: "radio" },
    { id: "q2", questionText: "Opciones", questionType: "checkbox" },
  ];
  const response = {
    Comida: legacy("Pizza"),
    Opciones: legacy(" ,Option2,Option3"),
    "Pregunta borrada": "texto",
  };
  const { answers, hadCipher } = convertLegacyResponse(response, questions, legacyKey);

  assert.equal(hadCipher, true);
  assert.deepEqual(answers, [
    { questionId: "q1", question: "Comida", value: "Pizza" },
    { questionId: "q2", question: "Opciones", value: ["Option2", "Option3"] },
    { questionId: null, question: "Pregunta borrada", value: "texto" },
  ]);
});

test("convertLegacyResponse falla con la llave equivocada", () => {
  assert.throws(() => convertLegacyResponse({ A: legacy("x") }, [], "otra"));
});
