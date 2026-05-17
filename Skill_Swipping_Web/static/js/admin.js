document.querySelectorAll("[data-confirm]").forEach((element) => {
  element.addEventListener("click", async (event) => {
    if (element.dataset.confirmed === "true") {
      delete element.dataset.confirmed;
      return;
    }

    event.preventDefault();
    const confirmed = await SkillFlowUI.confirmDialog(element.dataset.confirm, {
      title: "Please confirm",
      confirmText: "OK",
      cancelText: "Close",
      danger: element.classList.contains("danger")
    });

    if (!confirmed) return;

    const form = element.closest("form");
    if (form) {
      element.dataset.confirmed = "true";
      if (typeof form.requestSubmit === "function") form.requestSubmit(element);
      else form.submit();
      return;
    }

    if (element.href) {
      window.location.href = element.href;
      return;
    }

    element.dataset.confirmed = "true";
    element.click();
  });
});

document.querySelectorAll("[data-admin-search]").forEach((input) => {
  input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();
    document.querySelectorAll("[data-search-row]").forEach((row) => {
      row.hidden = query && !row.textContent.toLowerCase().includes(query);
    });
  });
});

function applyAdminTheme(mode) {
  const isDark = mode === "dark";
  document.body.classList.toggle("admin-theme-dark", isDark);
  document.body.classList.toggle("admin-theme-light", !isDark);
  document.documentElement.dataset.adminTheme = isDark ? "dark" : "light";
}

try {
  const storedTheme = localStorage.getItem("skillflow_admin_theme");
  if (storedTheme === "dark" || storedTheme === "light") {
    applyAdminTheme(storedTheme);
  } else if (document.body.classList.contains("admin-theme-dark")) {
    localStorage.setItem("skillflow_admin_theme", "dark");
  } else if (document.body.classList.contains("admin-theme-light")) {
    localStorage.setItem("skillflow_admin_theme", "light");
  }
} catch (error) {
  console.warn("Unable to read admin theme preference.", error);
}

document.querySelectorAll("[data-admin-theme-toggle]").forEach((toggle) => {
  toggle.addEventListener("change", () => {
    const mode = toggle.checked ? "dark" : "light";
    applyAdminTheme(mode);
    try {
      localStorage.setItem("skillflow_admin_theme", mode);
    } catch (error) {
      console.warn("Unable to save admin theme preference.", error);
    }
  });
});
