# 📌 Trullo – Projekthanteringsapp  

Trullo är en Trello-liknande applikation för projekthantering.  
Användare kan skapa och hantera uppgifter (tasks) i olika kolumner på ett kanban-board, logga in, registrera sig och administrera användare.  
Projektet är byggt som en examinationsuppgift med fokus på **REST-API**, **autentisering** och **SQL-databas**.  

---

## 🔧 Använda tekniker  

💻 **Språk:** TypeScript, JavaScript, HTML, CSS  
⚙️ **Backend:** Node.js, Express, Prisma  
🗄️ **Databas:** MySQL (via MAMP)  
🌐 **Frontend:** React, Vite, @hello-pangea/dnd  
🔑 **Autentisering:** JWT, bcrypt  
🛠 **Övrigt:** GitHub, VS Code  

---

## 🎓 Teoretiska resonemang  

Jag valde att använda **MySQL** tillsammans med **Prisma ORM**. Anledningen är att SQL ger en tydlig struktur för relationer (t.ex. `User` ↔ `Task`), och Prisma förenklar både migrationer och databasåtkomst med typstöd i TypeScript.  

**Teknikerna i applikationen:**  
- **Express** hanterar API-rutter för autentisering, användare och tasks.  
- **Prisma** kopplar applikationen mot MySQL och kör migrationer.  
- **bcrypt** hash:ar lösenord så att de aldrig lagras i klartext.  
- **JWT** används för att hålla användaren inloggad mellan förfrågningar.  
- **React** bygger frontend-gränssnittet, med ett **Kanban-board** där tasks kan dras mellan kolumner.  
- **@hello-pangea/dnd** används för drag-och-släpp.  

**Översiktligt flöde:**  
1. Användare kan registrera sig eller logga in.  
2. Vid login genereras en **JWT-token** som sparas i localStorage och skickas med i varje API-anrop.  
3. Autentiserade användare kan skapa, flytta, uppdatera och ta bort tasks.  
4. Admin-användare har extra rättigheter, t.ex. att lista eller ta bort användare.  
5. Tasks sparas i databasen och uppdateringar syns i Kanban-boardet.  

---

## ✅ Status  

- [x] CRUD för Users & Tasks  
- [x] JWT-baserad autentisering  
- [x] Kanban-board med drag-och-släpp  
- [x] Tilldela uppgifter till användare  
- [ ] Byta/återställa lösenord (delvis implementerat)  
- [ ] Utökade roller och projekt (VG-delar – ej klart)

---

## 🚀 Kom igång  

### 🔹 1. Starta MySQL via MAMP  
1. Öppna **MAMP** och starta MySQL-servern.
2. Alt starta en annan databas ex. postgreSQL via docker. 

### 🔹 2. Backend (server)  
Gå till server-mappen:  
cd server  
npm install  

Koppla upp mot rätt databas i env.example 
DATABASE_URL="mysql://root:root@localhost:3000/trullo"  // "postgresql://user:password@localhost:5000/trullo?schema=public"
PORT=4000  
JWT_SECRET="supersecretjwtkey"  
JWT_EXPIRES_IN="1d"  
BCRYPT_ROUNDS=10  

Kör Prisma migrationer (skapar tabeller i databasen):  
npx prisma migrate dev   

Starta backend:  
npm run dev  

👉 Backend körs nu på: **http://localhost:4000**

---

### 🔹 3. Frontend (client)   
cd client  
npm install  

Starta frontend:  
npm run dev  

👉 Frontend körs nu på: **http://localhost:5000** (din valda port för backend)


