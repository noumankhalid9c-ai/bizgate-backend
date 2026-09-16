require(" dotenv\).config();
const connectDB = require(\./config/db\);
const Admin = require(\./models/Admin\);
const CaseStudy = require(\./models/CaseStudy\);
const Category = require(\./models/Category\);

async function ensureCategoriesFromCases() {
 const cases = await CaseStudy.find().select(\category categorySlug\);
 const map = new Map();
 for (const item of cases) {
 const name = item.category || \General\;
 const slug = item.categorySlug || \general\;
 if (!map.has(slug)) map.set(slug, name);
 }
 let created = 0;
 for (const [slug, name] of map.entries()) {
 const exists = await Category.findOne({ slug });
 if (!exists) {
 await Category.create({ name, slug, order: created + 1, isActive: true });
 created += 1;
 }
 }
 if (created) console.log(Categories created: +created);
 else console.log(Categories already exist +(await Category.countDocuments()));
}

async function seed() {
 await connectDB();
 const email = (process.env.ADMIN_EMAIL || \masri@bizgate.info\).toLowerCase();
 const password = process.env.ADMIN_PASSWORD || \Mari$UAE#8573\;
 const name = process.env.ADMIN_NAME || \Masri\;
 const existing = await Admin.findOne({ email });
 if (existing) console.log(\Admin already exists: \ + email);
 else { await Admin.create({ name, email, password }); console.log(\Admin created: \ + email); }

 await CaseStudy.deleteMany({});
 console.log(\Case studies deleted re-seeding...\);
 process.exit(0);
}
seed().catch((e) => { console.error(e.message); process.exit(1); });
