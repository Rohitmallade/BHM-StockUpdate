import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient, Role } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const dbUrl = process.env.DATABASE_URL || "file:./dev.db";
const adapter = new PrismaBetterSqlite3({ url: dbUrl });
const prisma = new PrismaClient({ adapter });

const ADMIN_EMAIL = "rohit@bhm.de";
const ADMIN_PASSWORD = "Rohit@991ms";
const ADMIN_NAME = "Rohit Mallade";

const STORES = [
  { name: "Fil Biebelhausen", slug: "biebelhausen", storeNo: "97795", tour: 100, lager: 9215, frisch: 1201 },
  { name: "Bitburg, Cafe", slug: "bitburg-cafe", storeNo: "97850", tour: 108, lager: 9206, frisch: 3912 },
  { name: "Bitburg, Gl- Baum", slug: "bitburg-globus", storeNo: "97420", tour: 108, lager: 9140, frisch: 3714 },
  { name: "Differten", slug: "differten", storeNo: "97260", tour: 104, lager: 9211, frisch: 3872 },
  { name: "Elm", slug: "elm", storeNo: "97305", tour: 109, lager: 9167, frisch: 3767 },
  { name: "Homburg, Gl. Baum", slug: "homburg", storeNo: "97220", tour: 109, lager: 9108, frisch: 3870 },
  { name: "Idar-Oberstein, Gl-Baum", slug: "idar-oberstein", storeNo: "97445", tour: 105, lager: 9144, frisch: 3723 },
  { name: "Irrel", slug: "irrel", storeNo: "97815", tour: 107, lager: 9201, frisch: 3902 },
  { name: "Konz-Könen, E-center", slug: "konz-koenen", storeNo: "97280", tour: 108, lager: 9113, frisch: 1655 },
  { name: "Saarbrücken, Saarterrassen", slug: "saarbruecken", storeNo: "97240", tour: 104, lager: 9149, frisch: 3733 },
  { name: "Saarburg EDEKA", slug: "saarburg", storeNo: "97435", tour: 108, lager: 9195, frisch: 3864 },
  { name: "Saarlouis, Silberherzstr.", slug: "saarlouis", storeNo: "97320", tour: 104, lager: 9191, frisch: 3859 },
  { name: "Saarwellingen, EDEKA", slug: "saarwellingen", storeNo: "97235", tour: 109, lager: 9193, frisch: 3861 },
  { name: "Schweich", slug: "schweich", storeNo: "97205", tour: 108, lager: 9102, frisch: 1613 },
  { name: "St. Wendel, Gl. Baum.", slug: "st-wendel", storeNo: "97340", tour: 105, lager: 9122, frisch: 1686 },
  { name: "Trier, Alle C. - Unten", slug: "trier-alle-center", storeNo: "97390", tour: 103, lager: 9137, frisch: 3708 },
  { name: "Trier, Brotstr. Neises", slug: "trier-brotstr", storeNo: "97830", tour: 103, lager: 9204, frisch: 3908 },
  { name: "Trier, E-C. Trier West", slug: "trier-west", storeNo: "97265", tour: 103, lager: 9110, frisch: 1647 },
  { name: "Trier, Feyen", slug: "trier-feyen", storeNo: "97230", tour: 103, lager: 9192, frisch: 3862 },
  { name: "Trier, Fleishstr.", slug: "trier-fleischstr", storeNo: "97215", tour: 103, lager: 9104, frisch: 1635 },
  { name: "Trier, Globus Baum.", slug: "trier-globus", storeNo: "97395", tour: 103, lager: 9138, frisch: 3710 },
  { name: "Trier, Simeonstr.", slug: "trier-simeon", storeNo: "97295", tour: 103, lager: 9115, frisch: 1661 },
  { name: "Trier, Tarforst", slug: "trier-tarforst", storeNo: "97360", tour: 108, lager: 9126, frisch: 1688 },
  { name: "Trier, Verteilerkreis", slug: "trier-verteiler", storeNo: "97705", tour: 103, lager: 9178, frisch: 3795 },
  { name: "Völklingen, Gl. Baumarkt", slug: "voelklingen", storeNo: "97325", tour: 104, lager: 9119, frisch: 1678 },
  { name: "Wittlich", slug: "wittlich", storeNo: "97315", tour: 108, lager: 9118, frisch: 1671 },
  { name: "Zweibrücken, Gl. Baumarkt", slug: "zweibruecken", storeNo: "97770", tour: 109, lager: 9196, frisch: 3866 },
];

