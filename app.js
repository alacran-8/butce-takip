(() => {
  const STORAGE_KEY = "butce_takip_transactions_v1";
  const BUDGETS_KEY = "butce_takip_budgets_v1";
  const THEME_KEY = "butce_takip_theme_v1";

  const THEME_META_COLORS = {
    light: "#F6F4FA",
    dark: "#0E0A18",
  };

  const CATEGORIES = {
    expense: ["Market", "Faturalar", "Ulaşım", "Yeme-İçme", "Kira", "Eğitim", "Sağlık", "Diğer"],
    income: ["Maaş", "Freelance", "Burs / Harçlık", "Yatırım", "Diğer Gelir"],
  };

  const currencyFormatter = new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
  });

  const dateFormatter = new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const monthTitleFormatter = new Intl.DateTimeFormat("tr-TR", {
    month: "long",
    year: "numeric",
  });

  const elements = {
    themeMeta: document.querySelector('meta[name="theme-color"]'),
    monthFilter: document.getElementById("monthFilter"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    themeIconMoon: document.getElementById("themeIconMoon"),
    themeIconSun: document.getElementById("themeIconSun"),
    storageAlert: document.getElementById("storageAlert"),
    netBalance: document.getElementById("netBalance"),
    balanceHint: document.getElementById("balanceHint"),
    budgetUnsetView: document.getElementById("budgetUnsetView"),
    openBudgetFormBtn: document.getElementById("openBudgetFormBtn"),
    budgetInlineForm: document.getElementById("budgetInlineForm"),
    budgetLimitInput: document.getElementById("budgetLimitInput"),
    budgetLimitError: document.getElementById("budgetLimitError"),
    cancelBudgetBtn: document.getElementById("cancelBudgetBtn"),
    budgetStatusView: document.getElementById("budgetStatusView"),
    budgetStatusText: document.getElementById("budgetStatusText"),
    budgetProgressTrack: document.getElementById("budgetProgressTrack"),
    budgetProgressFill: document.getElementById("budgetProgressFill"),
    budgetMetaText: document.getElementById("budgetMetaText"),
    editBudgetBtn: document.getElementById("editBudgetBtn"),
    removeBudgetBtn: document.getElementById("removeBudgetBtn"),
    totalIncome: document.getElementById("totalIncome"),
    incomeCount: document.getElementById("incomeCount"),
    totalExpense: document.getElementById("totalExpense"),
    expenseCount: document.getElementById("expenseCount"),
    savingsRow: document.getElementById("savingsRow"),
    savingsRate: document.getElementById("savingsRate"),
    formHeading: document.getElementById("formHeading"),
    cancelEditBtn: document.getElementById("cancelEditBtn"),
    editModeBanner: document.getElementById("editModeBanner"),
    form: document.getElementById("transactionForm"),
    typeRadios: document.querySelectorAll('input[name="type"]'),
    txTitle: document.getElementById("txTitle"),
    txTitleError: document.getElementById("txTitleError"),
    txAmount: document.getElementById("txAmount"),
    txAmountError: document.getElementById("txAmountError"),
    txDate: document.getElementById("txDate"),
    txDateError: document.getElementById("txDateError"),
    txCategory: document.getElementById("txCategory"),
    submitTxBtn: document.getElementById("submitTxBtn"),
    categoryBreakdown: document.getElementById("categoryBreakdown"),
    breakdownTotal: document.getElementById("breakdownTotal"),
    resultCount: document.getElementById("resultCount"),
    loadDemoBtn: document.getElementById("loadDemoBtn"),
    backupBtn: document.getElementById("backupBtn"),
    restoreBtn: document.getElementById("restoreBtn"),
    restoreInput: document.getElementById("restoreInput"),
    clearPeriodBtn: document.getElementById("clearPeriodBtn"),
    searchInput: document.getElementById("searchInput"),
    typeFilter: document.getElementById("typeFilter"),
    categoryFilter: document.getElementById("categoryFilter"),
    transactionList: document.getElementById("transactionList"),
    emptyFirstRun: document.getElementById("emptyFirstRun"),
    emptyDemoBtn: document.getElementById("emptyDemoBtn"),
    emptyFiltered: document.getElementById("emptyFiltered"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    toast: document.getElementById("toast"),
    toastMessage: document.getElementById("toastMessage"),
    toastUndoBtn: document.getElementById("toastUndoBtn"),
    toastCloseBtn: document.getElementById("toastCloseBtn"),
  };

  let transactions = loadJsonStorage(STORAGE_KEY, []);
  let budgets = loadJsonStorage(BUDGETS_KEY, {});
  let editingId = null;
  let undoAction = null;
  let toastTimer = null;

  function showStorageError(message) {
    elements.storageAlert.textContent = message;
    elements.storageAlert.hidden = false;
  }

  function clearStorageError() {
    elements.storageAlert.textContent = "";
    elements.storageAlert.hidden = true;
  }

  function loadJsonStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (Array.isArray(fallback)) {
        return Array.isArray(parsed) ? parsed : fallback;
      }
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : fallback;
    } catch {
      showStorageError("Kayıtlı tarayıcı verileri okunamadı. Veriler geçici olarak varsayılan durumda açıldı.");
      return fallback;
    }
  }

  function saveJsonStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      clearStorageError();
      return true;
    } catch {
      showStorageError("Değişiklikler tarayıcıya kaydedilemedi. Depolama alanını veya gizli sekme ayarlarını kontrol et.");
      return false;
    }
  }

  function getTodayISO() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function getCurrentMonthISO() {
    return getTodayISO().slice(0, 7);
  }

  function formatMonthLabel(monthIso) {
    if (!monthIso) return "Tüm zamanlar";
    const [year, month] = monthIso.split("-").map(Number);
    if (!year || !month) return monthIso;
    return monthTitleFormatter.format(new Date(year, month - 1, 1));
  }

  function createSvgIcon(paths) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "icon-sm");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.75");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    paths.forEach((d) => {
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
    });
    return svg;
  }

  function getSelectedFormType() {
    const checked = document.querySelector('input[name="type"]:checked');
    return checked ? checked.value : "expense";
  }

  function setSelectedFormType(type) {
    elements.typeRadios.forEach((radio) => {
      radio.checked = radio.value === type;
    });
    populateFormCategories(type);
  }

  function populateFormCategories(type, preferredCategory) {
    const list = CATEGORIES[type] || CATEGORIES.expense;
    elements.txCategory.innerHTML = "";
    list.forEach((cat) => {
      const option = document.createElement("option");
      option.value = cat;
      option.textContent = cat;
      elements.txCategory.appendChild(option);
    });
    if (preferredCategory && list.includes(preferredCategory)) {
      elements.txCategory.value = preferredCategory;
    }
  }

  function populateFilterCategories() {
    const previousValue = elements.categoryFilter.value;
    const allCats = [...new Set([...CATEGORIES.expense, ...CATEGORIES.income])];
    elements.categoryFilter.innerHTML = "";

    const defaultOption = document.createElement("option");
    defaultOption.value = "all";
    defaultOption.textContent = "Tüm Kategoriler";
    elements.categoryFilter.appendChild(defaultOption);

    allCats.forEach((cat) => {
      const option = document.createElement("option");
      option.value = cat;
      option.textContent = cat;
      elements.categoryFilter.appendChild(option);
    });

    if (allCats.includes(previousValue)) {
      elements.categoryFilter.value = previousValue;
    }
  }

  function syncStateToUrl() {
    if (!window.history || !window.history.replaceState) return;
    if (window.location.protocol !== "http:" && window.location.protocol !== "https:") return;

    const params = new URLSearchParams();
    const month = elements.monthFilter.value;
    const type = elements.typeFilter.value;
    const category = elements.categoryFilter.value;
    const q = elements.searchInput.value.trim();

    if (month && month !== getCurrentMonthISO()) params.set("month", month);
    if (!month) params.set("month", "all");
    if (type !== "all") params.set("type", type);
    if (category !== "all") params.set("category", category);
    if (q) params.set("q", q);

    const queryString = params.toString();
    const nextUrl = queryString ? `${window.location.pathname}?${queryString}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }

  function restoreFiltersFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const monthParam = params.get("month");
    const typeParam = params.get("type");
    const categoryParam = params.get("category");
    const qParam = params.get("q");

    if (monthParam === "all") {
      elements.monthFilter.value = "";
    } else if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
      elements.monthFilter.value = monthParam;
    } else {
      elements.monthFilter.value = getCurrentMonthISO();
    }

    if (typeParam === "income" || typeParam === "expense") {
      elements.typeFilter.value = typeParam;
    }

    if (categoryParam) {
      const hasCat = Array.from(elements.categoryFilter.options).some((opt) => opt.value === categoryParam);
      if (hasCat) elements.categoryFilter.value = categoryParam;
    }

    if (qParam) {
      elements.searchInput.value = qParam;
    }
  }

  function getMonthTransactions() {
    const selectedMonth = elements.monthFilter.value;
    if (!selectedMonth) return transactions;
    return transactions.filter((tx) => tx.date.startsWith(selectedMonth));
  }

  function getFilteredTransactions() {
    const query = elements.searchInput.value.trim().toLocaleLowerCase("tr-TR");
    const type = elements.typeFilter.value;
    const category = elements.categoryFilter.value;

    return getMonthTransactions()
      .filter((tx) => {
        if (type !== "all" && tx.type !== type) return false;
        if (category !== "all" && tx.category !== category) return false;
        if (query) {
          const hay = `${tx.title} ${tx.category}`.toLocaleLowerCase("tr-TR");
          if (!hay.includes(query)) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  }

  function getActiveBudgetKey() {
    return elements.monthFilter.value || "all";
  }

  function renderSummary(monthItems) {
    let income = 0;
    let expense = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    monthItems.forEach((tx) => {
      if (tx.type === "income") {
        income += tx.amount;
        incomeCount += 1;
      } else {
        expense += tx.amount;
        expenseCount += 1;
      }
    });

    const net = income - expense;
    elements.netBalance.textContent = currencyFormatter.format(net);
    elements.netBalance.classList.toggle("negative", net < 0);
    elements.totalIncome.textContent = `+${currencyFormatter.format(income)}`;
    elements.totalExpense.textContent = `-${currencyFormatter.format(expense)}`;
    elements.incomeCount.textContent = `${incomeCount} işlem`;
    elements.expenseCount.textContent = `${expenseCount} işlem`;
    elements.balanceHint.textContent = formatMonthLabel(elements.monthFilter.value);

    if (income > 0) {
      const rate = Math.round(((income - expense) / income) * 100);
      elements.savingsRate.textContent = `%${rate}`;
      elements.savingsRow.hidden = false;
    } else {
      elements.savingsRow.hidden = true;
    }

    renderBudgetBar(expense);
  }

  function renderBudgetBar(currentExpense) {
    const key = getActiveBudgetKey();
    const limit = Number(budgets[key]);
    const isFormOpen = !elements.budgetInlineForm.hidden;

    if (isFormOpen) {
      elements.budgetUnsetView.hidden = true;
      elements.budgetStatusView.hidden = true;
      return;
    }

    if (!Number.isFinite(limit) || limit <= 0) {
      elements.budgetUnsetView.hidden = false;
      elements.budgetStatusView.hidden = true;
      return;
    }

    elements.budgetUnsetView.hidden = true;
    elements.budgetStatusView.hidden = false;

    const rawPercent = Math.round((currentExpense / limit) * 100);
    const barPercent = Math.min(100, Math.max(0, rawPercent));
    const remaining = limit - currentExpense;

    elements.budgetStatusView.classList.remove("is-warning", "is-exceeded");
    if (rawPercent >= 100) {
      elements.budgetStatusView.classList.add("is-exceeded");
      elements.budgetStatusText.textContent = `Bütçe limiti ${currencyFormatter.format(Math.abs(remaining))} aşıldı (%${rawPercent})`;
    } else if (rawPercent >= 80) {
      elements.budgetStatusView.classList.add("is-warning");
      elements.budgetStatusText.textContent = `Bütçe limitine yaklaşıldı (%${rawPercent}), kalan ${currencyFormatter.format(remaining)}`;
    } else {
      elements.budgetStatusText.textContent = `Limitin %${rawPercent} kullanıldı, kalan ${currencyFormatter.format(remaining)}`;
    }

    elements.budgetProgressTrack.setAttribute("aria-valuenow", String(barPercent));
    elements.budgetProgressFill.style.width = `${barPercent}%`;
    elements.budgetMetaText.textContent = `${currencyFormatter.format(currentExpense)} / ${currencyFormatter.format(limit)}`;
  }

  function openBudgetForm() {
    const key = getActiveBudgetKey();
    const existing = budgets[key];
    elements.budgetLimitInput.value = existing ? String(existing) : "";
    elements.budgetLimitError.textContent = "";
    elements.budgetLimitInput.removeAttribute("aria-invalid");
    elements.budgetInlineForm.hidden = false;
    elements.budgetUnsetView.hidden = true;
    elements.budgetStatusView.hidden = true;
    elements.budgetLimitInput.focus();
  }

  function closeBudgetForm() {
    elements.budgetInlineForm.hidden = true;
    elements.budgetLimitError.textContent = "";
    elements.budgetLimitInput.removeAttribute("aria-invalid");
    renderAll();
  }

  function handleBudgetSubmit(event) {
    event.preventDefault();
    const value = Number.parseFloat(elements.budgetLimitInput.value);
    if (!Number.isFinite(value) || value <= 0) {
      elements.budgetLimitError.textContent = "Limit 0'dan büyük bir tutar olmalıdır.";
      elements.budgetLimitInput.setAttribute("aria-invalid", "true");
      elements.budgetLimitInput.focus();
      return;
    }

    const key = getActiveBudgetKey();
    budgets[key] = Math.round(value * 100) / 100;
    saveJsonStorage(BUDGETS_KEY, budgets);
    closeBudgetForm();
    showToast("Aylık bütçe limiti kaydedildi.");
  }

  function removeBudgetLimit() {
    const key = getActiveBudgetKey();
    const previousLimit = budgets[key];
    if (!previousLimit) return;

    delete budgets[key];
    saveJsonStorage(BUDGETS_KEY, budgets);
    renderAll();

    showToast("Bütçe limiti kaldırıldı.", () => {
      budgets[key] = previousLimit;
      saveJsonStorage(BUDGETS_KEY, budgets);
      renderAll();
    });
  }

  function renderBreakdown(monthItems) {
    const expenses = monthItems.filter((tx) => tx.type === "expense");
    const total = expenses.reduce((sum, tx) => sum + tx.amount, 0);
    elements.breakdownTotal.textContent = currencyFormatter.format(total);
    elements.categoryBreakdown.innerHTML = "";

    if (expenses.length === 0 || total === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-note";
      empty.textContent = "Bu dönemde henüz gider kaydı yok.";
      elements.categoryBreakdown.appendChild(empty);
      return;
    }

    const totalsByCategory = {};
    expenses.forEach((tx) => {
      totalsByCategory[tx.category] = (totalsByCategory[tx.category] || 0) + tx.amount;
    });

    const sorted = Object.entries(totalsByCategory).sort((a, b) => b[1] - a[1]);
    const activeCat = elements.categoryFilter.value;
    const activeType = elements.typeFilter.value;

    sorted.forEach(([category, amount]) => {
      const percent = Math.round((amount / total) * 100);
      const isSelected = activeCat === category && (activeType === "expense" || activeType === "all");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "breakdown-btn";
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      btn.title = isSelected ? `${category} filtresini kaldır` : `${category} giderlerini filtrele`;

      const meta = document.createElement("div");
      meta.className = "breakdown-meta";

      const nameEl = document.createElement("span");
      nameEl.textContent = `${category} (%${percent})`;

      const amountEl = document.createElement("span");
      amountEl.className = "breakdown-amount mono";
      amountEl.textContent = currencyFormatter.format(amount);

      meta.append(nameEl, amountEl);

      const track = document.createElement("div");
      track.className = "bar-track";

      const fill = document.createElement("div");
      fill.className = "bar-fill";
      fill.style.width = `${percent}%`;

      track.appendChild(fill);
      btn.append(meta, track);

      btn.addEventListener("click", () => {
        if (elements.categoryFilter.value === category && elements.typeFilter.value === "expense") {
          elements.categoryFilter.value = "all";
          elements.typeFilter.value = "all";
        } else {
          elements.typeFilter.value = "expense";
          elements.categoryFilter.value = category;
        }
        syncStateToUrl();
        renderAll();
      });

      elements.categoryBreakdown.appendChild(btn);
    });
  }

  function formatDisplayDate(isoDate) {
    const [year, month, day] = isoDate.split("-").map(Number);
    if (!year || !month || !day) return isoDate;
    return dateFormatter.format(new Date(year, month - 1, day));
  }

  function renderTransactionList(monthItems, filteredItems) {
    elements.transactionList.innerHTML = "";
    elements.resultCount.textContent = `${filteredItems.length} kayıt`;
    elements.clearPeriodBtn.hidden = monthItems.length === 0;

    if (monthItems.length === 0) {
      elements.emptyFirstRun.hidden = false;
      elements.emptyFiltered.hidden = true;
      return;
    }

    if (filteredItems.length === 0) {
      elements.emptyFirstRun.hidden = true;
      elements.emptyFiltered.hidden = false;
      return;
    }

    elements.emptyFirstRun.hidden = true;
    elements.emptyFiltered.hidden = true;

    filteredItems.forEach((tx) => {
      const li = document.createElement("li");
      li.className = "tx-item";
      if (editingId === tx.id) {
        li.classList.add("is-editing");
      }

      const info = document.createElement("div");
      info.className = "tx-info";

      const title = document.createElement("p");
      title.className = "tx-title";
      title.textContent = tx.title;

      const sub = document.createElement("div");
      sub.className = "tx-sub";

      const tag = document.createElement("span");
      tag.className = "category-tag";
      tag.textContent = tx.category;

      const dateEl = document.createElement("span");
      dateEl.className = "mono";
      dateEl.textContent = formatDisplayDate(tx.date);

      sub.append(tag, dateEl);
      info.append(title, sub);

      const right = document.createElement("div");
      right.className = "tx-right";

      const amountEl = document.createElement("span");
      amountEl.className = `tx-amount mono ${tx.type}`;
      const sign = tx.type === "income" ? "+" : "-";
      amountEl.textContent = `${sign}${currencyFormatter.format(tx.amount)}`;

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn-icon-sm";
      editBtn.setAttribute("aria-label", `${tx.title} işlemini düzenle`);
      editBtn.title = "Düzenle";
      editBtn.appendChild(createSvgIcon(["M12 20h9", "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"]));
      editBtn.addEventListener("click", () => startEditTransaction(tx.id));

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn-icon-sm btn-delete-item";
      deleteBtn.setAttribute("aria-label", `${tx.title} işlemini sil`);
      deleteBtn.title = "Sil";
      deleteBtn.appendChild(createSvgIcon(["M3 6h18", "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6", "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"]));
      deleteBtn.addEventListener("click", () => deleteTransaction(tx.id));

      right.append(amountEl, editBtn, deleteBtn);
      li.append(info, right);
      elements.transactionList.appendChild(li);
    });
  }

  function renderAll() {
    const monthItems = getMonthTransactions();
    const filteredItems = getFilteredTransactions();
    renderSummary(monthItems);
    renderBreakdown(monthItems);
    renderTransactionList(monthItems, filteredItems);
  }

  function clearFormErrors() {
    [
      [elements.txTitle, elements.txTitleError],
      [elements.txAmount, elements.txAmountError],
      [elements.txDate, elements.txDateError],
    ].forEach(([input, errEl]) => {
      input.removeAttribute("aria-invalid");
      errEl.textContent = "";
    });
  }

  function startEditTransaction(id) {
    const target = transactions.find((tx) => tx.id === id);
    if (!target) return;

    clearFormErrors();
    editingId = id;
    setSelectedFormType(target.type);
    populateFormCategories(target.type, target.category);
    elements.txTitle.value = target.title;
    elements.txAmount.value = String(target.amount);
    elements.txDate.value = target.date;

    elements.formHeading.textContent = "İşlemi Düzenle";
    elements.submitTxBtn.textContent = "Değişiklikleri Kaydet";
    elements.cancelEditBtn.hidden = false;
    elements.editModeBanner.hidden = false;

    renderAll();
    elements.txTitle.focus();
  }

  function cancelEditMode() {
    if (!editingId) return;
    editingId = null;
    clearFormErrors();
    elements.formHeading.textContent = "Yeni İşlem Ekle";
    elements.submitTxBtn.textContent = "İşlemi Kaydet";
    elements.cancelEditBtn.hidden = true;
    elements.editModeBanner.hidden = true;
    elements.txTitle.value = "";
    elements.txAmount.value = "";
    elements.txDate.value = getTodayISO();
    setSelectedFormType("expense");
    renderAll();
  }

  function deleteTransaction(id) {
    const index = transactions.findIndex((tx) => tx.id === id);
    if (index === -1) return;

    const removed = transactions[index];
    if (editingId === id) {
      cancelEditMode();
    }

    transactions.splice(index, 1);
    saveJsonStorage(STORAGE_KEY, transactions);
    renderAll();

    showToast(`"${removed.title}" silindi.`, () => {
      transactions.splice(Math.min(index, transactions.length), 0, removed);
      saveJsonStorage(STORAGE_KEY, transactions);
      renderAll();
    });
  }

  function clearCurrentPeriod() {
    const month = elements.monthFilter.value;
    const removedItems = getMonthTransactions();
    if (removedItems.length === 0) return;

    const removedIds = new Set(removedItems.map((tx) => tx.id));
    if (editingId && removedIds.has(editingId)) {
      cancelEditMode();
    }

    const snapshot = [...transactions];
    transactions = month ? transactions.filter((tx) => !tx.date.startsWith(month)) : [];
    saveJsonStorage(STORAGE_KEY, transactions);
    renderAll();

    showToast(`${removedItems.length} işlem dönemden temizlendi.`, () => {
      transactions = snapshot;
      saveJsonStorage(STORAGE_KEY, transactions);
      renderAll();
    });
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    clearFormErrors();

    const type = getSelectedFormType();
    const title = elements.txTitle.value.trim();
    const amount = Number.parseFloat(elements.txAmount.value);
    const date = elements.txDate.value;
    const category = elements.txCategory.value;

    let firstInvalid = null;

    if (!title) {
      elements.txTitleError.textContent = "Kısa bir açıklama yaz (ör. Market alışverişi).";
      elements.txTitle.setAttribute("aria-invalid", "true");
      firstInvalid = firstInvalid || elements.txTitle;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      elements.txAmountError.textContent = "Tutar 0'dan büyük bir sayı olmalıdır.";
      elements.txAmount.setAttribute("aria-invalid", "true");
      firstInvalid = firstInvalid || elements.txAmount;
    }

    if (!date) {
      elements.txDateError.textContent = "Geçerli bir tarih seç.";
      elements.txDate.setAttribute("aria-invalid", "true");
      firstInvalid = firstInvalid || elements.txDate;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const normalizedAmount = Math.round(amount * 100) / 100;

    if (editingId) {
      const idx = transactions.findIndex((tx) => tx.id === editingId);
      if (idx !== -1) {
        transactions[idx] = {
          ...transactions[idx],
          type,
          title,
          amount: normalizedAmount,
          date,
          category,
        };
      }
      saveJsonStorage(STORAGE_KEY, transactions);
      cancelEditMode();
      showToast("İşlem güncellendi.");
    } else {
      const newTx = {
        id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        type,
        title,
        amount: normalizedAmount,
        date,
        category,
        createdAt: Date.now(),
      };

      transactions.push(newTx);
      saveJsonStorage(STORAGE_KEY, transactions);

      if (elements.monthFilter.value && !date.startsWith(elements.monthFilter.value)) {
        elements.monthFilter.value = date.slice(0, 7);
        syncStateToUrl();
      }

      elements.txTitle.value = "";
      elements.txAmount.value = "";
      elements.txTitle.focus();
      renderAll();
      showToast("İşlem eklendi.");
    }
  }

  function loadDemoData() {
    const month = elements.monthFilter.value || getCurrentMonthISO();
    const samples = [
      { type: "income", title: "Aylık Maaş", amount: 38500, category: "Maaş", day: "01" },
      { type: "income", title: "Freelance Web Tasarım", amount: 6500, category: "Freelance", day: "12" },
      { type: "expense", title: "Ev Kirası", amount: 15000, category: "Kira", day: "02" },
      { type: "expense", title: "Haftalık Market Alışverişi", amount: 3450, category: "Market", day: "05" },
      { type: "expense", title: "Elektrik ve İnternet Faturası", amount: 1620, category: "Faturalar", day: "08" },
      { type: "expense", title: "Toplu Taşıma Kartı", amount: 1350, category: "Ulaşım", day: "09" },
      { type: "expense", title: "Online Kurs Üyeliği", amount: 890, category: "Eğitim", day: "14" },
      { type: "expense", title: "Akşam Yemeği", amount: 1240, category: "Yeme-İçme", day: "16" },
    ];

    const now = Date.now();
    const demoRecords = samples.map((s, index) => ({
      id: `demo-${now}-${index}`,
      type: s.type,
      title: s.title,
      amount: s.amount,
      date: `${month}-${s.day}`,
      category: s.category,
      createdAt: now + index,
    }));

    transactions = [...transactions, ...demoRecords];
    saveJsonStorage(STORAGE_KEY, transactions);
    renderAll();
    showToast("Örnek veriler yüklendi.");
  }

  function resetFilters() {
    elements.searchInput.value = "";
    elements.typeFilter.value = "all";
    elements.categoryFilter.value = "all";
    syncStateToUrl();
    renderAll();
  }

  function exportCsv() {
    const items = getFilteredTransactions();
    if (items.length === 0) {
      showToast("Dışa aktarılacak işlem bulunamadı.");
      return;
    }

    const header = ["Tarih", "Tür", "Kategori", "Açıklama", "Tutar (TRY)"];
    const escapeCell = (val) => `"${String(val).replace(/"/g, '""')}"`;

    const rows = items.map((tx) => [
      tx.date,
      tx.type === "income" ? "Gelir" : "Gider",
      tx.category,
      tx.title,
      tx.amount.toFixed(2),
    ]);

    const csvContent = "\uFEFF" + [header, ...rows].map((r) => r.map(escapeCell).join(";")).join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `butce-takip-${elements.monthFilter.value || "tumu"}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("CSV dosyası indirildi.");
  }

  function downloadBackup() {
    const payload = {
      app: "butce-takip",
      version: 1,
      exportedAt: new Date().toISOString(),
      transactions,
      budgets,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `butce-takip-yedek-${getTodayISO()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Yedek dosyası indirildi.");
  }

  function isValidTransaction(tx) {
    return (
      tx &&
      typeof tx === "object" &&
      typeof tx.id === "string" &&
      (tx.type === "income" || tx.type === "expense") &&
      typeof tx.title === "string" &&
      Number.isFinite(tx.amount) &&
      tx.amount > 0 &&
      typeof tx.date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(tx.date) &&
      typeof tx.category === "string"
    );
  }

  async function restoreBackup(file) {
    let data;
    try {
      data = JSON.parse(await file.text());
    } catch {
      showToast("Dosya okunamadı: geçerli bir JSON yedeği seç.");
      return;
    }

    if (!data || data.app !== "butce-takip" || !Array.isArray(data.transactions)) {
      showToast("Bu dosya bir Bütçe Takip yedeği değil.");
      return;
    }

    const valid = data.transactions.filter(isValidTransaction);
    const skipped = data.transactions.length - valid.length;
    const incomingBudgets = {};
    if (data.budgets && typeof data.budgets === "object" && !Array.isArray(data.budgets)) {
      Object.entries(data.budgets).forEach(([month, limit]) => {
        if ((month === "all" || /^\d{4}-\d{2}$/.test(month)) && Number.isFinite(limit) && limit > 0) {
          incomingBudgets[month] = limit;
        }
      });
    }

    const previousTransactions = [...transactions];
    const previousBudgets = { ...budgets };
    const knownIds = new Set(transactions.map((tx) => tx.id));
    const fresh = valid.filter((tx) => !knownIds.has(tx.id));

    if (editingId) cancelEditMode();
    transactions = [...transactions, ...fresh];
    budgets = { ...incomingBudgets, ...budgets };
    saveJsonStorage(STORAGE_KEY, transactions);
    saveJsonStorage(BUDGETS_KEY, budgets);
    renderAll();

    const note = skipped > 0 ? ` ${skipped} geçersiz kayıt atlandı.` : "";
    showToast(`${fresh.length} işlem yüklendi.${note}`, () => {
      transactions = previousTransactions;
      budgets = previousBudgets;
      saveJsonStorage(STORAGE_KEY, transactions);
      saveJsonStorage(BUDGETS_KEY, budgets);
      renderAll();
    });
  }

  function showToast(message, onUndo) {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    undoAction = typeof onUndo === "function" ? onUndo : null;
    elements.toastMessage.textContent = message;
    elements.toastUndoBtn.hidden = !undoAction;
    elements.toast.hidden = false;

    toastTimer = setTimeout(() => {
      hideToast();
    }, 6000);
  }

  function hideToast() {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    undoAction = null;
    elements.toast.hidden = true;
  }

  function applyTheme(theme) {
    const nextTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", nextTheme);
    if (elements.themeMeta) {
      elements.themeMeta.setAttribute("content", THEME_META_COLORS[nextTheme]);
    }
    elements.themeToggleBtn.setAttribute("aria-pressed", nextTheme === "dark" ? "true" : "false");
    elements.themeToggleBtn.setAttribute(
      "aria-label",
      nextTheme === "dark" ? "Açık temaya geç" : "Koyu temaya geç"
    );
    elements.themeIconMoon.toggleAttribute("hidden", nextTheme === "dark");
    elements.themeIconSun.toggleAttribute("hidden", nextTheme !== "dark");

    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch {
      // Depolama kisitliysa tema bellek icinde uygulanmaya devam eder
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch {
      saved = null;
    }
    if (saved === "dark" || saved === "light") {
      applyTheme(saved);
      return;
    }
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  }

  function init() {
    initTheme();
    elements.txDate.value = getTodayISO();

    populateFormCategories(getSelectedFormType());
    populateFilterCategories();
    restoreFiltersFromUrl();

    elements.typeRadios.forEach((radio) => {
      radio.addEventListener("change", () => populateFormCategories(radio.value));
    });

    elements.form.addEventListener("submit", handleFormSubmit);
    elements.cancelEditBtn.addEventListener("click", cancelEditMode);

    elements.openBudgetFormBtn.addEventListener("click", openBudgetForm);
    elements.editBudgetBtn.addEventListener("click", openBudgetForm);
    elements.cancelBudgetBtn.addEventListener("click", closeBudgetForm);
    elements.budgetInlineForm.addEventListener("submit", handleBudgetSubmit);
    elements.removeBudgetBtn.addEventListener("click", removeBudgetLimit);

    elements.monthFilter.addEventListener("change", () => {
      if (!elements.budgetInlineForm.hidden) {
        closeBudgetForm();
      }
      syncStateToUrl();
      renderAll();
    });

    elements.searchInput.addEventListener("input", () => {
      syncStateToUrl();
      renderAll();
    });

    elements.typeFilter.addEventListener("change", () => {
      syncStateToUrl();
      renderAll();
    });

    elements.categoryFilter.addEventListener("change", () => {
      syncStateToUrl();
      renderAll();
    });

    elements.loadDemoBtn.addEventListener("click", loadDemoData);
    elements.emptyDemoBtn.addEventListener("click", loadDemoData);
    elements.resetFiltersBtn.addEventListener("click", resetFilters);
    elements.clearPeriodBtn.addEventListener("click", clearCurrentPeriod);
    elements.exportCsvBtn.addEventListener("click", exportCsv);
    elements.backupBtn.addEventListener("click", downloadBackup);
    elements.restoreBtn.addEventListener("click", () => elements.restoreInput.click());
    elements.restoreInput.addEventListener("change", () => {
      const file = elements.restoreInput.files[0];
      elements.restoreInput.value = "";
      if (file) restoreBackup(file);
    });

    elements.themeToggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });

    elements.toastUndoBtn.addEventListener("click", () => {
      const fn = undoAction;
      hideToast();
      if (fn) fn();
    });

    elements.toastCloseBtn.addEventListener("click", hideToast);

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (!elements.toast.hidden) {
        hideToast();
        return;
      }
      if (!elements.budgetInlineForm.hidden) {
        closeBudgetForm();
        return;
      }
      if (editingId) {
        cancelEditMode();
      }
    });

    renderAll();
  }

  init();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
