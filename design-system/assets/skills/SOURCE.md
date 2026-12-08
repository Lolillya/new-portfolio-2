# Skill logos: sources

The original, unmodified SVGs used in the Skills section (`Skill item` in `design-system.pen`). The site sets their fill to `currentColor` (monochrome `ink-2`) and drops any brand colour. Downloaded 2026-12-09 with curl from raw.githubusercontent.com.

| Set | Version | Commit | Licence |
| --- | --- | --- | --- |
| Simple Icons (https://github.com/simple-icons/simple-icons) | 16.40.0 | `0f54c2ddbf50ec971b8ae81da3188617a0aead10` | CC0 1.0 |
| Devicon (https://github.com/devicons/devicon) | 2.18.0 | `32fe1d3b3f36ad11f90ab94f7db59738139c2bf6` | MIT |

The licences cover the icon files. The logos remain trademarks of their owners and are used only to name the tools the owner works with.

| File | Skill | Set | Source URL |
| --- | --- | --- | --- |
| `react.svg` | React.js | Simple Icons | https://raw.githubusercontent.com/simple-icons/simple-icons/0f54c2ddbf50ec971b8ae81da3188617a0aead10/icons/react.svg |
| `flutter.svg` | Flutter | Simple Icons | https://raw.githubusercontent.com/simple-icons/simple-icons/0f54c2ddbf50ec971b8ae81da3188617a0aead10/icons/flutter.svg |
| `typescript.svg` | TypeScript | Simple Icons | https://raw.githubusercontent.com/simple-icons/simple-icons/0f54c2ddbf50ec971b8ae81da3188617a0aead10/icons/typescript.svg |
| `tailwindcss.svg` | Tailwind CSS | Simple Icons | https://raw.githubusercontent.com/simple-icons/simple-icons/0f54c2ddbf50ec971b8ae81da3188617a0aead10/icons/tailwindcss.svg |
| `postgresql.svg` | PostgreSQL | Simple Icons | https://raw.githubusercontent.com/simple-icons/simple-icons/0f54c2ddbf50ec971b8ae81da3188617a0aead10/icons/postgresql.svg |
| `graphql.svg` | GraphQL | Simple Icons | https://raw.githubusercontent.com/simple-icons/simple-icons/0f54c2ddbf50ec971b8ae81da3188617a0aead10/icons/graphql.svg |
| `nodedotjs.svg` | Node.js | Simple Icons | https://raw.githubusercontent.com/simple-icons/simple-icons/0f54c2ddbf50ec971b8ae81da3188617a0aead10/icons/nodedotjs.svg |
| `docker.svg` | Docker | Simple Icons | https://raw.githubusercontent.com/simple-icons/simple-icons/0f54c2ddbf50ec971b8ae81da3188617a0aead10/icons/docker.svg |
| `neovim.svg` | Neovim | Simple Icons | https://raw.githubusercontent.com/simple-icons/simple-icons/0f54c2ddbf50ec971b8ae81da3188617a0aead10/icons/neovim.svg |
| `postman.svg` | Postman | Simple Icons | https://raw.githubusercontent.com/simple-icons/simple-icons/0f54c2ddbf50ec971b8ae81da3188617a0aead10/icons/postman.svg |
| `git.svg` | Git | Simple Icons | https://raw.githubusercontent.com/simple-icons/simple-icons/0f54c2ddbf50ec971b8ae81da3188617a0aead10/icons/git.svg |
| `vscode.svg` | VS Code | Devicon (`vscode-plain`) | https://raw.githubusercontent.com/devicons/devicon/32fe1d3b3f36ad11f90ab94f7db59738139c2bf6/icons/vscode/vscode-plain.svg |
| `azure.svg` | MS Azure | Devicon (`azure-plain`) | https://raw.githubusercontent.com/devicons/devicon/32fe1d3b3f36ad11f90ab94f7db59738139c2bf6/icons/azure/azure-plain.svg |
| `dotnetcore.svg` | .NET Core | Devicon (`dotnetcore-plain`) | https://raw.githubusercontent.com/devicons/devicon/32fe1d3b3f36ad11f90ab94f7db59738139c2bf6/icons/dotnetcore/dotnetcore-plain.svg |
| `mysql.svg` | MySQL | Devicon (`mysql-original`, single path) | https://raw.githubusercontent.com/devicons/devicon/32fe1d3b3f36ad11f90ab94f7db59738139c2bf6/icons/mysql/mysql-original.svg |

Notes:

- Simple Icons has no VS Code or Azure logo (Microsoft brands were removed), so those come from Devicon.
- `.NET Core` and `MySQL` exist in Simple Icons (`dotnet`, `mysql`), but at 20px they read as unreadable wordmarks, so the Devicon marks are used: the .NET Core disc and the MySQL dolphin. Devicon has no `mysql-plain`; `mysql-original` is a single one-colour path, so it is monochrome once its fill is replaced.
- `dotnetcore.svg` has two paths; pen.dev joins them into one path node.
- TypeScript appears in two columns and uses the same file.
- React Native (Frontend column, after React) uses `react.svg`. React Native's official mark is the React atom: Simple Icons has no `reactnative` icon, and Devicon's `reactnative-original` is the same atom, so no separate file is kept.

Devicon's MIT licence, which requires keeping its copyright notice with the files, is in `LICENSE-devicon`. Simple Icons is CC0 and needs no notice.
