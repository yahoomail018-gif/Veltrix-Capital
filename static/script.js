const amountInput = document.getElementById("investmentAmount");
const tierButtons = document.querySelectorAll(".tier-btn");
const amountNotice = document.getElementById("amountNotice");

const resPlan = document.getElementById("resPlan");
const resDaily = document.getElementById("resDaily");
const resWeekly = document.getElementById("resWeekly");
const resMonthly = document.getElementById("resMonthly");
const resLockNote = document.getElementById("resLockNote");

// Keep the calculator limited to pages that have its controls so this file can host shared password toggles.
if (amountInput && amountNotice && resPlan && resDaily && resWeekly && resMonthly && resLockNote && tierButtons.length) {
  let currentRate = 0.08;
  let currentLock = "30 days";
  let currentPlanName = "Pro";

  function formatMoney(value) {
    return "$" + value.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function updateCalculator() {
    let rawAmount = parseFloat(amountInput.value);

    if (isNaN(rawAmount) || rawAmount < 100) {
      amountNotice.textContent = "Minimum investment is $100. Calculating from $100.";
      amountNotice.style.color = "#f59e0b";
      rawAmount = 100;
    } else {
      amountNotice.textContent = "Minimum deposit is $100.";
      amountNotice.style.color = "#94a3b8";
    }

    const daily = rawAmount * currentRate;
    const weekly = daily * 7;
    const monthly = daily * 30;

    resPlan.textContent = `${currentPlanName} (${(currentRate * 100).toFixed(3)}%)`;
    resDaily.textContent = formatMoney(daily);
    resWeekly.textContent = formatMoney(weekly);
    resMonthly.textContent = formatMoney(monthly);
    resLockNote.textContent = `Withdrawal unlocks after ${currentLock} from admin approval.`;
  }

  tierButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tierButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      currentRate = parseFloat(btn.dataset.rate);
      currentLock = btn.dataset.lock;
      currentPlanName = btn.dataset.name;
      updateCalculator();
    });
  });

  amountInput.addEventListener("input", updateCalculator);

  updateCalculator();
}

// Reveal a required free-text country only for the catch-all registration selection.
const registrationCountrySelect = document.getElementById("country");
const otherCountryInput = document.getElementById("other-country-group");
const otherCountryContainer = document.getElementById("other-country-container");
if (registrationCountrySelect && otherCountryInput && otherCountryContainer) {
  function syncOtherCountryField() {
    const isOtherCountry = registrationCountrySelect.value === "Other";
    otherCountryContainer.hidden = !isOtherCountry;
    otherCountryInput.required = isOtherCountry;
    if (!isOtherCountry) otherCountryInput.value = "";
  }

  registrationCountrySelect.addEventListener("change", syncOtherCountryField);
  syncOtherCountryField();
}

// Route the fixed dashboard actions through the existing tab system and reveal their panels before scrolling.
document.querySelectorAll("[data-action-bar-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    const tabName = button.dataset.actionBarTab;
    if (typeof window.switchTab !== "function") return;
    window.switchTab(tabName);
    const panel = document.querySelector(`[data-action-panel="${tabName}"]`);
    if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

// Reuse each page's existing navigation control from the fixed Menu item.
document.querySelectorAll("[data-action-bar-menu]").forEach((actionButton) => {
  const menu = document.getElementById(actionButton.getAttribute("aria-controls"));
  if (!menu) return;

  if (menu.matches("details")) {
    const syncDetailsState = () => {
      actionButton.setAttribute("aria-expanded", String(menu.open));
      menu.classList.toggle("is-quick-open", menu.open);
    };
    actionButton.addEventListener("click", () => {
      menu.open = !menu.open;
      syncDetailsState();
    });
    menu.addEventListener("toggle", syncDetailsState);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") menu.open = false;
    });
    document.addEventListener("click", (event) => {
      if (menu.open && !menu.contains(event.target) && !actionButton.contains(event.target)) {
        menu.open = false;
      }
    });
    return;
  }

  const dashboardToggle = document.querySelector("[data-mobile-menu-toggle]");
  if (dashboardToggle && menu.id === "dashboardMobileNav") {
    const setMenuOpen = (isOpen) => {
      menu.classList.toggle("is-open", isOpen);
      dashboardToggle.setAttribute("aria-expanded", String(isOpen));
      dashboardToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
      actionButton.setAttribute("aria-expanded", String(isOpen));
    };
    const toggleMenu = () => setMenuOpen(!menu.classList.contains("is-open"));
    dashboardToggle.addEventListener("click", toggleMenu);
    actionButton.addEventListener("click", toggleMenu);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    });
    document.addEventListener("click", (event) => {
      if (menu.classList.contains("is-open")
        && !menu.contains(event.target)
        && !actionButton.contains(event.target)
        && !dashboardToggle.contains(event.target)) {
        setMenuOpen(false);
      }
    });
    menu.querySelectorAll("a, button").forEach((item) => {
      item.addEventListener("click", () => setMenuOpen(false));
    });
    return;
  }

  actionButton.addEventListener("click", () => {
    menu.hidden = !menu.hidden;
    actionButton.setAttribute("aria-expanded", String(!menu.hidden));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      menu.hidden = true;
      actionButton.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("click", (event) => {
    if (!menu.hidden && !menu.contains(event.target) && !actionButton.contains(event.target)) {
      menu.hidden = true;
      actionButton.setAttribute("aria-expanded", "false");
    }
  });
  menu.querySelectorAll("a, button").forEach((item) => {
    item.addEventListener("click", () => {
      menu.hidden = true;
      actionButton.setAttribute("aria-expanded", "false");
    });
  });
});

