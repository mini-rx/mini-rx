
# Developing

## Setup

MiniRx Store uses [NX](https://nx.dev/) to manage several libraries and apps in the same repository.

Install the dependencies:
```shell
yarn install
```

## Run

Start the MiniRx Signal Store demo. It uses the source code of the libraries: the demo reloads when you change app or library code.

```shell
yarn start:signal-store-angular-demo-standalone
```

Start the MiniRx Store demo (Angular). It uses the built libraries, which are built automatically if needed: restart the command after changing library code.

```shell
yarn start:angular-demo
```

## Test

```shell
yarn test:mini-rx-store:watch
```

```shell
yarn test:mini-rx-store-ng:watch
```

```shell
yarn test:signal-store:watch
```

```shell
yarn test:common:watch
```

## Release

The versions and changelogs are generated from the commit messages (see [Commit Message Guidelines](#commit)) with [@jscutlery/semver](https://github.com/jscutlery/semver).
Only release the libraries which have changes.

1. Create a release branch from the latest `master` and install the dependencies. Delete `node_modules` first if it was installed on a branch with other Angular versions.

    ```shell
    git checkout master && git pull
    git checkout -b release-<name>
    yarn install --frozen-lockfile
    ```

2. Do the stores need the new version of `@mini-rx/common`? Then update the version range in `libs/mini-rx-store/package.json` and `libs/signal-store/package.json`, and commit the change.

3. Run the tests and the linter.

    ```shell
    yarn test:all && yarn lint:all
    ```

4. Create the versions, starting with `common`. This updates the version and the changelog, and creates a commit and a tag. Add `--dryRun` to preview the result.

    ```shell
    yarn nx run common:version
    yarn nx run mini-rx-store:version
    yarn nx run signal-store:version
    yarn nx run mini-rx-store-ng:version
    ```

5. Build the libraries without cache, **after** the versions were created.

    ```shell
    yarn build:all --skip-nx-cache
    ```

6. Push the branch and the new tags, and create a pull request. Merge it with **"Create a merge commit"**: with squash or rebase, the tags would not be part of `master`.

    ```shell
    git push -u origin release-<name> <tag> <tag>
    ```

7. Publish to npm in this order, because the libraries depend on each other. Do not rebuild from another branch in between.

    ```shell
    npm login
    npm publish ./dist/libs/common --access public
    npm publish ./dist/libs/mini-rx-store --access public
    npm publish ./dist/libs/signal-store --access public
    npm publish ./dist/libs/mini-rx-store-ng --access public
    ```

    Use `--tag next` to publish a pre-release: otherwise it becomes the `latest` version. It can take a few minutes until the new versions are available on npm.

## Questions and requests for support

- Start a new [Q&A Discussion](https://github.com/spierala/mini-rx-store/discussions/categories/q-a) on GitHub.

## <a name="commit"></a> Commit Message Guidelines

MiniRx follows the commit message guidelines from [Conventional Commits](https://www.conventionalcommits.org).

The commit messages are used to generate the MiniRx changelog.

### Commit Message Format

Each commit message consists of a **header**, a **body** and a **footer**. The header has a special
format that includes a **type**, a **scope** and a **subject**:

```
<type>(<scope>): <subject>
<BLANK LINE>
<body>
<BLANK LINE>
<footer>
```

Any line of the commit message cannot be longer than 100 characters! This allows the message to be easier
to read on GitHub as well as in various git tools.

The footer should contain a [closing reference to an issue](https://help.github.com/articles/closing-issues-via-commit-messages/) if any.

Samples:

```
feat(mini-rx-store): add trace option to Redux DevTools
```

```
fix(mini-rx-store): infer type of mapFn argument correctly
```

### Type

Must be one of the following:

- **docs**: Documentation only changes
- **feat**: A new feature
- **fix**: A bug fix
- **perf**: A code change that improves performance
- **refactor**: A code change that neither fixes a bug nor adds a feature
- **style**: Changes that do not affect the meaning of the code (white-space, formatting, missing semi-colons, etc.)
- **test**: Adding missing tests or correcting existing tests

### Scope

The scope should be the name of the npm package affected.

The following is the list of supported scopes:

- **mini-rx-store**
- **mini-rx-store-ng**
- **mini-rx-angular-demo**

### Subject

The subject contains a succinct description of the change:

- use the imperative, present tense: "change" not "changed" nor "changes"
- don't capitalize the first letter
- no dot (.) at the end

### Body

Just as in the **subject**, use the imperative, present tense: "change" not "changed" nor "changes".
The body should include the motivation for the change and contrast this with previous behavior.

### Footer

The footer should contain any information about **Breaking Changes** and is also the place to
reference GitHub issues that this commit **Closes**.

**Breaking Changes** should start with the word `BREAKING CHANGE:` with a space or two newlines.

Example:

```
feat(scope): commit message

BREAKING CHANGES:

Describe breaking changes here
```
