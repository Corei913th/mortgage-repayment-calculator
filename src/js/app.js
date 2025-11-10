const form = document.getElementById("mortgageForm");
const resetBtn = document.getElementById("resetBtn");
const errors_msg = [...document.querySelectorAll(".error-message")];
const radios = [...document.querySelectorAll('input[name="mortgageType"]')];
const mortgageAmount = document.getElementById("mortgageAmount");
const mortgageTerm = document.getElementById("mortgageTerm");
const mortgageInterest = document.getElementById("mortgageInterest");
const mortgageTypeInputs = document.querySelectorAll(
  'input[name="mortgageType"]'
);
const fields = [...document.querySelectorAll("input")];
const rightPanel = document.querySelector(".right");
let monthlyPayment = document.getElementById("monthlyPayment");
let totalAmount = document.getElementById("totalAmount");

resetBtn.addEventListener("click", (e) => {
  e.preventDefault();
  form.reset();
  resetErrors();
  resetResults();
  radios.forEach((r) => r.parentElement.classList.remove("checked"));
});

form.addEventListener("submit", (e) => handleValidateForm(e, true));
//form.addEventListener("input", (e) => handleValidateForm(e, false));

function handleValidateForm(e, isSubmit = false) {
  e.preventDefault();
  let errors = [];

  fields.forEach((field) => {
    errors.push(...validate(field));
  });

  resetErrors();

  if (errors.length > 0) {
    errors.forEach((fieldError) => showError(fieldError));
  } else if (isSubmit) {
    calculateMortgage();
    showResults();
  }
}

function resetErrors() {
  errors_msg.forEach((msg) => (msg.textContent = ""));
  fields.forEach((f) => f.parentElement.classList.remove("on-error"));
}

function showError(fieldError) {
  const { field, errors } = fieldError;

  if (!field || !errors) return;

  const span = document.querySelector(`.error-message.${field}`);
  const input = fields.find((f) => f.name === field);

  if (span) span.textContent = errors;
  if (input) input.parentElement.classList.add("on-error");
}

function validate(field) {
  let errors = [];
  const value = field.value.trim();

  if (field.type !== "radio" && !value) {
    errors.push({ field: field.name, errors: "This field is required!" });
  }

  if (
    (field.name === "mortgageAmount" ||
      field.name === "mortgageTerm" ||
      field.name === "mortgageInterest") &&
    value
  ) {
    if (isNaN(value) || parseFloat(value) <= 0) {
      errors.push({
        field: field.name,
        errors: "Please enter a valid positive number!",
      });
    }
  }

  if (field.type === "radio") {
    const group = document.getElementsByName(field.name);
    const checked = [...group].some((r) => r.checked);
    if (!checked)
      errors.push({
        field: field.name,
        errors: "Please select a mortgage type!",
      });
  }

  return errors;
}

function showResults() {
  rightPanel.classList.add("show-results");
}

function resetResults() {
  rightPanel.classList.remove("show-results");
}

function calculateMortgage() {
  const principal = parseFloat(mortgageAmount.value);
  const annualRate = parseFloat(mortgageInterest.value) / 100;
  const years = parseFloat(mortgageTerm.value);
  const selectedType = document.querySelector(
    'input[name="mortgageType"]:checked'
  ).value;

  let monthly, total;
  if (selectedType === "repayment") {
    const monthlyRate = annualRate / 12;
    const numPayments = years * 12;
    if (monthlyRate === 0) monthly = principal / numPayments;
    else {
      monthly =
        (principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) /
        (Math.pow(1 + monthlyRate, numPayments) - 1);
      total = monthly * numPayments;
    }
  } else {
    monthly = (principal * annualRate) / 12;
    total = monthly * years * 12 + principal;
  }

  monthlyPayment.textContent = `£${monthly.toLocaleString("en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
  totalAmount.textContent = `£${total.toLocaleString("en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

radios.forEach((radio) => {
  radio.addEventListener("change", () => {
    const groupName = radio.name;
    document
      .querySelectorAll(`input[name="${groupName}"]`)
      .forEach((r) => r.parentElement.classList.remove("checked"));
    if (radio.checked) radio.parentElement.classList.add("checked");
  });
});