// Each toggle controls only the password input named by its aria-controls attribute.
document.querySelectorAll("[data-password-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.getAttribute("aria-controls"));
    if (!input) return;

    const showPassword = input.type === "password";
    input.type = showPassword ? "text" : "password";
    button.textContent = showPassword ? "Hide" : "Show";
    button.setAttribute("aria-label", `${showPassword ? "Hide" : "Show"} password`);
    button.setAttribute("aria-pressed", String(showPassword));
  });
});

// Enter sends a chat message; Shift+Enter remains available for a multiline message.
document.querySelectorAll(".chat-compose textarea").forEach((input) => {
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    input.form?.requestSubmit();
  });
});

// Shared action feedback keeps loading states and timed banners consistent on every page.
const feedbackTimers = new WeakMap();
const ctaFallbackTimers = new WeakMap();

if (!document.getElementById("sharedActionFeedbackStyles")) {
  const style = document.createElement("style");
  style.id = "sharedActionFeedbackStyles";
  style.textContent = `
    .button-spinner {
      display: inline-block;
      width: 0.9rem;
      height: 0.9rem;
      margin-right: 0.55rem;
      border: 2px solid currentColor;
      border-top-color: transparent;
      border-radius: 50%;
      vertical-align: -0.12rem;
      animation: shared-button-spin 0.7s linear infinite;
    }
    @keyframes shared-button-spin { to { transform: rotate(360deg); } }
    button[aria-busy="true"] { cursor: wait; opacity: 0.85; }
    a[aria-busy="true"] { cursor: wait; pointer-events: none; }
  `;
  document.head.appendChild(style);
}

// Preserve markup, classes, pointer behavior, and disabled state so loading controls can be restored exactly.
window.setButtonLoading = (button, isLoading, loadingText) => {
  if (!button) return;

  if (isLoading) {
    if (button.dataset.loadingOriginalHtml === undefined) {
      button.dataset.loadingOriginalHtml = button.innerHTML;
      button.dataset.loadingOriginalDisabled = String(button.disabled === true);
      button.dataset.loadingOriginalClassName = button.className;
      button.dataset.loadingOriginalPointerEvents = button.style.pointerEvents;
    }
    if (button.tagName === "BUTTON") button.disabled = true;
    button.classList.add("is-loading");
    button.setAttribute("aria-busy", "true");
    if (button.tagName === "A") button.setAttribute("aria-disabled", "true");

    const spinner = document.createElement("span");
    spinner.className = "button-spinner";
    spinner.setAttribute("aria-hidden", "true");
    button.replaceChildren(spinner, document.createTextNode(loadingText || "Loading..."));
    return;
  }

  const fallbackTimer = ctaFallbackTimers.get(button);
  if (fallbackTimer) window.clearTimeout(fallbackTimer);
  ctaFallbackTimers.delete(button);

  const originalHtml = button.dataset.loadingOriginalHtml ?? button.dataset.originalHtml;
  if (originalHtml !== undefined) {
    button.innerHTML = originalHtml;
  }
  if (button.tagName === "BUTTON") {
    const originalDisabled = button.dataset.loadingOriginalDisabled
      ?? button.dataset.originalDisabled;
    button.disabled = originalDisabled === "true";
  }
  if (button.dataset.loadingOriginalClassName !== undefined) {
    button.className = button.dataset.loadingOriginalClassName;
  } else {
    button.classList.remove("is-loading", "loading", "is-disabled", "disabled");
  }
  if (button.dataset.loadingOriginalPointerEvents !== undefined) {
    button.style.pointerEvents = button.dataset.loadingOriginalPointerEvents;
  } else {
    button.style.removeProperty("pointer-events");
  }
  delete button.dataset.loadingOriginalHtml;
  delete button.dataset.loadingOriginalDisabled;
  delete button.dataset.loadingOriginalClassName;
  delete button.dataset.loadingOriginalPointerEvents;
  button.removeAttribute("aria-busy");
  button.removeAttribute("aria-disabled");
};

// Display a typed banner and replace its timer whenever a newer message is shown.
window.showStatusMessage = (element, message, type, autoHideMs = 4500) => {
  if (!element) return;
  const previousTimer = feedbackTimers.get(element);
  if (previousTimer) window.clearTimeout(previousTimer);

  const isStatusMessage = element.classList.contains("status-msg");
  const baseClass = isStatusMessage ? "status-msg" : "feedback";
  const visibleType = isStatusMessage
    ? (type === "ok" ? "success" : type === "err" ? "error" : type)
    : (type === "success" ? "ok" : type === "error" ? "err" : type);
  element.className = `${baseClass} ${visibleType}`;
  element.textContent = message;

  if (autoHideMs > 0) {
    const timer = window.setTimeout(() => {
      element.className = baseClass;
      element.textContent = "";
      feedbackTimers.delete(element);
    }, autoHideMs);
    feedbackTimers.set(element, timer);
  }
};

