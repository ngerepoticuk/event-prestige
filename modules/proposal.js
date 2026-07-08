/* proposal.js — proposal event + paket harga + draft kontrak. */
(function () {
  function mount(view, ctx) {
    view.appendChild(UI.el("div", { class: "view-head" }, [
      UI.el("div", {}, [UI.el("div", { class: "kick", text: "Proposal" }), UI.el("h1", { class: "h1", text: "Proposal & Paket" }), UI.el("div", { class: "sub", text: "Proposal, opsi paket harga, dan draft kontrak." })])
    ]));
    var bar = UI.el("div", { class: "panel mb16" });
    var jenis = UI.el("input", { class: "input", placeholder: "Jenis acara, mis. wedding outdoor" });
    var tamu = UI.el("input", { class: "input", placeholder: "Jumlah tamu" });
    var budget = UI.el("input", { class: "input", placeholder: "Kisaran budget (opsional)" });
    bar.appendChild(UI.el("div", { class: "grid3" }, [
      UI.el("label", { class: "fld", style: "margin:0" }, [UI.el("span", { text: "Jenis acara" }), jenis]),
      UI.el("label", { class: "fld", style: "margin:0" }, [UI.el("span", { text: "Tamu" }), tamu]),
      UI.el("label", { class: "fld", style: "margin:0" }, [UI.el("span", { text: "Budget" }), budget])
    ]));
    bar.appendChild(UI.el("button", { class: "btn btn-primary mt16", text: "✦ Buat proposal", onclick: run }));
    view.appendChild(bar);
    var out = UI.el("div"); view.appendChild(out);
    out.appendChild(UI.el("div", { class: "empty", text: "Proposal muncul di sini." }));

    function copyBtn(t) { return UI.el("button", { class: "btn btn-ghost btn-sm mt16", text: "Salin", onclick: function () { navigator.clipboard && navigator.clipboard.writeText(t); UI.toast("Disalin", "ok"); } }); }
    function sec(t, node) { return UI.el("div", { class: "panel mb16" }, [UI.el("div", { class: "kick mb16", text: t }), node]); }
    function run() {
      if (!jenis.value.trim()) { UI.toast("Isi jenis acara", "err"); return; }
      if (!ctx.ai.hasKey()) { UI.toast("Isi API key dulu", "err"); ctx.shell.openSettings(); return; }
      UI.clear(out); out.appendChild(UI.spinner("Menyusun proposal…"));
      var prompt = ctx.brain.context() + "\n\nAcara: " + jenis.value.trim() + ", tamu: " + (tamu.value || "-") + ", budget: " + (budget.value || "-") + "\n\n" +
        "Balas JSON: {\"proposal\":\"teks proposal profesional (pembuka, ruang lingkup, alur kerja)\",\"paket\":[{\"nama\":\"Basic/Premium/Luxury\",\"harga\":\"kisaran\",\"isi\":[\"item layanan\"]}],\"kontrak\":\"poin-poin draft kontrak penting\"}. Beri 3 paket. Bahasa Indonesia.";
      ctx.ai.ask({ prompt: prompt, json: true, temp: 0.75 }).then(function (r) {
        if (typeof r === "string") { UI.clear(out); out.appendChild(UI.el("div", { class: "ai-out", text: r })); return; }
        UI.clear(out);
        out.appendChild(sec("Proposal", UI.el("div", {}, [UI.el("div", { class: "ai-out", text: r.proposal || "" }), copyBtn(r.proposal || "")])));
        if (r.paket) { var pg = UI.el("div", { class: "grid3" }); r.paket.forEach(function (p) {
          pg.appendChild(UI.el("div", { class: "card" }, [UI.el("div", { style: "font-family:var(--font-d);font-size:22px;font-weight:600", text: p.nama || "" }), UI.el("div", { class: "cdelta", style: "color:var(--primary);font-size:15px;margin:4px 0 10px", text: p.harga || "" }), UI.el("div", { class: "sub", html: (p.isi || []).map(function (x) { return "• " + UI.esc(x); }).join("<br>") })]));
        }); out.appendChild(sec("Paket harga", pg)); }
        if (r.kontrak) out.appendChild(sec("Draft kontrak", UI.el("div", {}, [UI.el("div", { class: "ai-out", text: r.kontrak }), copyBtn(r.kontrak)])));
        ctx.brain.logResult({ modul: "proposal", jenis: jenis.value.trim() });
      }).catch(function (e) { UI.clear(out); out.appendChild(UI.el("p", { class: "down", text: e.message })); });
    }
  }
  Shell.register({ id: "proposal", nama: "Proposal", ikon: "❀", mount: mount });
})();
