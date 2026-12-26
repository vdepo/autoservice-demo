(() => {
  "use strict";

  // Данные синхронизированы с ./demo-autobot/config.py
  const CATEGORIES = [
    {
      key: "wrap",
      label: "Оклейка плёнкой",
      from: "от 45 000 ₽",
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/></svg>',
    },
    {
      key: "detailing",
      label: "Полировка и химчистка",
      from: "от 14 000 ₽",
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/></svg>',
    },
    {
      key: "service",
      label: "ТО и ремонт",
      from: "от 4 500 ₽",
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4.5 4.5 0 0 0-6.1 6.1L4 17l3 3 4.6-4.6a4.5 4.5 0 0 0 6.1-6.1l-2.6 2.6-2.4-2.4 2-3.2z"/></svg>',
    },
    {
      key: "tires",
      label: "Шиномонтаж",
      from: "от 2 200 ₽",
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4v5M12 15v5M4 12h5M15 12h5"/></svg>',
    },
  ];

  const CAR_CLASSES = [
    { key: "sedan", label: "Седан" },
    { key: "crossover", label: "Кроссовер" },
    { key: "suv", label: "Внедорожник" },
  ];

  const PRICES = {
    wrap: {
      sedan: "45 000 – 65 000 ₽",
      crossover: "55 000 – 80 000 ₽",
      suv: "65 000 – 95 000 ₽",
    },
    detailing: {
      sedan: "14 000 – 22 000 ₽",
      crossover: "17 000 – 26 000 ₽",
      suv: "20 000 – 32 000 ₽",
    },
    service: {
      sedan: "4 500 – 12 000 ₽",
      crossover: "5 500 – 15 000 ₽",
      suv: "6 500 – 18 000 ₽",
    },
    tires: {
      sedan: "2 200 – 3 200 ₽",
      crossover: "2 800 – 4 000 ₽",
      suv: "3 400 – 4 800 ₽",
    },
  };

  const TIME_SLOTS = ["09:00", "11:00", "13:00", "15:00", "17:00", "19:00"];
  const WEEKDAYS_RU = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
  const MONTHS_RU = [
    "янв",
    "фев",
    "мар",
    "апр",
    "май",
    "июн",
    "июл",
    "авг",
    "сен",
    "окт",
    "ноя",
    "дек",
  ];

  function buildUpcomingDays(count) {
    const days = [];
    const base = new Date();
    base.setHours(12, 0, 0, 0);

    for (let i = 0; i < count; i += 1) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);

      const dateStr = `${d.getDate()} ${MONTHS_RU[d.getMonth()]}`;
      let topLabel = WEEKDAYS_RU[d.getDay()];
      if (i === 0) topLabel = "Сегодня";
      else if (i === 1) topLabel = "Завтра";

      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      days.push({
        key: iso,
        isToday: i === 0,
        topLabel,
        dateStr,
        fullLabel: `${topLabel}, ${dateStr}`,
      });
    }
    return days;
  }

  function isSlotPastToday(slot) {
    const [hours, minutes] = slot.split(":").map(Number);
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    return hours * 60 + minutes <= currentMinutes;
  }

  const UPCOMING_DAYS = buildUpcomingDays(6);

  function getDefaultDayKey() {
    const todayHasOpenSlots = TIME_SLOTS.some((slot) => !isSlotPastToday(slot));
    if (todayHasOpenSlots && UPCOMING_DAYS[0]) {
      return UPCOMING_DAYS[0].key;
    }
    return UPCOMING_DAYS[1] ? UPCOMING_DAYS[1].key : UPCOMING_DAYS[0].key;
  }

  const state = {
    service: "wrap",
    carClass: "sedan",
    selectedDayKey: getDefaultDayKey(),
    selectedTime: "",
  };

  // DOM
  const els = {
    bookingForm: document.getElementById("booking-form"),
    serviceList: document.getElementById("service-list"),
    classList: document.getElementById("class-list"),
    dayList: document.getElementById("day-list"),
    dayError: document.getElementById("day-error"),
    timeList: document.getElementById("time-list"),
    timeNote: document.getElementById("time-note"),
    timeError: document.getElementById("time-error"),
    carModelInput: document.getElementById("car-model"),
    carModelError: document.getElementById("car-model-error"),
    phoneInput: document.getElementById("phone"),
    phoneError: document.getElementById("phone-error"),

    summaryPrice: document.getElementById("summary-price"),
    summaryService: document.getElementById("summary-service"),
    summaryClass: document.getElementById("summary-class"),
    summaryDatetime: document.getElementById("summary-datetime"),

    demoResult: document.getElementById("demo-result"),
    leadCardContent: document.getElementById("lead-card-content"),
    resetBookingBtn: document.getElementById("reset-booking"),
  };

  function getCategoryLabel(key) {
    const found = CATEGORIES.find((item) => item.key === key);
    return found ? found.label : "";
  }

  function getClassLabel(key) {
    const found = CAR_CLASSES.find((item) => item.key === key);
    return found ? found.label : "";
  }

  function getPrice(serviceKey, classKey) {
    return (PRICES[serviceKey] && PRICES[serviceKey][classKey]) || "";
  }

  function getSelectedDay() {
    return UPCOMING_DAYS.find((d) => d.key === state.selectedDayKey) || null;
  }

  // --- Рендер конфигуратора ---

  function renderServices() {
    els.serviceList.innerHTML = "";
    CATEGORIES.forEach((cat) => {
      const selected = cat.key === state.service;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "service-btn" + (selected ? " is-selected" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(selected));
      btn.dataset.service = cat.key;

      const iconWrap = document.createElement("span");
      iconWrap.className = "service-btn__icon";
      iconWrap.innerHTML = cat.icon;

      const body = document.createElement("span");
      body.className = "service-btn__body";

      const title = document.createElement("span");
      title.className = "service-btn__title";
      title.textContent = cat.label;

      const sub = document.createElement("span");
      sub.className = "service-btn__sub";
      sub.textContent = cat.from;

      body.appendChild(title);
      body.appendChild(sub);
      btn.appendChild(iconWrap);
      btn.appendChild(body);

      btn.addEventListener("click", () => {
        state.service = cat.key;
        renderServices();
        updateSummary();
      });

      els.serviceList.appendChild(btn);
    });
  }

  function renderClasses() {
    els.classList.innerHTML = "";
    CAR_CLASSES.forEach((cls) => {
      const selected = cls.key === state.carClass;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "segmented__btn" + (selected ? " is-selected" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(selected));
      btn.dataset.class = cls.key;
      btn.textContent = cls.label;

      btn.addEventListener("click", () => {
        state.carClass = cls.key;
        renderClasses();
        updateSummary();
      });

      els.classList.appendChild(btn);
    });
  }

  function renderDays() {
    els.dayList.innerHTML = "";
    UPCOMING_DAYS.forEach((day) => {
      const selected = state.selectedDayKey === day.key;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn" + (selected ? " is-selected" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(selected));
      btn.dataset.day = day.key;

      const main = document.createElement("span");
      main.className = "choice-btn__main";
      main.textContent = day.topLabel;

      const sub = document.createElement("span");
      sub.className = "choice-btn__sub";
      sub.textContent = day.dateStr;

      btn.appendChild(main);
      btn.appendChild(sub);

      btn.addEventListener("click", () => {
        state.selectedDayKey = day.key;
        els.dayError.textContent = "";

        // Если выбран «Сегодня» и ранее выбранный слот уже прошёл — сбросим его
        if (day.isToday && state.selectedTime && isSlotPastToday(state.selectedTime)) {
          state.selectedTime = "";
        }

        renderDays();
        renderTimeSlots();
        updateSummary();
      });

      els.dayList.appendChild(btn);
    });
  }

  function renderTimeSlots() {
    const selectedDay = getSelectedDay();
    const checkPast = Boolean(selectedDay && selectedDay.isToday);
    let availableCount = 0;

    if (checkPast && state.selectedTime && isSlotPastToday(state.selectedTime)) {
      state.selectedTime = "";
    }

    els.timeList.innerHTML = "";
    TIME_SLOTS.forEach((slot) => {
      const disabled = checkPast && isSlotPastToday(slot);
      if (!disabled) availableCount += 1;

      const selected = !disabled && state.selectedTime === slot;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn choice-btn--slot" + (selected ? " is-selected" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(selected));
      btn.dataset.time = slot;
      btn.textContent = slot;

      if (disabled) {
        btn.disabled = true;
        btn.setAttribute("aria-disabled", "true");
        btn.title = "Время уже прошло";
      } else {
        btn.addEventListener("click", () => {
          state.selectedTime = slot;
          els.timeError.textContent = "";
          renderTimeSlots();
          updateSummary();
        });
      }

      els.timeList.appendChild(btn);
    });

    if (checkPast && availableCount === 0) {
      els.timeNote.textContent = "На сегодня свободных окон не осталось — выберите другой день.";
      els.timeNote.hidden = false;
    } else {
      els.timeNote.textContent = "";
      els.timeNote.hidden = true;
    }
  }

  function updateSummary() {
    const serviceLabel = getCategoryLabel(state.service);
    const classLabel = getClassLabel(state.carClass);
    const price = getPrice(state.service, state.carClass);
    const day = getSelectedDay();

    els.summaryPrice.textContent = price;
    els.summaryService.textContent = serviceLabel;
    els.summaryClass.textContent = classLabel;

    if (day && state.selectedTime) {
      els.summaryDatetime.textContent = `${day.fullLabel}, ${state.selectedTime}`;
      els.summaryDatetime.classList.remove("is-muted");
    } else if (day) {
      els.summaryDatetime.textContent = `${day.fullLabel} · выберите время`;
      els.summaryDatetime.classList.add("is-muted");
    } else {
      els.summaryDatetime.textContent = "Выберите дату и время";
      els.summaryDatetime.classList.add("is-muted");
    }
  }

  // --- Жёсткая маска и валидация РФ-телефона ---

  function extractRuNationalDigits(raw) {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return "";

    // Если начинается с 7 или 8 — убираем код страны, оставляем до 10 цифр
    if (digits[0] === "7" || digits[0] === "8") {
      return digits.slice(1, 11);
    }
    // Если сразу введены 10 цифр (например, 915...)
    return digits.slice(0, 10);
  }

  function formatRuPhone(nationalDigits) {
    if (!nationalDigits) return "";

    let formatted = "+7";
    if (nationalDigits.length > 0) {
      formatted += " (" + nationalDigits.slice(0, 3);
    }
    if (nationalDigits.length >= 3) {
      formatted += ")";
    }
    if (nationalDigits.length > 3) {
      formatted += " " + nationalDigits.slice(3, 6);
    }
    if (nationalDigits.length > 6) {
      formatted += "-" + nationalDigits.slice(6, 8);
    }
    if (nationalDigits.length > 8) {
      formatted += "-" + nationalDigits.slice(8, 10);
    }
    return formatted;
  }

  function validateRuPhone(rawValue) {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      return { valid: false, message: "Укажите номер телефона." };
    }

    // Не пропускаем буквы и посторонние символы
    if (/[^0-9+\-\s()]/.test(trimmed)) {
      return { valid: false, message: "Номер должен содержать только цифры." };
    }

    const digits = trimmed.replace(/\D/g, "");

    let national = "";
    if (digits.length === 11 && (digits[0] === "7" || digits[0] === "8")) {
      national = digits.slice(1);
    } else if (digits.length === 10) {
      national = digits;
    } else {
      return {
        valid: false,
        message: "Введите корректный номер РФ (10–11 цифр, например +7 (915) 123-45-67).",
      };
    }

    // Коды РФ (мобильные 9xx и городские 3xx / 4xx / 8xx)
    if (!/^[3489]\d{9}$/.test(national)) {
      return {
        valid: false,
        message: "Проверьте код оператора или города — номер не похож на российский.",
      };
    }

    // Отсекаем очевидный мусор: одинаковые цифры (9999999999, 0000000000) или простую последовательность
    if (/^(\d)\1{9}$/.test(national) || national === "1234567890" || national === "9876543210") {
      return {
        valid: false,
        message: "Похоже на тестовый набор цифр. Введите реальный номер.",
      };
    }

    return {
      valid: true,
      formatted: formatRuPhone(national),
    };
  }

  els.phoneInput.addEventListener("input", (event) => {
    const raw = event.target.value;
    const digitsOnly = raw.replace(/\D/g, "");

    if (!digitsOnly) {
      event.target.value = raw.trim() === "+" ? "+7" : "";
      els.phoneInput.classList.remove("is-invalid");
      els.phoneError.textContent = "";
      return;
    }

    // Если пользователь удалил всё до одиночной 7 или 8 — оставим +7
    if (digitsOnly.length === 1 && (digitsOnly === "7" || digitsOnly === "8")) {
      event.target.value = "+7";
    } else {
      const national = extractRuNationalDigits(raw);
      event.target.value = formatRuPhone(national);
    }

    els.phoneInput.classList.remove("is-invalid");
    els.phoneError.textContent = "";
  });

  els.phoneInput.addEventListener("keydown", (event) => {
    // Позволяем удалить "+7" целиком по Backspace
    if (event.key === "Backspace" && els.phoneInput.value === "+7") {
      els.phoneInput.value = "";
    }
  });

  els.carModelInput.addEventListener("input", () => {
    els.carModelInput.classList.remove("is-invalid");
    els.carModelError.textContent = "";
  });

  // --- Валидация и локальный демо-результат ---

  function validateCarModel(value) {
    const trimmed = value.trim();
    if (trimmed.length < 2) {
      return "Укажите марку и модель автомобиля (например, Toyota Camry).";
    }
    if (!/[a-zA-Zа-яА-ЯёЁ0-9]/.test(trimmed)) {
      return "Введите корректное название автомобиля.";
    }
    return "";
  }

  function renderLeadCard(payload) {
    els.leadCardContent.innerHTML = "";
    const rows = [
      ["Услуга", payload.service],
      ["Класс авто", payload.carClass],
      ["Ориентировочно", payload.price],
      ["Дата и время", `${payload.day}, ${payload.time}`],
      ["Автомобиль", payload.carModel],
      ["Телефон", payload.phone],
    ];

    rows.forEach(([key, value]) => {
      const row = document.createElement("div");
      row.className = "lead-row";

      const keyEl = document.createElement("span");
      keyEl.className = "lead-row__key";
      keyEl.textContent = key;

      const valEl = document.createElement("span");
      valEl.className = "lead-row__val";
      valEl.textContent = value;

      row.appendChild(keyEl);
      row.appendChild(valEl);
      els.leadCardContent.appendChild(row);
    });
  }

  els.bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    let firstInvalidEl = null;
    const selectedDay = getSelectedDay();

    if (!selectedDay) {
      els.dayError.textContent = "Выберите дату визита.";
      firstInvalidEl = els.dayList;
    } else {
      els.dayError.textContent = "";
    }

    if (!state.selectedTime || (selectedDay && selectedDay.isToday && isSlotPastToday(state.selectedTime))) {
      els.timeError.textContent = "Выберите доступное время визита.";
      if (!firstInvalidEl) firstInvalidEl = els.timeList;
    } else {
      els.timeError.textContent = "";
    }

    const carError = validateCarModel(els.carModelInput.value);
    if (carError) {
      els.carModelInput.classList.add("is-invalid");
      els.carModelError.textContent = carError;
      if (!firstInvalidEl) firstInvalidEl = els.carModelInput;
    } else {
      els.carModelInput.classList.remove("is-invalid");
      els.carModelError.textContent = "";
    }

    const phoneResult = validateRuPhone(els.phoneInput.value);
    if (!phoneResult.valid) {
      els.phoneInput.classList.add("is-invalid");
      els.phoneError.textContent = phoneResult.message;
      if (!firstInvalidEl) firstInvalidEl = els.phoneInput;
    } else {
      els.phoneInput.value = phoneResult.formatted;
      els.phoneInput.classList.remove("is-invalid");
      els.phoneError.textContent = "";
    }

    if (firstInvalidEl) {
      firstInvalidEl.scrollIntoView({ behavior: "smooth", block: "center" });
      if (typeof firstInvalidEl.focus === "function" && firstInvalidEl.tagName === "INPUT") {
        firstInvalidEl.focus({ preventScroll: true });
      }
      return;
    }

    renderLeadCard({
      service: getCategoryLabel(state.service),
      carClass: getClassLabel(state.carClass),
      price: getPrice(state.service, state.carClass),
      day: selectedDay.fullLabel,
      time: state.selectedTime,
      carModel: els.carModelInput.value.trim(),
      phone: phoneResult.formatted,
    });

    els.bookingForm.hidden = true;
    els.demoResult.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  els.resetBookingBtn.addEventListener("click", () => {
    els.bookingForm.reset();
    els.carModelInput.classList.remove("is-invalid");
    els.phoneInput.classList.remove("is-invalid");
    els.carModelError.textContent = "";
    els.phoneError.textContent = "";
    els.dayError.textContent = "";
    els.timeError.textContent = "";

    state.selectedDayKey = getDefaultDayKey();
    state.selectedTime = "";

    renderServices();
    renderClasses();
    renderDays();
    renderTimeSlots();
    updateSummary();

    els.demoResult.hidden = true;
    els.bookingForm.hidden = false;
  });

  // Инициализация
  renderServices();
  renderClasses();
  renderDays();
  renderTimeSlots();
  updateSummary();
})();
