const test = require("node:test");
const assert = require("node:assert/strict");
const { detect, plan } = require("./editors.cjs");
for (const platform of ["darwin", "win32", "linux"]) {
  test(platform + " · detección por carpeta", () => {
    for (const marker of [
      "pom.xml",
      "build.gradle.kts",
      "Main.java",
      ".classpath",
      ".metadata",
    ])
      assert.equal(detect([marker], platform).ide, "java");
    for (const marker of ["app.py", "pyproject.toml", "requirements.txt"])
      assert.equal(detect([marker], platform).ide, "python");
    for (const marker of ["App.slnx", "app.sln", "app.csproj", "Demo.vcxproj"])
      assert.equal(
        detect([marker], platform).ide,
        platform === "win32" ? "vs" : "code",
      );
    assert.equal(
      detect(["angular.json", "package.json"], platform).tech,
      "Angular",
    );
    assert.equal(detect([], platform).ide, "code");
  });
  test(platform + " · rutas con espacios", () => {
    const dir = "/Mi proyecto con espacios";
    assert.deepEqual(plan("python", "pycharm", dir, null, false, platform), [
      "pycharm",
      [dir],
    ]);
    assert.deepEqual(plan("java", "eclipse", dir, null, true, platform), [
      "eclipse",
      ["-data", dir],
    ]);
    assert.deepEqual(plan("java", "eclipse", dir, null, false, platform), [
      "eclipse",
      [],
    ]);
  });
}
test("Visual Studio prioriza la solución", () => {
  assert.deepEqual(detect(["App.slnx", "Lib.csproj"], "win32").targets, [
    "App.slnx",
  ]);
  assert.deepEqual(
    plan("vs", "devenv.exe", "dir", "Proyecto A.sln", false, "win32"),
    ["devenv.exe", ["Proyecto A.sln"]],
  );
});
test("macOS abre el paquete de PyCharm", () => {
  assert.deepEqual(
    plan(
      "python",
      "/Applications/PyCharm.app",
      "/Mi carpeta",
      null,
      false,
      "darwin",
    ),
    ["/usr/bin/open", ["-a", "/Applications/PyCharm.app", "/Mi carpeta"]],
  );
});