// Clearing a banner also cancels its pending hide callback before its element is reused.
window.clearStatusMessage = (element) => {
  if (!element) return;
  const timer = feedbackTimers.get(element);
  if (timer) window.clearTimeout(timer);
  feedbackTimers.delete(element);
  element.className = element.classList.contains("status-msg") ? "status-msg" : "feedback";
  element.textContent = "";
};

// Keep every desktop, mobile, and latest-alert unread badge synchronized from one count.
window.setUnreadAlertCount = (count) => {
  const parsedCount = Number(count);
  const displayCount = Number.isFinite(parsedCount)
    ? String(Math.max(0, Math.floor(parsedCount)))
    : "0";
  document.querySelectorAll(".unread-count").forEach((badge) => {
    badge.textContent = displayCount;
  });
};

// Retain the auth helper names as backwards-compatible aliases to the shared implementation.
window.setAuthButtonLoading = (button, message) => window.setButtonLoading(button, true, message);
window.restoreAuthButton = (button) => window.setButtonLoading(button, false);

// Show immediate feedback on in-app CTA links while the browser starts their navigation.
document.querySelectorAll("a.btn[href]").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey
      || event.shiftKey || event.altKey || link.target || link.hasAttribute("download")) return;
    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin || destination.hash) return;
    if (link.getAttribute("aria-busy") === "true") return;
    if (link.dataset.loadingOriginalHtml === undefined) {
      link.dataset.originalHtml = link.innerHTML;
    }
    window.setButtonLoading(link, true, "Opening...");
    // If a click does not complete navigation, remove its spinner instead of leaving it stuck.
    const fallbackTimer = window.setTimeout(() => {
      window.setButtonLoading(link, false);
    }, 4000);
    ctaFallbackTimers.set(link, fallbackTimer);
  });
});

// pageshow runs on both normal loads and bfcache restores, clearing stale CTA loading states on Back.
function restoreLoadingActionStates() {
  document.querySelectorAll(
    "[data-original-html], [data-loading-original-html], [aria-busy=\"true\"]",
  ).forEach((button) => {
    window.setButtonLoading(button, false);
  });
}

window.addEventListener("pageshow", restoreLoadingActionStates);

// Restore actions when a tab becomes visible again, including mobile browser Back/Forward returns.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    restoreLoadingActionStates();
  }
});

