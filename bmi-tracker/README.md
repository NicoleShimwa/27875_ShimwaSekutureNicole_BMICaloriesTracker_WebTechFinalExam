# BMI & Calorie Tracker

## 1. Project definition
**Problem:** Many people do not know whether their weight is healthy, and they forget how their weight and eating change over time.

**Purpose:** A web app where each registered user can record body check-ins, meals, workouts and a personal goal, calculate BMI, and show progress on graphs.

**Intended users:** Adults (18+) who want to monitor their weight and calorie intake, such as students and office workers.

**Scope:** A public home page, register and login, and a private dashboard per user. BMI is a general screening guide, not a medical diagnosis.

## 2. Technologies
| Layer | Technology |
|---|---|
| Front end | React, Vite, Chart.js, CSS, fetch |
| Back end | Java, Spring Boot 4.1, REST, Bean Validation |
| Persistence | Spring Data JPA |
| Database | PostgreSQL |

## 3. How it works
React (port 5173) -> JSON over HTTP -> Controller (port 8080) -> Repository -> PostgreSQL

## 4. Setup and run
**Install:** JDK 17 or newer, Maven (or IntelliJ IDEA, which includes it), Node.js 22, PostgreSQL.

**Database:** in pgAdmin create a database named `bmi_tracker_db`, open its Query Tool and run `database/schema.sql`. If you already have the previous version, run `database/upgrade.sql` instead.

**Configuration:** set the database name (`bmi_tracker_db`) and your PostgreSQL password in `backend/src/main/resources/application.properties`.

**Back end** (first terminal):

    cd backend
    mvn spring-boot:run

**Front end** (second terminal):

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173

## 5. REST API
| Method | URL | Action | Success |
|---|---|---|---|
| POST | /api/auth/register | Create account | 201 |
| POST | /api/auth/login | Log in, returns a token | 200 |
| POST | /api/auth/logout | Log out | 204 |

Also: `GET`/`POST` `/api/meals` and `/api/workouts`, `PUT`/`DELETE` `/api/meals/{id}` and `/api/workouts/{id}`, and `GET`/`PUT`/`DELETE` `/api/goal`.

All data endpoints need the header `Authorization: Bearer <token>`, otherwise they return 401.

| Method | URL | Action | Success |
|---|---|---|---|
| GET | /api/entries | List all entries | 200 |
| GET | /api/entries/{id} | Get one entry | 200 |
| POST | /api/entries | Create | 201 |
| PUT | /api/entries/{id} | Update | 200 |
| DELETE | /api/entries/{id} | Delete | 204 |

Errors: 400 invalid input, 404 not found, 409 date already used.

Example request body:

    {"logDate":"2026-12-16","heightCm":170,"weightKg":76.8,"age":22,
     "gender":"MALE","note":"Walked"}

## 6. Calculations
- BMI = weight (kg) / height (m)^2
- Under 18.5 Underweight, 18.5 to under 25 Normal, 25 to under 30 Overweight, 30+ Obese (uses the BMI rounded to 1 decimal)
- Estimated calories = Mifflin-St Jeor formula x 1.2 (little exercise)

## 7. Test cases
Fill in the last column after you run each test.

| # | Test | Expected result | Pass? |
|---|---|---|---|
| 1 | Save a valid entry | "Entry saved." and row appears | |
| 2 | Save with empty weight | Validation message under the field | |
| 3 | Height 50 | "Enter a number from 100 to 250" | |
| 4 | Two entries on one date | "An entry for this date already exists" | |
| 5 | Edit an entry | New values and BMI shown | |
| 6 | Delete an entry | Row removed | |
| 7 | Stop the back end, refresh | "Cannot reach the server" | |
| 8 | Restart both apps | Data is still there | |
| 9 | Register, log out, log in | Dashboard opens | |
| 10 | Wrong password | "Wrong email or password" | |
| 11 | Register the same email twice | "This email is already registered" | |
| 12 | Log in as a second user | First user's entries are not visible | |
| 13 | Add, edit and delete a meal | Table and calories eaten update | |
| 14 | Add, edit and delete a workout | Calories burned updates | |
| 15 | Save and remove a goal | Dashboard goal card changes | |

## 8. Security notes
Passwords are hashed with BCrypt. Limitations: the token does not expire, logging in again ends the earlier session, and a real deployment would need HTTPS.

## 9. Screenshots
Save your screenshots in the `screenshots` folder with these names.

![Home](screenshots/0-home.png)
![Register](screenshots/0-register.png)
![Login](screenshots/0-login.png)
![Dashboard](screenshots/1-dashboard.png)
![Add entry](screenshots/2-add-entry.png)
![Validation error](screenshots/3-validation.png)
![Daily log](screenshots/4-daily-log.png)
![Edit entry](screenshots/5-edit.png)
![Delete confirmation](screenshots/6-delete.png)
![Meals](screenshots/8-meals.png)
![Workouts](screenshots/9-workouts.png)
![Goal](screenshots/10-goal.png)
![Database rows](screenshots/7-database.png)
