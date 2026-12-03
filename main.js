
const pluginId = "dev.pyid.syntax";

let editorLanguages = null;
let registered = false;

function createPyIDLanguage(StreamLanguage) {
  return StreamLanguage.define({
    token(stream) {
      if (stream.eatSpace()) return null;

      if (stream.match("#")) {
        stream.skipToEnd();
        return "comment";
      }

      if (stream.match(/"(?:[^"\\]|\\.)*"?/)) {
        return "string";
      }

      if (stream.match(/'(?:[^'\\]|\\.)*'?/)) {
        return "string";
      }

      if (stream.match(/\b\d+(\.\d+)?\b/)) {
        return "number";
      }

      if (stream.match(/\b(benar|salah|kosong)\b/)) {
        return "atom";
      }

      if (stream.match(/\b(fungsi|kelas|tetapkan|tetap)\b/)) {
        return "keyword";
      }

      if (stream.match(/\b(jika|kalauTidakJika|kalauTidak|selama|untuk|dalam|kembalikan|hentikan|lanjutkan)\b/)) {
        return "keyword";
      }

      if (stream.match(/\b(dan|atau|bukan)\b/)) {
        return "operator";
      }

      if (stream.match(/\b(cetak|jangkauan)\b/)) {
        return "builtin";
      }

      if (stream.match(/==|!=|>=|<=|\+=|-=|\*=|\/=|[=+*/<>%-]/)) {
        return "operator";
      }

      if (stream.match(/[a-zA-Z_][a-zA-Z0-9_]*/)) {
        return "variableName";
      }

      stream.next();
      return null;
    }
  });
}

class PyIDPlugin {
  async init(baseUrl, $page, options) {
    console.log("[PyID] Memulai plugin...");

    const languageModule = acode.require("@codemirror/language");

    if (!languageModule?.StreamLanguage?.define) {
      throw new Error("StreamLanguage tidak tersedia");
    }

    editorLanguages = acode.require("editorLanguages");

    if (!editorLanguages?.register) {
      throw new Error("editorLanguages.register tidak tersedia");
    }

    if (editorLanguages.get?.("pyid")) {
      console.log("[PyID] Mode PyID sudah terdaftar.");
      return;
    }

    editorLanguages.register(
      "pyid",
      ["pyid"],
      "PyID",
      () => createPyIDLanguage(languageModule.StreamLanguage)
    );

    registered = true;

    console.log("[PyID] Syntax Highlighting berhasil diaktifkan!");
  }

  destroy() {
    if (registered && editorLanguages) {
      editorLanguages.unregister("pyid");
      registered = false;
      console.log("[PyID] Plugin dinonaktifkan.");
    }
  }
}

const plugin = new PyIDPlugin();

if (window.acode) {
  acode.setPluginInit(
    pluginId,
    async (baseUrl, $page, options) => {
      await plugin.init(baseUrl, $page, options);
    }
  );

  acode.setPluginUnmount(
    pluginId,
    () => plugin.destroy()
  );
}
