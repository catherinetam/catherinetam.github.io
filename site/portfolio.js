const page = document.documentElement;
document.addEventListener("pointerdown", () => page.setAttribute("data-pointer-input", ""), { capture: true, passive: true });
document.addEventListener("keydown", event => {
  if (event.key === "Tab" || (event.key.startsWith("Arrow") && event.target.closest("[role=tablist], #project-ring"))) {
    page.removeAttribute("data-pointer-input");
  }
}, { capture: true });

const gallery = document.querySelector(".project-grid");
const carousel = document.querySelector(".project-carousel");
const cardTemplate = document.querySelector("#project-card-template");
const walkthrough = document.querySelector("#walkthrough");
const walkthroughTemplate = document.querySelector("#walkthrough-template");
const walkthroughList = document.querySelector(".walkthrough-list");
const motion = matchMedia("(prefers-reduced-motion: reduce)");

function textElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function fillCover(visual, project) {
  if (project.cover) {
    visual.querySelector("img").src = project.cover.image;
    visual.querySelector(".photo-front span").textContent = project.cover.caption;
  } else {
    visual.classList.add("placeholder-visual", "placeholder-web");
    const illustration = document.createElement("div");
    illustration.className = "placeholder-art";
    visual.replaceChildren(illustration);
  }
}

function createWalkthrough(project) {
  const item = walkthroughTemplate.content.firstElementChild.cloneNode(true);
  item.querySelector(".walkthrough-name").textContent = project.name;
  const status = item.querySelector(".status");
  status.textContent = project.status;
  status.classList.toggle("progress-status", project.status === "In progress");

  const steps = [];
  for (const tab of item.querySelectorAll("[role=tab]")) {
    const key = tab.dataset.step;
    const panel = item.querySelector("#panel-" + key);
    const step = project.walkthrough[key];
    if (!step) {
      tab.remove();
      panel.remove();
      continue;
    }
    tab.id = project.id + "-tab-" + key;
    panel.id = project.id + "-panel-" + key;
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("aria-labelledby", tab.id);
    panel.append(textElement("h3", step.title), textElement("p", step.text));
    if (step.tags || step.flow) {
      const list = document.createElement(step.flow ? "ol" : "ul");
      list.className = step.flow ? "flow" : "tags";
      list.append(...(step.flow ?? step.tags).map(value => textElement("li", value)));
      panel.append(list);
    }
    steps.push({ tab, panel });
  }

  function showStep(index) {
    steps.forEach(({ tab, panel }, i) => {
      tab.tabIndex = i === index ? 0 : -1;
      tab.setAttribute("aria-selected", String(i === index));
      panel.hidden = i !== index;
    });
  }

  steps.forEach(({ tab }, i) => {
    tab.addEventListener("click", () => showStep(i));
    tab.addEventListener("keydown", event => {
      const destinations = {
        ArrowLeft: (i + steps.length - 1) % steps.length,
        ArrowRight: (i + 1) % steps.length,
        Home: 0,
        End: steps.length - 1
      };
      const index = destinations[event.key];
      if (!Number.isInteger(index)) return;
      event.preventDefault();
      showStep(index);
      steps[index].tab.focus();
    });
  });
  showStep(0);
  return item;
}

function createProjectCard(project, walkthroughItem) {
  const card = cardTemplate.content.firstElementChild.cloneNode(true);
  card.id = project.id;
  card.dataset.cover = project.cover?.image ?? "assets/project-cover-default.webp";
  card.querySelector("h3").textContent = project.name;
  card.querySelector(".project-type").textContent = project.type;
  card.querySelector(".project-description").textContent = project.description;
  const status = card.querySelector(".status");
  status.textContent = project.status;
  status.classList.toggle("progress-status", project.status === "In progress");
  const tags = card.querySelector(".tags");
  tags.append(...project.tags.map(tag => textElement("li", tag)));
  tags.hidden = !project.tags.length;

  const visual = card.querySelector(".project-visual");
  fillCover(visual, project);
  visual.hidden = false;

  if (project.repository && !project.repository.private) {
    const link = card.querySelector(".repository-link");
    link.href = project.repository.url;
    link.hidden = false;
  }

  const details = card.querySelector("details");
  details.hidden = !project.caseStudy.length;
  const body = card.querySelector(".case-body");
  for (const section of project.caseStudy) {
    body.append(textElement("h4", section.title), textElement("p", section.text));
  }

  card.querySelector(".walkthrough-link").addEventListener("click", () => {
    walkthroughItem.open = true;
    walkthroughItem.querySelector("summary").focus({ preventScroll: true });
    walkthroughItem.scrollIntoView({ block: "start" });
  });
  return card;
}

const cards = projects.map(project => {
  const item = createWalkthrough(project);
  walkthroughList.append(item);
  return createProjectCard(project, item);
});
gallery.append(...cards);
walkthrough.hidden = !cards.length;
carousel.hidden = !cards.length;

const siteNav = document.querySelector(".site-nav");
const trackedLinks = Array.from(siteNav.querySelectorAll("a[href^='#']"), link => ({
  link,
  section: document.getElementById(link.hash.slice(1))
}));
const main = document.getElementById("main");
const hero = document.querySelector(".hero");
let currentLink;
let scrollFrame;
let heroLight;

function updateCurrentSection() {
  scrollFrame = undefined;
  const height = hero.offsetHeight;
  const progress = Math.max(0, Math.min(1, (window.scrollY / Math.max(1, height) - .15) / .85));
  const light = (1 - progress * progress * (3 - 2 * progress)).toFixed(3);
  if (light !== heroLight) {
    page.style.setProperty("--hero-light", light);
    heroLight = light;
  }

  const readingLine = siteNav.getBoundingClientRect().bottom + 34;
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let current;

  for (const item of trackedLinks) {
    if (item.section.getBoundingClientRect().top > readingLine) break;
    current = item;
  }
  if (atBottom) current = trackedLinks.at(-1);
  const nextLink = current?.link;
  if (nextLink === currentLink) return;

  currentLink?.removeAttribute("aria-current");
  nextLink?.setAttribute("aria-current", "location");
  currentLink = nextLink;
}

function scheduleSectionUpdate() {
  scrollFrame ??= requestAnimationFrame(updateCurrentSection);
}

window.addEventListener("scroll", scheduleSectionUpdate, { passive: true });
window.addEventListener("resize", scheduleSectionUpdate);
window.addEventListener("pageshow", scheduleSectionUpdate);
if ("ResizeObserver" in window) new ResizeObserver(scheduleSectionUpdate).observe(main);
updateCurrentSection();

if ("IntersectionObserver" in window) {
  const headingObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (!motion.matches) entry.target.classList.add("heading-arrived");
      headingObserver.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: .2 });

  for (const heading of main.querySelectorAll("h2")) headingObserver.observe(heading);
}
