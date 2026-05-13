const express = require("express");
const mysql = require("mysql");
const cors = require("cors");

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =========================
// DATABASE CONNECTION
// =========================
const pool = mysql.createPool({
  connectionLimit: 10,
  host: "localhost",
  user: "root",
  password: "root",
  database: "auri_database",
  port: 8889
});

// =========================
// SERVE FRONTEND
// =========================
app.use("/", express.static("./website"));

// =========================
// SANITIZE HELPER
// =========================
const clean = (val) =>
  typeof val === "string" ? val.trim().replace(/[<>]/g, "") : "";


// =========================================================
// CONTACT FORM – POST /insert
// =========================================================
app.post("/insert", (req, res) => {

  // language[] arrives as an array (or single string) – join it
  const lang = Array.isArray(req.body.language)
    ? req.body.language.join(",")
    : req.body.language || "";

  // --- Backend Validation ---
  const errors = [];

  // First Name: required, letters only, max 50
  if (!req.body.firstName || req.body.firstName.trim().length === 0)
    errors.push("First name is required");
  else if (!/^[A-Za-z\s]+$/.test(req.body.firstName.trim()))
    errors.push("First name must contain letters only");
  else if (req.body.firstName.trim().length > 50)
    errors.push("First name must be under 50 characters");

  // Last Name: required, letters only, max 50
  if (!req.body.lastName || req.body.lastName.trim().length === 0)
    errors.push("Last name is required");
  else if (!/^[A-Za-z\s]+$/.test(req.body.lastName.trim()))
    errors.push("Last name must contain letters only");
  else if (req.body.lastName.trim().length > 50)
    errors.push("Last name must be under 50 characters");

  // Gender: required, whitelisted values only
  if (!req.body.gender || !["male", "female"].includes(req.body.gender))
    errors.push("Valid gender is required");

  // Mobile: required, 10-15 digits
  if (!req.body.mobile || !/^[0-9+]{10,15}$/.test(req.body.mobile))
    errors.push("Valid mobile number is required (10–15 digits)");

  // Email: required, valid format
  if (!req.body.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.body.email))
    errors.push("Valid email address is required");

  // Date of Birth: required
  if (!req.body.dob || req.body.dob.trim().length === 0)
    errors.push("Date of birth is required");

  // Subject: optional, max 100
  if (req.body.subject && req.body.subject.trim().length > 100)
    errors.push("Subject must be under 100 characters");

  // Message: required, min 10, max 500
  if (!req.body.message || req.body.message.trim().length === 0)
    errors.push("Message is required");
  else if (req.body.message.trim().length < 10)
    errors.push("Message must be at least 10 characters");
  else if (req.body.message.trim().length > 500)
    errors.push("Message must be under 500 characters");

  // If any errors, return them
  if (errors.length > 0)
    return res.status(400).json({ errors });

  // --- Sanitize & Insert ---
  const query = `
    INSERT INTO Contact
    (firstName, lastName, gender, mobile, email, dob, lang, subject, message)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [
    clean(req.body.firstName),
    clean(req.body.lastName),
    clean(req.body.gender),
    clean(req.body.mobile),
    clean(req.body.email),
    clean(req.body.dob),
    clean(lang),
    clean(req.body.subject),
    clean(req.body.message)
  ];

  pool.query(query, values, (err) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Error inserting contact");
    }
    res.send("Contact saved successfully");
  });
});


// =========================================================
// ROUTINE FORM – POST /routine
// =========================================================
app.post("/routine", (req, res) => {

  // Normalize arrays
  const face        = Array.isArray(req.body.face)        ? req.body.face        : (req.body.face        ? [req.body.face]        : []);
  const hair        = Array.isArray(req.body.hair)        ? req.body.hair        : (req.body.hair        ? [req.body.hair]        : []);
  const preferences = Array.isArray(req.body.preferences) ? req.body.preferences : (req.body.preferences ? [req.body.preferences] : []);

  // --- Backend Validation ---
  const errors = [];

  // Face: required, at least one
  if (face.length === 0)
    errors.push("At least one face concern is required");

  // Hair: required, at least one
  if (hair.length === 0)
    errors.push("At least one hair concern is required");

  // Preferences: required, at least one
  if (preferences.length === 0)
    errors.push("At least one product preference is required");

  // Sensitivity: required, whitelisted
  if (!req.body.sensitivity || !["Sensitive", "Normal"].includes(req.body.sensitivity))
    errors.push("Sensitivity level is required (Sensitive or Normal)");

  // If any errors, return them
  if (errors.length > 0)
    return res.status(400).json({ errors });

  // --- Sanitize & Insert ---
  const query = `
    INSERT INTO Routine
    (face, hair, preferences, sensitivity)
    VALUES (?, ?, ?, ?)
  `;

  const values = [
    face.map(v => clean(v)).join(","),
    hair.map(v => clean(v)).join(","),
    preferences.map(v => clean(v)).join(","),
    clean(req.body.sensitivity)
  ];

  pool.query(query, values, (err) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Error inserting routine");
    }
    res.send("Routine saved successfully");
  });
});


// =========================================================
// GET ALL CONTACTS – GET /contacts
// =========================================================
app.get("/contacts", (req, res) => {
  const query = "SELECT * FROM Contact";
  pool.query(query, (err, results) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Error fetching contacts");
    }
    res.json(results);
  });
});

// =========================================================
// GET ALL ROUTINES – GET /routines
// =========================================================
app.get("/routines", (req, res) => {
  const query = "SELECT * FROM Routine";
  pool.query(query, (err, results) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Error fetching routines");
    }
    res.json(results);
  });
});


// =========================
// START SERVER
// =========================
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});