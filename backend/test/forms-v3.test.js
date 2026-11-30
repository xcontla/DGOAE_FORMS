import "./setup.js";
import { after, before, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import config from "../src/config.js";
import { createApp } from "../src/app.js";
import Form from "../src/models/Form.js";
import Image from "../src/models/Image.js";
import Submission from "../src/models/Submission.js";
import { openAnswers } from "../src/forms/answers.js";

const verifyIdToken = async (email) => ({ email, emailVerified: true, name: email });
const app = createApp({ config, verifyIdToken, verifyCaptcha: async () => true });
let mongo;

const PNG = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.alloc(32, 1),
]);

async function login(email = "ana@unam.mx") {
  const agent = request.agent(app);
  await agent.post("/auth/session").set("X-Requested-With", "t").send({ idToken: email }).expect(200);
  return agent;
}

const items = [
  { id: "nombre", questionText: "Nombre", questionType: "short", required: true },
  { id: "correo", questionText: "Correo", questionType: "email" },
  {
    id: "estudiante",
    questionText: "¿Eres estudiante?",
    questionType: "radio",
    required: true,
    branching: true,
    options: [
      { optionText: "Sí", goTo: "sec-est" },
      { optionText: "No", goTo: "sec-otro" },
    ],
  },
  { id: "sec-est", questionText: "Estudiantes", questionType: "section", goTo: "submit" },
  {
    id: "plantel",
    questionText: "Plantel",
    questionType: "dropdown",
    required: true,
    options: [{ optionText: "CCH Sur" }, { optionText: "ENP 6" }],
  },
  {
    id: "temas",
    questionText: "Temas",
    questionType: "checkbox",
    allowOther: true,
    options: [{ optionText: "Becas" }],
  },
  { id: "satisf", questionText: "Satisfacción", questionType: "scale", scaleMin: 1, scaleMax: 5 },
  {
    id: "likert",
    questionText: "Opina",
    questionType: "grid",
    required: true,
    rows: [{ text: "Clases" }, { text: "Tutorías" }],
    options: [{ optionText: "Bien" }, { optionText: "Mal" }],
  },
  { id: "sec-otro", questionText: "Otros", questionType: "section" },
  { id: "ocupacion", questionText: "Ocupación", questionType: "short", required: true },
];

async function publishedForm(agent) {
  const put = await agent
    .put("/forms/f1")
    .set("X-Requested-With", "t")
    .send({ name: "V3", isEncrypted: true, questions: items })
    .expect(201);
  await agent.patch("/forms/f1/status").set("X-Requested-With", "t").send({ enabled: true }).expect(200);
  return put.body.form;
}

const submit = (form, answers) =>
  request(app).post(`/public/forms/${form.publicId}/responses`).set("X-Requested-With", "t").send({ answers });

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});
beforeEach(async () => {
  await Promise.all([Form.deleteMany(), Submission.deleteMany(), Image.deleteMany()]);
});

