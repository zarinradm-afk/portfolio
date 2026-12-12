// Close the mobile menu once a chapter is chosen.
document.addEventListener("click", e => {
  const link = e.target.closest(".masthead-menu nav a");
  if (link) link.closest("details").open = false;
});
