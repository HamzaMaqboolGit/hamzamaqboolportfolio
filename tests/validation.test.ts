import test from "node:test";
import assert from "node:assert/strict";
import { modules } from "../src/lib/modules";
test("project validation rejects unsafe slugs and remote asset injection", () => {
  const input = {
    title: "Test",
    slug: "valid-project",
    description: "Description",
    image: "/media/forma.svg",
    gallery: [],
    stack: ["Next.js"],
    results: "A concept",
    featured: false,
    isConcept: true,
    status: "draft",
    position: 0,
  };
  assert.equal(modules.projects.schema.safeParse(input).success, true);
  for (const bad of [
    { slug: "../admin" },
    { image: "https://evil.test/a.svg" },
    { liveUrl: "javascript:alert(1)" },
    { status: "public" },
    { position: -1 },
  ])
    assert.equal(
      modules.projects.schema.safeParse({ ...input, ...bad }).success,
      false,
    );
});
test("settings constrain booking destinations and email", () => {
  for (const value of ["javascript:alert(1)", "//evil.test", "/admin"])
    assert.equal(
      modules.settings.schema.safeParse({ key: "bookingUrl", value }).success,
      false,
    );
  assert.equal(
    modules.settings.schema.safeParse({
      key: "bookingUrl",
      value: "/contact?type=booking",
    }).success,
    true,
  );
  assert.equal(
    modules.settings.schema.safeParse({ key: "email", value: "not-email" })
      .success,
    false,
  );
});
test("read-only inquiries accept only supported statuses", () => {
  assert.equal(
    modules.contacts.schema.safeParse({ status: "read" }).success,
    true,
  );
  assert.equal(
    modules.contacts.schema.safeParse({ status: "published" }).success,
    false,
  );
});
