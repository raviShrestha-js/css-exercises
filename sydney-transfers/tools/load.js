// Loads the site's own settings files so the build and the tests use exactly what the pages use.
const fs = require("fs"), path = require("path"), vm = require("vm");
module.exports = function load() {
  const window = {};
  const ctx = vm.createContext({ window, Intl, Date });
  for (const f of ["site", "pricing", "quote", "render"])
    vm.runInContext(fs.readFileSync(path.join(__dirname, "../js", f + ".js"), "utf8"), ctx, { filename: f + ".js" });
  return window;
};
