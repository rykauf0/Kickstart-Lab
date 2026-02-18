const adminKeyInput = document.getElementById("adminKeyInput");
const loadBtn = document.getElementById("loadBtn");
const statusText = document.getElementById("statusText");
const rowsBody = document.getElementById("rowsBody");

function escapeHtml(input) {
  return String(input)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderRows(rows) {
  if (!Array.isArray(rows) || rows.length === 0) {
    rowsBody.innerHTML = '<tr><td colspan="4" class="muted">No submissions yet.</td></tr>';
    return;
  }

  rowsBody.innerHTML = rows.map((row) => `
    <tr>
      <td>${escapeHtml(row.id)}</td>
      <td>${escapeHtml(row.tool)}</td>
      <td>${escapeHtml(row.use_case)}</td>
      <td>${escapeHtml(new Date(row.created_at).toLocaleString())}</td>
    </tr>
  `).join("");
}

async function loadEntries() {
  const key = adminKeyInput.value.trim();
  if (!key) {
    statusText.textContent = "Enter ADMIN_KEY first.";
    return;
  }

  statusText.textContent = "Loading entries...";
  try {
    const response = await fetch("/api/submissions", {
      method: "GET",
      headers: {
        "x-admin-key": key
      }
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.error || `HTTP ${response.status}`);
    }

    renderRows(payload.rows || []);
    statusText.textContent = `Loaded ${(payload.rows || []).length} entries.`;
  } catch (error) {
    statusText.textContent = `Load failed: ${String(error.message || error)}`;
  }
}

loadBtn.addEventListener("click", loadEntries);
adminKeyInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    loadEntries();
  }
});
