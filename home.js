/* AIA Hub home page interactions */

document.addEventListener("aia:auth-ready", function (event) {
  const user = event.detail?.user;
  if (!user) return;
  const title = document.getElementById("welcome-title");
  if (!title) return;
  const metadata = user.user_metadata || {};
  const fullName = String(metadata.full_name || metadata.username || "").trim();
  const firstName = fullName.split(/s+/)[0] || String(user.email || "").split("@")[0] || "friend";
  title.textContent = "Welcome back, " + firstName + ".";
});