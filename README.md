# IT Vlogs

Aplicație web destinată membrilor departamentului de IT pentru publicarea, organizarea și vizionarea vlogurilor interne. Platforma oferă atât o interfață vizuală adaptată pentru desktop și mobil, cât și un backend conectat la o bază de date în cloud.

## Ce task-uri am abordat

- **Interfața grafică (Frontend):**
  - Pagina principală de prezentare, cu bară de navigare, secțiune de bun venit și linkuri către rețelele sociale.
  - Paginile de autentificare (înregistrare, conectare și recuperare parolă).
  - Pagina de profil a utilizatorului, unde pot fi vizualizate vlogurile proprii, adăugate postări noi și șterse cele existente.
  - Pagina de explorare a vlogurilor, care include bara de căutare, filtrarea după tag-uri, secțiunea cu cele mai apreciate vloguri (Leaderboard) și fereastra de vizionare cu like-uri și comentarii.

- **Partea de server și bază de date (Backend):**
  - Structurarea bazei de date pentru utilizatori, vloguri, tag-uri, aprecieri și comentarii.
  - Sistemul de înregistrare și autentificare securizată, împreună cu verificarea permisiunilor (astfel încât doar autorul unei postări sau un administrator să o poată modifica ori șterge).
  - Funcționalitățile pentru gestionarea profilului, încărcarea vlogurilor, contorizarea vizualizărilor, sistemul persistent de like/unlike și filtrarea postărilor.
  - Configurarea unei colecții în Postman pentru testarea tuturor rutelor aplicației.

## Cum am implementat

Aplicația este împărțită în două componente principale:

- **Frontend-ul** a fost realizat în React, organizând interfața în componente refolosibile (bara de navigare, câmpurile de introducere a datelor, fereastra de redare video) și pagini dedicate fiecărei secțiuni, astfel încât navigarea să fie intuitivă și aspectul să rămână consistent pe orice dimensiune de ecran.
- **Backend-ul** a fost dezvoltat în Node.js cu Express și conectat la o bază de date MongoDB Atlas. Datele sunt organizate pe colecții separate, iar accesul la acțiunile sensibile (profil, postare, apreciere, ștergere) este protejat prin token-uri de autentificare.

## Ce a fost mai greu

1. **Alinierea și suprapunerea elementelor vizuale în interfață:** Unele imagini aveau fundal propriu care acoperea alte elemente din pagină, iar pe ecranele mai late elementele grafice tindeau să se îndepărteze prea mult spre margini. A fost nevoie de mai multe ajustări de poziționare, dimensionare și ordonare a straturilor pentru ca paginile să respecte cât mai fidel designul dorit.
2. **Conectarea bazei de date online:** Trecerea de la o soluție locală la o bază de date în cloud (MongoDB Atlas) a presupus configurarea clusterului, a utilizatorului de bază de date și a permisiunilor de rețea, astfel încât aplicația să comunice corect cu serverul și datele să poată fi urmărite din MongoDB Compass.
3. **Configurarea testării în Postman:** Adaptarea colecției de request-uri la formatul cerut de versiunea curentă de Postman și configurarea transmiterii automate a token-ului de autentificare între cereri au necesitat câteva ajustări suplimentare.
