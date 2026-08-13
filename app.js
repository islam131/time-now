(function () {
  const WEEKDAYS_AR = [
    "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"
  ];
  const WEEKDAYS_EN = [
    "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"
  ];
  const MONTHS_AR = [
    "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
  ];
  const MONTHS_EN = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  let lang = "ar";

  const els = {
    digitalTime: document.getElementById("digitalTime"),
    ampm: document.getElementById("ampm"),
    weekday: document.getElementById("weekday"),
    fullDate: document.getElementById("fullDate"),
    hijriDate: document.getElementById("hijriDate"),
    dayNumber: document.getElementById("dayNumber"),
    monthName: document.getElementById("monthName"),
    yearNumber: document.getElementById("yearNumber"),
    timezone: document.getElementById("timezone"),
    weekNumber: document.getElementById("weekNumber"),
    dayOfYear: document.getElementById("dayOfYear"),
    lastUpdate: document.getElementById("lastUpdate"),
    langToggle: document.getElementById("langToggle"),
    hourHand: document.querySelector(".hour-hand"),
    minuteHand: document.querySelector(".minute-hand"),
    secondHand: document.querySelector(".second-hand"),
    hourMarks: document.querySelector(".hour-marks"),
    infoLabels: document.querySelectorAll(".info-label"),
    title: document.querySelector("title"),
    heading: document.querySelector(".logo h1"),
  };

  function buildHourMarks() {
    const ns = "http://www.w3.org/2000/svg";
    for (let i = 0; i < 12; i++) {
      const angle = (i * 30 - 90) * (Math.PI / 180);
      const inner = 78;
      const outer = 88;
      const x1 = 100 + inner * Math.cos(angle);
      const y1 = 100 + inner * Math.sin(angle);
      const x2 = 100 + outer * Math.cos(angle);
      const y2 = 100 + outer * Math.sin(angle);

      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", x1);
      line.setAttribute("y1", y1);
      line.setAttribute("x2", x2);
      line.setAttribute("y2", y2);

      els.hourMarks.appendChild(line);
    }
  }

  function getWeekNumber(date) {
    const d = new Date(
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
    );

    const dayNum = d.getUTCDay() || 7;

    d.setUTCDate(d.getUTCDate() + 4 - dayNum);

    const yearStart = new Date(
      Date.UTC(d.getUTCFullYear(), 0, 1)
    );

    return Math.ceil(
      ((d - yearStart) / 86400000 + 1) / 7
    );
  }

  function getDayOfYear(date) {
    const start = new Date(date.getFullYear(), 0, 0);
    const diff = date - start;

    return Math.floor(diff / 86400000);
  }

  function formatHijri(date) {
    try {
      const formatter = new Intl.DateTimeFormat(
        "ar-SA-u-ca-islamic",
        {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }
      );

      return formatter.format(date);
    } catch {
      return "";
    }
  }

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function setHand(el, deg) {
    el.style.transform = `rotate(${deg}deg)`;
  }

  function applyLang() {
    const isAr = lang === "ar";

    document.documentElement.lang = isAr ? "ar" : "en";
    document.documentElement.dir = isAr ? "rtl" : "ltr";

    els.langToggle.textContent = isAr ? "EN" : "عربي";

    els.title.textContent =
      isAr ? "الوقت الآن | Time Now" : "Time Now | الوقت الآن";

    els.heading.textContent =
      isAr ? "الوقت الآن" : "Time Now";

    els.infoLabels.forEach((label) => {
      label.textContent =
        label.dataset[isAr ? "ar" : "en"];
    });
  }

  function update() {
    const now = new Date();
    const isAr = lang === "ar";

    const h = now.getHours();
    const m = now.getMinutes();
    const s = now.getSeconds();

    const h12 = h % 12 || 12;

    const timeStr =
      `${pad(h12)}:${pad(m)}:${pad(s)}`;

    els.digitalTime.textContent = timeStr;

    els.digitalTime.setAttribute(
      "datetime",
      now.toISOString()
    );

    const ampmText = isAr
      ? (h < 12 ? "صباحاً" : "مساءً")
      : (h < 12 ? "AM" : "PM");

    els.ampm.textContent = ampmText;

    const weekdays = isAr
      ? WEEKDAYS_AR
      : WEEKDAYS_EN;

    const months = isAr
      ? MONTHS_AR
      : MONTHS_EN;

    const day = now.getDate();
    const month = now.getMonth();
    const year = now.getFullYear();
    const weekday = weekdays[now.getDay()];

    els.weekday.textContent = weekday;

    if (isAr) {
      els.fullDate.textContent =
        `${weekday}، ${day} ${months[month]} ${year}`;
    } else {
      els.fullDate.textContent =
        `${weekday}, ${months[month]} ${day}, ${year}`;
    }

    const hijri = formatHijri(now);

    els.hijriDate.textContent = hijri
      ? `📅 ${hijri}`
      : "";

    els.dayNumber.textContent = day;
    els.monthName.textContent = months[month];
    els.yearNumber.textContent = year;

    const tz =
      Intl.DateTimeFormat().resolvedOptions().timeZone;

    const offset = -now.getTimezoneOffset();

    const sign = offset >= 0 ? "+" : "-";

    const abs = Math.abs(offset);

    const offsetStr =
      `UTC${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;

    els.timezone.textContent =
      `${tz} (${offsetStr})`;

    els.weekNumber.textContent =
      getWeekNumber(now);

    els.dayOfYear.textContent =
      getDayOfYear(now);

    const secDeg = s * 6;
    const minDeg = m * 6 + s * 0.1;
    const hourDeg =
      (h % 12) * 30 + m * 0.5;

    setHand(els.secondHand, secDeg);
    setHand(els.minuteHand, minDeg);
    setHand(els.hourHand, hourDeg);

    const updateLabel =
      isAr ? "آخر تحديث: " : "Last update: ";

    els.lastUpdate.textContent =
      updateLabel +
      now.toLocaleTimeString(
        isAr ? "ar" : "en"
      );
  }

  els.langToggle.addEventListener("click", () => {
    lang = lang === "ar" ? "en" : "ar";

    applyLang();
    update();
  });

  buildHourMarks();
  applyLang();
  update();

  setInterval(update, 1000);
})();
