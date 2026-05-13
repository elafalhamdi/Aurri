// =========================
// MAIN INIT
// =========================
document.addEventListener("DOMContentLoaded", function () {

    // =========================================================
    // CONTACT FORM
    // =========================================================
    const contactForm = document.querySelector("#myform");
    const errorBox = document.querySelector("#errorBox");
    const successBox = document.querySelector("#successBox");

    if (contactForm) {

        function saveContactData() {
            const data = {
                firstName: document.querySelector('[name="first-name"]')?.value || "",
                lastName: document.querySelector('[name="last-name"]')?.value || "",
                gender: document.querySelector('[name="gender"]:checked')?.value || "",
                mobile: document.querySelector('[name="mobile"]')?.value || "",
                email: document.querySelector('[name="email"]')?.value || "",
                dob: document.querySelector('[name="dob"]')?.value || "",
                subject: document.querySelector('[name="subject"]')?.value || "",
                message: document.querySelector('[name="message"]')?.value || "",
                
            };

            localStorage.setItem("contactFormData", JSON.stringify(data));
        }

        function restoreContact() {
            const saved = JSON.parse(localStorage.getItem("contactFormData") || "null");
            if (!saved) return;

            const set = (name, value) => {
                const el = document.querySelector(`[name="${name}"]`);
                if (el) el.value = value || "";
            };

            set("first-name", saved.firstName);
            set("last-name", saved.lastName);
            set("mobile", saved.mobile);
            set("email", saved.email);
            set("dob", saved.dob);
            set("subject", saved.subject);
            set("message", saved.message);

            document.querySelectorAll('[name="gender"]').forEach(r => {
                r.checked = (r.value === saved.gender);
            });

            document.querySelectorAll('[name="language[]"]').forEach(cb => {
                cb.checked = saved.language?.includes(cb.value);
            });
        }

        contactForm.querySelectorAll("input, textarea").forEach(input => {
            input.addEventListener("input", saveContactData);
            input.addEventListener("change", saveContactData);
        });

        restoreContact();

        contactForm.addEventListener("submit", function (e) {
            e.preventDefault();

            let errors = [];

            errors = checkEmpty("first-name", errors, "First name required");
            errors = checkEmpty("last-name", errors, "Last name required");
            errors = checkEmail("email", errors, "Invalid email");
            errors = checkMobile("mobile", errors, "Invalid phone");
            errors = checkMessage("message", errors, "Message too short");

            errors = isWhitelisted("gender", ["male", "female"], errors, "Select gender");
            errors = isWhitelisted("language[]", ["arabic", "english", "french", "other"], errors, "Select language");

            if (errorBox) {
                errorBox.style.display = "block";
                errorBox.innerHTML = "";
            }

            if (errors.length > 0) {
                if (errorBox) {
                    errorBox.innerHTML =
                        "⚠ Please fix the following issues:<br>" +
                        errors.map(e => `• ${e}`).join("<br>");
                }
                return;
            }

            //saveContactData();

            //if (errorBox) errorBox.innerHTML = "";

            //if (successBox) successBox.style.display = "block";

            //setTimeout(() => contactForm.reset(), 300);
            //replacing those with the simulated backend request structure as per instructions
            const data = {
                firstName: document.querySelector('[name="first-name"]').value,
                lastName: document.querySelector('[name="last-name"]').value,
                gender: document.querySelector('[name="gender"]:checked')?.value,
                mobile: document.querySelector('[name="mobile"]').value,
                email: document.querySelector('[name="email"]').value,
                dob: document.querySelector('[name="dob"]').value,
                language: [...document.querySelectorAll('[name="language[]"]:checked')].map(cb => cb.value),
                subject: document.querySelector('[name="subject"]').value,
                message: document.querySelector('[name="message"]').value
                
                
            };
            
            fetch("/insert", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            })
            .then(res => res.text())
            .then(msg => {
                if (successBox) successBox.style.display = "block";
                contactForm.reset();
            })
            .catch(err => {
                console.error(err);
                alert("Error saving data");
            });
        });

        window.resetContactForm = function () {
            localStorage.removeItem("contactFormData");
            contactForm.reset();
            if (errorBox) errorBox.innerHTML = "";
            if (successBox) successBox.style.display = "none";
        };
    }

    // =========================================================
    // ROUTINE FORM
    // =========================================================
    const routineForm = document.getElementById("aboutForm");
    const routineErrorBox = document.getElementById("routineErrorBox");

    if (routineForm) {

        const savedRoutine = JSON.parse(localStorage.getItem("routineData") || "null");

        if (savedRoutine) {
            document.querySelectorAll('input[name="Face_Concerns"]').forEach(i => {
                i.checked = savedRoutine.face?.includes(i.value);
            });

            document.querySelectorAll('input[name="Hair_Concerns"]').forEach(i => {
                i.checked = savedRoutine.hair?.includes(i.value);
            });

            document.querySelectorAll('input[name="Product_Preference"]').forEach(i => {
                i.checked = savedRoutine.preferences?.includes(i.value);
            });

            document.querySelectorAll('input[name="Product_Sensitivity"]').forEach(i => {
                i.checked = savedRoutine.sensitivity === i.value;
            });
        }

        routineForm.addEventListener("submit", function (e) {
            e.preventDefault();

            let errors = [];

            errors = checkGroup("Face_Concerns", errors, "Select at least 1 face concern");
            errors = checkGroup("Hair_Concerns", errors, "Select at least 1 hair concern");
            errors = checkGroup("Product_Preference", errors, "Select at least 1 product preference");
            errors = checkRadio("Product_Sensitivity", errors, "Select sensitivity level");

            if (routineErrorBox) {
                routineErrorBox.style.display = "block";
                routineErrorBox.innerHTML = "";
            }

            if (errors.length > 0) {
                if (routineErrorBox) {
                    routineErrorBox.innerHTML =
                        "⚠ Please fix the following issues:<br>" +
                        errors.map(e => `• ${e}`).join("<br>");
                }
                return;
            }

            const data = {
                face: [...document.querySelectorAll('input[name="Face_Concerns"]:checked')].map(i => i.value),
                hair: [...document.querySelectorAll('input[name="Hair_Concerns"]:checked')].map(i => i.value),
                preferences: [...document.querySelectorAll('input[name="Product_Preference"]:checked')].map(i => i.value),
                sensitivity: document.querySelector('input[name="Product_Sensitivity"]:checked')?.value
            };

            // NEW: simulate backend request structure
            console.log("Prepared routine data:", {
                endpoint: "/api/routine",
                method: "POST",
                body: data
    
                });



            //localStorage.setItem("routineData", JSON.stringify(data));
            //window.location.href = "adapt_routine.html";
            //replacing those with the simulated backend request structure as per instructions
            fetch("/routine", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            })
            .then(res => res.text())
            .then(msg => {
                alert("✅ " + msg); // shows "Routine saved successfully" to user
                localStorage.setItem("routineData", JSON.stringify(data));
                window.location.href = "adapt_routine.html";
            })
            .catch(err => {
                console.error(err);
                alert("Error saving routine data");
            });
        });

        window.resetRoutine = function () {
            localStorage.removeItem("routineData");
            routineForm.reset();
            if (routineErrorBox) routineErrorBox.innerHTML = "";

            
        };
    }

    // =========================================================
    // ADAPT ROUTINE PAGE
    // =========================================================
    const morningUL = document.querySelector("#morningRoutine ul");
    const eveningUL = document.querySelector("#eveningRoutine ul");
    const tipsUL = document.querySelector("#extraTips ul");

    if (morningUL && eveningUL && tipsUL) {

        const data = JSON.parse(localStorage.getItem("routineData") || "null");
        if (!data) return;

        let morning = [];
        let evening = [];
        let tips = [];

        if (data.face?.includes("Oily Skin")) {
            morning.push("Oil-control gel cleanser");
        } else {
            morning.push("Gentle hydrating cleanser");
        }

        if (data.face?.includes("Dry Skin")) {
            morning.push("Hydrating serum (hyaluronic acid)");
            evening.push("Rich ceramide moisturizer");
        } else {
            morning.push("Lightweight serum (niacinamide / vitamin C)");
            evening.push("Light moisturizer");
        }

        morning.push("Sunscreen SPF 50");

        if (data.face?.includes("Acne")) {
            evening.push("Benzoyl peroxide / salicylic acid treatment");
        }

        if (data.hair?.includes("Hair Fall")) {
            tips.push("Scalp massage with rosemary oil");
            tips.push("Strengthening shampoo (keratin/caffeine)");
        }

        if (data.hair?.includes("Frizz")) {
            tips.push("Argan oil anti-frizz serum");
        }

        if (data.sensitivity === "Sensitive") {
            tips.push("Fragrance-free + alcohol-free products only");
        }

        morningUL.innerHTML = morning.map(i => `<li>${i}</li>`).join("");
        eveningUL.innerHTML = evening.map(i => `<li>${i}</li>`).join("");
        tipsUL.innerHTML = tips.map(i => `<li>${i}</li>`).join("");
    }

});


