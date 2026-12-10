import type { Metadata } from "next";
import { PublicNav } from "@/components/public-nav";
import { PublicFooter } from "@/components/public-footer";
import { Toolkit } from "@/components/toolkit";

export const metadata: Metadata = {
  title: "PR toolkit — Intervexa",
  description:
    "Free, browser-only pull-request utilities: diff overlap, review size, secret scan, conflict markers, commit lint, branch names, version bumps, changelogs, PR descriptions and CODEOWNERS.",
};

export default function ToolkitPage() {
  return (
    <>
      <PublicNav />
      <main className="public-content">
        <div className="eyebrow">PR TOOLKIT</div>
        <h1>Everyday pull-request checks.</h1>
        <p className="lead">
          Ten small tools for the moments before you open, review or merge a pull request. They run entirely in your
          browser: no sign-in, and nothing you paste is uploaded.
        </p>
        <Toolkit />
      </main>
      <PublicFooter />
    </>
  );
}
