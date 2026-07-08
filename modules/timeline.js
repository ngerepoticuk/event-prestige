/* timeline.js — Rundown Hari-H. Susunan acara per jam, PIC, durasi. */
(function () {
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function mount(view, ctx) {
    view.appendChild(UI.el("div", { class: "view-head" }, [
      UI.el("div", {}, [UI.el("div", { class: "kick", text: "Rundown" }), UI.el("h1", { class: "h1", text: "Timeline Hari-H" }), UI.el("div", { class: "sub", text: "Susunan acara per jam + penanggung jawab." })]),
      UI.el("div", { class: "row gap8" }, [
        UI.el("button", { class: "btn btn-ghost btn-sm", onclick: function () {
          var d = data(); var k = (Store.get("e_klien", []) || [])[0] || {};
          Doc.laporan("Rundown Hari-H" + (k.acara ? " — " + k.acara : ""), [
            { table: { head: ["Jam", "Agenda", "PIC", "Durasi"], rows: d.map(function (x) { return [x.jam || "-", x.acara, x.pic || "-", (x.durasi || 0) + " mnt"]; }) },
              note: "Bagikan ke MC, WO, & vendor — semua pegang urutan yang sama." }
          ], { sub: "RUNDOWN ACARA", periode: k.tanggal ? new Date(k.tanggal).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "" });
        } }, [UI.icon("printer"), " Cetak PDF"]),
        UI.el("button", { class: "btn btn-primary btn-sm", text: "+ Agenda", onclick: function () { edit(null); } })
      ])
    ]));
    var listWrap = UI.el("div", { class: "panel" }); view.appendChild(listWrap);
    function data() { return Store.get("e_timeline", []).sort(function (a, b) { return (a.jam || "").localeCompare(b.jam || ""); }); }

    function render() {
      UI.clear(listWrap);
      var d = data();
      if (!d.length) { listWrap.appendChild(UI.el("div", { class: "empty", html: "Rundown kosong.<br>Tambah agenda per jam (akad, resepsi, hiburan…) + PIC — tampil urut otomatis sebagai timeline visual." })); return; }
      listWrap.appendChild(UI.el("div", { class: "kick mb16", text: "Susunan acara" }));
      d.forEach(function (x, i) {
        listWrap.appendChild(UI.el("div", { class: "flex", style: "gap:16px;padding:4px 0" }, [
          UI.el("div", { style: "flex:none;width:62px;text-align:right" }, [UI.el("div", { class: "mono", style: "font-weight:600;font-size:14px;color:var(--primary)", text: x.jam || "--:--" }), x.durasi ? UI.el("div", { class: "sub", style: "font-size:11px", text: x.durasi + " mnt" }) : UI.el("div")]),
          UI.el("div", { style: "flex:none;display:flex;flex-direction:column;align-items:center" }, [UI.el("div", { style: "width:11px;height:11px;border-radius:50%;background:var(--primary);margin-top:4px" }), i < d.length - 1 ? UI.el("div", { style: "width:2px;flex:1;background:var(--line);margin:2px 0" }) : UI.el("div")]),
          UI.el("div", { style: "flex:1;padding-bottom:16px" }, [
            UI.el("div", { class: "flex between center" }, [UI.el("b", { style: "font-size:15px", text: x.acara }), UI.el("button", { class: "btn btn-ghost btn-sm", text: "Edit", onclick: function () { edit(x); } })]),
            x.pic ? UI.el("div", { class: "sub", text: "PIC: " + x.pic }) : UI.el("div")
          ])
        ]));
      });
    }
    function edit(x) {
      var isNew = !x; x = x || { id: uid(), jam: "08:00", acara: "", pic: "", durasi: 30 };
      function f(l, v, ph, ty) { var i = UI.el("input", { class: "input", placeholder: ph || "", type: ty || "text" }); i.value = v; return { el: UI.el("label", { class: "fld" }, [UI.el("span", { text: l }), i]), i: i }; }
      var fj = f("Jam", x.jam, "", "time");
      var fa = f("Agenda", x.acara, "Akad nikah");
      var fp = f("PIC", x.pic, "MC / WO");
      var fd = f("Durasi (menit)", x.durasi || "", "30", "number");
      var save = UI.el("button", { class: "btn btn-primary", text: "Simpan" });
      var del = isNew ? UI.el("span") : UI.el("button", { class: "btn btn-ghost", text: "Hapus" });
      var m = UI.modal(isNew ? "Agenda baru" : "Edit agenda", UI.el("div", {}, [fj.el, fa.el, fp.el, fd.el, UI.el("div", { class: "set-foot", style: "justify-content:space-between" }, [del, save])]));
      save.onclick = function () { x.jam = fj.i.value; x.acara = fa.i.value.trim(); x.pic = fp.i.value.trim(); x.durasi = +fd.i.value || 0; if (!x.acara) { UI.toast("Isi agenda", "err"); return; } var d = Store.get("e_timeline", []); var idx = -1; d.forEach(function (y, i) { if (y.id === x.id) idx = i; }); if (idx >= 0) d[idx] = x; else d.push(x); Store.set("e_timeline", d); m.close(); UI.toast("Tersimpan", "ok"); render(); };
      if (!isNew) del.onclick = function () { Store.set("e_timeline", Store.get("e_timeline", []).filter(function (y) { return y.id !== x.id; })); m.close(); render(); };
    }
    render();
  }
  Shell.register({ id: "timeline", nama: "Rundown", ikon: "", mount: mount });
})();
