(() => {
  const $ = (id) => document.getElementById(id);
  const KEY = "cv-builder:v1";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const emptyCV = () => ({
    tpl: "classic", color: "#1e40af",
    name: "", role: "", phone: "", email: "", location: "", link: "", photo: "",
    summary: "", skills: "", languages: "",
    exp: [{ title: "", company: "", dates: "", desc: "" }],
    edu: [{ school: "", degree: "", dates: "" }],
  });

  const sampleCV = () => ({
    tpl: "classic", color: "#1e40af",
    name: "Burak Köse", role: "Video Prodüksiyon & Yazılım Geliştirici",
    phone: "+90 555 000 00 00", email: "burak@ornek.com", location: "İstanbul", link: "github.com/buurakosee", photo: "",
    summary: "Medya prodüksiyon süreçlerini modern web araçları ve otomasyonlarla hızlandıran çok yönlü uzman.",
    skills: "Video Prodüksiyon, Kurgu, JavaScript, Python, Otomasyon, Proje Yönetimi",
    languages: "Türkçe (Ana dil), İngilizce (B2)",
    exp: [
      { title: "Kurucu / Prodüktör", company: "Plate Medya Prodüksiyon", dates: "2022 - Günümüz", desc: "Reklam ve tanıtım filmi çekimlerinin uçtan uca yönetimi\nMüşteri teklif, bütçe ve teslim süreçlerinin dijitalleştirilmesi" },
      { title: "İçerik Üreticisi", company: "Serbest Çalışan", dates: "2020 - 2022", desc: "Sosyal medya ve kurumsal video projeleri" },
    ],
    edu: [{ school: "İstanbul Üniversitesi", degree: "İletişim / Medya", dates: "2016 - 2020" }],
  });

  let data;
  try { data = { ...emptyCV(), ...JSON.parse(localStorage.getItem(KEY) || "null") }; } catch { data = emptyCV(); }
  const save = () => localStorage.setItem(KEY, JSON.stringify(data));

  function fillForm() {
    $("f-tpl").value = data.tpl;
    $("f-color").value = data.color;
    document.querySelectorAll("[data-bind]").forEach((el) => (el.value = data[el.dataset.bind] || ""));
    renderExpForm();
    renderEduForm();
    renderCV();
  }

  function renderExpForm() {
    $("exp-list").innerHTML = data.exp.map((e, i) => `
      <div class="block">
        <button class="del" data-delexp="${i}" type="button">Sil ✕</button>
        <div class="grid">
          <label>Pozisyon <input data-exp="${i}" data-k="title" value="${esc(e.title)}"></label>
          <label>Şirket <input data-exp="${i}" data-k="company" value="${esc(e.company)}"></label>
        </div>
        <label>Tarih <input data-exp="${i}" data-k="dates" value="${esc(e.dates)}" placeholder="2022 - Günümüz"></label>
        <label>Açıklama (her satır bir madde)
          <textarea data-exp="${i}" data-k="desc" rows="2">${esc(e.desc)}</textarea>
        </label>
      </div>`).join("");
  }

  function renderEduForm() {
    $("edu-list").innerHTML = data.edu.map((e, i) => `
      <div class="block">
        <button class="del" data-deledu="${i}" type="button">Sil ✕</button>
        <label>Okul <input data-edu="${i}" data-k="school" value="${esc(e.school)}"></label>
        <div class="grid">
          <label>Bölüm / Derece <input data-edu="${i}" data-k="degree" value="${esc(e.degree)}"></label>
          <label>Tarih <input data-edu="${i}" data-k="dates" value="${esc(e.dates)}"></label>
        </div>
      </div>`).join("");
  }

  function renderCV() {
    const cv = $("cv");
    cv.className = `sheet ${data.tpl}`;
    cv.style.setProperty("--accent", data.color || "#1e40af");

    const photo = data.photo && data.photo.startsWith("data:image/") ? `<img class="cv-photo" src="${esc(data.photo)}" alt="">` : "";
    const contacts = [
      data.phone && `<span>📞 ${esc(data.phone)}</span>`,
      data.email && `<span>✉️ ${esc(data.email)}</span>`,
      data.location && `<span>📍 ${esc(data.location)}</span>`,
      data.link && `<span>🔗 ${esc(data.link)}</span>`,
    ].filter(Boolean).join("");

    const summaryHtml = data.summary.trim() ? `<section class="cv-sec"><h2>Özet</h2><div>${esc(data.summary).replace(/\n/g, "<br>")}</div></section>` : "";
    const expHtml = data.exp.some((e) => e.title || e.company) ? `<section class="cv-sec"><h2>İş Deneyimi</h2>${data.exp.filter((e) => e.title || e.company).map((e) => {
      const bullets = parseBullets(e.desc);
      return `<div class="cv-item">
        <div class="cv-item-top"><span>${esc(e.title)}</span><span class="cv-item-sub">${esc(e.dates)}</span></div>
        <div class="cv-item-sub">${esc(e.company)}</div>
        ${bullets.length ? `<ul class="cv-bullets">${bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
      </div>`;
    }).join("")}</section>` : "";

    const eduHtml = data.edu.some((e) => e.school || e.degree) ? `<section class="cv-sec"><h2>Eğitim</h2>${data.edu.filter((e) => e.school || e.degree).map((e) => `
      <div class="cv-item">
        <div class="cv-item-top"><span>${esc(e.school)}</span><span class="cv-item-sub">${esc(e.dates)}</span></div>
        <div class="cv-item-sub">${esc(e.degree)}</div>
      </div>`).join("")}</section>` : "";

    const skills = parseSkills(data.skills);
    const skillsHtml = skills.length ? `<section class="cv-sec"><h2>Yetenekler</h2><div class="tags">${skills.map((s) => `<span class="tag">${esc(s)}</span>`).join("")}</div></section>` : "";
    const langHtml = data.languages.trim() ? `<section class="cv-sec"><h2>Diller</h2><div>${esc(data.languages)}</div></section>` : "";

    if (data.tpl === "modern") {
      cv.innerHTML = `
        <div class="side">
          <div class="cv-head">${photo}<div class="cv-name">${esc(data.name) || "Ad Soyad"}</div>
            ${data.role ? `<div class="cv-role">${esc(data.role)}</div>` : ""}
            <div class="cv-contact">${contacts}</div>
          </div>
          ${skillsHtml}${langHtml}
        </div>
        <div class="main">${summaryHtml}${expHtml}${eduHtml}</div>`;
    } else {
      cv.innerHTML = `
        <header class="cv-head">
          <div><div class="cv-name">${esc(data.name) || "Ad Soyad"}</div>
            ${data.role ? `<div class="cv-role">${esc(data.role)}</div>` : ""}
            <div class="cv-contact">${contacts}</div>
          </div>${photo}
        </header>
        ${summaryHtml}${expHtml}${eduHtml}${skillsHtml}${langHtml}`;
    }
    document.title = data.name ? `${data.name} - CV` : "Ücretsiz PDF CV Oluşturucu";
  }

  document.querySelector(".editor").addEventListener("input", (e) => {
    const el = e.target;
    if (el.id === "f-tpl") data.tpl = el.value;
    else if (el.id === "f-color") data.color = el.value;
    else if (el.dataset.bind) data[el.dataset.bind] = el.value;
    else if (el.dataset.exp !== undefined) data.exp[+el.dataset.exp][el.dataset.k] = el.value;
    else if (el.dataset.edu !== undefined) data.edu[+el.dataset.edu][el.dataset.k] = el.value;
    else return;
    save(); renderCV();
  });

  $("add-exp").addEventListener("click", () => { data.exp.push({ title: "", company: "", dates: "", desc: "" }); save(); renderExpForm(); });
  $("add-edu").addEventListener("click", () => { data.edu.push({ school: "", degree: "", dates: "" }); save(); renderEduForm(); });

  $("exp-list").addEventListener("click", (e) => {
    if (e.target.dataset.delexp === undefined) return;
    data.exp.splice(+e.target.dataset.delexp, 1);
    save(); renderExpForm(); renderCV();
  });
  $("edu-list").addEventListener("click", (e) => {
    if (e.target.dataset.deledu === undefined) return;
    data.edu.splice(+e.target.dataset.deledu, 1);
    save(); renderEduForm(); renderCV();
  });

  $("photo").addEventListener("change", (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, 240 / Math.max(img.width, img.height));
      const cv = Object.assign(document.createElement("canvas"), { width: Math.round(img.width * s), height: Math.round(img.height * s) });
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      data.photo = cv.toDataURL("image/jpeg", 0.85);
      save(); renderCV(); URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(f);
    e.target.value = "";
  });
  $("photo-clear").addEventListener("click", () => { data.photo = ""; save(); renderCV(); });

  $("btn-print").addEventListener("click", () => window.print());
  $("btn-sample").addEventListener("click", () => { data = sampleCV(); save(); fillForm(); });
  $("btn-clear").addEventListener("click", () => {
    if (confirm("Tüm CV alanları temizlensin mi?")) { data = emptyCV(); save(); fillForm(); }
  });

  $("btn-export").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "cv-yedek.json" });
    a.click(); URL.revokeObjectURL(a.href);
  });
  $("import").addEventListener("change", async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    try { data = { ...emptyCV(), ...JSON.parse(await f.text()) }; save(); fillForm(); }
    catch { alert("Geçersiz JSON dosyası."); }
  });

  fillForm();
})();
