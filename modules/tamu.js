/* tamu.js — Daftar Tamu & RSVP. Status undangan, konfirmasi, jumlah pax,
   meja. Inti wedding planner. */
(function () {
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  var STAT = { belum: ["Belum", "pill-brass"], hadir: ["Hadir", "pill-accent"], tidak: ["Tidak", "pill-primary"] };
  var GRUP = ["Keluarga", "Teman", "Kerja", "Tetangga", "VIP"];

  /* pengingat: tamu belum RSVP */
  if (window.Remind) Remind.provide(function () {
    var belum = (Store.get("e_tamu", []) || []).filter(function (x) { return x.status === "belum"; });
    if (!belum.length) return [];
    return [{ icon: "users-group", level: "info", text: belum.length + " tamu belum konfirmasi RSVP",
      sub: belum.reduce(function (s, x) { return s + (+x.jumlah || 1); }, 0) + " pax menggantung — kejar via WA", go: "tamu", label: "Kejar" }];
  });

  function mount(view, ctx) {
    view.appendChild(UI.el("div", { class: "view-head" }, [
      UI.el("div", {}, [UI.el("div", { class: "kick", text: "Tamu" }), UI.el("h1", { class: "h1", text: "Daftar Tamu & RSVP" }), UI.el("div", { class: "sub", text: "Lacak konfirmasi & total pax untuk katering." })]),
      UI.el("button", { class: "btn btn-primary btn-sm", text: "+ Tamu", onclick: function () { edit(null); } })
    ]));
    var sumWrap = UI.el("div"); view.appendChild(sumWrap);
    var insWrap = UI.el("div"); view.appendChild(insWrap);
    var listWrap = UI.el("div", { class: "panel mt16" }); view.appendChild(listWrap);
    function data() { return Store.get("e_tamu", []); }

    function render() {
      var d = data();
      var totPax = d.reduce(function (s, x) { return s + (+x.jumlah || 1); }, 0);
      var hadirPax = d.filter(function (x) { return x.status === "hadir"; }).reduce(function (s, x) { return s + (+x.jumlah || 1); }, 0);
      var belum = d.filter(function (x) { return x.status === "belum"; });
      UI.clear(sumWrap);
      sumWrap.appendChild(UI.el("div", { class: "cards" }, [
        UI.el("div", { class: "card" }, [UI.el("div", { class: "clbl", text: "Total Undangan" }), UI.el("div", { class: "cval", text: d.length + "" }), UI.el("div", { class: "cdelta", text: totPax + " pax" })]),
        UI.el("div", { class: "card raise" }, [UI.el("div", { class: "clbl", text: "Konfirmasi Hadir" }), UI.el("div", { class: "cval", style: "color:var(--ok)", text: hadirPax + "" }), UI.el("div", { class: "cdelta up", text: "pax untuk katering" })]),
        UI.el("div", { class: "card" }, [UI.el("div", { class: "clbl", text: "Belum Konfirmasi" }), UI.el("div", { class: "cval", text: belum.length + "" }), UI.el("div", { class: "cdelta", text: belum.length ? "perlu di-follow-up" : "lengkap" })])
      ]));
      UI.clear(insWrap);
      if (!d.length) { listWrap.style.display = "none"; insWrap.appendChild(UI.el("div", { class: "panel mt16" }, [UI.el("div", { class: "empty", html: "Belum ada tamu.<br>Tambah daftar undangan — app menghitung total pax untuk estimasi katering & menandai yang belum RSVP." })])); return; }
      listWrap.style.display = "block";
      if (belum.length) insWrap.appendChild(UI.el("div", { class: "insight mt16", style: "border-left:3px solid var(--brass)" }, [UI.el("div", { class: "ic-emoji", style: "color:var(--brass)", text: "✉" }), UI.el("div", { style: "flex:1;font-size:14px", text: belum.length + " tamu belum konfirmasi (" + belum.reduce(function (s, x) { return s + (+x.jumlah || 1); }, 0) + " pax). Sebar reminder RSVP." })]));
      UI.clear(listWrap);
      // group counts
      var byG = {}; d.forEach(function (x) { byG[x.grup || "Lain"] = (byG[x.grup || "Lain"] || 0) + 1; });
      var chips = UI.el("div", { class: "row gap8 mb16" }); Object.keys(byG).forEach(function (g) { chips.appendChild(UI.el("span", { class: "pill pill-accent", text: g + " " + byG[g] })); });
      listWrap.appendChild(UI.el("div", { class: "kick mb16", text: "Daftar tamu" })); listWrap.appendChild(chips);
      d.forEach(function (x) {
        var meta = STAT[x.status] || STAT.belum;
        listWrap.appendChild(UI.el("div", { class: "flex between center", style: "padding:10px 0;border-bottom:1px solid var(--line)" }, [
          UI.el("div", {}, [UI.el("b", { style: "font-size:14px", text: x.nama }), UI.el("span", { class: "sub", text: " · " + (x.grup || "") + " · " + (x.jumlah || 1) + " pax" + (x.meja ? " · Meja " + x.meja : "") })]),
          UI.el("div", { class: "row gap8 center" }, [
            x.wa ? UI.el("button", { class: "btn btn-ghost btn-sm", title: "Kirim undangan / reminder RSVP", onclick: function () {
              var k = Store.get("e_klien", []) || []; var ev = k[0] || {};
              WA.send(x.wa, WA.pengingat({ nama: x.nama, acara: (ev.acara || "acara kami") + (x.status === "belum" ? " — mohon konfirmasi kehadiran ya 🙏" : ""), tanggal: ev.tanggal, tempat: ev.lokasi }));
            } }, [UI.icon("brand-whatsapp")]) : null,
            UI.el("button", { class: "pill " + meta[1], style: "cursor:pointer;border:none", text: meta[0], onclick: function () { cycle(x); } }),
            UI.el("button", { class: "btn btn-ghost btn-sm", text: "Edit", onclick: function () { edit(x); } })
          ])
        ]));
      });
    }
    function cycle(x) { var order = ["belum", "hadir", "tidak"]; var d = data(); var t = d.filter(function (y) { return y.id === x.id; })[0]; if (t) t.status = order[(order.indexOf(t.status) + 1) % 3]; Store.set("e_tamu", d); render(); }
    function edit(x) {
      var isNew = !x; x = x || { id: uid(), nama: "", grup: GRUP[0], jumlah: 1, meja: "", status: "belum" };
      var gsel = UI.el("select", { class: "input" }); GRUP.forEach(function (g) { gsel.appendChild(UI.el("option", { text: g })); }); gsel.value = x.grup;
      function f(l, v, ph, ty) { var i = UI.el("input", { class: "input", placeholder: ph || "", type: ty || "text" }); i.value = v; return { el: UI.el("label", { class: "fld" }, [UI.el("span", { text: l }), i]), i: i }; }
      var fn = f("Nama", x.nama, "Keluarga Bpk Andi");
      var fw = f("No. WA (utk undangan)", x.wa || "", "08xx", "tel");
      var fj = f("Jumlah pax", x.jumlah || 1, "2", "number");
      var fm = f("No. meja (opsional)", x.meja, "5");
      var save = UI.el("button", { class: "btn btn-primary", text: "Simpan" });
      var del = isNew ? UI.el("span") : UI.el("button", { class: "btn btn-ghost", text: "Hapus" });
      var m = UI.modal(isNew ? "Tamu baru" : "Edit tamu", UI.el("div", {}, [fn.el, fw.el, UI.el("label", { class: "fld" }, [UI.el("span", { text: "Grup" }), gsel]), fj.el, fm.el, UI.el("div", { class: "set-foot", style: "justify-content:space-between" }, [del, save])]));
      save.onclick = function () { x.nama = fn.i.value.trim(); x.wa = fw.i.value.trim(); x.grup = gsel.value; x.jumlah = +fj.i.value || 1; x.meja = fm.i.value.trim(); if (!x.nama) { UI.toast("Nama wajib", "err"); return; } var d = data(); var idx = -1; d.forEach(function (y, i) { if (y.id === x.id) idx = i; }); if (idx >= 0) d[idx] = x; else d.push(x); Store.set("e_tamu", d); m.close(); UI.toast("Tersimpan", "ok"); render(); };
      if (!isNew) del.onclick = function () { Store.set("e_tamu", data().filter(function (y) { return y.id !== x.id; })); m.close(); render(); };
    }
    render();
  }
  Shell.register({ id: "tamu", nama: "Tamu", ikon: "", sep: true, mount: mount });
})();
