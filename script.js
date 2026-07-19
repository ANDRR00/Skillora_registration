(function () {
  "use strict";

  const stage = document.getElementById("stage");

  function currentScreen() {
    return stage.querySelector(".screen.center");
  }

  // exitDir = the direction the CURRENT screen leaves in ('left' or 'right').
  // The target screen always enters from the opposite side.
  function goTo(targetId, exitDir) {
    const target = document.getElementById(targetId);
    const current = currentScreen();
    if (!target || target === current) return;

    const enterDir = exitDir === "left" ? "right" : "left";

    target.classList.remove("left", "right", "center");
    target.classList.add(enterDir);

    // force reflow so the browser registers the starting position
    void target.offsetWidth;

    if (current) {
      current.classList.remove("center");
      current.classList.add(exitDir);
    }

    target.classList.remove(enterDir);
    target.classList.add("center");

    // move focus to the new panel's first field for accessibility
    const firstField = target.querySelector("input, textarea, button");
    if (firstField) {
      window.setTimeout(() => firstField.focus({ preventScroll: true }), 350);
    }
  }

  // ---- Wiring ----
  document
    .getElementById("toLogin")
    .addEventListener("click", () => goTo("screen-login", "right"));
  document
    .getElementById("loginBack")
    .addEventListener("click", () => goTo("screen-landing", "left"));

  document
    .getElementById("toSignup")
    .addEventListener("click", () => goTo("screen-role", "left"));
  document
    .getElementById("roleBack")
    .addEventListener("click", () => goTo("screen-landing", "right"));

  document
    .getElementById("toEmployer")
    .addEventListener("click", () => goTo("screen-employer", "right"));
  document
    .getElementById("employerBack")
    .addEventListener("click", () => goTo("screen-role", "left"));

  document
    .getElementById("toFreelancer")
    .addEventListener("click", () => goTo("screen-freelancer", "left"));
  document
    .getElementById("freelancerBack")
    .addEventListener("click", () => goTo("screen-role", "right"));



})();






const loginForm = document.getElementById('loginForm');
const loginAPI = "https://skillora-api-code.case-scheduler-worker.workers.dev/api/login";   // ← Change if needed

async function loginUser(loginData) {
  try {
    const response = await fetch(loginAPI, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(loginData)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Invalid email or password.");
    }

    return result;
  } catch (error) {
    throw error;
  }
}

