import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { test } from "node:test";
import { JSDOM } from "jsdom";

const host = "127.0.0.1";
const catalog = ["newest.png", "folder/middle.png", "oldest.jpg"].map(
  (name, index) => ({ name, created_at: `2026-12-${26 - index}T12:00:00Z` }),
);
const sections = ["projects", "about", "experience", "education", "contact"];
const items = Object.fromEntries(sections.map((section) => [section, section]));
const dictionary = {
  meta: { role: "Developer", description: "Fixture" },
  nav: {
    brand: "Fixture",
    ariaLabel: "Navigation",
    items,
    switcherLabel: "Language",
    switcherShort: "PT",
  },
  hero: { tagline: [], viewProjects: "Projects", about: "About" },
  projects: {
    heading: "Projects",
    backToProjects: "Back",
    repoAriaLabel: "Repository",
    liveAriaLabel: "Website",
  },
  about: { heading: "About", paragraphs: [] },
  experience: { heading: "Experience", items: [] },
  education: {
    heading: "Education",
    degreeLabel: "Degree",
    certificationLabel: "Certificate",
    items: [],
  },
  contact: {
    heading: "Contact",
    nameLabel: "Name",
    emailLabel: "Email",
    messageLabel: "Message",
    mailtoSubjectPrefix: "Message",
    mailtoNameLabel: "Name",
    mailtoEmailLabel: "Email",
    mailtoMessageLabel: "Message",
    validation: {
      nameMin: "Required",
      nameMax: "Too long",
      emailInvalid: "Invalid",
      messageMin: "Required",
      messageMax: "Too long",
    },
  },
  footer: { socialNavAriaLabel: "Social links", emailLabel: "Email" },
  notFound: { title: "Not found", backHome: "Home" },
};

async function listen(server) {
  server.listen(0, host);
  await once(server, "listening");
  return server.address().port;
}

test(
  "production gallery requests generate fresh seeds and preserve catalog order",
  { timeout: 90_000 },
  async (t) => {
    const fixture = createServer((request, response) => {
      const path = new URL(request.url, `http://${host}`).pathname;
      const rows = {
        "/rest/v1/rpc/portfolio_gallery_catalog": catalog,
        "/rest/v1/portfolio_copy": Object.entries(dictionary).map(
          ([section, content]) => ({ section, content }),
        ),
        "/rest/v1/portfolio_site": [
          {
            name: "Fixture",
            wordmark: "Fixture",
            email: "fixture@example.com",
            nav_hrefs: Object.fromEntries(
              sections.map((section) => [section, `#${section}`]),
            ),
            hero_image: "/images/fixture.png",
          },
        ],
      }[path];
      response.writeHead(rows ? 200 : 404, {
        "Content-Type": "application/json",
      });
      response.end(JSON.stringify(rows ?? []));
    });
    const fixturePort = await listen(fixture);
    t.after(() => fixture.close());

    const reservation = createServer();
    const port = await listen(reservation);
    await new Promise((resolve) => reservation.close(resolve));
    const next = spawn(
      process.execPath,
      [
        "node_modules/next/dist/bin/next",
        "start",
        "-H",
        host,
        "-p",
        String(port),
      ],
      {
        env: {
          ...process.env,
          NODE_ENV: "production",
          SUPABASE_URL: `http://${host}:${fixturePort}`,
          SUPABASE_PUBLISHABLE_KEY: "sb_publishable_gallery_fixture",
        },
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    let output = "";
    next.stdout.on("data", (chunk) => {
      output += chunk;
    });
    next.stderr.on("data", (chunk) => {
      output += chunk;
    });
    t.after(() => {
      if (next.exitCode === null) next.kill();
    });

    const origin = `http://${host}:${port}`;
    let ready = false;
    for (let attempt = 0; attempt < 100 && next.exitCode === null; attempt++) {
      try {
        await fetch(`${origin}/en/gallery`, {
          signal: AbortSignal.timeout(1000),
        });
        ready = true;
        break;
      } catch {
        await delay(200);
      }
    }
    assert.ok(
      ready,
      `Production server failed to start. Run npm run build first.\n${output}`,
    );

    for (const locale of ["en", "pt-br"]) {
      const seeds = new Set();
      const compositions = new Set();
      for (let request = 0; request < 5; request++) {
        const response = await fetch(`${origin}/${locale}/gallery`);
        const html = await response.text();
        assert.equal(response.status, 200, output);
        const dom = new JSDOM(html);
        try {
          assert.equal(
            dom.window.document.title,
            `${locale === "pt-br" ? "Galeria" : "Gallery"} | Fixture`,
          );
          const gallery = dom.window.document.querySelector(
            "[data-gallery-seed]",
          );
          assert.ok(gallery, output);
          const seed = gallery.getAttribute("data-gallery-seed");
          assert.match(seed, /^\d+$/);
          seeds.add(seed);
          const buttons = [...gallery.querySelectorAll("[data-gallery-key]")];
          assert.deepEqual(
            buttons.map((button) => button.getAttribute("data-gallery-key")),
            catalog.map(({ name }) => name),
          );
          compositions.add(
            JSON.stringify(
              buttons.map((button) =>
                button.parentElement.getAttribute("style"),
              ),
            ),
          );
        } finally {
          dom.window.close();
        }
      }
      // Five independent 32-bit seeds have a collision probability below 1 in 400 million.
      assert.equal(seeds.size, 5, `${locale} gallery reused a seed`);
      assert.ok(
        compositions.size > 1,
        `${locale} gallery served a frozen composition`,
      );
    }
  },
);
