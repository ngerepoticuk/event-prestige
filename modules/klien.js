/* klien.js — Pipeline klien + kalender acara. Countdown hari-H, status
   DP/lunas, insight acara terdekat & tagihan. */
(function () {
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function days(n) { return n * 864e5; }
  var STAT = { inquiry: ["Inquiry", "pill-accent"], dp: ["DP", "pill-brass"], lunas: ["Lunas", "pill-accent"], selesai: ["Selesai", "pill-primary"] };
  function money(n) { return UI.money(n); }
  function dleft(t) { return Math.ceil((t - Date.now()) / days(1)); }

  function mount(view, ctx) {
    view.appendChild(UI.hero({
      kick: "Klien", title: "Pipeline & Kalender Acara",
      sub: "Lacak booking, hitung mundur hari-H, status bayar.",
      actions: [UI.el("button", { class: "btn btn-primary btn-sm", onclick: function () { edit(null); } }, [UI.icon("plus"), "Klien baru"])]
    }));
    /* pusat pengingat: vendor belum lunas, tamu belum RSVP */
    if (window.Remind) { var rpn = Remind.panel(ctx); rpn.classList.add("mt16"); view.appendChild(rpn); }
    var sumWrap = UI.el("div"); view.appendChild(sumWrap);
    var insWrap = UI.el("div"); view.appendChild(insWrap);
    var listWrap = UI.el("div", { class: "panel mt16" }); view.appendChild(listWrap);

    function data() { return Store.get("e_klien", []).sort(function (a, b) { return (a.tanggal || 0) - (b.tanggal || 0); }); }

    function render() {
      var d = data();
      var upcoming = d.filter(function (x) { return x.tanggal && x.tanggal >= Date.now() && x.status !== "selesai"; });
      var piutang = d.filter(function (x) { return x.status === "dp" || x.status === "inquiry"; }).reduce(function (s, x) { return s + (+x.sisa || 0); }, 0);
      UI.clear(sumWrap);
      sumWrap.appendChild(UI.el("div", { class: "cards" }, [
        UI.el("div", { class: "card" }, [UI.el("div", { class: "clbl", text: "Klien Aktif" }), UI.el("div", { class: "cval", text: upcoming.length + "" }), UI.el("div", { class: "cdelta", text: "acara mendatang" })]),
        UI.el("div", { class: "card" }, [UI.el("div", { class: "clbl", text: "Acara Terdekat" }), UI.el("div", { class: "cval", style: "font-size:22px", text: upcoming[0] ? (dleft(upcoming[0].tanggal) + " hari") : "—" }), UI.el("div", { class: "cdelta", text: upcoming[0] ? upcoming[0].nama : "kosong" })]),
        UI.el("div", { class: "card" }, [UI.el("div", { class: "clbl", text: "Sisa Tagihan" }), UI.el("div", { class: "cval", style: "font-size:22px", text: money(piutang) }), UI.el("div", { class: "cdelta " + (piutang ? "down" : "up"), text: piutang ? "belum lunas" : "lunas semua" })])
      ]));
      UI.clear(insWrap);
      if (!d.length) { listWrap && (listWrap.style.display = "none"); insWrap.appendChild(UI.el("div", { class: "panel mt16" }, [UI.el("div", { class: "empty", html: "Belum ada klien.<br>Tambah booking pertama — app hitung mundur hari-H & ingatkan tagihan DP otomatis." })])); return; }
      listWrap.style.display = "block";
      var soon = upcoming.filter(function (x) { return dleft(x.tanggal) <= 7; });
      if (soon.length) insWrap.appendChild(UI.el("div", { class: "briefing mt16" }, [UI.el("div", { class: "bh", text: "◆ Siap-siap" }), UI.el("p", { html: "<b>" + soon.length + " acara</b> dalam 7 hari: " + soon.map(function (x) { return x.nama + " (" + dleft(x.tanggal) + "h)"; }).join(", ") + ". Konfirmasi vendor & timeline." })]));
      var belum = d.filter(function (x) { return (x.status === "dp" || x.status === "inquiry") && (+x.sisa || 0) > 0 && x.tanggal && dleft(x.tanggal) <= 14; });
      if (belum.length) insWrap.appendChild(UI.el("div", { class: "insight mt16", style: "border-left:3px solid var(--warn)" }, [UI.el("div", { class: "ic-emoji", style: "color:var(--warn)", text: "💰" }), UI.el("div", { style: "flex:1;font-size:14px", text: belum.length + " klien acara <14 hari masih ada sisa tagihan. Tagih pelunasan: " + belum.map(function (x) { return x.nama; }).join(", ") + "." })]));

      UI.clear(listWrap);
      listWrap.appendChild(UI.el("div", { class: "kick mb16", text: "Daftar acara (urut hari-H)" }));
      d.forEach(function (x) {
        var dl = x.tanggal ? dleft(x.tanggal) : null; var past = dl != null && dl < 0;
        var meta = STAT[x.status] || STAT.inquiry;
        listWrap.appendChild(UI.el("div", { style: "padding:10px 0;border-bottom:1px solid var(--line)" }, [
          UI.el("div", { class: "flex between center" }, [
            UI.el("div", {}, [UI.el("b", { style: "font-size:14px", text: x.nama }), UI.el("span", { class: "sub", text: " · " + (x.acara || "") })]),
            UI.el("span", { class: "pill " + meta[1], text: meta[0] })
          ]),
          UI.el("div", { class: "flex between center", style: "margin-top:4px" }, [
            UI.el("div", { class: "sub", text: x.tanggal ? new Date(x.tanggal).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) + (dl != null ? (past ? " · selesai" : " · " + dl + " hari lagi") : "") : "tanggal belum diset" }),
            UI.el("div", { class: "row gap8" }, [
              UI.el("span", { class: "mono", style: "font-size:12px;color:var(--muted)", text: money(x.nilai) + (x.sisa ? " (sisa " + money(x.sisa) + ")" : "") }),
              UI.el("button", { class: "btn btn-ghost btn-sm", text: "Edit", onclick: function () { edit(x); } })
            ])
          ])
        ]));
      });
    }

    function edit(x) {
      var isNew = !x; x = x || { id: uid(), nama: "", acara: "", tanggal: Date.now() + days(30), nilai: 0, sisa: 0, status: "inquiry", t: Date.now() };
      function f(l, v, ph, ty) { var i = UI.el("input", { class: "input", placeholder: ph || "", type: ty || "text" }); i.value = v; return { el: UI.el("label", { class: "fld" }, [UI.el("span", { text: l }), i]), i: i }; }
      var fn = f("Nama klien", x.nama, "Rina & Dito");
      var fa = f("Jenis acara", x.acara, "Wedding outdoor");
      var ft = f("Tanggal acara", x.tanggal ? new Date(x.tanggal).toISOString().slice(0, 10) : "", "", "date");
      var fv = f("Nilai total (Rp)", x.nilai || "", "30000000", "number");
      var fs = f("Sisa tagihan (Rp)", x.sisa || "", "15000000", "number");
      var statSel = UI.el("select", { class: "input" }); Object.keys(STAT).forEach(function (k) { statSel.appendChild(UI.el("option", { value: k, text: STAT[k][0] })); }); statSel.value = x.status;
      var save = UI.el("button", { class: "btn btn-primary", text: "Simpan" });
      var del = isNew ? UI.el("span") : UI.el("button", { class: "btn btn-ghost", text: "Hapus" });
      var m = UI.modal(isNew ? "Klien baru" : "Edit klien", UI.el("div", {}, [fn.el, fa.el, ft.el, fv.el, fs.el, UI.el("label", { class: "fld" }, [UI.el("span", { text: "Status" }), statSel]), UI.el("div", { class: "set-foot", style: "justify-content:space-between" }, [del, save])]));
      save.onclick = function () { x.nama = fn.i.value.trim(); x.acara = fa.i.value.trim(); x.tanggal = ft.i.value ? new Date(ft.i.value).getTime() : null; x.nilai = +fv.i.value || 0; x.sisa = +fs.i.value || 0; x.status = statSel.value; if (!x.nama) { UI.toast("Nama wajib", "err"); return; } var d = Store.get("e_klien", []); var idx = -1; d.forEach(function (y, i) { if (y.id === x.id) idx = i; }); if (idx >= 0) d[idx] = x; else d.push(x); Store.set("e_klien", d); m.close(); UI.toast("Tersimpan", "ok"); render(); };
      if (!isNew) del.onclick = function () { Store.set("e_klien", Store.get("e_klien", []).filter(function (y) { return y.id !== x.id; })); m.close(); render(); };
    }
    render();
  }
  Shell.register({ id: "klien", nama: "Klien", ikon: "◈", sep: true, mount: mount });
})();
