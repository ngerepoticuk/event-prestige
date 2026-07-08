/* promosi.js — caption portfolio + balas inquiry. */
(function () {
  function mount(view, ctx) {
    view.appendChild(UI.el("div", { class: "view-head" }, [
      UI.el("div", {}, [UI.el("div", { class: "kick", text: "Promosi" }), UI.el("h1", { class: "h1", text: "Caption & Inquiry" }), UI.el("div", { class: "sub", text: "Caption portfolio yang anggun + balas calon klien." })])
    ]));
    var grid = UI.el("div", { class: "grid2", style: "align-items:start" });
    var left = UI.el("div", { class: "panel" }); var right = UI.el("div", { class: "panel" }); grid.appendChild(left); grid.appendChild(right); view.appendChild(grid);

    left.appendChild(UI.el("div", { class: "kick mb16", text: "Caption portfolio" }));
    var moment = UI.el("input", { class: "input", placeholder: "Momen, mis. dekorasi pelaminan rustic" });
    left.appendChild(UI.el("label", { class: "fld" }, [UI.el("span", { text: "Momen" }), moment]));
    left.appendChild(UI.el("button", { class: "btn btn-primary", text: "✦ Buat caption", onclick: capt }));
    var co = UI.el("div", { class: "mt16" }); left.appendChild(co);
    function capt() {
      if (!moment.value.trim()) { UI.toast("Isi momen", "err"); return; }
      if (!ctx.ai.hasKey()) { UI.toast("Isi API key dulu", "err"); ctx.shell.openSettings(); return; }
      UI.clear(co); co.appendChild(UI.spinner("Menulis caption…"));
      ctx.ai.ask({ prompt: ctx.brain.context() + "\n\nBuat 3 caption Instagram untuk portfolio vendor event, momen: " + moment.value.trim() + ". Anggun, emosional, ada CTA halus. Balas JSON {\"caption\":[\"..\"]}. Bahasa Indonesia.", json: true, temp: 0.85 }).then(function (r) {
        UI.clear(co); ((r && r.caption) || []).forEach(function (c) { co.appendChild(UI.el("div", { class: "ai-out mb16" }, [UI.el("div", { text: c }), UI.el("button", { class: "btn btn-ghost btn-sm mt16", text: "Salin", onclick: function () { navigator.clipboard && navigator.clipboard.writeText(c); UI.toast("Disalin", "ok"); } })])); });
      }).catch(function (e) { UI.clear(co); co.appendChild(UI.el("p", { class: "down", text: e.message })); });
    }

    right.appendChild(UI.el("div", { class: "kick mb16", text: "Balas inquiry" }));
    var inq = UI.el("textarea", { class: "input", rows: "4", placeholder: "Tempel pertanyaan calon klien, mis. 'Kak available tgl 12 Des? budget 30jt cukup ga?'" });
    right.appendChild(UI.el("label", { class: "fld" }, [UI.el("span", { text: "Pesan masuk" }), inq]));
    right.appendChild(UI.el("button", { class: "btn btn-primary", text: "✦ Buat balasan", onclick: bal }));
    var bo = UI.el("div", { class: "mt16" }); right.appendChild(bo);
    function bal() {
      if (!inq.value.trim()) { UI.toast("Tempel pesan", "err"); return; }
      if (!ctx.ai.hasKey()) { UI.toast("Isi API key dulu", "err"); ctx.shell.openSettings(); return; }
      UI.clear(bo); bo.appendChild(UI.spinner("Menulis balasan…"));
      ctx.ai.ask({ prompt: ctx.brain.context() + "\n\nBalas inquiry calon klien event ini dengan ramah & profesional, arahkan ke konsultasi/booking. Pesan: \"" + inq.value.trim() + "\". Balas JSON {\"balasan\":\"..\"}. Bahasa Indonesia.", json: true, temp: 0.7 }).then(function (r) {
        UI.clear(bo); var t = (r && r.balasan) || (typeof r === "string" ? r : "");
        bo.appendChild(UI.el("div", { class: "ai-out" }, [UI.el("div", { text: t }), UI.el("button", { class: "btn btn-ghost btn-sm mt16", text: "Salin", onclick: function () { navigator.clipboard && navigator.clipboard.writeText(t); UI.toast("Disalin", "ok"); } })]));
      }).catch(function (e) { UI.clear(bo); bo.appendChild(UI.el("p", { class: "down", text: e.message })); });
    }
  }
  Shell.register({ id: "promosi", nama: "Promosi", ikon: "✶", mount: mount });
})();