// Login Form Handler
loginForm.addEventListener('submit', async function (e) {
  e.preventDefault();

  const submitBtn = document.getElementById('loginSubmit');
  const originalText = submitBtn.textContent;

  submitBtn.disabled = true;
  submitBtn.textContent = "Logging in...";

  try {
    const loginData = {
      email: document.getElementById('loginEmail').value.trim(),
      password: document.getElementById('loginPassword').value,
      rememberMe: document.getElementById('rememberMe').checked
    };

    const result = await loginUser(loginData);
    console.log(result)

    // Success
    showAlert("Welcome back!", "Login successful.", "success");

    // Optional: Save token if returned
    if (result.token) {
      localStorage.setItem('authToken', result.token);
    }

    // // Redirect after successful login (change URL as needed)
    // setTimeout(() => {
    //   window.location.href = "/dashboard";   // or wherever you want to redirect || ამან უნდა გადამიყვანოს ლენდინგზე ანუ ჰოუმზე
    // }, 1200);

  } catch (error) {
    console.error(error);
    showAlert("Login Failed", error.message || "Invalid credentials. Please try again.", "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
});







// Helper function
function showAlert(title, text, icon) {
  Swal.fire({
    title: title,
    text: text,
    icon: icon,
    confirmButtonColor: '#b8863b'
  });
}

// ==================== EMPLOYER FORM ====================
const employerForm = document.getElementById('employerForm');
const employerRegistrationAPI = "https://skillora-api-code.case-scheduler-worker.workers.dev/api/register/company";

async function registerEmployer(employerData) {
  try {
    const response = await fetch(employerRegistrationAPI, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(employerData)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || result.error || "Registration failed. Please try again.");
    }

    return result;
  } catch (error) {
    throw error;
  }
}

// Helper SweetAlert function
function showAlert(title, text, icon) {
  Swal.fire({
    title: title,
    text: text,
    icon: icon,
    confirmButtonColor: '#b8863b'
  });
}

// ==================== EMPLOYER FORM SUBMIT ====================
employerForm.addEventListener('submit', async function (e) {
  e.preventDefault();

  const submitBtn = document.getElementById('co_submitBtn');
  const originalBtnText = submitBtn.textContent;

  // Disable button while submitting
  submitBtn.disabled = true;
  submitBtn.textContent = "Creating Account...";

  try {
    const password = document.getElementById('co_password').value;
    const repeatPassword = document.getElementById('co_repeatPassword').value;

    if (password !== repeatPassword) {
      showAlert("Password Mismatch", "Passwords do not match. Please try again.", "error");
      return;
    }

    // Collect form data
    const employerData = {
      companyName: document.getElementById('co_companyName').value.trim(),
      companyOrigin: document.getElementById('co_companyOrigin').value.trim(),
      email: document.getElementById('co_email').value.trim(),
      password: password,
      companyAddress: document.getElementById('co_companyAddress').value.trim(),
      companyDescription: document.getElementById('co_companyDescription').value.trim(),
      companyWebsite: document.getElementById('co_companyWebsite').value.trim(),
      companyPhone: document.getElementById('co_companyPhone').value.trim(),
    };

    // Call API
    const result = await registerEmployer(employerData);

    // Success
    showAlert("Success!", result.message || "Company account created successfully.", "success");

    employerForm.reset();        // Clear the form

    // Optional: Redirect after success
    // setTimeout(() => { window.location.href = "/login"; }, 2000);

  } catch (error) {
    console.error("Registration Error:", error);
    showAlert("Registration Failed", error.message || "Something went wrong. Please try again.", "error");
  } finally {
    // Re-enable button
    submitBtn.disabled = false;
    submitBtn.textContent = originalBtnText;
  }
});




// ==================== FREELANCER FORM ====================
const freelancerForm = document.getElementById('freelancerForm');
const freelancerRegistrationAPI = "https://skillora-api-code.case-scheduler-worker.workers.dev/api/register/freelancer/with-resume";

async function registerFreelancer(freelancerData, resumeFile) {
  try {
    const formData = new FormData();

    // Append all text fields
    Object.entries(freelancerData).forEach(([key, value]) => {
      formData.append(key, value);
    });

    // Append the file only if one was provided
    if (resumeFile) {
      formData.append("resume", resumeFile); // adjust key name if backend expects something else
    }

    const response = await fetch(freelancerRegistrationAPI, {
      method: "POST",
      // NOTE: do NOT set Content-Type manually — the browser sets the
      // correct multipart boundary automatically for FormData.
      body: formData
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || result.error || "Registration failed. Please try again.");
    }

    return result;
  } catch (error) {
    throw error;
  }
}

// ==================== FREELANCER FORM SUBMIT ====================
freelancerForm.addEventListener('submit', async function(e) {
  e.preventDefault();

  const submitBtn = document.getElementById('fl_submitBtn');
  const originalBtnText = submitBtn.textContent;

  submitBtn.disabled = true;
  submitBtn.textContent = "Creating Account...";

  try {
    const password = document.getElementById('fl_password').value;
    const repeatPassword = document.getElementById('fl_repeatPassword').value;

    if (password !== repeatPassword) {
      showAlert("Password Mismatch", "Passwords do not match. Please try again.", "error");
      return;
    }

    // ---- Resume file is optional ----
    const resumeInput = document.getElementById('fl_resume');
    const resumeFile = resumeInput?.files?.[0] || null;

    if (resumeFile) {
      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];
      const maxSizeMB = 5;

      if (!allowedTypes.includes(resumeFile.type)) {
        showAlert("Invalid File Type", "Please upload your resume as a PDF or Word document.", "error");
        return;
      }

      if (resumeFile.size > maxSizeMB * 1024 * 1024) {
        showAlert("File Too Large", `Resume must be smaller than ${maxSizeMB}MB.`, "error");
        return;
      }
    }

    // ---- Collect form data (text fields only, no file in here) ----
    const freelancerData = {
      firstName: document.getElementById('fl_firstName').value.trim(),
      lastName: document.getElementById('fl_lastName').value.trim(),
      email: document.getElementById('fl_email').value.trim(),
      password: password,
      city: document.getElementById('fl_city').value.trim(),
      street: document.getElementById('fl_street').value.trim(),
      postalCode: document.getElementById('fl_postalCode').value.trim(),
      personalId: document.getElementById('fl_personalId').value.trim(),
      birthDate: document.getElementById('fl_birthDate').value,
      aboutMe: document.getElementById('fl_aboutMe').value.trim(),
      portfolio: document.getElementById('fl_portfolio').value.trim(),
    };

    // ---- Register the freelancer (file sent alongside as FormData) ----
    const result = await registerFreelancer(freelancerData, resumeFile);

    showAlert("Success!", result.message || "Freelancer account created successfully.", "success");

    freelancerForm.reset();

    // setTimeout(() => { window.location.href = "/login"; }, 1800);

  } catch (error) {
    console.error("Registration Error:", error);
    showAlert("Registration Failed", error.message || "Something went wrong. Please try again.", "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalBtnText;
  }
});