// =========================
// VALIDATION HELPERS
// =========================
function checkEmpty(name, errors, msg) {
    const el = document.getElementsByName(name)[0];
    if (!el || !el.value.trim()) errors.push(msg);
    return errors;
}

function checkEmail(name, errors, msg) {
    const el = document.getElementsByName(name)[0];
    const p = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!el || !p.test(el.value)) errors.push(msg);
    return errors;
}

function checkMobile(name, errors, msg) {
    const el = document.getElementsByName(name)[0];
    if (!el || !/^[0-9+]{10,15}$/.test(el.value)) errors.push(msg);
    return errors;
}

function checkMessage(name, errors, msg) {
    const el = document.getElementsByName(name)[0];
    if (!el || el.value.length < 10) errors.push(msg);
    return errors;
}

function checkGroup(name, errors, msg) {
    if (![...document.getElementsByName(name)].some(i => i.checked)) {
        errors.push(msg);
    }
    return errors;
}

function checkRadio(name, errors, msg) {
    if (![...document.getElementsByName(name)].some(i => i.checked)) {
        errors.push(msg);
    }
    return errors;
}

function isWhitelisted(name, list, errors, msg) {
    const ok = [...document.getElementsByName(name)]
        .some(i => i.checked && list.includes(i.value));

    if (!ok) errors.push(msg);
    return errors;
}