function storeEmail(slug: string) {
  return `${slug}@bhm.de`;
}

function storePassword(storeNo: string) {
  return `Bhm-${storeNo}!`;
}

const PRODUCTS: { category: string; names: string[] }[] = [
  {
    category: "Brötchen",
    names: [
      "Körnli",
      "Elsäßer Brötchen",
      "Mini Ciabatta",
      "Premium Baguettebrötchen",
      "Premium Weckchen bemehlt",
      "Rautenbrötchen",
      "Saaten-Baguettebrötchen",
      "Schnittbrötchen",
      "Vollkornbrötchen",
    ],
  },
  {
    category: "Croissant",
    names: [
      "Croissant",
      "Croissant mit Schoko und pudding",
      "Butter-Croissant",
      "Schoko-Croissant",
    ],
  },
  {
    category: "Laugengebäck",
    names: ["Laugenbrezel", "Laugenstangen"],
  },
  {
    category: "Baguette",
    names: ["Flûte, 250g", "Puro, 300g", "Partystange, 270g", "Wurzelbrot, 300g"],
  },
  {
    category: "Feinback - fertig gebacken",
    names: [
      "Donut Schoko",
      "Donut Vanille",
      "Donut Pinky",
      "Muffin Vanille",
      "Blaubeer Muffin",
      "Nussecken",
    ],
  },
  {
    category: "Kuchen - Sortiment",
    names: [
      "Brookie",
      "Karamell Tartelette",
      "Mango-Passionsfrucht-Cheesecake",
      "Himbeer Cheesecake klein",
      "Kirsch Tarte",
      "Zitronen Tarte",
    ],
  },
];

async function main() {
  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  await prisma.submissionItem.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.product.deleteMany();
  await prisma.store.deleteMany();

  let sortOrder = 0;
  for (const group of PRODUCTS) {
    for (const name of group.names) {
      await prisma.product.create({
        data: { name, category: group.category, sortOrder: sortOrder++ },
      });
    }
  }

  await prisma.user.create({
    data: {
      email: ADMIN_EMAIL,
      passwordHash: adminHash,
      name: ADMIN_NAME,
      role: Role.ADMIN,
    },
  });

  const credentialLines: string[] = [
    "Biebelhausener Mühle — Filial-Zugangsdaten",
    "==========================================",
    "",
    `HQ Admin: ${ADMIN_EMAIL}`,
    `Passwort: ${ADMIN_PASSWORD}`,
    "",
    "Filiale | E-Mail | Passwort",
    "--------|--------|----------",
  ];

  for (const store of STORES) {
    const email = storeEmail(store.slug);
    const password = storePassword(store.storeNo);
    const passwordHash = await bcrypt.hash(password, 10);

    const created = await prisma.store.create({ data: store });
    await prisma.user.create({
      data: {
        email,
        passwordHash,
        name: store.name,
        role: Role.STORE,
        storeId: created.id,
      },
    });

    credentialLines.push(`${store.name} | ${email} | ${password}`);
  }

  const credPath = path.join(process.cwd(), "credentials", "filiale-logins.txt");
  fs.mkdirSync(path.dirname(credPath), { recursive: true });
  fs.writeFileSync(credPath, credentialLines.join("\n"), "utf-8");

  console.log("Seeded 27 stores, 32 products.");
  console.log(`Admin: ${ADMIN_EMAIL}`);
  console.log(`Credentials saved to: ${credPath}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
