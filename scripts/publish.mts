/**
 * Publishes the last commit: npm run publish:app
 *
 * The public repository gets the files, but not the local history, because the commits
 * contain a private e-mail address. GitHub then builds the app (.github/workflows).
 */
import { execFileSync } from "node:child_process";

const env = {
  ...process.env,
  GIT_AUTHOR_NAME: "Rokojek",
  GIT_AUTHOR_EMAIL: "288025161+Rokojek@users.noreply.github.com",
  GIT_COMMITTER_NAME: "Rokojek",
  GIT_COMMITTER_EMAIL: "288025161+Rokojek@users.noreply.github.com",
};
const git = (...args: string[]) =>
  execFileSync("git", args, { env, encoding: "utf8" }).trim();

if (git("status", "--porcelain")) throw new Error("Commit your changes first.");
git("fetch", "origin");
const published = git("branch", "--remotes", "--list", "origin/main") !== "";
const tree = git("rev-parse", "HEAD^{tree}");
if (published && git("rev-parse", "origin/main^{tree}") === tree) {
  console.log("Nothing new to publish.");
} else {
  const message = git("log", "-1", "--format=%B");
  const parent = published ? ["-p", "origin/main"] : [];
  const commit = git("commit-tree", tree, ...parent, "-m", message);
  git("push", "origin", `${commit}:refs/heads/main`);
  console.log("Published. The app is ready in about 2 minutes:");
  console.log("https://rokojek.github.io/lingua-app/");
}
