const leadForm = document.getElementById("lead-form");
const leadPhone = document.getElementById("lead-phone");
const leadDetails = document.getElementById("lead-details");
const leadMessage = document.getElementById("lead-message");
const leadToast = document.getElementById("lead-toast");
const toastMessage = leadToast.querySelector(".lead-toast-message");
const toastClose = leadToast.querySelector(".lead-toast-close");
const submitButton = leadForm.querySelector('button[type="submit"]');
const encoder = new TextEncoder();
let toastTimeout;

function hideLeadToast() {
  clearTimeout(toastTimeout);
  if (document.activeElement === toastClose) submitButton.focus({ preventScroll: true });
  leadToast.hidden = true;
}

toastClose.addEventListener("click", hideLeadToast);

function phoneDigits(value) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("7") || digits.startsWith("8"))
    digits = digits.slice(1);
  return digits.slice(0, 10);
}

function formatPhone(value) {
  const digits = phoneDigits(value);
  if (!digits) return "";
  let result = "+7 (" + digits.slice(0, 3);
  if (digits.length > 3) result += ") " + digits.slice(3, 6);
  if (digits.length > 6) result += "-" + digits.slice(6, 8);
  if (digits.length > 8) result += "-" + digits.slice(8, 10);
  return result;
}

function phoneError(digits) {
  if (!digits) return "Укажите номер телефона.";
  if (digits.length !== 10) {
    return "Введите номер полностью, например +7 (999) 999-99-99.";
  }
  return "";
}

function detailsError(details, body) {
  // Match the UTF-8 byte limits in send-lead.php.
  if (encoder.encode(details).length > 6000 || encoder.encode(body).length > 8192) {
    return "Описание слишком длинное. Сократите его и попробуйте снова.";
  }
  return "";
}

function setFieldError(field, message) {
  const error = document.getElementById(field.getAttribute("aria-describedby"));
  if (message) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
  if (error.textContent !== message) error.textContent = message;
}

function readLead() {
  const digits = phoneDigits(leadPhone.value);
  const details = leadDetails.value.trim();
  const body = JSON.stringify({ phone: "+7" + digits, details });
  return { digits, details, body };
}

leadPhone.addEventListener("input", () => {
  leadPhone.value = formatPhone(leadPhone.value);
  if (leadPhone.hasAttribute("aria-invalid")) {
    setFieldError(leadPhone, phoneError(phoneDigits(leadPhone.value)));
  }
});

leadDetails.addEventListener("input", () => {
  if (leadDetails.hasAttribute("aria-invalid")) {
    const { details, body } = readLead();
    setFieldError(leadDetails, detailsError(details, body));
  }
});

leadForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;
  hideLeadToast();
  leadMessage.textContent = "";
  leadMessage.className = "form-message";

  const { digits, details, body } = readLead();
  const phoneMessage = phoneError(digits);
  const detailsMessage = detailsError(details, body);
  setFieldError(leadPhone, phoneMessage);
  setFieldError(leadDetails, detailsMessage);
  if (phoneMessage || detailsMessage) {
    (phoneMessage ? leadPhone : leadDetails).focus();
    return;
  }

  const endpoint = leadForm.dataset.endpoint;
  if (!endpoint) {
    leadMessage.className = "form-message error";
    leadMessage.textContent =
      "Форма пока не подключена. Позвоните нам или напишите на почту.";
    return;
  }

  submitButton.disabled = true;
  leadMessage.textContent = "Отправляем запрос…";
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    if (response.status !== 204) throw new Error("Request failed");
    leadMessage.className = "form-message announcement";
    leadMessage.textContent = toastMessage.textContent.trim();
    leadToast.hidden = false;
    toastTimeout = setTimeout(() => {
      if (!leadToast.matches(":hover, :focus-within")) hideLeadToast();
    }, 8000);
    leadForm.reset();
  } catch {
    leadMessage.className = "form-message error";
    leadMessage.textContent =
      "Не удалось отправить запрос. Позвоните нам или напишите на почту.";
  } finally {
    submitButton.disabled = false;
  }
});
