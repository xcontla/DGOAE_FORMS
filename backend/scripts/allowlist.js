/**
 * Administra la lista de correos externos permitidos.
 *
 *   npm run allowlist -- list
 *   npm run allowlist -- add correo@gmail.com "Nota opcional"
 *   npm run allowlist -- remove correo@gmail.com
 */
import config from "../src/config.js";
import { connectDB, disconnectDB } from "../src/db.js";
import AllowedEmail from "../src/models/AllowedEmail.js";

const [command, rawEmail, note = ""] = process.argv.slice(2);
const email = rawEmail?.trim().toLowerCase();

await connectDB(config.MONGO_URI);
try {
  switch (command) {
    case "list": {
      const items = await AllowedEmail.find().sort({ email: 1 }).lean();
      if (items.length === 0) console.log("La lista está vacía.");
      items.forEach((i) => console.log(`${i.email}\t${i.note ?? ""}`));
      break;
    }
    case "add":
      if (!email?.includes("@")) throw new Error("Indica un correo válido");
      await AllowedEmail.updateOne(
        { email },
        { $set: { note }, $setOnInsert: { addedBy: "cli" } },
        { upsert: true },
      );
      console.log(`Agregado: ${email}`);
      break;
    case "remove":
      if (!email) throw new Error("Indica el correo a quitar");
      await AllowedEmail.deleteOne({ email });
      console.log(`Quitado: ${email}`);
      break;
    default:
      console.log("Uso: npm run allowlist -- list | add <correo> [nota] | remove <correo>");
      process.exitCode = 1;
  }
} finally {
  await disconnectDB();
}
