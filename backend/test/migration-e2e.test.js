import "./setup.js";
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import CryptoJS from "crypto-js";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import config from "../src/config.js";
import { createApp } from "../src/app.js";
import AllowedEmail from "../src/models/AllowedEmail.js";
import { migrate } from "../scripts/migrate-v2.js";

const legacy = (v) => CryptoJS.AES.encrypt(JSON.stringify(v), config.LEGACY_ENCRYPT_KEY).toString();
const app = createApp({
  config,
  verifyIdToken: async (email) => ({ email, emailVerified: true }),
  verifyCaptcha: null,
});

let mongo;
before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  const db = mongoose.connection.db;

  // Datos con el formato de la versión anterior.
  await db.collection("forms").insertMany([
    {
      email: "Xavier@Comunidad.UNAM.mx",
      IdPregunta: "f1",
      document_name: "Encuesta",
      isEncrypted: true,
      questions: [
        { questionText: "Comida", questionType: "radio", options: [{ optionText: "Pizza" }, { optionText: "Elote" }] },
        { questionText: "Extras", questionType: "checkbox", options: [{ optionText: "Uva" }, { optionText: "Pera" }] },
      ],
    },
    { email: "externo@gmail.com", IdPregunta: "f2", document_name: "Otra", questions: [] },
  ]);
  await db.collection("allaccesses").insertMany([
    { email: "xavier@comunidad.unam.mx", gid: "gid-1", IdPregunta: "f1", enable: true, isEncrypted: true, IdRespuesta: "r" },
  ]);
  await db.collection("responses").insertMany([
    {
      gid: "gid-1",
      doc_name: "Encuesta",
      responses: [
        { Comida: legacy("Pizza"), Extras: legacy(" ,Uva,Pera") },
        { Comida: legacy("Elote"), Extras: legacy("") },
      ],
      columns: [],
    },
    { gid: "huerfano", doc_name: "x", responses: [{ A: "b" }], columns: [] },
  ]);
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test("migración completa: simulación, aplicación, idempotencia y lectura por la API", async () => {
  const quiet = () => {};

  const dry = await migrate({ log: quiet });
  assert.equal(dry.applied, false);
  assert.equal(dry.created, 2);
  assert.equal(await mongoose.connection.db.collection("submissions").countDocuments(), 0, "la simulación no escribe");

  const run = await migrate({ apply: true, allowExternal: true, log: quiet });
  assert.deepEqual(run, { applied: true, created: 2, errors: [] });

  const again = await migrate({ apply: true, log: quiet });
  assert.equal(again.created, 0, "no duplica al ejecutarse de nuevo");

  assert.ok(await AllowedEmail.exists({ email: "externo@gmail.com" }));
  const legacyResponses = await mongoose.connection.db.collection("responses").countDocuments();
  assert.equal(legacyResponses, 2, "los datos anteriores quedan como respaldo");

  // El dueño entra con su correo y ve las respuestas ya descifradas.
  const agent = request.agent(app);
  await agent.post("/auth/session").set("X-Requested-With", "t").send({ idToken: "xavier@comunidad.unam.mx" }).expect(200);

  const form = (await agent.get("/forms/f1").expect(200)).body.form;
  assert.equal(form.publicId, "gid-1", "el enlace público anterior sigue funcionando");
  assert.equal(form.enabled, true);

  const res = await agent.get("/forms/f1/responses").expect(200);
  const [q1, q2] = form.questions.map((q) => `id:${q.id}`);
  assert.deepEqual(
    res.body.submissions.map((s) => s.values),
    [
      { [q1]: "Pizza", [q2]: "Uva, Pera" },
      { [q1]: "Elote", [q2]: "" },
    ],
  );

  const stored = await mongoose.connection.db.collection("submissions").findOne();
  assert.equal(stored.encrypted, true);
  assert.match(stored.ciphertext, /^v1\./);
});
