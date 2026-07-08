/* budget.js — Budget Tracker acara. Alokasi vs aktual per kategori,
   sisa, over-budget alert. Inti wedding/event planner. */
(function () {
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  var KAT = ["Venue", "Katering", "Dekorasi", "Dokumentasi", "Busana & MUA", "Hiburan", "Undangan", "Lain-lain"];

  function mount(view, ctx) {
    view.appendChild(UI.el("div", { class: "view-head" }, [
      UI.el("div", {}, [UI.el("div", { class: "kick", text: "Budget" }), UI.el("h1", { class: "h1", text: "Budget Tracker" }), UI.el("div", { class: "sub", text: "Alokasi vs realisasi tiap pos — jangan jebol." })]),
      UI.el("div", { class: "row gap8" }, [
        UI.el("button", { class: "btn btn-ghost btn-sm", onclick: function () {
          var d = Store.get("e_budget", []) || [];
          var ta = d.reduce(function (s, x) { return s + (+x.alokasi || 0); }, 0), tr = d.reduce(function (s, x) { return s + (+x.aktual || 0); }, 0);
          Doc.laporan("Ringkasan Budget Acara", [
            { stats: [{ label: "Total alokasi", val: UI.money(ta) }, { label: "Terpakai", val: UI.money(tr) }, { label: "Sisa", val: UI.money(ta - tr) }] },
            { h: "Per Pos Biaya", table: { head: ["Pos", "Alokasi", "Aktual", "Status"], right: [1, 2],
              rows: d.map(function (x) { return [x.kategori + (x.catatan ? " — " + x.catatan : ""), UI.money(x.alokasi || 0), UI.money(x.aktual || 0), (+x.aktual || 0) > (+x.alokasi || 0) ? "JEBOL" : "aman"]; }) } }
          ], { sub: "BUDGET ACARA" });
        } }, [UI.icon("printer"), " Cetak PDF"]),
        UI.el("button", { class: "btn btn-primary btn-sm", text: "+ Pos biaya", onclick: function () { edit(null); } })
      ])
    ]));
    var sumWrap = UI.el("div"); view.appendChild(sumWrap);
    var insWrap = UI.el("div"); view.appendChild(insWrap);
    var listWrap = UI.el("div", { class: "panel mt16" }); view.appendChild(listWrap);
    function data() { return Store.get("e_budget", []); }

    function render() {
      var d = data();
      var alok = d.reduce(function (s, x) { return s + (+x.alokasi || 0); }, 0);
      var akt = d.reduce(function (s, x) { return s + (+x.aktual || 0); }, 0);
      UI.clear(sumWrap);
      sumWrap.appendChild(UI.el("div", { class: "cards" }, [
        UI.el("div", { class: "card" }, [UI.el("div", { class: "clbl", text: "Total Anggaran" }), UI.el("div", { class: "cval", style: "font-size:24px", text: UI.money(alok) })]),
        UI.el("div", { class: "card" }, [UI.el("div", { class: "clbl", text: "Terpakai" }), UI.el("div", { class: "cval", style: "font-size:24px", text: UI.money(akt) }), UI.el("div", { class: "cdelta", text: alok ? Math.round(akt / alok * 100) + "% anggaran" : "" })]),
        UI.el("div", { class: "card raise" }, [UI.el("div", { class: "clbl", text: "Sisa" }), UI.el("div", { class: "cval", style: "font-size:24px;color:" + (alok - akt >= 0 ? "var(--ok)" : "var(--warn)"), text: UI.money(alok - akt) }), UI.el("div", { class: "cdelta " + (alok - akt >= 0 ? "up" : "down"), text: alok - akt >= 0 ? "aman" : "over budget" })])
      ]));
      UI.clear(insWrap);
      if (!d.length) { listWrap.style.display = "none"; insWrap.appendChild(UI.el("div", { class: "panel mt16" }, [UI.el("div", { class: "empty", html: "Belum ada pos biaya.<br>Tambah anggaran tiap kategori (venue, katering, dekor…) — app memantau realisasi & memperingatkan saat hampir jebol." })])); return; }
      listWrap.style.display = "block";
      var over = d.filter(function (x) { return (+x.aktual || 0) > (+x.alokasi || 0) && x.alokasi; });
      if (over.length) insWrap.appendChild(UI.el("div", { class: "insight mt16", style: "border-left:3px solid var(--warn)" }, [UI.el("div", { class: "ic-emoji", style: "color:var(--warn)", text: "⚠" }), UI.el("div", { style: "flex:1;font-size:14px", text: over.length + " pos melebihi anggaran: " + over.map(function (x) { return x.kategori; }).join(", ") + ". Pangkas atau realokasi." })]));
      UI.clear(listWrap);
      listWrap.appendChild(UI.el("div", { class: "kick mb16", text: "Rincian per pos" }));
      d.forEach(function (x) {
        var pct = x.alokasi ? Math.min(100, Math.round((+x.aktual || 0) / x.alokasi * 100)) : 0;
        var ov = (+x.aktual || 0) > (+x.alokasi || 0);
        listWrap.appendChild(UI.el("div", { style: "padding:12px 0;border-bottom:1px solid var(--line)" }, [
          UI.el("div", { class: "flex between center" }, [
            UI.el("div", {}, [UI.el("b", { style: "font-size:14px", text: x.kategori }), x.catatan ? UI.el("span", { class: "sub", text: " · " + x.catatan }) : UI.el("span")]),
            UI.el("div", { class: "row gap8 center" }, [UI.el("span", { class: "mono", style: "font-size:12.5px;color:" + (ov ? "var(--warn)" : "var(--muted)"), text: UI.money(x.aktual) + " / " + UI.money(x.alokasi) }), UI.el("button", { class: "btn btn-ghost btn-sm", text: "Edit", onclick: function () { edit(x); } })])
          ]),
          UI.el("div", { style: "height:6px;border-radius:6px;background:var(--line);margin-top:8px;overflow:hidden" }, [UI.el("div", { style: "height:100%;width:" + pct + "%;background:" + (ov ? "var(--warn)" : "var(--primary)") })])
        ]));
      });
    }
    function edit(x) {
      var isNew = !x; x = x || { id: uid(), kategori: KAT[0], alokasi: 0, aktual: 0, catatan: "" };
      var sel = UI.el("select", { class: "input" }); KAT.forEach(function (k) { sel.appendChild(UI.el("option", { text: k })); }); sel.value = x.kategori;
      function f(l, v, ph, ty) { var i = UI.el("input", { class: "input", placeholder: ph || "", type: ty || "text" }); i.value = v; return { el: UI.el("label", { class: "fld" }, [UI.el("span", { text: l }), i]), i: i }; }
      var fa = f("Anggaran (Rp)", x.alokasi || "", "10000000", "number");
      var fr = f("Realisasi (Rp)", x.aktual || "", "0", "number");
      var fc = f("Catatan", x.catatan, "vendor/PIC (opsional)");
      var save = UI.el("button", { class: "btn btn-primary", text: "Simpan" });
      var del = isNew ? UI.el("span") : UI.el("button", { class: "btn btn-ghost", text: "Hapus" });
      var m = UI.modal(isNew ? "Pos biaya baru" : "Edit pos", UI.el("div", {}, [UI.el("label", { class: "fld" }, [UI.el("span", { text: "Kategori" }), sel]), fa.el, fr.el, fc.el, UI.el("div", { class: "set-foot", style: "justify-content:space-between" }, [del, save])]));
      save.onclick = function () { x.kategori = sel.value; x.alokasi = +fa.i.value || 0; x.aktual = +fr.i.value || 0; x.catatan = fc.i.value.trim(); var d = data(); var idx = -1; d.forEach(function (y, i) { if (y.id === x.id) idx = i; }); if (idx >= 0) d[idx] = x; else d.push(x); Store.set("e_budget", d); m.close(); UI.toast("Tersimpan", "ok"); render(); };
      if (!isNew) del.onclick = function () { Store.set("e_budget", data().filter(function (y) { return y.id !== x.id; })); m.close(); render(); };
    }
    render();
  }
  Shell.register({ id: "budget", nama: "Budget", ikon: "", mount: mount });
})();
