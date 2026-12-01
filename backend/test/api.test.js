import "./setup.js";
import { after, before, beforeEach, describe, test } from "node:test";
import assert from "node:assert/strict";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import config from "../src/config.js";
import { createApp } from "../src/app.js";
import Form from "../src/models/Form.js";
import Submission from "../src/models/Submission.js";
import AllowedEmail from "../src/models/AllowedEmail.js";

// Token falso: "<correo>" o "<correo>|unverified".
const verifyIdToken = async (token) => {
  if (token === "bad") throw new Error("firma inválida");
  const [email, flag] = token.split("|");
  return { email, emailVerified: flag !== "unverified", name: email };
};

let mongo;
let captchaResult = true;
const app = createApp({ config, verifyIdToken, verifyCaptcha: async () => captchaResult });

async function login(email) {
  const agent = request.agent(app);
  await agent.post("/auth/session").set("X-Requested-With", "test").send({ idToken: email }).expect(200);
  return agent;
}

const questions = [
  { questionText: "Nombre", questionType: "text", required: true, options: [] },
  { questionText: "Color", questionType: "radio", options: [{ optionText: "Rojo" }, { optionText: "Azul" }] },
  { questionText: "Frutas", questionType: "checkbox", options: [{ optionText: "Uva" }, { optionText: "Pera" }] },
];

async function createForm(agent, id, overrides = {}) {
  const res = await agent
    .put(`/forms/${id}`)
    .set("X-Requested-With", "test")
    .send({ name: "Encuesta", description: "Desc", isEncrypted: true, questions, ...overrides })
    .expect(201);
  return res.body.form;
}

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all([Form.syncIndexes(), Submission.syncIndexes(), AllowedEmail.syncIndexes()]);
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  captchaResult = true;
  await Promise.all([Form.deleteMany(), Submission.deleteMany(), AllowedEmail.deleteMany()]);
});

describe("autenticación", () => {
  test("acepta dominios institucionales y subdominios", async () => {
    await login("ana@unam.mx");
    await login("beto@comunidad.unam.mx");
  });

  test("rechaza correos externos que no están en la lista", async () => {
    await request(app).post("/auth/session").set("X-Requested-With", "t").send({ idToken: "x@gmail.com" }).expect(403);
    await request(app).post("/auth/session").set("X-Requested-With", "t").send({ idToken: "x@unam.mx.evil.com" }).expect(403);
  });

  test("acepta correos externos en la lista de permitidos", async () => {
    await AllowedEmail.create({ email: "invitado@gmail.com" });
    await login("Invitado@Gmail.com");
  });

  test("rechaza tokens inválidos y correos sin verificar", async () => {
    await request(app).post("/auth/session").set("X-Requested-With", "t").send({ idToken: "bad" }).expect(401);
    await request(app).post("/auth/session").set("X-Requested-With", "t").send({ idToken: "a@unam.mx|unverified" }).expect(403);
  });

  test("las rutas privadas exigen sesión y encabezado anti-CSRF", async () => {
    await request(app).get("/forms").expect(401);
    const agent = await login("ana@unam.mx");
    await agent.put("/forms/abc").send({ questions: [] }).expect(403);
  });

  test("/auth/me y logout", async () => {
    const agent = await login("admin@unam.mx");
    const me = await agent.get("/auth/me").expect(200);
    assert.equal(me.body.user.admin, true);
    await agent.post("/auth/logout").set("X-Requested-With", "t").expect(204);
    await agent.get("/auth/me").expect(401);
  });
});

describe("formularios", () => {
  test("crear, listar, leer y actualizar", async () => {
    const agent = await login("ana@unam.mx");
    const form = await createForm(agent, "form-1");
    assert.equal(form.owner, "ana@unam.mx");
    assert.equal(form.enabled, false);
    assert.ok(form.questions.every((q) => q.id), "cada pregunta tiene id");

    const list = await agent.get("/forms").expect(200);
    assert.equal(list.body.forms.length, 1);
    assert.equal(list.body.forms[0].responseCount, 0);

    const updated = await agent
      .put("/forms/form-1")
      .set("X-Requested-With", "t")
      .send({ ...form, name: "Nuevo nombre" })
      .expect(200);
    assert.equal(updated.body.form.name, "Nuevo nombre");
    assert.deepEqual(
      updated.body.form.questions.map((q) => q.id),
      form.questions.map((q) => q.id),
      "los ids se conservan al guardar",
    );
  });

  test("nadie puede leer, editar, borrar ni ver respuestas de formularios ajenos", async () => {
    const ana = await login("ana@unam.mx");
    await createForm(ana, "form-ana");
    const beto = await login("beto@unam.mx");

    await beto.get("/forms/form-ana").expect(403);
    await beto.put("/forms/form-ana").set("X-Requested-With", "t").send({ questions: [] }).expect(403);
    await beto.delete("/forms/form-ana").set("X-Requested-With", "t").expect(403);
    await beto.patch("/forms/form-ana/status").set("X-Requested-With", "t").send({ enabled: true }).expect(403);
    await beto.get("/forms/form-ana/responses").expect(403);
    await beto.post("/forms/form-ana/duplicate").set("X-Requested-With", "t").expect(403);
    const list = await beto.get("/forms").expect(200);
    assert.equal(list.body.forms.length, 0);
  });

  test("duplicar y borrar (también borra sus respuestas)", async () => {
    const agent = await login("ana@unam.mx");
    await createForm(agent, "form-1");
    const dup = await agent.post("/forms/form-1/duplicate").set("X-Requested-With", "t").expect(201);
    assert.equal(dup.body.form.name, "Encuesta (copia)");
    assert.notEqual(dup.body.form.id, "form-1");

    await Submission.create({ formId: "form-1", encrypted: false, answers: [] });
    await agent.delete("/forms/form-1").set("X-Requested-With", "t").expect(204);
    assert.equal(await Submission.countDocuments({ formId: "form-1" }), 0);
    await agent.get("/forms/form-1").expect(404);
  });

  test("rechaza ids y datos inválidos", async () => {
    const agent = await login("ana@unam.mx");
    await agent.get("/forms/$where").expect(400);
    await agent
      .put("/forms/f2")
      .set("X-Requested-With", "t")
      .send({ questions: [{ questionType: "script" }] })
      .expect(400);
  });
});