// Dashboard profit advances only after each approved deposit completes another 24-hour period.
const dashboardProfitElement = document.getElementById("statProfit");
if (dashboardProfitElement) {
  window.dashboardLiveProfitState = {
    baseProfit: 0,
    deposits: [],
    profitTiming: null,
  };

  window.refreshDashboardLiveProfit = (baseProfit, deposits, profitTiming) => {
    const parsedBase = Number(baseProfit);
    window.dashboardLiveProfitState.baseProfit = Number.isFinite(parsedBase) ? parsedBase : 0;
    window.dashboardLiveProfitState.deposits = Array.isArray(deposits) ? deposits : [];
    window.dashboardLiveProfitState.profitTiming = profitTiming || null;
    window.updateDashboardLiveProfit();
  };

  window.updateDashboardLiveProfit = () => {
    const state = window.dashboardLiveProfitState;
    const nowMs = Date.now();
    let liveProfit = 0;

    // Keep browser rendering consistent with the server's whole-day accrual calculation.
    state.deposits.forEach((deposit) => {
      if (deposit.status !== "Approved" || !deposit.approved_at) return;
      const amount = Number(deposit.amount);
      const dailyRate = Number(deposit.daily_rate);
      const approvedMs = Date.parse(deposit.approved_at);
      if (!Number.isFinite(amount) || !Number.isFinite(dailyRate)
        || !Number.isFinite(approvedMs)) return;
      const completedDays = Math.max(0, Math.floor((nowMs - approvedMs) / 86400000));
      liveProfit += amount * dailyRate * completedDays;
    });

    const total = state.baseProfit + liveProfit;
    dashboardProfitElement.textContent = `$${total.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

    const liveSubtext = document.getElementById("statLockStatus");
    if (liveSubtext) {
      liveSubtext.textContent = liveProfit > 0
        ? "Profit posts every 24 hours from approval"
        : "No approved deposit profit yet";
    }
    if (typeof window.updateActivePlanCountdowns === "function") {
      window.updateActivePlanCountdowns(nowMs);
    }
  };

  window.setInterval(window.updateDashboardLiveProfit, 1000);

  // Retry dashboard refreshes in the background without interrupting the last valid display.
  const scheduleDashboardRefresh = () => window.setTimeout(() => {
    if (typeof window.loadDashboardSummary === "function") {
      Promise.resolve(window.loadDashboardSummary()).finally(scheduleDashboardRefresh);
    } else {
      scheduleDashboardRefresh();
    }
  }, 30000);
  scheduleDashboardRefresh();
}

// Admin panel state and all displayed records come from the protected database overview API.
const adminGate = document.getElementById("adminGate");
if (adminGate) {
  const adminStorageKey = "veltrix_admin_passcode";
  const gateFeedback = document.getElementById("gateFeedback");
  const lockAdminButton = document.getElementById("lockAdminButton");
  const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  });

  // Route every admin banner through the shared auto-dismiss status helper.
  function showAdminFeedback(element, message, isError) {
    window.showStatusMessage(element, message, isError ? "error" : "success");
  }

  function formatAdminMoney(value) {
    const amount = Number(value);
    return currencyFormatter.format(Number.isFinite(amount) ? amount : 0);
  }

  // Format stored numeric strings without converting them through floating-point arithmetic.
  function formatAdminCryptoAmount(value, symbol) {
    const precision = { USDT: 2, BTC: 8, ETH: 6 }[symbol];
    if (value == null || !precision) return "";
    const rawAmount = String(value);
    if (!/^\d+(?:\.\d+)?$/.test(rawAmount)) return "";
    const [whole, fraction = ""] = rawAmount.split(".");
    return `${whole}.${fraction.padEnd(precision, "0").slice(0, precision)} ${symbol}`;
  }

  async function adminRequest(url, options) {
    const passcode = sessionStorage.getItem(adminStorageKey);
    if (!passcode) {
      throw new Error("Admin panel is locked. Enter the passcode to continue.");
    }

    const requestOptions = options || {};
    const headers = new Headers(requestOptions.headers || {});
    headers.set("X-Admin-Passcode", passcode);
    if (requestOptions.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const response = await fetch(url, {
      ...requestOptions,
      headers,
      credentials: "same-origin",
    });
    let result;
    try {
      result = await response.json();
    } catch (error) {
      throw new Error("The server returned an invalid response.");
    }
    if (!response.ok) {
      if (response.status === 401) {
        sessionStorage.removeItem(adminStorageKey);
        adminGate.style.display = "grid";
        lockAdminButton.hidden = true;
      }
      throw new Error(result.error || "Admin request failed.");
    }
    return result;
  }

  function appendTextCell(row, value, className) {
    const cell = document.createElement("td");
    if (className) cell.className = className;
    cell.textContent = value == null ? "" : String(value);
    row.appendChild(cell);
    return cell;
  }

  function renderAdminUsers(users) {
    const directory = document.getElementById("usersDirectoryBody");
    const userSelect = document.getElementById("targetUser");
    directory.replaceChildren();
    userSelect.replaceChildren();

    if (users.length === 0) {
      const emptyRow = document.createElement("tr");
      const emptyCell = appendTextCell(emptyRow, "No registered investors yet");
      emptyCell.colSpan = 7;
      directory.appendChild(emptyRow);
      const emptyOption = document.createElement("option");
      emptyOption.value = "";
      emptyOption.textContent = "No registered investors yet";
      userSelect.appendChild(emptyOption);
      userSelect.disabled = true;
      return;
    }

    userSelect.disabled = false;
    users.forEach((user) => {
      const option = document.createElement("option");
      option.value = String(user.id);
      option.textContent = `${user.full_name} (${user.active_tier || "None"} — ${formatAdminMoney(user.available_balance)})`;
      userSelect.appendChild(option);

      const row = document.createElement("tr");
      const investorCell = document.createElement("td");
      const name = document.createElement("strong");
      name.textContent = user.full_name || "";
      const email = document.createElement("span");
      email.style.cssText = "color:#94a3b8;font-size:0.8rem;";
      email.textContent = user.email || "";
      investorCell.append(name, document.createElement("br"), email);
      row.appendChild(investorCell);

      appendTextCell(row, user.country || "");
      const planCell = document.createElement("td");
      const plan = document.createElement("span");
      plan.className = user.active_tier === "VIP"
        ? "text-gold"
        : user.active_tier === "Standard"
          ? "text-cyan"
          : "text-emerald";
      const activeTier = user.active_tier || "None";
      const dailyRate = Number(user.daily_rate || 0) * 100;
      plan.textContent = activeTier === "None" ? "None" : `${activeTier} (${dailyRate.toFixed(3)}%)`;
      planCell.appendChild(plan);
      row.appendChild(planCell);

      appendTextCell(row, formatAdminMoney(user.available_balance));
      appendTextCell(row, formatAdminMoney(user.accumulated_profit));
      const lockDays = Number(user.lock_days || 0);
      appendTextCell(row, lockDays > 0 ? `${lockDays} day${lockDays === 1 ? "" : "s"}` : "No active lock");

      const actionCell = document.createElement("td");
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "btn btn-danger btn-sm";
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", async () => {
        if (!window.confirm("Permanently delete this investor and all their records?")) return;
        window.setButtonLoading(deleteButton, true, "Deleting...");
        try {
          await adminRequest(`/api/admin/users/${encodeURIComponent(user.id)}`, { method: "DELETE" });
          showAdminFeedback(
            document.getElementById("directoryFeedback"),
            "Investor and related records permanently deleted.",
            false,
          );
          await loadAdminOverview();
        } catch (error) {
          showAdminFeedback(document.getElementById("directoryFeedback"), error.message, true);
        } finally {
          window.setButtonLoading(deleteButton, false);
        }
      });
      actionCell.appendChild(deleteButton);
      row.appendChild(actionCell);
      directory.appendChild(row);
    });
  }

  function openReceiptModal(deposit) {
    const body = document.getElementById("receiptModalBody");
    body.replaceChildren();
    [
      ["Investor", deposit.full_name],
      ["Email", deposit.email],
      ["Amount Sent", formatAdminMoney(deposit.amount)],
      ["Exact Crypto Amount", formatAdminCryptoAmount(deposit.crypto_amount, deposit.crypto_symbol) || "Not recorded"],
      ["Matched Plan", `${deposit.tier_name} (${(Number(deposit.daily_rate || 0) * 100).toFixed(3)}%)`],
      ["Network", deposit.crypto_network],
      ["Transaction Reference", deposit.tx_reference],
      ["Receipt File", deposit.receipt_filename],
    ].forEach(([label, value]) => {
      const paragraph = document.createElement("p");
      paragraph.style.marginBottom = "0.4rem";
      const heading = document.createElement("strong");
      heading.textContent = `${label}: `;
      paragraph.append(heading, document.createTextNode(value == null ? "" : String(value)));
      body.appendChild(paragraph);
    });

    // Display only common raster image DataURLs; all record text is inserted as text, not HTML.
    if (typeof deposit.receipt_data === "string"
      && /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(deposit.receipt_data)) {
      const image = document.createElement("img");
      image.src = deposit.receipt_data;
      image.alt = "Submitted deposit receipt";
      image.style.cssText = "display:block;max-width:100%;max-height:360px;margin-top:1rem;";
      body.appendChild(image);
    }
    document.getElementById("receiptModal").classList.add("open");
  }

  function renderAdminDeposits(deposits) {
    const tableBody = document.getElementById("depositsTableBody");
    tableBody.replaceChildren();
    if (deposits.length === 0) {
      const emptyRow = document.createElement("tr");
      const emptyCell = appendTextCell(emptyRow, "No pending deposit receipts");
      emptyCell.colSpan = 7;
      tableBody.appendChild(emptyRow);
      return;
    }

    deposits.forEach((deposit) => {
      const row = document.createElement("tr");
      const investorCell = document.createElement("td");
      const investorName = document.createElement("strong");
      investorName.textContent = deposit.full_name || "";
      const investorEmail = document.createElement("span");
      investorEmail.style.cssText = "color:#94a3b8;font-size:0.8rem;";
      investorEmail.textContent = deposit.email || "";
      investorCell.append(investorName, document.createElement("br"), investorEmail);
      row.appendChild(investorCell);
      const amountCell = appendTextCell(row, formatAdminMoney(deposit.amount));
      const cryptoAmount = formatAdminCryptoAmount(deposit.crypto_amount, deposit.crypto_symbol);
      if (cryptoAmount) {
        const cryptoLine = document.createElement("span");
        cryptoLine.style.cssText = "display:block;color:#94a3b8;font-size:0.78rem;";
        cryptoLine.textContent = cryptoAmount;
        amountCell.appendChild(cryptoLine);
      }
      appendTextCell(
        row,
        `${deposit.tier_name} (${(Number(deposit.daily_rate || 0) * 100).toFixed(3)}% • ${Number(deposit.lock_days || 0)}d lock)`,
      );
      const networkCell = document.createElement("td");
      const networkName = document.createElement("span");
      networkName.textContent = deposit.crypto_network || "";
      const transactionRef = document.createElement("code");
      transactionRef.style.cssText =
        "display:block;max-width:100%;font-size:0.78rem;color:#94a3b8;overflow-wrap:anywhere;word-break:break-word;";
      transactionRef.textContent = deposit.tx_reference || "";
      networkCell.append(networkName, transactionRef);
      row.appendChild(networkCell);

      const receiptCell = document.createElement("td");
      const receiptButton = document.createElement("button");
      receiptButton.type = "button";
      receiptButton.className = "btn btn-outline btn-sm";
      receiptButton.textContent = deposit.receipt_filename ? "View Receipt" : "Receipt Details";
      receiptButton.addEventListener("click", () => openReceiptModal(deposit));
      receiptCell.appendChild(receiptButton);
      row.appendChild(receiptCell);

      const statusCell = document.createElement("td");
      const status = document.createElement("span");
      status.className = "status-badge status-pending";
      status.textContent = deposit.status || "Pending";
      statusCell.appendChild(status);
      row.appendChild(statusCell);

      const actionsCell = document.createElement("td");
      const actionGroup = document.createElement("div");
      actionGroup.className = "action-group";
      ["Approved", "Rejected"].forEach((decision) => {
        const actionButton = document.createElement("button");
        actionButton.type = "button";
        actionButton.className = `btn ${decision === "Approved" ? "btn-primary" : "btn-danger"} btn-sm`;
        actionButton.textContent = decision === "Approved" ? "Approve" : "Reject";
        actionButton.addEventListener("click", async () => {
          window.setButtonLoading(actionButton, true, decision === "Approved" ? "Approving..." : "Rejecting...");
          try {
            await adminRequest(`/api/admin/deposits/${encodeURIComponent(deposit.id)}/review`, {
              method: "POST",
              body: JSON.stringify({ decision }),
            });
            showAdminFeedback(
              document.getElementById("depositFeedback"),
              `Deposit ${decision.toLowerCase()} successfully.`,
              false,
            );
            await loadAdminOverview();
          } catch (error) {
            showAdminFeedback(document.getElementById("depositFeedback"), error.message, true);
          } finally {
            window.setButtonLoading(actionButton, false);
          }
        });
        actionGroup.appendChild(actionButton);
      });
      actionsCell.appendChild(actionGroup);
      row.appendChild(actionsCell);
      tableBody.appendChild(row);
    });
  }

  // Render only pending requests and make each admin decision explicit and auditable.
  function renderAdminWithdrawals(withdrawals) {
    const tableBody = document.getElementById("withdrawalsTableBody");
    tableBody.replaceChildren();
    if (withdrawals.length === 0) {
      const row = document.createElement("tr");
      const cell = appendTextCell(row, "No pending withdrawal requests");
      cell.colSpan = 7;
      tableBody.appendChild(row);
      return;
    }

    withdrawals.forEach((withdrawal) => {
      const row = document.createElement("tr");
      const investorCell = document.createElement("td");
      const name = document.createElement("strong");
      name.textContent = withdrawal.full_name || "";
      const email = document.createElement("span");
      email.style.cssText = "color:#94a3b8;font-size:0.8rem;";
      email.textContent = withdrawal.email || "";
      investorCell.append(name, document.createElement("br"), email);
      row.appendChild(investorCell);
      appendTextCell(row, formatAdminMoney(withdrawal.amount));
      appendTextCell(row, withdrawal.tier_name || "Legacy plan");
      appendTextCell(row, withdrawal.wallet_address || "");
      const requestedAt = withdrawal.created_at ? new Date(withdrawal.created_at) : null;
      appendTextCell(
        row,
        requestedAt && !Number.isNaN(requestedAt.getTime()) ? requestedAt.toLocaleString() : "—",
      );
      const statusCell = document.createElement("td");
      const status = document.createElement("span");
      status.className = "status-badge status-pending";
      status.textContent = withdrawal.status || "Pending";
      statusCell.appendChild(status);
      row.appendChild(statusCell);

      const actionsCell = document.createElement("td");
      const actionGroup = document.createElement("div");
      actionGroup.className = "action-group";
      ["Approved", "Rejected"].forEach((decision) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `btn ${decision === "Approved" ? "btn-primary" : "btn-danger"} btn-sm`;
        button.textContent = decision === "Approved" ? "Approve" : "Reject";
        button.addEventListener("click", async () => {
          window.setButtonLoading(button, true, decision === "Approved" ? "Approving..." : "Rejecting...");
          try {
            await adminRequest(`/api/admin/withdrawals/${encodeURIComponent(withdrawal.id)}/review`, {
              method: "POST",
              body: JSON.stringify({ decision }),
            });
            showAdminFeedback(
              document.getElementById("withdrawalFeedback"),
              `Withdrawal ${decision.toLowerCase()} successfully.`,
              false,
            );
            await loadAdminOverview();
          } catch (error) {
            showAdminFeedback(document.getElementById("withdrawalFeedback"), error.message, true);
          } finally {
            window.setButtonLoading(button, false);
          }
        });
        actionGroup.appendChild(button);
      });
      actionsCell.appendChild(actionGroup);
      row.appendChild(actionsCell);
      tableBody.appendChild(row);
    });
  }

  let selectedSupportUserId = null;
  let supportChatRequestInProgress = false;
  let supportConversationsRequestInProgress = false;
  let currentSupportConversations = [];

  function renderAdminSupportThreads(threads) {
    currentSupportConversations = threads;
    const list = document.getElementById("adminSupportThreads");
    const selectedId = selectedSupportUserId;
    list.replaceChildren();
    if (threads.length === 0) {
      const empty = document.createElement("p");
      empty.className = "chat-empty";
      empty.textContent = "No support conversations yet.";
      list.append(empty);
      return;
    }

    threads.forEach((thread) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "support-thread-button";
      button.setAttribute("aria-current", String(Number(thread.user_id) === Number(selectedId)));
      const heading = document.createElement("span");
      heading.className = "support-thread-heading";
      const name = document.createElement("strong");
      name.textContent = thread.full_name || "Investor";
      heading.append(name);
      const unreadCount = Number(thread.unread_count) || 0;
      if (unreadCount > 0) {
        const unreadBadge = document.createElement("span");
        unreadBadge.className = "support-unread-badge";
        unreadBadge.textContent = String(unreadCount);
        unreadBadge.setAttribute("aria-label", `${unreadCount} unread messages`);
        heading.append(unreadBadge);
      }

      const preview = document.createElement("span");
      preview.className = "support-thread-preview";
      preview.textContent = thread.last_message || "No messages yet.";
      const timestamp = document.createElement("time");
      timestamp.className = "support-thread-timestamp";
      const lastMessageAt = thread.last_message_at ? new Date(thread.last_message_at) : null;
      timestamp.textContent = lastMessageAt && !Number.isNaN(lastMessageAt.getTime())
        ? lastMessageAt.toLocaleString()
        : "Recent conversation";
      button.append(heading, preview, timestamp);
      button.addEventListener("click", () => {
        selectedSupportUserId = Number(thread.user_id);
        renderAdminSupportThreads(currentSupportConversations);
        loadAdminSupportMessages(selectedSupportUserId);
      });
      list.append(button);
    });
  }

  function renderAdminSupportMessages(messages) {
    const list = document.getElementById("adminSupportMessages");
    list.replaceChildren();
    if (!messages.length) {
      const empty = document.createElement("p");
      empty.className = "chat-empty";
      empty.textContent = "No messages in this conversation yet.";
      list.append(empty);
      return;
    }

    messages.forEach((message) => {
      const bubble = document.createElement("article");
      bubble.className = `chat-message ${message.sender_role === "admin" ? "admin" : "investor"}`;
      const content = document.createElement("div");
      content.textContent = message.message || "";
      const time = document.createElement("time");
      const sentAt = message.created_at ? new Date(message.created_at) : null;
      time.textContent = `${message.sender_role === "admin" ? "Support" : "Investor"} · ${
        sentAt && !Number.isNaN(sentAt.getTime()) ? sentAt.toLocaleString() : ""
      }`;
      bubble.append(content, time);
      list.append(bubble);
    });
    list.scrollTop = list.scrollHeight;
  }

  async function loadAdminSupportMessages(userId, options) {
    if (!userId || supportChatRequestInProgress) return;
    supportChatRequestInProgress = true;
    const status = document.getElementById("adminSupportStatus");
    try {
      const result = await adminRequest(
        `/api/admin/support/messages/${encodeURIComponent(userId)}`,
        { method: "GET", cache: "no-store" },
      );
      if (!result.user || !Array.isArray(result.messages)) {
        throw new Error("The support conversation response is incomplete.");
      }
      document.getElementById("adminSupportTitle").textContent =
        `${result.user.full_name || "Investor"} · ${result.user.email || ""}`;
      document.getElementById("adminSupportReply").disabled = false;
      document.querySelector("#adminSupportReplyForm button[type='submit']").disabled = false;
      renderAdminSupportMessages(result.messages);
      status.textContent = "Live updates refresh automatically every few seconds.";
      await loadAdminSupportConversations({ silent: true });
    } catch (error) {
      console.error("Unable to load admin support conversation:", error);
      if (!options || !options.silent) status.textContent = error.message || "Unable to load conversation.";
    } finally {
      supportChatRequestInProgress = false;
    }
  }

  async function loadAdminSupportConversations(options) {
    if (supportConversationsRequestInProgress) return;
    supportConversationsRequestInProgress = true;
    try {
      const result = await adminRequest("/api/admin/support/conversations", {
        method: "GET",
        cache: "no-store",
      });
      if (!Array.isArray(result.conversations)) {
        throw new Error("The support conversation list is incomplete.");
      }
      currentSupportConversations = result.conversations;
      renderAdminSupportThreads(currentSupportConversations);
    } catch (error) {
      console.error("Unable to refresh admin support conversations:", error);
      if (!options || !options.silent) {
        document.getElementById("adminSupportStatus").textContent =
          error.message || "Unable to load support conversations.";
      }
    } finally {
      supportConversationsRequestInProgress = false;
    }
  }

  function showAdminView(viewName) {
    const isSupport = viewName === "support";
    document.getElementById("adminOverviewView").hidden = isSupport;
    document.getElementById("adminSupportView").hidden = !isSupport;
    if (isSupport) {
      loadAdminSupportConversations();
      if (selectedSupportUserId) loadAdminSupportMessages(selectedSupportUserId);
    }
  }

  // The admin menu and fixed Support action switch between the overview and chat inbox.
  document.querySelectorAll("[data-admin-show-view]").forEach((button) => {
    button.addEventListener("click", () => {
      showAdminView(button.dataset.adminShowView);
      const menu = document.getElementById("adminQuickMenu");
      if (menu) menu.hidden = true;
      const menuButton = document.querySelector('[data-action-bar-menu][aria-controls="adminQuickMenu"]');
      if (menuButton) menuButton.setAttribute("aria-expanded", "false");
    });
  });

  function renderAdminOverview(data) {
    if (!Array.isArray(data.users) || !Array.isArray(data.deposits)
      || !Array.isArray(data.withdrawals) || !Array.isArray(data.support_threads)
      || !data.wallets || !data.stats) {
      throw new Error("The admin overview response is incomplete.");
    }

    document.getElementById("statUsers").textContent = String(data.stats.total_investors || 0);
    document.getElementById("statPendingDeposits").textContent = String(data.stats.pending_deposits || 0);
    document.getElementById("statTotalCapital").textContent = formatAdminMoney(data.stats.total_active_capital);
    document.getElementById("statAlertsSent").textContent = String(data.stats.alerts_sent_today || 0);

    renderAdminDeposits(data.deposits);
    renderAdminWithdrawals(data.withdrawals);
    renderAdminSupportThreads(data.support_threads);
    renderAdminUsers(data.users);
    document.getElementById("cfgUsdt").value = data.wallets["USDT (TRC20)"] || "";
    document.getElementById("cfgBtc").value = data.wallets["Bitcoin (BTC)"] || "";
    document.getElementById("cfgEth").value = data.wallets["Ethereum (ERC20)"] || "";
  }

  async function loadAdminOverview() {
    const overview = await adminRequest("/api/admin/overview", { method: "GET" });
    renderAdminOverview(overview);
    adminGate.style.display = "none";
    lockAdminButton.hidden = false;
    await loadAdminSupportConversations({ silent: true });
  }

  document.getElementById("gateForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const passcode = document.getElementById("adminPassInput").value.trim();
    const submitButton = event.currentTarget.querySelector('button[type="submit"]');
    window.setButtonLoading(submitButton, true, "Verifying...");
    window.clearStatusMessage(gateFeedback);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ passcode }),
      });
      let result;
      try {
        result = await response.json();
      } catch (error) {
        throw new Error("The server returned an invalid response.");
      }
      if (!response.ok) throw new Error(result.error || "Invalid admin passcode.");

      // Only a passcode accepted by the backend is persisted for this browser tab.
      sessionStorage.setItem(adminStorageKey, passcode);
      await loadAdminOverview();
    } catch (error) {
      showAdminFeedback(gateFeedback, error.message, true);
    } finally {
      window.setButtonLoading(submitButton, false);
    }
  });

  lockAdminButton.addEventListener("click", () => {
    sessionStorage.removeItem(adminStorageKey);
    document.getElementById("adminPassInput").value = "";
    window.clearStatusMessage(gateFeedback);
    lockAdminButton.hidden = true;
    adminGate.style.display = "grid";
  });

  document.getElementById("balanceEditForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const feedback = document.getElementById("balanceFeedback");
    const userId = document.getElementById("targetUser").value;
    const amount = Number(document.getElementById("editAmount").value);
    if (!userId) {
      showAdminFeedback(feedback, "Select a registered investor first.", true);
      return;
    }
    if (!Number.isFinite(amount) || amount < 0) {
      showAdminFeedback(feedback, "Please enter a valid dollar amount.", true);
      return;
    }

    const submitButton = event.currentTarget.querySelector('button[type="submit"]');
    window.setButtonLoading(submitButton, true, "Updating Balance...");
    try {
      const result = await adminRequest(`/api/admin/users/${encodeURIComponent(userId)}/balance`, {
        method: "POST",
        body: JSON.stringify({
          field: document.getElementById("balanceField").value,
          action: document.getElementById("editAction").value,
          amount,
          alert_message: document.getElementById("alertMessage").value.trim(),
        }),
      });
      showAdminFeedback(feedback, result.message || "Investor balance updated.", false);
      await loadAdminOverview();
      document.getElementById("editAmount").value = "";
      document.getElementById("alertMessage").value = "";
    } catch (error) {
      showAdminFeedback(feedback, error.message, true);
    } finally {
      window.setButtonLoading(submitButton, false);
    }
  });

  document.getElementById("walletSettingsForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const feedback = document.getElementById("walletFeedback");
    const submitButton = event.currentTarget.querySelector('button[type="submit"]');
    window.setButtonLoading(submitButton, true, "Saving Wallets...");
    try {
      const result = await adminRequest("/api/admin/wallets", {
        method: "POST",
        body: JSON.stringify({
          "USDT (TRC20)": document.getElementById("cfgUsdt").value.trim(),
          "Bitcoin (BTC)": document.getElementById("cfgBtc").value.trim(),
          "Ethereum (ERC20)": document.getElementById("cfgEth").value.trim(),
        }),
      });
      showAdminFeedback(feedback, result.message || "Platform wallet addresses saved.", false);
      await loadAdminOverview();
    } catch (error) {
      showAdminFeedback(feedback, error.message, true);
    } finally {
      window.setButtonLoading(submitButton, false);
    }
  });

  document.getElementById("adminSupportReplyForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const input = document.getElementById("adminSupportReply");
    const message = input.value.trim();
    const button = event.currentTarget.querySelector('button[type="submit"]');
    if (!selectedSupportUserId || !message) return;

    window.setButtonLoading(button, true, "Sending...");
    try {
      await adminRequest(
        `/api/admin/support/messages/${encodeURIComponent(selectedSupportUserId)}`,
        { method: "POST", body: JSON.stringify({ message }) },
      );
      input.value = "";
      await loadAdminSupportMessages(selectedSupportUserId);
      await loadAdminSupportConversations({ silent: true });
    } catch (error) {
      document.getElementById("adminSupportStatus").textContent =
        error.message || "Unable to send support reply.";
    } finally {
      window.setButtonLoading(button, false);
    }
  });

  window.setInterval(() => {
    const supportView = document.getElementById("adminSupportView");
    if (!supportView.hidden && !lockAdminButton.hidden) {
      loadAdminSupportConversations({ silent: true });
      if (selectedSupportUserId) {
        loadAdminSupportMessages(selectedSupportUserId, { silent: true });
      }
    }
  }, 4000);

  document.getElementById("receiptModal").addEventListener("click", (event) => {
    if (event.target.id === "receiptModal") {
      event.currentTarget.classList.remove("open");
    }
  });
  window.closeReceiptModal = () => document.getElementById("receiptModal").classList.remove("open");

  // A saved passcode is revalidated by fetching protected overview data on every page load.
  if (sessionStorage.getItem(adminStorageKey)) {
    loadAdminOverview().catch((error) => {
      showAdminFeedback(gateFeedback, error.message, true);
    });
  }
}