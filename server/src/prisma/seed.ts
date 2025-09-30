import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcrypt";

const prisma = new PrismaClient();

async function main() {
// Skapa användare
const passwordAdmin = await hash("Passw0rd!", 10);
const passwordUser = await hash("Passw0rd!", 10);

const admin = await prisma.user.upsert({
where: { email: "admin@example.com" },
update: {},
create: { name: "Admin", email: "admin@example.com", passwordHash: passwordAdmin, role: "ADMIN" }
});

const user = await prisma.user.upsert({
where: { email: "user@example.com" },
update: {},
create: { name: "User", email: "user@example.com", passwordHash: passwordUser, role: "USER" }
});

// Skapa tasks med olika statusar
await prisma.task.createMany({
data: [
{ title: "Planera sprint", description: "Backlog grooming", status: "to_do", assignedTo: admin.id },
{ title: "Implementera auth", description: "JWT & middleware", status: "in_progress", assignedTo: admin.id },
{ title: "Sätta upp CI", description: "GitHub Actions", status: "blocked", assignedTo: user.id },
{ title: "Skriv README", description: "Körguide och resonemang", status: "done", finishedAt: new Date(), finishedBy: admin.id, assignedTo: user.id }
]
});

console.log({ admin: admin.email, user: user.email });
}

main().catch(console.error).finally(() => prisma.$disconnect());