describe("respuestas públicas", () => {
  async function setup({ isEncrypted = true } = {}) {
    const agent = await login("ana@unam.mx");
    const form = await createForm(agent, "form-1", { isEncrypted });
    return { agent, form, ids: form.questions.map((q) => q.id) };
  }

  test("un formulario deshabilitado no muestra preguntas ni acepta respuestas", async () => {
    const { form, ids } = await setup();
    const res = await request(app).get(`/public/forms/${form.publicId}`).expect(200);
    assert.equal(res.body.form.enabled, false);
    assert.deepEqual(res.body.form.questions, []);
    await request(app)
      .post(`/public/forms/${form.publicId}/responses`)
      .set("X-Requested-With", "t")
      .send({ answers: { [ids[0]]: "Ana" } })
      .expect(403);
  });

  test("responder, cifrar en el servidor y ver/descargar las respuestas", async () => {
    const { agent, form, ids } = await setup();
    await agent.patch("/forms/form-1/status").set("X-Requested-With", "t").send({ enabled: true }).expect(200);

    const pub = await request(app).get(`/public/forms/${form.publicId}`).expect(200);
    assert.equal(pub.body.form.questions.length, 3);
    assert.equal(pub.body.form.questions[0].answerkey, undefined);

    await request(app)
      .post(`/public/forms/${form.publicId}/responses`)
      .set("X-Requested-With", "t")
      .send({ answers: { [ids[0]]: "Ana, con coma", [ids[1]]: "Azul", [ids[2]]: ["Uva", "Pera"] }, captchaToken: "ok" })
      .expect(201);

    const stored = await Submission.findOne().lean();
    assert.equal(stored.encrypted, true);
    assert.equal(stored.answers, undefined);
    assert.ok(!stored.ciphertext.includes("Ana"), "el texto no queda en claro en la base");

    const res = await agent.get("/forms/form-1/responses").expect(200);
    assert.equal(res.body.submissions.length, 1);
    const values = res.body.submissions[0].values;
    assert.equal(values[`id:${ids[0]}`], "Ana, con coma");
    assert.equal(values[`id:${ids[2]}`], "Uva, Pera");

    const xlsx = await agent.get("/forms/form-1/responses.xlsx").buffer(true).expect(200);
    assert.match(xlsx.headers["content-type"], /spreadsheetml/);
  });

  test("valida obligatorias, opciones y captcha", async () => {
    const { agent, form, ids } = await setup({ isEncrypted: false });
    await agent.patch("/forms/form-1/status").set("X-Requested-With", "t").send({ enabled: true });
    const post = (body) =>
      request(app).post(`/public/forms/${form.publicId}/responses`).set("X-Requested-With", "t").send(body);

    await post({ answers: { [ids[1]]: "Rojo" } }).expect(400); // falta "Nombre"
    await post({ answers: { [ids[0]]: "Ana", [ids[1]]: "Verde" } }).expect(400);
    await post({ answers: { [ids[0]]: "Ana", [ids[2]]: ["Mango"] } }).expect(400);

    captchaResult = false;
    await post({ answers: { [ids[0]]: "Ana" } }).expect(400);
    captchaResult = true;
    await post({ answers: { [ids[0]]: "Ana" }, captchaToken: null }).expect(201);

    const stored = await Submission.findOne().lean();
    assert.equal(stored.encrypted, false);
    assert.equal(stored.answers[0].value, "Ana");
  });

  test("las respuestas concurrentes no se pierden", async () => {
    const { agent, form, ids } = await setup();
    await agent.patch("/forms/form-1/status").set("X-Requested-With", "t").send({ enabled: true });
    await Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        request(app)
          .post(`/public/forms/${form.publicId}/responses`)
          .set("X-Requested-With", "t")
          .send({ answers: { [ids[0]]: `Persona ${i}` } })
          .expect(201),
      ),
    );
    assert.equal(await Submission.countDocuments(), 20);
  });
});

describe("administración", () => {
  test("solo administradores gestionan la lista de permitidos", async () => {
    const ana = await login("ana@unam.mx");
    await ana.get("/admin/allowed-emails").expect(403);

    const admin = await login("admin@unam.mx");
    await admin.post("/admin/allowed-emails").set("X-Requested-With", "t").send({ email: "Nuevo@Gmail.com" }).expect(201);
    const list = await admin.get("/admin/allowed-emails").expect(200);
    assert.deepEqual(list.body.items.map((i) => i.email), ["nuevo@gmail.com"]);
    assert.equal(list.body.items[0].addedBy, "admin@unam.mx");
    assert.ok(list.body.domains.includes("unam.mx"));
    assert.ok(list.body.admins.includes("admin@unam.mx"));
    await admin.delete("/admin/allowed-emails/nuevo@gmail.com").set("X-Requested-With", "t").expect(204);
  });

  test("no se agregan correos institucionales: ya tienen acceso", async () => {
    const admin = await login("admin@unam.mx");
    const res = await admin
      .post("/admin/allowed-emails")
      .set("X-Requested-With", "t")
      .send({ email: "alguien@comunidad.unam.mx" })
      .expect(400);
    assert.match(res.body.error, /institucional/);
  });
});
