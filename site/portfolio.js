const gallery = document.querySelector(".project-grid");
const cardTemplate = document.querySelector("#project-card-template");
const filterGroup = document.querySelector(".filters");
const projectCount = document.querySelector("#project-count");
const walkthrough = document.querySelector("#walkthrough");
const walkthroughTitle = document.querySelector("#walkthrough-title");
const chooser = document.querySelector("#project-select");
const projectName = document.querySelector("#walkthrough-project");
const projectStatus = document.querySelector("#walkthrough-status");
const tabs = Array.from(walkthrough.querySelectorAll("[role=tab]"));

function textElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function selectStep(step) {
  for (const tab of tabs) {
    const selected = tab.dataset.step === step;
    tab.tabIndex = selected ? 0 : -1;
    tab.setAttribute("aria-selected", String(selected));
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
  }
}

function showProject(project) {
  chooser.value = project.id;
  projectName.textContent = project.name;
  projectStatus.textContent = project.status;
  projectStatus.classList.toggle("progress-status", project.status === "In progress");

  for (const tab of tabs) {
    const step = project.walkthrough[tab.dataset.step];
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    panel.replaceChildren(textElement("h3", step.title), textElement("p", step.text));

    if (step.tags || step.flow) {
      const list = document.createElement(step.flow ? "ol" : "ul");
      list.className = step.flow ? "flow" : "tags";
      list.append(...(step.flow ?? step.tags).map(item => textElement("li", item)));
      panel.append(list);
    }
  }
  selectStep("problem");
}

function createProjectCard(project) {
  const card = cardTemplate.content.firstElementChild.cloneNode(true);
  card.id = project.id;
  card.querySelector("h3").textContent = project.name;
  card.querySelector(".project-type").textContent = project.type;
  card.querySelector(".project-description").textContent = project.description;
  const status = card.querySelector(".status");
  status.textContent = project.status;
  status.classList.toggle("progress-status", project.status === "In progress");
  card.querySelector(".tags").append(...project.tags.map(tag => textElement("li", tag)));

  if (project.cover) {
    card.querySelector(".project-visual").hidden = false;
    card.querySelector(".photo-front img").src = project.cover.image;
    card.querySelector(".photo-front span").textContent = project.cover.caption;
  }

  if (project.repository) {
    const repositoryLink = card.querySelector(".repository-link");
    repositoryLink.href = project.repository.url;
    repositoryLink.hidden = false;
    card.querySelector(".repository-note").hidden = !project.repository.private;
  }

  const details = card.querySelector(".case-body");
  for (const section of project.caseStudy) {
    details.append(textElement("h4", section.title), textElement("p", section.text));
  }

  card.querySelector(".walkthrough-link").addEventListener("click", () => {
    showProject(project);
    walkthroughTitle.focus({ preventScroll: true });
    walkthrough.scrollIntoView();
  });
  return card;
}

const cards = projects.map(createProjectCard);
gallery.append(...cards);
if (projects.length > 1) {
  const allFilter = textElement("button", "All projects");
  allFilter.type = "button";
  allFilter.setAttribute("aria-pressed", "true");
  filterGroup.append(allFilter);
  const categories = new Set(projects.flatMap(project => project.categories));
  for (const category of categories) {
    const button = textElement("button", category);
    button.type = "button";
    button.dataset.category = category;
    button.setAttribute("aria-pressed", "false");
    filterGroup.append(button);
  }
  filterGroup.addEventListener("click", event => {
    const selected = event.target.closest("button");
    if (!selected) return;
    for (const button of filterGroup.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button === selected));
    }
    const category = selected.dataset.category;
    cards.forEach((card, index) => {
      card.hidden = Boolean(category) && !projects[index].categories.includes(category);
    });
    const count = cards.filter(card => !card.hidden).length;
    projectCount.textContent = count === 1 ? "1 project shown" : `${count} projects shown`;
  });
  filterGroup.hidden = false;
}

chooser.addEventListener("change", () => showProject(projects[chooser.selectedIndex]));

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener("click", () => selectStep(tab.dataset.step));
  tab.addEventListener("keydown", event => {
    let next;
    switch (event.key) {
      case "ArrowRight":
        next = (index + 1) % tabs.length;
        break;
      case "ArrowLeft":
        next = (index + tabs.length - 1) % tabs.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = tabs.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    selectStep(tabs[next].dataset.step);
    tabs[next].focus();
  });
}

if (projects.length) {
  chooser.append(...projects.map(project => new Option(project.name, project.id)));
  document.querySelector(".walkthrough-chooser").hidden = projects.length === 1;
  showProject(projects[0]);
  walkthrough.hidden = false;
}

const siteNav = document.querySelector(".site-nav");
const trackedLinks = Array.from(siteNav.querySelectorAll("a[href^='#']"), link => ({
  link,
  section: document.getElementById(link.hash.slice(1))
}));
const main = document.getElementById("main");
let currentLink;
let scrollFrame;

function updateCurrentSection() {
  scrollFrame = undefined;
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

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const sectionObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("section-entered");
      sectionObserver.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -8%", threshold: 0.08 });

  for (const section of main.querySelectorAll(":scope > section:not(.hero)")) {
    sectionObserver.observe(section);
  }
}