function closeSuccess() {
    const box = document.getElementById("successBox");
    if (box) box.style.display = "none";
}
// =========================================================
// FILTER SYSTEM
// =========================================================
function filterItems(type) {
    document.querySelectorAll(".filter-item").forEach(item => {
        item.style.display =
            (type === "all" || item.dataset.type === type)
                ? "flex"
                : "none";
    });
}

// =========================================================
// POPUP SYSTEM (SEE MORE / INGREDIENTS)
// =========================================================
function showDetails(btn) {
    const card = btn.closest(".card");
    if (!card) return;

    const steps = (card.dataset.steps || "")
        .split("|")
        .filter(s => s.trim() !== "");

    const popup = document.createElement("div");
    popup.className = "popup";

    popup.innerHTML = `
        <div class="popup-content">
            <h2>${card.querySelector("h2")?.innerText || ""}</h2>

            <ul>
                ${steps.map(s => `<li>${s}</li>`).join("")}
            </ul>

            <button onclick="closePopup(this)">Close</button>
        </div>
    `;

    document.body.appendChild(popup);
}

// =========================================================
// CLOSE POPUP
// =========================================================
function closePopup(btn) {
    const popup = btn.closest(".popup");
    if (popup) popup.remove();
}

function toggleProducts() {
  const more = document.getElementById("moreProducts");
  const btn = document.getElementById("moreBtn");

  if (more.classList.contains("hidden")) {
    more.classList.remove("hidden");
    btn.textContent = "Less";
  } else {
    more.classList.add("hidden");
    btn.textContent = "More";
  }
}

// =========================================================
// Profile Page Table
// =========================================================
function toggleTable(sectionId, btn) {
      const section = document.getElementById(sectionId);
      const isVisible = section.style.display === "block";
  
      // hide both first
      document.getElementById("contactSection").style.display = "none";
      document.getElementById("routineSection").style.display = "none";
      document.querySelectorAll(".data-toggle-btn").forEach(b => b.classList.remove("active"));
  
      if (!isVisible) {
        section.style.display = "block";
        btn.classList.add("active");
      }
    }
    // Load Contacts
  fetch("/contacts")
    .then(res => res.json())
    .then(rows => {
      const tbody = document.getElementById("contactBody");
      tbody.innerHTML = rows.length === 0
        ? "<tr><td colspan='7'>No submissions yet.</td></tr>"
        : rows.map(r => `<tr>
            <td>${r.firstName ?? ""}</td>
            <td>${r.lastName ?? ""}</td>
            <td>${r.gender ?? ""}</td>
            <td>${r.mobile ?? ""}</td>
            <td>${r.email ?? ""}</td>
            <td>${r.subject ?? ""}</td>
            <td>${r.message ?? ""}</td>
          </tr>`).join("");
    })
    .catch(() => {
      document.getElementById("contactError").textContent = "⚠ Could not load contact data.";
    });
    // Load Routines
  fetch("/routines")
    .then(res => res.json())
    .then(rows => {
      const tbody = document.getElementById("routineBody");
      tbody.innerHTML = rows.length === 0
        ? "<tr><td colspan='4'>No routines saved yet.</td></tr>"
        : rows.map(r => `<tr>
            <td>${r.face ?? ""}</td>
            <td>${r.hair ?? ""}</td>
            <td>${r.preferences ?? ""}</td>
            <td>${r.sensitivity ?? ""}</td>
          </tr>`).join("");
    })
    .catch(() => {
      document.getElementById("routineError").textContent = "⚠ Could not load routine data.";
    });