/**
 * Publishes the last commit: npm run publish:app
 *
 * The public repository gets the files, but not the local history, because the commits
 * contain a private e-mail address. From main, GitHub then builds the app
 * (.github/workflows). Any other branch is only saved in the repository.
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
const branch = git("branch", "--show-current");
if (!branch) throw new Error("Switch to a branch first.");
const exists = (name: string) =>
  git("branch", "--remotes", "--list", `origin/${name}`) !== "";
// A new branch starts from the published app.
const base = exists(branch) ? `origin/${branch}` : "origin/main";
const published = exists(branch) || exists("main");
const tree = git("rev-parse", "HEAD^{tree}");
if (published && git("rev-parse", `${base}^{tree}`) === tree) {
  console.log("Nothing new to publish.");
} else {
  const message = git("log", "-1", "--format=%B");
  const parent = published ? ["-p", base] : [];
  const commit = git("commit-tree", tree, ...parent, "-m", message);
  git("push", "origin", `${commit}:refs/heads/${branch}`);
  if (branch === "main") {
    console.log("Published. The app is ready in about 2 minutes:");
    console.log("https://rokojek.github.io/lingua-app/");
  } else {
    console.log(`Saved in the repository on the branch ${branch}. The app is unchanged.`);
  }
}