describe("tipos nuevos, secciones y saltos", () => {
  test("el formulario público incluye secciones, saltos y configuración", async () => {
    const agent = await login();
    const form = await publishedForm(agent);
    const res = await request(app).get(`/public/forms/${form.publicId}`).expect(200);
    const byId = Object.fromEntries(res.body.form.questions.map((q) => [q.id, q]));
    assert.equal(byId["sec-est"].questionType, "section");
    assert.equal(byId["sec-est"].goTo, "submit");
    assert.equal(byId.estudiante.options[1].goTo, "sec-otro");
    assert.deepEqual(byId.likert.rows, [{ text: "Clases" }, { text: "Tutorías" }]);
    assert.equal(byId.satisf.scaleMax, 5);
    assert.deepEqual(byId.correo.options, []);
  });

  test("solo exige y guarda las preguntas del recorrido", async () => {
    const agent = await login();
    const form = await publishedForm(agent);

    // Rama "No": no se piden plantel ni cuadrícula; lo que llegue de otra rama se descarta.
    await submit(form, { nombre: "Ana", estudiante: "No", ocupacion: "Docente", plantel: "CCH Sur" }).expect(201);
    // Rama "Sí": falta la cuadrícula completa.
    const missing = await submit(form, {
      nombre: "Beto",
      estudiante: "Sí",
      plantel: "ENP 6",
      likert: { Clases: "Bien" },
    }).expect(400);
    assert.match(missing.body.error, /Opina/);

    await submit(form, {
      nombre: "Beto",
      correo: "beto@unam.mx",
      estudiante: "Sí",
      plantel: "ENP 6",
      temas: ["Becas", "Deportes"],
      satisf: "4",
      likert: { Clases: "Bien", Tutorías: "Mal" },
    }).expect(201);

    const docs = await Submission.find().sort({ createdAt: 1 });
    const [first, second] = docs.map((d) => openAnswers(d, config.ENCRYPTION_KEY));
    assert.deepEqual(
      first.map((a) => a.questionId),
      ["nombre", "correo", "estudiante", "ocupacion"],
    );
    const values = Object.fromEntries(second.map((a) => [a.questionId, a.value]));
    assert.deepEqual(values.temas, ["Becas", "Deportes"]);
    assert.deepEqual(values.likert, { Clases: "Bien", Tutorías: "Mal" });
    assert.equal(values.ocupacion, undefined);

    const table = await agent.get("/forms/f1/responses").expect(200);
    const headers = table.body.columns.map((c) => c.header);
    assert.ok(headers.includes("Opina [Clases]"));
    assert.ok(!headers.includes("Estudiantes"));
    const row = table.body.submissions[1].values;
    assert.equal(row[table.body.columns.find((c) => c.header === "Opina [Tutorías]").key], "Mal");
    assert.equal(row["id:temas"], "Becas, Deportes");

    await agent.get("/forms/f1/responses.xlsx").buffer(true).expect(200);
  });

  test("rechaza formatos y opciones inválidas", async () => {
    const agent = await login();
    const form = await publishedForm(agent);
    const base = { nombre: "Ana", estudiante: "Sí", plantel: "ENP 6", likert: { Clases: "Bien", Tutorías: "Bien" } };
    await submit(form, { ...base, correo: "no-es-correo" }).expect(400);
    await submit(form, { ...base, satisf: "9" }).expect(400);
    await submit(form, { ...base, plantel: "Otro plantel" }).expect(400);
    await submit(form, { ...base, likert: { Clases: "Excelente", Tutorías: "Bien" } }).expect(400);
    await submit(form, { ...base, estudiante: "Tal vez" }).expect(400);
    await submit(form, base).expect(201);
  });
});

describe("imágenes", () => {
  test("sube, sirve y valida el formato", async () => {
    const agent = await login();
    await publishedForm(agent);

    const up = await agent
      .post("/forms/f1/images")
      .set("X-Requested-With", "t")
      .set("Content-Type", "image/png")
      .send(PNG)
      .expect(201);
    const { id } = up.body.image;

    const img = await request(app).get(`/public/images/${id}`).buffer(true).expect(200);
    assert.equal(img.headers["content-type"], "image/png");
    assert.ok(Buffer.from(img.body).equals(PNG));

    // Un SVG (o cualquier cosa que no sea mapa de bits) se rechaza aunque diga ser imagen.
    await agent
      .post("/forms/f1/images")
      .set("X-Requested-With", "t")
      .set("Content-Type", "image/svg+xml")
      .send(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'))
      .expect(400);
    await agent
      .post("/forms/f1/images")
      .set("X-Requested-With", "t")
      .set("Content-Type", "image/png")
      .send(Buffer.alloc(3 * 1024 * 1024))
      .expect(413);
  });

  test("solo el dueño sube imágenes a su formulario", async () => {
    const ana = await login();
    await publishedForm(ana);
    const beto = await login("beto@unam.mx");
    await beto
      .post("/forms/f1/images")
      .set("X-Requested-With", "t")
      .set("Content-Type", "image/png")
      .send(PNG)
      .expect(403);
    await request(app).post("/forms/f1/images").set("X-Requested-With", "t").set("Content-Type", "image/png").send(PNG).expect(401);
  });

  test("al borrar un formulario se borran sus imágenes antiguas sin uso", async () => {
    const agent = await login();
    await publishedForm(agent);
    const old = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    await Image.create([
      { _id: "usada", owner: "ana@unam.mx", contentType: "image/png", size: 1, data: PNG, createdAt: old },
      { _id: "huerfana", owner: "ana@unam.mx", contentType: "image/png", size: 1, data: PNG, createdAt: old },
      { _id: "reciente", owner: "ana@unam.mx", contentType: "image/png", size: 1, data: PNG },
    ]);
    await agent
      .put("/forms/f2")
      .set("X-Requested-With", "t")
      .send({ name: "Con imagen", questions: [{ questionText: "Mira", questionType: "short", image: { id: "usada", alt: "Un mapa" } }] })
      .expect(201);
    await agent.patch("/forms/f1/status").set("X-Requested-With", "t").send({ enabled: false });
    await agent.delete("/forms/f1").set("X-Requested-With", "t").expect(204);
    const left = (await Image.find({}, { _id: 1 })).map((i) => i._id).sort();
    assert.deepEqual(left, ["reciente", "usada"]);
  });
});
