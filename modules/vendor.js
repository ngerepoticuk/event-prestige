/* vendor.js — Vendor Manager. Daftar vendor per kategori, kontak, biaya,
   status deal/lunas. Interconnect dgn budget. */
(function () {
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  var STAT = { kontak: ["Dihubungi", "pill-accent"], nego: ["Nego", "pill-brass"], deal: ["Deal", "pill-accent"], lunas: ["Lunas", "pill-primary"] };
  var KAT = ["Venue", "Katering", "Dekorasi", "Dokumentasi", "MUA", "Busana", "Hiburan", "MC", "Lain"];

  /* pengingat: vendor deal tapi belum lunas */
  if (window.Remind) Remind.provide(function () {
    var belum = (Store.get("e_vendor", []) || []).filter(function (x) { return x.status === "deal"; });
    if (!belum.length) return [];
    var tot = belum.reduce(function (s, x) { return s + (+x.biaya || 0); }, 0);
    return [{ icon: "briefcase", level: "warn", text: belum.length + " vendor belum dilunasi",
      sub: "Total sisa pembayaran " + UI.money(tot), go: "vendor", label: "Lihat" }];
  });

  function mount(view, ctx) {
    view.appendChild(UI.el("div", { class: "view-head" }, [
      UI.el("div", {}, [UI.el("div", { class: "kick", text: "Vendor" }), UI.el("h1", { class: "h1", text: "Vendor Manager" }), UI.el("div", { class: "sub", text: "Semua vendor, kontak, biaya, dan status di satu tempat." })]),
      UI.el("button", { class: "btn btn-primary btn-sm", text: "+ Vendor", onclick: function () { edit(null); } })
    ]));
    var sumWrap = UI.el("div"); view.appendChild(sumWrap);
    var listWrap = UI.el("div", { class: "panel mt16" }); view.appendChild(listWrap);
    function data() { return Store.get("e_vendor", []); }

    function render() {
      var d = data();
      var total = d.reduce(function (s, x) { return s + (+x.biaya || 0); }, 0);
      var lunas = d.filter(function (x) { return x.status === "lunas"; }).reduce(function (s, x) { return s + (+x.biaya || 0); }, 0);
      UI.clear(sumWrap);
      sumWrap.appendChild(UI.el("div", { class: "cards" }, [
        UI.el("div", { class: "card" }, [UI.el("div", { class: "clbl", text: "Total Vendor" }), UI.el("div", { class: "cval", text: d.length + "" })]),
        UI.el("div", { class: "card" }, [UI.el("div", { class: "clbl", text: "Total Biaya" }), UI.el("div", { class: "cval", style: "font-size:22px", text: UI.money(total) })]),
        UI.el("div", { class: "card" }, [UI.el("div", { class: "clbl", text: "Sudah Lunas" }), UI.el("div", { class: "cval", style: "font-size:22px;color:var(--ok)", text: UI.money(lunas) }), UI.el("div", { class: "cdelta", text: UI.money(total - lunas) + " sisa" })])
      ]));
      UI.clear(listWrap);
      if (!d.length) { listWrap.appendChild(UI.el("div", { class: "empty", html: "Belum ada vendor.<br>Catat tiap vendor + biaya — total otomatis nyambung ke gambaran budget acara." })); return; }
      listWrap.appendChild(UI.el("div", { class: "kick mb16", text: "Daftar vendor" }));
      d.forEach(function (x) {
        var meta = STAT[x.status] || STAT.kontak;
        listWrap.appendChild(UI.el("div", { class: "flex between center", style: "padding:11px 0;border-bottom:1px solid var(--line)" }, [
          UI.el("div", {}, [UI.el("b", { style: "font-size:14px", text: x.nama }), UI.el("span", { class: "pill pill-brass", style: "margin-left:8px", text: x.kategori }), UI.el("div", { class: "sub", text: (x.kontak || "") + (x.biaya ? " · " + UI.money(x.biaya) : "") })]),
          UI.el("div", { class: "row gap8 center" }, [
            x.kontak ? UI.el("button", { class: "btn btn-ghost btn-sm", title: "Hubungi via WA", onclick: function () { WA.send(x.kontak, "Halo " + x.nama + " 👋\n\nMau konfirmasi untuk acara kami — bisa dibantu update status " + (x.kategori || "") + "?\n\nTerima kasih 🙏"); } }, [UI.icon("brand-whatsapp")]) : null,
            UI.el("button", { class: "pill " + meta[1], style: "cursor:pointer;border:none", text: meta[0], onclick: function () { cycle(x); } }),
            UI.el("button", { class: "btn btn-ghost btn-sm", text: "Edit", onclick: function () { edit(x); } })])
        ]));
      });
    }
    function cycle(x) { var o = ["kontak", "nego", "deal", "lunas"]; var d = data(); var t = d.filter(function (y) { return y.id === x.id; })[0]; if (t) t.status = o[(o.indexOf(t.status) + 1) % 4]; Store.set("e_vendor", d); render(); }
    function edit(x) {
      var isNew = !x; x = x || { id: uid(), nama: "", kategori: KAT[0], kontak: "", biaya: 0, status: "kontak" };
      var ksel = UI.el("select", { class: "input" }); KAT.forEach(function (k) { ksel.appendChild(UI.el("option", { text: k })); }); ksel.value = x.kategori;
      function f(l, v, ph, ty) { var i = UI.el("input", { class: "input", placeholder: ph || "", type: ty || "text" }); i.value = v; return { el: UI.el("label", { class: "fld" }, [UI.el("span", { text: l }), i]), i: i }; }
      var fn = f("Nama vendor", x.nama, "Sweet Catering");
      var fk = f("Kontak", x.kontak, "0812xxxx / IG");
      var fb = f("Biaya (Rp)", x.biaya || "", "15000000", "number");
      var save = UI.el("button", { class: "btn btn-primary", text: "Simpan" });
      var del = isNew ? UI.el("span") : UI.el("button", { class: "btn btn-ghost", text: "Hapus" });
      var m = UI.modal(isNew ? "Vendor baru" : "Edit vendor", UI.el("div", {}, [fn.el, UI.el("label", { class: "fld" }, [UI.el("span", { text: "Kategori" }), ksel]), fk.el, fb.el, UI.el("div", { class: "set-foot", style: "justify-content:space-between" }, [del, save])]));
      save.onclick = function () { x.nama = fn.i.value.trim(); x.kategori = ksel.value; x.kontak = fk.i.value.trim(); x.biaya = +fb.i.value || 0; if (!x.nama) { UI.toast("Nama wajib", "err"); return; } var d = data(); var idx = -1; d.forEach(function (y, i) { if (y.id === x.id) idx = i; }); if (idx >= 0) d[idx] = x; else d.push(x); Store.set("e_vendor", d); m.close(); UI.toast("Tersimpan", "ok"); render(); };
      if (!isNew) del.onclick = function () { Store.set("e_vendor", data().filter(function (y) { return y.id !== x.id; })); m.close(); render(); };
    }
    render();
  }
  Shell.register({ id: "vendor", nama: "Vendor", ikon: "", mount: mount });
})();
